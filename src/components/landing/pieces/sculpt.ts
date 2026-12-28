import * as THREE from "three";

/** Soft, molded shapes. A field gives the distance to a surface: below zero is inside. */

export type Field = (x: number, y: number, z: number) => number;
type Spot = [number, number, number];

const { abs, max, min, sqrt } = Math;

export function oval(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  const near = sqrt((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2);
  const slope = sqrt((x / rx ** 2) ** 2 + (y / ry ** 2) ** 2 + (z / rz ** 2) ** 2);
  return slope < 1e-6 ? -min(rx, ry, rz) : (near * (near - 1)) / slope;
}

export function block(x: number, y: number, z: number, hx: number, hy: number, hz: number, r: number) {
  const [a, b, c] = [abs(x) - hx + r, abs(y) - hy + r, abs(z) - hz + r];
  return sqrt(max(a, 0) ** 2 + max(b, 0) ** 2 + max(c, 0) ** 2) + min(max(a, b, c), 0) - r;
}

/** A limb from one point to another, changing thickness on the way */
export function limb(x: number, y: number, z: number, from: Spot, to: Spot, r: number, end = r) {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const [px, py, pz] = [x - from[0], y - from[1], z - from[2]];
  const t = min(1, max(0, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
  return sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2 + (pz - dz * t) ** 2) - r - (end - r) * t;
}

/** Blend two shapes together. A larger `soft` melts the seam further. */
export function join(a: number, b: number, soft: number) {
  const h = max(soft - abs(a - b), 0) / soft;
  return min(a, b) - (h * h * soft) / 4;
}
/** Keep only where two shapes overlap */
export const meet = (a: number, b: number, soft: number) => -join(-a, -b, soft);
/** Take the second shape out of the first */
export const carve = (a: number, b: number, soft: number) => -join(-a, b, soft);

const slope = (field: Field, x: number, y: number, z: number, e: number, out: THREE.Vector3) =>
  out.set(field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)).divideScalar(2 * e);

/** Turn a field into a mesh. */
export function sculpt(field: Field, low: Spot, high: Spot, cell: number) {
  const STEP = 4;
  const count = low.map((from, i) => Math.ceil((high[i] - from) / cell / STEP) * STEP);
  const [nx, ny, nz] = count.map((n) => n + 1);
  const value = new Float32Array(nx * ny * nz);
  const at = (i: number, j: number, k: number) => (i * ny + j) * nz + k;
  // Skip blocks that are nowhere near the surface
  const reach = STEP * cell * 1.6;
  for (let i = 0; i < nx; i += STEP) for (let j = 0; j < ny; j += STEP) for (let k = 0; k < nz; k += STEP) {
    const middle = field(low[0] + (i + 1.5) * cell, low[1] + (j + 1.5) * cell, low[2] + (k + 1.5) * cell);
    const far = abs(middle) > reach;
    for (let a = i; a < min(i + STEP, nx); a++) for (let b = j; b < min(j + STEP, ny); b++) for (let c = k; c < min(k + STEP, nz); c++) {
      value[at(a, b, c)] = far ? middle : field(low[0] + a * cell, low[1] + b * cell, low[2] + c * cell);
    }
  }

  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const corner = new Int32Array(value.length).fill(-1);
  const n = new THREE.Vector3();
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    let [sx, sy, sz, hits] = [0, 0, 0, 0];
    const edge = (a: Spot, b: Spot) => {
      const [p, q] = [value[at(i + a[0], j + a[1], k + a[2])], value[at(i + b[0], j + b[1], k + b[2])]];
      if (p < 0 === q < 0) return;
      const t = p / (p - q);
      sx += a[0] + (b[0] - a[0]) * t;
      sy += a[1] + (b[1] - a[1]) * t;
      sz += a[2] + (b[2] - a[2]) * t;
      hits++;
    };
    const first = value[at(i, j, k)] < 0;
    if (
      first === value[at(i + 1, j, k)] < 0 && first === value[at(i, j + 1, k)] < 0 && first === value[at(i, j, k + 1)] < 0 &&
      first === value[at(i + 1, j + 1, k)] < 0 && first === value[at(i + 1, j, k + 1)] < 0 && first === value[at(i, j + 1, k + 1)] < 0 &&
      first === value[at(i + 1, j + 1, k + 1)] < 0
    ) continue;
    for (const [a, b] of edges) edge(a, b);
    let [x, y, z] = [low[0] + (i + sx / hits) * cell, low[1] + (j + sy / hits) * cell, low[2] + (k + sz / hits) * cell];
    // Pull the point onto the true surface
    slope(field, x, y, z, cell * 0.4, n);
    const off = max(-cell * 0.5, min(cell * 0.5, field(x, y, z) / max(0.3, n.lengthSq())));
    [x, y, z] = [x - n.x * off, y - n.y * off, z - n.z * off];
    slope(field, x, y, z, cell * 0.6, n).normalize();
    corner[at(i, j, k)] = position.length / 3;
    position.push(x, y, z);
    normal.push(n.x, n.y, n.z);
  }
  const quad = (inside: boolean, a: number, b: number, c: number, d: number) => {
    if (inside) index.push(a, b, c, a, c, d);
    else index.push(a, c, b, a, d, c);
  };
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
    const here = value[at(i, j, k)] < 0;
    if (here !== value[at(i + 1, j, k)] < 0) quad(here, corner[at(i, j - 1, k - 1)], corner[at(i, j, k - 1)], corner[at(i, j, k)], corner[at(i, j - 1, k)]);
    if (here !== value[at(i, j + 1, k)] < 0) quad(here, corner[at(i - 1, j, k - 1)], corner[at(i - 1, j, k)], corner[at(i, j, k)], corner[at(i, j, k - 1)]);
    if (here !== value[at(i, j, k + 1)] < 0) quad(here, corner[at(i - 1, j - 1, k)], corner[at(i, j - 1, k)], corner[at(i, j, k)], corner[at(i - 1, j, k)]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return geometry;
}

const edges = [0, 1, 2].flatMap((axis) =>
  [[0, 0], [0, 1], [1, 0], [1, 1]].map(([u, v]) => {
    const from: Spot = [0, 0, 0];
    from[(axis + 1) % 3] = u;
    from[(axis + 2) % 3] = v;
    const to: Spot = [...from];
    to[axis] = 1;
    return [from, to];
  }),
);

/** The closest point on a surface, moved out by `lift` */
export function onto(field: Field, near: Spot | THREE.Vector3, lift = 0, normal = new THREE.Vector3()) {
  const point = Array.isArray(near) ? new THREE.Vector3(...near) : near.clone();
  for (let i = 0; i < 12; i++) {
    slope(field, point.x, point.y, point.z, 0.004, normal);
    point.addScaledVector(normal, -field(point.x, point.y, point.z) / max(0.3, normal.lengthSq()));
  }
  normal.normalize();
  return point.addScaledVector(normal, lift);
}

/** A painted dot that wraps around the surface it sits on. */
export function dot(field: Field, near: Spot, r: number, lift = 0.004, sides = 40) {
  const RINGS = max(2, Math.ceil(r / 0.025));
  const up = new THREE.Vector3();
  const middle = onto(field, near, 0, up);
  const across = new THREE.Vector3(abs(up.y) > 0.9 ? 1 : 0, abs(up.y) > 0.9 ? 0 : 1, 0).cross(up).normalize();
  const along = up.clone().cross(across);
  const position = [...middle.clone().addScaledVector(up, lift).toArray()];
  const normals = [...up.toArray()];
  const index: number[] = [];
  const n = new THREE.Vector3();
  for (let s = 0; s < sides; s++) {
    const a = (s / sides) * Math.PI * 2;
    const way = across.clone().multiplyScalar(Math.cos(a)).addScaledVector(along, Math.sin(a));
    let point = middle.clone();
    n.copy(up);
    for (let ring = 1; ring <= RINGS; ring++) {
      way.addScaledVector(n, -way.dot(n)).normalize();
      point = onto(field, point.addScaledVector(way, r / RINGS), 0, n);
      position.push(...point.clone().addScaledVector(n, lift).toArray());
      normals.push(...n.toArray());
      const [here, next] = [1 + s * RINGS + ring - 1, 1 + ((s + 1) % sides) * RINGS + ring - 1];
      if (ring === 1) index.push(0, here, next);
      else index.push(here - 1, here, next, here - 1, next, next - 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(index);
  return geometry;
}
