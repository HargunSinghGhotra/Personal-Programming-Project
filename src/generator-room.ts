import * as BABYLON from "babylonjs";
import {
  createConcreteMaterial,
  createMetalMaterial,
  createRustMaterial,
  createGlowMaterial,
} from "./materials";
import { InteractionSystem } from "./interaction";

const GENERATOR_Y = -72;

export function createGeneratorRoom(
  scene: BABYLON.Scene,
  interaction: InteractionSystem,
): void {
  const concreteMat = createConcreteMaterial("genConcrete", scene);
  const metalMat = createMetalMaterial("genMetal", scene);
  const rustMat = createRustMaterial("genRust", scene);

  // Wider chamber at the bottom
  const chamber = BABYLON.MeshBuilder.CreateCylinder(
    "generatorChamber",
    {
      height: 16,
      diameter: 20,
      tessellation: 32,
      sideOrientation: BABYLON.Mesh.BACKSIDE,
    },
    scene,
  );
  chamber.position.y = GENERATOR_Y;
  chamber.material = concreteMat;
  chamber.checkCollisions = true;

  // Floor
  const floor = BABYLON.MeshBuilder.CreateDisc(
    "genFloor",
    { radius: 9.8, tessellation: 32 },
    scene,
  );
  floor.rotation.x = Math.PI / 2;
  floor.position.y = GENERATOR_Y - 8;
  floor.material = concreteMat;
  floor.checkCollisions = true;

  // Main turbine body
  const turbineBody = BABYLON.MeshBuilder.CreateCylinder(
    "turbineBody",
    { height: 6, diameter: 5, tessellation: 24 },
    scene,
  );
  turbineBody.position.y = GENERATOR_Y - 4;
  turbineBody.material = metalMat;
  turbineBody.checkCollisions = true;

  // Turbine blades (rotating)
  const bladeParent = new BABYLON.TransformNode("bladeParent", scene);
  bladeParent.position.y = GENERATOR_Y - 1;

  for (let i = 0; i < 6; i++) {
    const blade = BABYLON.MeshBuilder.CreateBox(
      `blade_${i}`,
      { width: 4, height: 0.15, depth: 0.6 },
      scene,
    );
    blade.rotation.y = (i / 6) * Math.PI * 2;
    blade.parent = bladeParent;
    blade.material = rustMat;
  }

  // Turbine top cap
  const turbineCap = BABYLON.MeshBuilder.CreateCylinder(
    "turbineCap",
    { height: 0.5, diameter: 6, tessellation: 24 },
    scene,
  );
  turbineCap.position.y = GENERATOR_Y + 0.5;
  turbineCap.material = metalMat;

  // Pipe network
  createPipes(scene, metalMat, rustMat);

  // Valves — interactive
  createValve(scene, interaction, "valve1", new BABYLON.Vector3(3, GENERATOR_Y - 3, 5), rustMat);
  createValve(scene, interaction, "valve2", new BABYLON.Vector3(-3, GENERATOR_Y - 3, 5), rustMat);
  createValve(scene, interaction, "valve3", new BABYLON.Vector3(0, GENERATOR_Y - 3, -5), rustMat);

  // Status light (off initially, turns green when generator starts)
  const statusLight = BABYLON.MeshBuilder.CreateSphere(
    "generatorStatus",
    { diameter: 0.6 },
    scene,
  );
  statusLight.position = new BABYLON.Vector3(0, GENERATOR_Y + 3, 0);
  const offMat = createGlowMaterial("statusOff", scene, new BABYLON.Color3(0.3, 0, 0));
  statusLight.material = offMat;

  // Store reference for interaction system
  interaction.registerGeneratorParts(bladeParent, statusLight);

  // Animate turbine spin (starts slow, speeds up as pressure builds)
  scene.registerBeforeRender(() => {
    const speed = interaction.getTurbineSpeed();
    bladeParent.rotation.y += speed;
  });
}

function createPipes(
  scene: BABYLON.Scene,
  metalMat: BABYLON.StandardMaterial,
  rustMat: BABYLON.StandardMaterial,
): void {
  const pipeConfigs = [
    { pos: new BABYLON.Vector3(5, GENERATOR_Y - 2, 0), rot: 0, len: 10 },
    { pos: new BABYLON.Vector3(-5, GENERATOR_Y - 2, 0), rot: 0, len: 10 },
    { pos: new BABYLON.Vector3(0, GENERATOR_Y - 2, 5), rot: Math.PI / 2, len: 8 },
    { pos: new BABYLON.Vector3(0, GENERATOR_Y - 2, -5), rot: Math.PI / 2, len: 8 },
    { pos: new BABYLON.Vector3(3, GENERATOR_Y + 2, 3), rot: Math.PI / 4, len: 6 },
    { pos: new BABYLON.Vector3(-3, GENERATOR_Y + 2, -3), rot: -Math.PI / 4, len: 6 },
  ];

  pipeConfigs.forEach((cfg, i) => {
    const pipe = BABYLON.MeshBuilder.CreateCylinder(
      `pipe_${i}`,
      { height: cfg.len, diameter: 0.5, tessellation: 12 },
      scene,
    );
    pipe.position = cfg.pos;
    pipe.rotation.z = Math.PI / 2;
    pipe.rotation.y = cfg.rot;
    pipe.material = i % 2 === 0 ? metalMat : rustMat;
    pipe.checkCollisions = true;
  });
}

function createValve(
  scene: BABYLON.Scene,
  interaction: InteractionSystem,
  name: string,
  position: BABYLON.Vector3,
  mat: BABYLON.StandardMaterial,
): void {
  // Valve wheel
  const wheel = BABYLON.MeshBuilder.CreateTorus(
    name,
    { diameter: 1.0, thickness: 0.12, tessellation: 16 },
    scene,
  );
  wheel.position = position;
  wheel.rotation.x = Math.PI / 2;
  wheel.material = mat;

  // Valve handle spokes
  for (let i = 0; i < 4; i++) {
    const spoke = BABYLON.MeshBuilder.CreateBox(
      `${name}_spoke_${i}`,
      { width: 0.8, height: 0.06, depth: 0.06 },
      scene,
    );
    spoke.rotation.y = (i / 4) * Math.PI;
    spoke.parent = wheel;
    spoke.material = mat;
  }

  // Valve stem
  const stem = BABYLON.MeshBuilder.CreateCylinder(
    `${name}_stem`,
    { height: 0.5, diameter: 0.15, tessellation: 8 },
    scene,
  );
  stem.position = position.clone();
  stem.position.z += 0.3;
  stem.rotation.x = Math.PI / 2;
  stem.material = mat;

  interaction.registerValve(name, wheel);
}
