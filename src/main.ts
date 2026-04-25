import * as BABYLON from "babylonjs";
import { createSiloShaft } from "./silo-shaft";
import { createGeneratorRoom } from "./generator-room";
import { createSilo17 } from "./silo17";
import { setupFPSController } from "./fps-controller";
import { setupLightingAndFog } from "./lighting";
import { InteractionSystem } from "./interaction";
import { InventorySystem } from "./inventory";
import { DialogueSystem } from "./dialogue";
import { SteamGauge } from "./steam-gauge";

async function main(): Promise<void> {
  const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
  const engine = new BABYLON.Engine(canvas, true, {
    preserveDrawingBuffer: true,
    stencil: true,
  });

  const scene = new BABYLON.Scene(engine);
  scene.collisionsEnabled = true;
  scene.gravity = new BABYLON.Vector3(0, -9.81 / 60, 0);

  // Systems
  const inventory = new InventorySystem();
  const dialogue = new DialogueSystem();
  const steamGauge = new SteamGauge();
  const interaction = new InteractionSystem(scene, inventory, dialogue, steamGauge);

  // Camera & controls
  const camera = setupFPSController(scene, canvas);

  // Lighting & fog
  setupLightingAndFog(scene);

  // Build environments
  createSiloShaft(scene);
  createGeneratorRoom(scene, interaction);
  createSilo17(scene, interaction);

  // Hide loading screen
  const loadingScreen = document.getElementById("loading-screen");
  if (loadingScreen) {
    loadingScreen.style.display = "none";
  }

  // Show inventory panel
  const invPanel = document.getElementById("inventory-panel");
  if (invPanel) invPanel.style.display = "block";

  // Render loop
  engine.runRenderLoop(() => {
    interaction.update(camera);
    scene.render();
  });

  window.addEventListener("resize", () => engine.resize());
}

main();
