import * as THREE from "three";
import { fit, release, studio } from "./kit";
import { pieces } from "./models";

const NIGHT = "#060607";
const FIELD = 26;

/** Where a piece sits, by its distance from the front. The rest wait out of sight. */
const path: [x: number, y: number, z: number][] = [
  [0, 0, 2],
  [2.75, 0.14, 0.9],
  [4.55, 0.2, -0.5],
  [5.8, 0.3, -2.4],
];

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const settle = (t: number) => 1 - (1 - t) ** 4;
/** Progress through one part of the entrance */
const span = (now: number, from: number, to: number) => clamp((now - from) / (to - from));

/** Rows of dots rolling like a slow sea, far behind the pieces. Nothing is drawn over the card. */
function dotField() {
  const [columns, rows] = [190, 62];
  const places = new Float32Array(columns * rows * 3);
  for (let row = 0, at = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      places[at++] = (column / (columns - 1) - 0.5) * 26;
      places[at++] = 0;
      places[at++] = -9 + (row / (rows - 1)) * 9;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(places, 3));
  const uniforms = { time: { value: 0 }, dot: { value: 1 }, card: { value: new THREE.Vector4() } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      uniform float dot;
      varying float glow;
      void main() {
        vec3 p = position;
        float wave = sin(p.x * 0.62 + time * 0.22) * 0.5 + sin(p.z * 0.9 - p.x * 0.35 + time * 0.3) * 0.42 + sin(p.x * 1.7 + p.z * 1.3) * 0.12;
        p.y = -1.55 + wave * 0.75;
        glow = smoothstep(-0.7, 0.9, wave) * smoothstep(-9.0, -6.0, p.z) * smoothstep(0.0, -2.5, p.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = dot * 1.6;
      }`,
    fragmentShader: `
      uniform vec4 card;
      varying float glow;
      void main() {
        vec2 at = gl_FragCoord.xy;
        if (at.x > card.x && at.x < card.z && at.y > card.y && at.y < card.w) discard;
        gl_FragColor = vec4(vec3(0.72, 0.73, 0.74), glow * 0.5);
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms };
}

type Options = {
  canvas: HTMLCanvasElement;
  /** The part of the hero the pieces have to themselves */
  floor: HTMLElement;
  /** The card around the front piece */
  card: HTMLElement;
  ids: string[];
  onTurn: (index: number) => void;
};

export type PieceScene = { turn: (steps: number) => void; dispose: () => void };

export async function showPieces({ canvas, floor, card, ids, onTurn }: Options, signal: AbortSignal): Promise<PieceScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.9;
  const fog = new THREE.Fog(NIGHT, 12, 19);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(FIELD, 1, 0.5, 60);

  const field = dotField();
  scene.add(field.points);

  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(-3.5, 6, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 3.4, bottom: -3.4, near: 1, far: 24 });
  key.shadow.radius = 4;
  key.shadow.normalBias = 0.03;
  scene.add(key);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const carousel: THREE.Group[] = [];
  const pointer = new THREE.Vector2();
  const lean = new THREE.Vector2();
  let position = 0;
  let target = 0;
  let dragging = false;
  let spread = 1;
  let distance = 14;
  let visible = true;
  let frame = 0;
  let clock = 0;
  let last = 0;
  // Seconds since the pieces were ready
  let opened = still.matches ? 99 : -1;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    const area = floor.getBoundingClientRect();
    const bounds = canvas.getBoundingClientRect();
    const middle = area.top - bounds.top + area.height / 2;
    const center = area.left - bounds.left + area.width / 2;
    const slope = Math.tan(THREE.MathUtils.degToRad(FIELD / 2));
    // Show 2.5 units inside the floor's height. Wide pieces reach past the card's sides
    const tall = Math.max(2.5 * (height / area.height), (1.9 * height) / area.width);
    distance = tall / 2 / slope + 1.6;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, width / 2 - center, height / 2 - middle, width, height);
    spread = clamp((slope * distance * camera.aspect) / 5.5, 0.62, 1.12);
    const ratio = renderer.getPixelRatio();
    const edge = card.getBoundingClientRect();
    field.uniforms.dot.value = ratio;
    field.uniforms.card.value.set(edge.left - bounds.left, bounds.bottom - edge.bottom, edge.right - bounds.left, bounds.bottom - edge.top).multiplyScalar(ratio);
    fog.near = distance - 2;
    fog.far = distance + 5.2;
    draw();
  };

  const arrange = () => {
    const count = carousel.length;
    // Two stand on each side of the front one. The rest change sides out of sight
    const back = Math.min(count / 2, path.length - 1);
    const arrive = opened < 0 ? 0 : opened;
    carousel.forEach((piece, index) => {
      let away = (((index - position) % count) + count) % count;
      if (away > count / 2) away -= count;
      const far = Math.min(Math.abs(away), path.length - 1);
      const step = Math.min(Math.floor(far), path.length - 2);
      const t = smooth(far - step);
      const side = Math.sign(away);
      const [from, to] = [path[step], path[step + 1]];
      const order = far * 0.12;
      const out = settle(span(arrive, order, 1.3 + order));
      const x = (from[0] + (to[0] - from[0]) * t) * side * spread;
      const y = from[1] + (to[1] - from[1]) * t;
      const z = from[2] + (to[2] - from[2]) * t;
      const float = still.matches ? 0 : Math.sin(clock * 0.9 + index * 1.7) * 0.035;
      piece.visible = out > 0.001 && far < back - 0.02;
      piece.position.set(x * out, y * out + float, -4.6 + (z + 4.6) * out);
      piece.scale.setScalar((0.5 + 0.5 * out) * (1 - 0.22 * smooth(Math.min(far, 1))) * Math.max(0.001, 1 - smooth(clamp((far - back + 0.5) * 2))));
      const front = clamp(1 - far);
      const sway = still.matches ? 0 : Math.sin(clock * 0.55) * 0.2 * front;
      piece.rotation.set(-lean.y * 0.12 * front, -clamp(away, -2, 2) * 0.24 + sway + lean.x * 0.3 * front + (1 - out) * 1.6, 0);
    });
  };

  const draw = () => {
    const arrive = opened < 0 ? 0 : opened;
    arrange();
    field.uniforms.time.value = still.matches ? 0 : clock;
    camera.position.set(lean.x * 0.4, 0.35 + lean.y * 0.18, distance + (1 - settle(span(arrive, 0, 1.8))) * 0.8);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += delta;
    if (opened >= 0) opened += delta;
    const ease = 1 - Math.exp(-delta * (still.matches ? 60 : 6.5));
    if (!dragging) position += (target - position) * ease;
    lean.lerp(pointer, 1 - Math.exp(-delta * 4));
    draw();
    const moving = Math.abs(target - position) > 0.0005 || dragging;
    frame = visible && (!still.matches || moving) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame || signal.aborted) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const wrap = (index: number) => ((index % ids.length) + ids.length) % ids.length;
  const goTo = (next: number) => {
    target = next;
    onTurn(wrap(Math.round(next)));
    wake();
  };

  const listen = { signal } as const;
  let start = { x: 0, at: 0, moved: 0 };
  let speed = 0;
  let before = { x: 0, time: 0 };
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !carousel.length) return;
    dragging = true;
    start = { x: event.clientX, at: position, moved: 0 };
    before = { x: event.clientX, time: event.timeStamp };
    speed = 0;
    canvas.setPointerCapture(event.pointerId);
    wake();
  }, listen);
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse" && !still.matches) {
      pointer.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    }
    if (!dragging) return;
    const reach = canvas.clientWidth * (canvas.clientWidth < 640 ? 0.5 : 0.22);
    start.moved = Math.max(start.moved, Math.abs(event.clientX - start.x));
    position = start.at - (event.clientX - start.x) / reach;
    const time = Math.max(1, event.timeStamp - before.time);
    speed = speed * 0.6 - ((event.clientX - before.x) / reach / time) * 0.4;
    before = { x: event.clientX, time: event.timeStamp };
  }, listen);
  const caster = new THREE.Raycaster();
  const drop = (event: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (start.moved > 6) return goTo(Math.round(position + clamp(speed * 160, -2, 2)));
    // A tap on a piece brings it to the front
    if (event.type === "pointercancel") return goTo(Math.round(position));
    const bounds = canvas.getBoundingClientRect();
    caster.setFromCamera(new THREE.Vector2(((event.clientX - bounds.left) / bounds.width) * 2 - 1, 1 - ((event.clientY - bounds.top) / bounds.height) * 2), camera);
    const [hit] = caster.intersectObjects(carousel.filter((piece) => piece.visible), true);
    const index = hit ? carousel.findIndex((piece) => piece.getObjectById(hit.object.id)) : -1;
    if (index < 0) return goTo(Math.round(target));
    let away = wrap(index - Math.round(target));
    if (away > ids.length / 2) away -= ids.length;
    goTo(Math.round(target) + away);
  };
  window.addEventListener("pointerup", drop, listen);
  window.addEventListener("pointercancel", drop, listen);
  still.addEventListener("change", () => {
    opened = 99;
    pointer.set(0, 0);
    wake();
  }, listen);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  sizes.observe(floor);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  view.observe(canvas);

  const dispose = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    visible = false;
    sizes.disconnect();
    view.disconnect();
    release(scene);
    scene.environment?.dispose();
    renderer.dispose();
  };
  signal.addEventListener("abort", dispose, { once: true });

  // One piece per frame, so the page stays responsive while they are made
  for (const id of ids) {
    await new Promise((next) => setTimeout(next));
    if (signal.aborted) break;
    const piece = fit(pieces[id](), 2.05, 2.15);
    piece.visible = false;
    carousel.push(piece);
    scene.add(piece);
  }
  if (!signal.aborted) {
    for (const piece of carousel) piece.visible = true;
    await renderer.compileAsync(scene, camera).catch(() => undefined);
    if (opened < 0) opened = 0;
    wake();
  }
  return { turn: (steps) => goTo(Math.round(target) + steps), dispose };
}
