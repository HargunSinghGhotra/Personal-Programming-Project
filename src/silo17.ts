import * as BABYLON from "babylonjs";
import {
  createConcreteMaterial,
  createMetalMaterial,
  createRustMaterial,
  createGlowMaterial,
} from "./materials";
import { InteractionSystem, InteractableType } from "./interaction";

const SILO17_OFFSET = new BABYLON.Vector3(30, -20, 0);

export function createSilo17(
  scene: BABYLON.Scene,
  interaction: InteractionSystem,
): void {
  const decayMat = createConcreteMaterial(
    "decayConcrete",
    scene,
    new BABYLON.Color3(0.22, 0.2, 0.18),
  );
  const rustMat = createRustMaterial("silo17Rust", scene);
  const metalMat = createMetalMaterial("silo17Metal", scene);

  // Connecting tunnel from main silo
  createTunnel(scene, decayMat);

  // Silo 17 outer shell
  const shell = BABYLON.MeshBuilder.CreateCylinder(
    "silo17Shell",
    {
      height: 30,
      diameter: 16,
      tessellation: 32,
      sideOrientation: BABYLON.Mesh.BACKSIDE,
    },
    scene,
  );
  shell.position = SILO17_OFFSET.clone();
  shell.material = decayMat;
  shell.checkCollisions = true;

  // Floor
  const floor = BABYLON.MeshBuilder.CreateDisc(
    "silo17Floor",
    { radius: 7.8, tessellation: 32 },
    scene,
  );
  floor.rotation.x = Math.PI / 2;
  floor.position = SILO17_OFFSET.add(new BABYLON.Vector3(0, -15, 0));
  floor.material = decayMat;
  floor.checkCollisions = true;

  // Ceiling
  const ceiling = BABYLON.MeshBuilder.CreateDisc(
    "silo17Ceiling",
    { radius: 7.8, tessellation: 32 },
    scene,
  );
  ceiling.rotation.x = -Math.PI / 2;
  ceiling.position = SILO17_OFFSET.add(new BABYLON.Vector3(0, 15, 0));
  ceiling.material = decayMat;

  // Scattered debris
  createDebris(scene, rustMat, metalMat);

  // Flickering lights
  createFlickeringLights(scene);

  // Fixable stations — interaction points
  createFixStation(
    scene,
    interaction,
    "waterPump",
    SILO17_OFFSET.add(new BABYLON.Vector3(4, -13, 2)),
    metalMat,
    "Water Pump — repair to restore water flow",
  );
  createFixStation(
    scene,
    interaction,
    "airFilter",
    SILO17_OFFSET.add(new BABYLON.Vector3(-3, -13, -4)),
    rustMat,
    "Air Filter — clean to improve air quality",
  );
  createFixStation(
    scene,
    interaction,
    "powerPanel",
    SILO17_OFFSET.add(new BABYLON.Vector3(0, -13, 5)),
    metalMat,
    "Power Panel — reconnect wiring to restore power",
  );

  // Relics (forbidden items)
  createRelic(
    scene,
    interaction,
    "relicBook",
    SILO17_OFFSET.add(new BABYLON.Vector3(-5, -14, 1)),
    "Forbidden Book",
    "A book about the world outside. Its pages speak of open skies and green earth...",
  );
  createRelic(
    scene,
    interaction,
    "relicLens",
    SILO17_OFFSET.add(new BABYLON.Vector3(2, -14, -3)),
    "Glass Lens",
    "A polished lens, once part of a telescope. They didn't want us to see what's out there...",
  );
  createRelic(
    scene,
    interaction,
    "relicFlag",
    SILO17_OFFSET.add(new BABYLON.Vector3(5, -14, 4)),
    "Tattered Flag",
    "A flag from the old world. Its colors have faded, but its meaning endures...",
  );
}

function createTunnel(
  scene: BABYLON.Scene,
  mat: BABYLON.StandardMaterial,
): void {
  const tunnel = BABYLON.MeshBuilder.CreateCylinder(
    "tunnel",
    {
      height: 22,
      diameter: 4,
      tessellation: 16,
      sideOrientation: BABYLON.Mesh.BACKSIDE,
    },
    scene,
  );
  tunnel.position = new BABYLON.Vector3(15, -20, 0);
  tunnel.rotation.z = Math.PI / 2;
  tunnel.material = mat;
  tunnel.checkCollisions = true;

  // Tunnel floor
  const tunnelFloor = BABYLON.MeshBuilder.CreateBox(
    "tunnelFloor",
    { width: 22, height: 0.3, depth: 3 },
    scene,
  );
  tunnelFloor.position = new BABYLON.Vector3(15, -21.8, 0);
  tunnelFloor.material = mat;
  tunnelFloor.checkCollisions = true;
}

