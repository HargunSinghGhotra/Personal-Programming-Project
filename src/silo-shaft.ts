import * as BABYLON from "babylonjs";
import { createConcreteMaterial, createMetalMaterial } from "./materials";

const SILO_RADIUS = 12;
const SILO_HEIGHT = 80;
const LEVELS = 8;
const LEVEL_HEIGHT = SILO_HEIGHT / LEVELS;
const STAIR_STEPS_PER_REVOLUTION = 32;
const STAIR_REVOLUTIONS_PER_LEVEL = 1.0;

export function createSiloShaft(scene: BABYLON.Scene): void {
  const concreteMat = createConcreteMaterial("siloWall", scene);
  const metalMat = createMetalMaterial("siloMetal", scene);
  const floorMat = createConcreteMaterial(
    "siloFloor",
    scene,
    new BABYLON.Color3(0.28, 0.26, 0.24),
  );

  // Outer cylinder wall (inverted normals so we see inside)
  const outerWall = BABYLON.MeshBuilder.CreateCylinder(
    "siloOuterWall",
    {
      height: SILO_HEIGHT,
      diameter: SILO_RADIUS * 2,
      tessellation: 48,
      sideOrientation: BABYLON.Mesh.BACKSIDE,
    },
    scene,
  );
  outerWall.position.y = -SILO_HEIGHT / 2 + LEVEL_HEIGHT / 2;
  outerWall.material = concreteMat;
  outerWall.checkCollisions = true;

  // Central column (inner pillar)
  const centralColumn = BABYLON.MeshBuilder.CreateCylinder(
    "centralColumn",
    {
      height: SILO_HEIGHT,
      diameter: 3,
      tessellation: 24,
    },
    scene,
  );
  centralColumn.position.y = -SILO_HEIGHT / 2 + LEVEL_HEIGHT / 2;
  centralColumn.material = concreteMat;
  centralColumn.checkCollisions = true;

  // Build levels with ring-shaped floors and spiral stairs
  for (let level = 0; level < LEVELS; level++) {
    const baseY = -level * LEVEL_HEIGHT;
    createLevelFloor(scene, baseY, level, floorMat);
    createSpiralStairs(scene, baseY, level, metalMat);
    createRailing(scene, baseY, level, metalMat);
  }

  // Bottom floor (solid)
  const bottomFloor = BABYLON.MeshBuilder.CreateDisc(
    "bottomFloor",
    { radius: SILO_RADIUS - 0.1, tessellation: 48 },
    scene,
  );
  bottomFloor.rotation.x = Math.PI / 2;
  bottomFloor.position.y = -SILO_HEIGHT + LEVEL_HEIGHT / 2;
  bottomFloor.material = floorMat;
  bottomFloor.checkCollisions = true;

  // Top ceiling
  const topCeiling = BABYLON.MeshBuilder.CreateDisc(
    "topCeiling",
    { radius: SILO_RADIUS - 0.1, tessellation: 48 },
    scene,
  );
  topCeiling.rotation.x = -Math.PI / 2;
  topCeiling.position.y = LEVEL_HEIGHT / 2;
  topCeiling.material = concreteMat;
}

function createLevelFloor(
  scene: BABYLON.Scene,
  baseY: number,
  level: number,
  mat: BABYLON.StandardMaterial,
): void {
  // Ring-shaped floor with a gap for the stairwell
  const innerR = 2.0;
  const outerR = SILO_RADIUS - 0.5;
  const segments = 48;
  const gapStart = (level * 2 * Math.PI) / LEVELS;
  const gapEnd = gapStart + Math.PI / 3;

  for (let i = 0; i < segments; i++) {
    const angle1 = (i / segments) * Math.PI * 2;
    const angle2 = ((i + 1) / segments) * Math.PI * 2;

    // Skip gap for stairwell opening
    if (angle1 >= gapStart && angle1 <= gapEnd) continue;

    const positions = [
      Math.cos(angle1) * innerR, baseY, Math.sin(angle1) * innerR,
      Math.cos(angle1) * outerR, baseY, Math.sin(angle1) * outerR,
      Math.cos(angle2) * outerR, baseY, Math.sin(angle2) * outerR,
      Math.cos(angle2) * innerR, baseY, Math.sin(angle2) * innerR,
    ];

    const indices = [0, 1, 2, 0, 2, 3];
    const normals = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];

    const floorSeg = new BABYLON.Mesh(`floor_${level}_${i}`, scene);
    const vertexData = new BABYLON.VertexData();
    vertexData.positions = positions;
    vertexData.indices = indices;
    vertexData.normals = normals;
    vertexData.applyToMesh(floorSeg);

    floorSeg.material = mat;
    floorSeg.checkCollisions = true;
  }
}

function createSpiralStairs(
  scene: BABYLON.Scene,
  baseY: number,
  level: number,
  mat: BABYLON.StandardMaterial,
): void {
  const stairRadius = 5;
  const totalSteps =
    STAIR_STEPS_PER_REVOLUTION * STAIR_REVOLUTIONS_PER_LEVEL;
  const angleOffset = (level * 2 * Math.PI) / LEVELS;

  for (let step = 0; step < totalSteps; step++) {
    const angle =
      angleOffset +
      (step / totalSteps) * STAIR_REVOLUTIONS_PER_LEVEL * Math.PI * 2;
    const y = baseY - (step / totalSteps) * LEVEL_HEIGHT;

    const stairStep = BABYLON.MeshBuilder.CreateBox(
      `stair_${level}_${step}`,
      { width: 2.0, height: 0.2, depth: 0.8 },
      scene,
    );
    stairStep.position.x = Math.cos(angle) * stairRadius;
    stairStep.position.y = y;
    stairStep.position.z = Math.sin(angle) * stairRadius;
    stairStep.rotation.y = -angle + Math.PI / 2;
    stairStep.material = mat;
    stairStep.checkCollisions = true;
  }
}

function createRailing(
  scene: BABYLON.Scene,
  baseY: number,
  _level: number,
  mat: BABYLON.StandardMaterial,
): void {
  const railRadius = SILO_RADIUS - 0.8;
  const posts = 24;

  for (let i = 0; i < posts; i++) {
    const angle = (i / posts) * Math.PI * 2;

    // Vertical post
    const post = BABYLON.MeshBuilder.CreateCylinder(
      `railPost_${_level}_${i}`,
      { height: 1.2, diameter: 0.08, tessellation: 8 },
      scene,
    );
    post.position.x = Math.cos(angle) * railRadius;
    post.position.y = baseY + 0.6;
    post.position.z = Math.sin(angle) * railRadius;
    post.material = mat;

    // Top rail bar
    if (i < posts - 1) {
      const nextAngle = ((i + 1) / posts) * Math.PI * 2;
      const midAngle = (angle + nextAngle) / 2;
      const dx = Math.cos(nextAngle) * railRadius - Math.cos(angle) * railRadius;
      const dz = Math.sin(nextAngle) * railRadius - Math.sin(angle) * railRadius;
      const len = Math.sqrt(dx * dx + dz * dz);

      const rail = BABYLON.MeshBuilder.CreateBox(
        `rail_${_level}_${i}`,
        { width: len, height: 0.05, depth: 0.05 },
        scene,
      );
      rail.position.x = Math.cos(midAngle) * railRadius;
      rail.position.y = baseY + 1.15;
      rail.position.z = Math.sin(midAngle) * railRadius;
      rail.rotation.y = -midAngle + Math.PI / 2;
      rail.material = mat;
    }
  }
}
