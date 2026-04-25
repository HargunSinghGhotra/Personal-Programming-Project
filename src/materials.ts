import * as BABYLON from "babylonjs";

export function createConcreteMaterial(
  name: string,
  scene: BABYLON.Scene,
  color?: BABYLON.Color3,
): BABYLON.StandardMaterial {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = color ?? new BABYLON.Color3(0.35, 0.33, 0.3);
  mat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
  mat.roughness = 1;
  return mat;
}

export function createMetalMaterial(
  name: string,
  scene: BABYLON.Scene,
  color?: BABYLON.Color3,
): BABYLON.StandardMaterial {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = color ?? new BABYLON.Color3(0.25, 0.25, 0.28);
  mat.specularColor = new BABYLON.Color3(0.4, 0.4, 0.4);
  mat.specularPower = 32;
  return mat;
}

export function createRustMaterial(
  name: string,
  scene: BABYLON.Scene,
): BABYLON.StandardMaterial {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = new BABYLON.Color3(0.45, 0.25, 0.12);
  mat.specularColor = new BABYLON.Color3(0.1, 0.05, 0.02);
  mat.roughness = 1;
  return mat;
}

export function createGlowMaterial(
  name: string,
  scene: BABYLON.Scene,
  color: BABYLON.Color3,
): BABYLON.StandardMaterial {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.emissiveColor = color;
  mat.disableLighting = true;
  return mat;
}
