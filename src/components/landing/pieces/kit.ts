import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Shared materials and shapes for the landing page's 3D pieces. */

type Look = THREE.MeshPhysicalMaterialParameters;

export const INK = "#34353b";

/** Every piece is made of these: molded satin plastic, steel, and flat print under a thin coat. */
export const satin = (color: THREE.ColorRepresentation, look: Look = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, ...look });
export const steel = (color: THREE.ColorRepresentation, roughness = 0.28) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness });
export const printed = (map: THREE.Texture, look: Look = {}) => satin("#ffffff", { map, ...look });
export const clear = (look: Look = {}) =>
  new THREE.MeshPhysicalMaterial({
    color: "#ffffff", transparent: true, opacity: 0.13, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, depthWrite: false, ...look,
  });

export type Place = {
  at?: [number, number, number];
  turn?: [number, number, number];
  size?: number | [number, number, number];
};

export function place<T extends THREE.Object3D>(object: T, { at, turn, size }: Place = {}) {
  if (at) object.position.set(...at);
  if (turn) object.rotation.set(...turn);
  if (typeof size === "number") object.scale.setScalar(size);
  else if (size) object.scale.set(...size);
  return object;
}

export function mesh(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], where?: Place) {
  const result = new THREE.Mesh(geometry, material);
  const see = !Array.isArray(material) && material.transparent;
  result.castShadow = !see;
  result.receiveShadow = !see;
  return place(result, where);
}

export const group = (...parts: THREE.Object3D[]) => {
  const result = new THREE.Group();
  for (const part of parts) result.add(part);
  return result;
};

export const box = (w: number, h: number, d: number, r = 0.04, segments = 3) =>
  new RoundedBoxGeometry(w, h, d, segments, Math.min(r, w / 2, h / 2, d / 2));
export const rod = (top: number, bottom: number, h: number, sides = 40) => new THREE.CylinderGeometry(top, bottom, h, sides);
export const tube = (points: THREE.Vector3[], r: number, segments = 40, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), segments, r, 10, closed);

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.02, segments = 3) {
  return new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: segments, curveSegments: 28,
  }).translate(0, 0, -depth / 2);
}

export function outline(points: [number, number][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  return shape;
}

/** A printed or engraved surface, drawn in code. */
export function print(w: number, h: number, draw: (ink: CanvasRenderingContext2D) => void, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Repeatable noise, so every visit builds the same objects. */
export function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Large softboxes, for the long clean reflections of a product shoot. */
export function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0.09, 0.09, 0.093);
  const light = (w: number, h: number, power: number, at: [number, number, number]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }),
    );
    panel.position.set(...at);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  };
  light(9, 5, 7, [0, 8, 4]);
  light(2.2, 9, 8, [-8, 1.5, 3.5]);
  light(1.4, 9, 5, [8, 1, 2]);
  light(7, 5, 1.7, [2.5, 2, 9]);
  light(12, 2, 0.5, [0, -7, 2]);
  light(3, 6, 2, [5, 3, -8]);
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.03);
  generator.dispose();
  room.traverse((part) => {
    if (part instanceof THREE.Mesh) {
      part.geometry.dispose();
      part.material.dispose();
    }
  });
  return texture;
}

/** Center the piece and fit it to a common size, so everything carries the same weight. */
export function fit(object: THREE.Object3D, height: number, width = height * 1.15) {
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const scale = Math.min(height / size.y, width / size.x);
  object.position.sub(bounds.getCenter(new THREE.Vector3())).multiplyScalar(scale);
  object.scale.multiplyScalar(scale);
  return new THREE.Group().add(object);
}

export function release(root: THREE.Object3D) {
  root.traverse((part) => {
    if (!(part instanceof THREE.Mesh || part instanceof THREE.Points)) return;
    part.geometry.dispose();
    for (const material of [part.material].flat() as THREE.MeshPhysicalMaterial[]) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
  });
}
