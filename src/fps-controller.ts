import * as BABYLON from "babylonjs";

export function setupFPSController(
  scene: BABYLON.Scene,
  canvas: HTMLCanvasElement,
): BABYLON.UniversalCamera {
  const camera = new BABYLON.UniversalCamera(
    "playerCamera",
    new BABYLON.Vector3(0, 2, -8),
    scene,
  );
  camera.setTarget(BABYLON.Vector3.Zero());
  camera.attachControl(canvas, true);

  // FPS-style controls
  camera.keysUp = [87]; // W
  camera.keysDown = [83]; // S
  camera.keysLeft = [65]; // A
  camera.keysRight = [68]; // D
  camera.speed = 0.5;
  camera.angularSensibility = 3000;
  camera.inertia = 0.7;

  // Collisions
  camera.checkCollisions = true;
  camera.applyGravity = true;
  camera.ellipsoid = new BABYLON.Vector3(0.5, 0.9, 0.5);
  camera.minZ = 0.1;

  // Lock pointer on click
  canvas.addEventListener("click", () => {
    canvas.requestPointerLock();
  });

  return camera;
}