function createDebris(
  scene: BABYLON.Scene,
  rustMat: BABYLON.StandardMaterial,
  metalMat: BABYLON.StandardMaterial,
): void {
  const debrisConfigs = [
    { pos: new BABYLON.Vector3(32, -14.5, 3), size: { w: 1.5, h: 0.3, d: 0.8 } },
    { pos: new BABYLON.Vector3(28, -14.5, -2), size: { w: 0.6, h: 0.6, d: 0.6 } },
    { pos: new BABYLON.Vector3(33, -14.5, -3), size: { w: 2.0, h: 0.2, d: 1.0 } },
    { pos: new BABYLON.Vector3(26, -14.5, 4), size: { w: 0.4, h: 1.2, d: 0.4 } },
    { pos: new BABYLON.Vector3(31, -14.8, 0), size: { w: 0.8, h: 0.5, d: 1.2 } },
    { pos: new BABYLON.Vector3(29, -14.6, 2), size: { w: 1.0, h: 0.4, d: 0.5 } },
  ];

  debrisConfigs.forEach((cfg, i) => {
    const debris = BABYLON.MeshBuilder.CreateBox(
      `debris_${i}`,
      { width: cfg.size.w, height: cfg.size.h, depth: cfg.size.d },
      scene,
    );
    debris.position = cfg.pos;
    debris.rotation.y = Math.random() * Math.PI * 2;
    debris.rotation.z = (Math.random() - 0.5) * 0.3;
    debris.material = i % 2 === 0 ? rustMat : metalMat;
    debris.checkCollisions = true;
  });
}

function createFlickeringLights(scene: BABYLON.Scene): void {
  const lightPositions = [
    SILO17_OFFSET.add(new BABYLON.Vector3(3, -10, 3)),
    SILO17_OFFSET.add(new BABYLON.Vector3(-3, -10, -3)),
    SILO17_OFFSET.add(new BABYLON.Vector3(0, -5, 0)),
  ];

  lightPositions.forEach((pos, i) => {
    const light = new BABYLON.PointLight(`flickerLight_${i}`, pos, scene);
    light.diffuse = new BABYLON.Color3(1.0, 0.8, 0.4);
    light.intensity = 0.5;
    light.range = 12;

    // Flicker effect
    let flickerTime = Math.random() * 100;
    scene.registerBeforeRender(() => {
      flickerTime += 0.05 + Math.random() * 0.02;
      const flicker = 0.2 + 0.3 * Math.abs(Math.sin(flickerTime * 3.7 + i));
      const spike = Math.random() < 0.02 ? 0.0 : 1.0;
      light.intensity = flicker * spike;
    });
  });
}

function createFixStation(
  scene: BABYLON.Scene,
  interaction: InteractionSystem,
  name: string,
  position: BABYLON.Vector3,
  mat: BABYLON.StandardMaterial,
  description: string,
): void {
  // Base box
  const station = BABYLON.MeshBuilder.CreateBox(
    name,
    { width: 1.5, height: 1.0, depth: 1.0 },
    scene,
  );
  station.position = position;
  station.material = mat;
  station.checkCollisions = true;

  // Broken indicator light
  const indicator = BABYLON.MeshBuilder.CreateSphere(
    `${name}_indicator`,
    { diameter: 0.25 },
    scene,
  );
  indicator.position = position.add(new BABYLON.Vector3(0, 0.7, 0));
  const redMat = createGlowMaterial(`${name}_red`, scene, new BABYLON.Color3(0.8, 0.1, 0.1));
  indicator.material = redMat;

  interaction.registerInteractable(name, station, InteractableType.FixStation, {
    description,
    indicator,
  });
}

function createRelic(
  scene: BABYLON.Scene,
  interaction: InteractionSystem,
  name: string,
  position: BABYLON.Vector3,
  displayName: string,
  lore: string,
): void {
  // Glowing object
  const relic = BABYLON.MeshBuilder.CreateBox(
    name,
    { width: 0.4, height: 0.5, depth: 0.3 },
    scene,
  );
  relic.position = position;
  const glowMat = createGlowMaterial(
    `${name}_glow`,
    scene,
    new BABYLON.Color3(0.8, 0.6, 0.1),
  );
  relic.material = glowMat;

  // Hover animation
  const startY = position.y;
  scene.registerBeforeRender(() => {
    if (relic.isEnabled()) {
      relic.position.y = startY + Math.sin(Date.now() / 800) * 0.15;
      relic.rotation.y += 0.01;
    }
  });

  interaction.registerInteractable(name, relic, InteractableType.Relic, {
    displayName,
    lore,
  });
}
