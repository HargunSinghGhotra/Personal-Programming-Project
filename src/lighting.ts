import * as BABYLON from "babylonjs";

export function setupLightingAndFog(scene: BABYLON.Scene): void {
  // Dark ambient
  scene.ambientColor = new BABYLON.Color3(0.05, 0.04, 0.03);
  scene.clearColor = new BABYLON.Color4(0.02, 0.015, 0.01, 1);

  // Exponential fog — deep vertical abyss feel
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.012;
  scene.fogColor = new BABYLON.Color3(0.06, 0.04, 0.02);

  // Dim hemispheric light (ambient fill)
  const hemiLight = new BABYLON.HemisphericLight(
    "hemiLight",
    new BABYLON.Vector3(0, 1, 0),
    scene,
  );
  hemiLight.intensity = 0.15;
  hemiLight.diffuse = new BABYLON.Color3(0.9, 0.7, 0.4);
  hemiLight.groundColor = new BABYLON.Color3(0.1, 0.08, 0.05);

  // Grow lights — orange/yellow point lights along the shaft
  const growLightPositions = [
    new BABYLON.Vector3(4, 3, 0),
    new BABYLON.Vector3(-4, 3, 0),
    new BABYLON.Vector3(0, 3, 4),
    new BABYLON.Vector3(0, 3, -4),
    new BABYLON.Vector3(3, -15, 3),
    new BABYLON.Vector3(-3, -15, -3),
    new BABYLON.Vector3(3, -35, -3),
    new BABYLON.Vector3(-3, -35, 3),
    new BABYLON.Vector3(2, -55, 2),
    new BABYLON.Vector3(-2, -55, -2),
  ];

  growLightPositions.forEach((pos, i) => {
    const light = new BABYLON.PointLight(`growLight${i}`, pos, scene);
    light.diffuse = new BABYLON.Color3(1.0, 0.65, 0.2);
    light.intensity = 0.6;
    light.range = 18;

    // Visible glow sphere
    const glowSphere = BABYLON.MeshBuilder.CreateSphere(
      `glowSphere${i}`,
      { diameter: 0.3 },
      scene,
    );
    glowSphere.position = pos.clone();
    const glowMat = new BABYLON.StandardMaterial(`glowMat${i}`, scene);
    glowMat.emissiveColor = new BABYLON.Color3(1.0, 0.7, 0.2);
    glowMat.disableLighting = true;
    glowSphere.material = glowMat;
  });
}
