import * as BABYLON from "babylonjs";
import { InventorySystem } from "./inventory";
import { DialogueSystem } from "./dialogue";
import { SteamGauge } from "./steam-gauge";
import { createGlowMaterial } from "./materials";

export enum InteractableType {
  Relic = "relic",
  FixStation = "fixStation",
}

interface InteractableData {
  mesh: BABYLON.AbstractMesh;
  type: InteractableType;
  meta: Record<string, unknown>;
  activated: boolean;
}

interface ValveData {
  mesh: BABYLON.AbstractMesh;
  turned: boolean;
}

export class InteractionSystem {
  private scene: BABYLON.Scene;
  private inventory: InventorySystem;
  private dialogue: DialogueSystem;
  private steamGauge: SteamGauge;
  private interactables: Map<string, InteractableData> = new Map();
  private valves: Map<string, ValveData> = new Map();
  private promptEl: HTMLElement | null;
  private currentTarget: string | null = null;
  private turbineSpeed = 0;
  private targetTurbineSpeed = 0;
  private bladeParent: BABYLON.TransformNode | null = null;
  private statusLight: BABYLON.AbstractMesh | null = null;
  private generatorStarted = false;
  private valvesTurned = 0;

  constructor(
    scene: BABYLON.Scene,
    inventory: InventorySystem,
    dialogue: DialogueSystem,
    steamGauge: SteamGauge,
  ) {
    this.scene = scene;
    this.inventory = inventory;
    this.dialogue = dialogue;
    this.steamGauge = steamGauge;
    this.promptEl = document.getElementById("interact-prompt");

    window.addEventListener("keydown", (e) => {
      if (e.key === "e" || e.key === "E") {
        this.interact();
      }
    });
  }

  registerInteractable(
    name: string,
    mesh: BABYLON.AbstractMesh,
    type: InteractableType,
    meta: Record<string, unknown>,
  ): void {
    this.interactables.set(name, { mesh, type, meta, activated: false });
  }

  registerValve(name: string, mesh: BABYLON.AbstractMesh): void {
    this.valves.set(name, { mesh, turned: false });
  }

  registerGeneratorParts(
    bladeParent: BABYLON.TransformNode,
    statusLight: BABYLON.AbstractMesh,
  ): void {
    this.bladeParent = bladeParent;
    this.statusLight = statusLight;
  }

  getTurbineSpeed(): number {
    return this.turbineSpeed;
  }

  update(camera: BABYLON.UniversalCamera): void {
    const ray = camera.getForwardRay(5);
    let foundTarget: string | null = null;

    // Check valves
    for (const [name, valve] of this.valves) {
      if (valve.turned) continue;
      const hit = ray.intersectsMesh(valve.mesh as BABYLON.AbstractMesh);
      if (hit.hit) {
        foundTarget = name;
        break;
      }
    }

    // Check interactables
    if (!foundTarget) {
      for (const [name, data] of this.interactables) {
        if (data.activated) continue;
        const hit = ray.intersectsMesh(data.mesh);
        if (hit.hit) {
          foundTarget = name;
          break;
        }
      }
    }

    this.currentTarget = foundTarget;
    if (this.promptEl) {
      this.promptEl.style.display = foundTarget ? "block" : "none";
      if (foundTarget) {
        const interactable = this.interactables.get(foundTarget);
        if (interactable) {
          const desc =
            interactable.type === InteractableType.Relic
              ? `[E] Pick up ${interactable.meta.displayName as string}`
              : `[E] ${interactable.meta.description as string}`;
          this.promptEl.textContent = desc;
        } else {
          this.promptEl.textContent = `[E] Turn valve`;
        }
      }
    }

    // Smooth turbine speed
    this.turbineSpeed += (this.targetTurbineSpeed - this.turbineSpeed) * 0.01;
  }

  private interact(): void {
    if (!this.currentTarget) return;

    // Valve interaction
    const valve = this.valves.get(this.currentTarget);
    if (valve && !valve.turned) {
      valve.turned = true;
      this.valvesTurned++;

      // Animate valve rotation
      const startRot = valve.mesh.rotation.z;
      let t = 0;
      const anim = this.scene.onBeforeRenderObservable.add(() => {
        t += 0.02;
        valve.mesh.rotation.z = startRot + t * Math.PI * 2;
        if (t >= 1) {
          this.scene.onBeforeRenderObservable.remove(anim);
        }
      });

      // Update steam pressure
      const pressure = (this.valvesTurned / 3) * 100;
      this.steamGauge.show();
      this.steamGauge.setPressure(pressure);

      if (this.valvesTurned >= 3 && !this.generatorStarted) {
        this.startGenerator();
      }

      this.dialogue.show(
        `Valve ${this.valvesTurned}/3 opened. Steam pressure rising...`,
        3000,
      );
      return;
    }

    // Interactable interaction
    const interactable = this.interactables.get(this.currentTarget);
    if (interactable && !interactable.activated) {
      interactable.activated = true;

      if (interactable.type === InteractableType.Relic) {
        const displayName = interactable.meta.displayName as string;
        const lore = interactable.meta.lore as string;
        this.inventory.addItem(displayName);
        interactable.mesh.setEnabled(false);
        this.dialogue.show(lore, 5000);
      } else if (interactable.type === InteractableType.FixStation) {
        // Change indicator to green
        const indicator = interactable.meta.indicator as BABYLON.AbstractMesh;
        if (indicator) {
          const greenMat = createGlowMaterial(
            `${this.currentTarget}_green`,
            this.scene,
            new BABYLON.Color3(0.1, 0.8, 0.1),
          );
          indicator.material = greenMat;
        }
        const desc = interactable.meta.description as string;
        this.dialogue.show(`Repaired: ${desc}`, 3000);
      }
    }
  }

  private startGenerator(): void {
    this.generatorStarted = true;
    this.targetTurbineSpeed = 0.03;

    // Change status light to green
    if (this.statusLight) {
      const greenMat = createGlowMaterial(
        "statusOn",
        this.scene,
        new BABYLON.Color3(0.1, 1.0, 0.2),
      );
      this.statusLight.material = greenMat;
    }

    this.dialogue.show(
      "GENERATOR ONLINE. The silo rumbles to life. Power is restored.",
      5000,
    );
  }
}
