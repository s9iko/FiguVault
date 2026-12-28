import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { box, clear, dice, extrude, group, INK, mesh, outline, place, print, printed, rod, satin, steel, tube } from "./kit";
import { block, carve, dot, join, limb, meet, onto, oval, sculpt, type Field } from "./sculpt";

/**
 * One object for each kind of collection, all molded from the same satin plastic, steel and print.
 * The shapes are familiar, the names, logos and artwork are our own.
 */

const TAU = Math.PI * 2;
type Spot = [number, number, number];
const { abs } = Math;

/** The same parts on the left and the right */
const pair = (build: () => THREE.Object3D) => {
  const right = build();
  return group(right, place(group(right.clone()), { size: [-1, 1, 1] }));
};

/** A blank jointed body, standing ready. */
function figure() {
  const skin = satin(INK);
  const joint = satin("#17181b");
  const part = (field: Field, low: Spot, high: Spot, cell = 0.013, material = skin) => mesh(sculpt(field, low, high, cell), material);

  const head = part((x, y, z) => {
    const ax = abs(x);
    let d = oval(x, y - 2.845, z + 0.015, 0.148, 0.16, 0.178);
    d = join(d, oval(x, y - 2.74, z - 0.045, 0.108, 0.155, 0.118), 0.07);
    d = join(d, limb(x, y, z, [0, 2.8, 0.15], [0, 2.735, 0.182], 0.012, 0.017), 0.04);
    d = carve(d, oval(ax - 0.058, y - 2.795, z - 0.195, 0.05, 0.03, 0.045), 0.06);
    d = join(d, oval(ax - 0.146, y - 2.775, z + 0.02, 0.02, 0.05, 0.034), 0.012);
    return join(d, limb(x, y, z, [0, 2.7, -0.045], [0, 2.46, -0.04], 0.082, 0.09), 0.03);
  }, [-0.2, 2.42, -0.24], [0.2, 3.03, 0.24], 0.011);

  const chest = part((x, y, z) => {
    const ax = abs(x);
    let d = oval(x, y - 2.17, z + 0.01, 0.3, 0.36, 0.178);
    d = join(d, oval(x, y - 2.36, z + 0.02, 0.37, 0.14, 0.14), 0.08);
    d = join(d, oval(ax - 0.255, y - 2.17, z + 0.05, 0.075, 0.2, 0.11), 0.06);
    d = join(d, limb(ax, y, z, [0, 2.5, -0.045], [0.3, 2.41, -0.03], 0.075, 0.05), 0.06);
    d = join(d, oval(ax - 0.15, y - 2.29, z - 0.098 + ax * 0.12, 0.158, 0.115, 0.082), 0.018);
    d = carve(d, oval(ax - 0.44, y - 2.35, z, 0.125, 0.15, 0.135), 0.02);
    return meet(d, 2.1 - 1.7 * x * x - y, 0.02);
  }, [-0.4, 1.88, -0.26], [0.4, 2.62, 0.26]);

  const waist = part((x, y, z) => {
    const ax = abs(x);
    let d = oval(x, y - 1.98, z + 0.005, 0.212, 0.42, 0.135);
    for (const [at, wide] of [[2.09, 0.06], [2.0, 0.058], [1.9, 0.054]]) d = join(d, oval(ax - 0.056, y - at, z - 0.112, wide, 0.05, 0.032), 0.02);
    return meet(d, 1.78 - y, 0.01);
  }, [-0.25, 1.74, -0.2], [0.25, 2.24, 0.2], 0.012);

  const hips = part((x, y, z) => {
    const ring = (Math.sqrt((x / 0.243) ** 2 + (z / 0.17) ** 2) - 1) * 0.17;
    let d = meet(ring, abs(y - 1.745 - x * x * 0.6) - 0.085, 0.025);
    d = join(d, oval(x, y - 1.6, z - 0.01, 0.085, 0.16, 0.135), 0.06);
    return d;
  }, [-0.3, 1.4, -0.22], [0.3, 1.9, 0.22]);

  const arm = () => group(
    part((x, y, z) => join(oval(x - 0.435, y - 2.35, z, 0.118, 0.145, 0.128), oval(x - 0.46, y - 2.27, z, 0.085, 0.12, 0.1), 0.06), [0.28, 2.12, -0.18], [0.6, 2.54, 0.18]),
    part((x, y, z) => {
      let d = limb(x, y, z, [0.468, 2.25, 0], [0.51, 2.0, 0], 0.09, 0.08);
      d = join(d, oval(x - 0.48, y - 2.12, z - 0.03, 0.075, 0.1, 0.07), 0.04);
      return meet(meet(d, 2.03 + (z > 0 ? z * 0.4 : 0) - y, 0.015), y - 2.215 - (x - 0.47) * 0.5, 0.015);
    }, [0.34, 1.96, -0.14], [0.64, 2.34, 0.16]),
    mesh(rod(0.05, 0.05, 0.115, 28), joint, { at: [0.513, 1.985, 0.005], turn: [0, 0, Math.PI / 2 + 0.16] }),
    part((x, y, z) => join(oval(x - 0.513, y - 1.985, z, 0.045, 0.08, 0.05), oval(x - 0.513, y - 1.985, z + 0.03, 0.05, 0.05, 0.04), 0.03), [0.42, 1.86, -0.12], [0.6, 2.1, 0.1], 0.012, joint),
    part((x, y, z) => {
      let d = limb(x, y, z, [0.522, 1.9, 0], [0.565, 1.63, 0.045], 0.076, 0.05);
      d = join(d, oval(x - 0.54, y - 1.84, z - 0.005, 0.082, 0.13, 0.08), 0.05);
      return meet(meet(d, 1.635 - y, 0.012), y - 1.945 - z * 0.5, 0.015);
    }, [0.4, 1.58, -0.12], [0.68, 2.02, 0.16]),
    part((x, y, z) => {
      const [px, py, pz] = [x - 0.57, y - 1.5, z - 0.06];
      let d = block(px, py - 0.015, pz, 0.044, 0.062, 0.07, 0.034);
      d = join(d, limb(px, py, pz, [0, 0.06, 0], [0, 0.13, -0.008], 0.034, 0.03), 0.02);
      for (let i = 0; i < 4; i++) {
        const at = 0.052 - i * 0.034;
        d = join(d, limb(px, py, pz, [0.022, -0.042, at], [-0.034, -0.048, at], 0.021), 0.006);
        d = join(d, limb(px, py, pz, [-0.04, -0.045, at], [-0.044, 0, at], 0.018), 0.006);
      }
      return join(d, limb(px, py, pz, [0.0, 0.03, 0.07], [-0.045, -0.02, 0.07], 0.023, 0.019), 0.01);
    }, [0.48, 1.4, -0.05], [0.66, 1.68, 0.18], 0.0085),
  );

  const leg = () => group(
    part((x, y, z) => oval(x - 0.142, y - 1.555, z + 0.005, 0.128, 0.145, 0.15), [-0.02, 1.38, -0.18], [0.3, 1.74, 0.18]),
    part((x, y, z) => {
      let d = limb(x, y, z, [0.165, 1.47, 0], [0.235, 0.98, 0.005], 0.14, 0.085);
      d = join(d, oval(x - 0.2, y - 1.27, z - 0.045, 0.115, 0.24, 0.1), 0.06);
      d = join(d, oval(x - 0.175, y - 1.05, z - 0.04, 0.045, 0.09, 0.06), 0.03);
      d = join(d, oval(x - 0.275, y - 1.09, z - 0.035, 0.042, 0.12, 0.06), 0.03);
      return meet(meet(d, 0.955 + abs(x - 0.235) * 0.5 - y, 0.015), y - 1.505 - (x - 0.165) * 0.55, 0.015);
    }, [-0.02, 0.9, -0.2], [0.38, 1.64, 0.22]),
    part((x, y, z) => join(oval(x - 0.238, y - 0.915, z - 0.012, 0.074, 0.105, 0.088), oval(x - 0.238, y - 0.93, z - 0.07, 0.05, 0.07, 0.04), 0.03), [0.13, 0.78, -0.12], [0.35, 1.05, 0.15], 0.012),
    part((x, y, z) => {
      let d = limb(x, y, z, [0.24, 0.84, 0.0], [0.272, 0.32, -0.005], 0.082, 0.052);
      d = join(d, oval(x - 0.245, y - 0.68, z + 0.045, 0.086, 0.19, 0.08), 0.05);
      return meet(meet(d, 0.32 - y, 0.012), y - 0.865 + z * 0.35, 0.015);
    }, [0.1, 0.26, -0.18], [0.4, 0.96, 0.16]),
    mesh(new THREE.SphereGeometry(0.047, 24, 18), joint, { at: [0.274, 0.29, -0.005] }),
    place(group(
      part((x, y, z) => {
        let d = limb(x, y, z, [0, 0.12, -0.05], [0.012, 0.075, 0.2], 0.085, 0.078);
        d = join(d, limb(x, y, z, [0, 0.13, -0.045], [0, 0.23, -0.035], 0.08, 0.07), 0.05);
        return meet(meet(d, 0.042 - y, 0.008), y - 0.25 - z * 0.3, 0.015);
      }, [-0.13, 0, -0.18], [0.15, 0.32, 0.33], 0.011),
      part((x, y, z) => meet(limb(x, 0, z, [0, 0, -0.05], [0.012, 0, 0.2], 0.092, 0.09), abs(y - 0.022) - 0.022, 0.012), [-0.14, -0.03, -0.19], [0.15, 0.08, 0.34], 0.011, joint),
    ), { at: [0.276, 0, 0], turn: [0, 0.22, 0] }),
  );

  return place(group(
    place(group(head), { turn: [0, 0.08, 0] }),
    chest, waist, hips, pair(() => place(arm(), { at: [-0.022, 0, 0] })), pair(leg),
  ), { turn: [0, -0.38, 0] });
}

/** A painted fox in a felt hat, sealed in a graded slab. */
function card() {
  const [W, H] = [660, 924];
  // Block in the picture first, then paint over it with short strokes
  const sketch = document.createElement("canvas");
  sketch.width = W;
  sketch.height = H;
  const under = sketch.getContext("2d", { willReadFrequently: true })!;
  const shape = (color: string, path: () => void) => {
    under.fillStyle = color;
    under.beginPath();
    path();
    under.fill();
  };
  const night = under.createRadialGradient(330, 380, 80, 330, 420, 560);
  night.addColorStop(0, "#2c6f96");
  night.addColorStop(1, "#123a5e");
  under.fillStyle = night;
  under.fillRect(0, 0, W, H);
  // Shoulders, ears, head
  shape("#c9672b", () => under.ellipse(330, 960, 215, 270, 0, 0, TAU));
  shape("#f3dcb4", () => under.ellipse(330, 930, 110, 210, 0, 0, TAU));
  for (const flip of [1, -1]) {
    under.save();
    under.translate(330, 0);
    under.scale(flip, 1);
    shape("#c9672b", () => { under.moveTo(70, 330); under.quadraticCurveTo(150, 190, 236, 120); under.quadraticCurveTo(262, 270, 214, 420); });
    shape("#4a2418", () => { under.moveTo(196, 190); under.lineTo(236, 120); under.quadraticCurveTo(250, 200, 240, 260); });
    under.restore();
  }
  shape("#e07f35", () => under.ellipse(330, 510, 212, 180, 0, 0, TAU));
  shape("#e07f35", () => under.ellipse(330, 590, 140, 130, 0, 0, TAU));
  for (const flip of [1, -1]) shape("#f7e3bd", () => under.ellipse(330 + flip * 98, 596, 96, 78, flip * -0.5, 0, TAU));
  shape("#f7e3bd", () => under.ellipse(330, 632, 76, 74, 0, 0, TAU));
  // Hat
  shape("#7f93b5", () => { under.moveTo(176, 370); under.bezierCurveTo(176, 170, 250, 150, 330, 182); under.bezierCurveTo(410, 150, 484, 170, 484, 370); });
  shape("#41547c", () => { under.moveTo(172, 330); under.quadraticCurveTo(330, 384, 488, 330); under.lineTo(494, 388); under.lineTo(166, 388); });
  shape("#93a7c6", () => under.ellipse(330, 398, 262, 48, -0.03, 0, TAU));
  shape("#6b80a6", () => under.ellipse(330, 414, 226, 26, -0.03, 0, TAU));
  const seen = under.getImageData(0, 0, W, H).data;

  const art = print(W, H, (ink) => {
    ink.fillStyle = "#c3c6cb";
    ink.fillRect(0, 0, W, H);
    ink.save();
    ink.beginPath();
    ink.roundRect(24, 24, W - 48, H - 48, 20);
    ink.clip();
    ink.drawImage(sketch, 0, 0);
    ink.lineCap = "round";
    const roll = dice(17);
    for (let i = 0; i < 15000; i++) {
      const [x, y] = [roll() * W, roll() * H];
      const at = (Math.floor(y) * W + Math.floor(x)) * 4;
      const [r, g, b] = [seen[at], seen[at + 1], seen[at + 2]];
      const backdrop = b > r * 1.5;
      const angle = backdrop
        ? Math.sin(x * 0.012) * 1.3 + Math.cos(y * 0.014 + x * 0.004) * 1.3
        : y < 440 ? Math.sin((x - 330) * 0.006) * 0.5 : Math.atan2(y - 480, x - 330) + (y > 720 ? 0 : 0.25);
      const shift = (roll() - 0.5) * 62;
      const length = 8 + roll() * 15;
      ink.strokeStyle = `rgb(${r + shift},${g + shift * 0.9},${b + shift * 0.7})`;
      ink.lineWidth = 2 + roll() * 4;
      ink.beginPath();
      ink.moveTo(x - Math.cos(angle) * length, y - Math.sin(angle) * length);
      ink.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ink.stroke();
    }
    // The face stays crisp
    for (const flip of [1, -1]) {
      ink.fillStyle = "#24150f";
      ink.beginPath();
      ink.ellipse(330 + flip * 92, 512, 27, 32, 0, 0, TAU);
      ink.fill();
      ink.fillStyle = "#fff8e8";
      ink.beginPath();
      ink.arc(330 + flip * 92 + 9, 500, 9, 0, TAU);
      ink.fill();
    }
    ink.fillStyle = "#24150f";
    ink.beginPath();
    ink.ellipse(330, 594, 24, 17, 0, 0, TAU);
    ink.fill();
    ink.strokeStyle = "#24150f";
    ink.lineWidth = 6;
    ink.beginPath();
    ink.moveTo(284, 634);
    ink.quadraticCurveTo(310, 656, 330, 630);
    ink.quadraticCurveTo(350, 656, 376, 634);
    ink.stroke();
    ink.restore();

    const line = (text: string, x: number, y: number, font: string, align: CanvasTextAlign = "left") => {
      ink.font = `${font} "DM Sans", Arial, sans-serif`;
      ink.textAlign = align;
      ink.lineJoin = "round";
      ink.lineWidth = 7;
      ink.strokeStyle = "rgb(255 250 238 / 0.92)";
      ink.strokeText(text, x, y);
      ink.fillStyle = "#16181d";
      ink.fillText(text, x, y);
    };
    line("Fox in a Felt Hat", 48, 84, "700 44px");
    line("60", 612, 84, "700 46px", "right");
    ink.fillStyle = "rgb(255 250 238 / 0.86)";
    ink.beginPath();
    ink.roundRect(44, 728, 572, 122, 18);
    ink.fill();
    line("Quiet Portrait", 330, 768, "700 34px", "center");
    line("Look at the top card of your deck.", 330, 804, "500 25px", "center");
    line("Take your time.", 330, 834, "500 25px", "center");
    line("085", 48, 884, "600 22px");
  });
  const label = print(1000, 300, (ink) => {
    ink.fillStyle = "#c8232c";
    ink.fillRect(0, 0, 1000, 300);
    ink.fillStyle = "#f6f5f2";
    ink.fillRect(22, 22, 956, 256);
    ink.fillStyle = "#1a1b1f";
    ink.font = '700 54px "DM Sans", Arial, sans-serif';
    ["2026 FIELD PAINTERS", "FOX IN A FELT HAT", "PROMO"].forEach((text, i) => ink.fillText(text, 50, 86 + i * 58));
    ink.textAlign = "right";
    ["#085", "MINT", "10"].forEach((text, i) => ink.fillText(text, 950, 86 + i * 58));
    const roll = dice(4);
    for (let x = 50; x < 430;) {
      const bar = 2 + Math.floor(roll() * 3) * 2;
      ink.fillRect(x, 222, bar, 40);
      x += bar + 3 + Math.floor(roll() * 3) * 2;
    }
  });
  const shell = clear({ opacity: 0.22, color: "#c9d0dc" });
  const frame = outline([[-0.87, -1.45], [0.87, -1.45], [0.87, 1.45], [-0.87, 1.45]]);
  frame.holes.push(outline([[-0.79, -1.37], [0.79, -1.37], [0.79, 0.77], [-0.79, 0.77]]), outline([[-0.79, 0.83], [0.79, 0.83], [0.79, 1.37], [-0.79, 1.37]]));
  return place(group(
    mesh(box(1.86, 3.02, 0.17, 0.07), clear({ opacity: 0.1 })),
    mesh(extrude(frame, 0.12, 0.018), shell),
    mesh(box(1.45, 2.03, 0.03, 0.012), satin("#2b2c31"), { at: [0, -0.3, 0] }),
    mesh(new THREE.PlaneGeometry(1.45, 2.03), printed(art, { clearcoat: 0.8, clearcoatRoughness: 0.15 }), { at: [0, -0.3, 0.018] }),
    mesh(box(1.52, 0.48, 0.03, 0.01), satin("#c8232c"), { at: [0, 1.1, 0] }),
    mesh(new THREE.PlaneGeometry(1.52, 0.456), printed(label), { at: [0, 1.1, 0.018] }),
  ), { turn: [0, -0.2, 0] });
}

/** A red, white and black high-top. */
function sneaker() {
  // Everything is measured on a side view 600 wide, with the ground at 690
  const X = (px: number) => (px - 300) / 190;
  const Y = (py: number) => (690 - py) / 190;
  const side = new THREE.SplineCurve([
    [14, 660], [10, 600], [14, 535], [30, 480], [38, 430], [42, 385], [60, 366], [115, 371], [175, 366], [222, 352], [248, 372], [290, 424],
    [340, 478], [388, 518], [430, 530], [490, 536], [540, 556], [574, 590], [588, 630], [580, 662],
  ].map(([x, y]) => new THREE.Vector2(X(x), Y(y)))).getPoints(76);
  const cap = (d: number) => Math.sqrt(Math.max(0, 1 - Math.max(0, d) ** 2));
  const blend = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
  /** Half the width of the foot, heel to toe */
  const wide = (x: number) => (0.4 - 0.03 * blend((x + 1) / 0.7) + 0.13 * blend((x + 0.2) / 0.9)) * cap((-x - 1.12) / 0.42) * cap((x - 0.86) / 0.7);

  let [lastX, lastY, lastD] = [NaN, NaN, 0];
  const outlineAt = (x: number, y: number) => {
    if (x === lastX && y === lastY) return lastD;
    let [near, inside] = [Infinity, false];
    for (let i = 0, j = side.length - 1; i < side.length; j = i++) {
      const [a, b] = [side[i], side[j]];
      const [ex, ey, px, py] = [b.x - a.x, b.y - a.y, x - a.x, y - a.y];
      const t = Math.min(1, Math.max(0, (px * ex + py * ey) / (ex * ex + ey * ey)));
      near = Math.min(near, (px - ex * t) ** 2 + (py - ey * t) ** 2);
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    [lastX, lastY, lastD] = [x, y, Math.sqrt(near) * (inside ? -1 : 1)];
    return lastD;
  };
  const upper: Field = (x, y, z) => {
    const R = 0.27 - 0.17 * blend((y - 1.05) / 0.45);
    const edge = outlineAt(x, y);
    const az = abs(z);
    const half = wide(x) * (1 - 0.2 * blend((y - 0.5) / 0.9));
    const [a, b] = [edge + R, az - half + R];
    let d = Math.min(Math.max(a, b), 0) + Math.sqrt(Math.max(a, 0) ** 2 + Math.max(b, 0) ** 2) - R;
    d = carve(d, block(x + 0.86, y - 1.8, z, 0.4, 0.62, 0.2, 0.18), 0.06);
    // The gap the tongue sits in
    return carve(d, Math.max(-edge - 0.09, az - 0.115, x - 0.5, -0.7 - x), 0.03);
  };

  type Panel = { color: string; at: [number, number][]; curved?: boolean };
  const [red, white, black] = ["#bd1f2d", "#f1efea", "#1b1c20"];
  const panels: Panel[] = [
    // Collar, ankle, the strip under it
    { color: black, at: [[0, 330], [215, 330], [206, 392], [186, 446], [120, 436], [60, 424], [0, 424]] },
    { color: red, at: [[0, 418], [70, 420], [128, 414], [176, 386], [190, 340], [214, 330], [222, 400], [206, 452], [150, 464], [100, 474], [20, 492], [0, 492]], curved: true },
    // Our own mark: a bolt
    { color: black, at: [[62, 556], [206, 506], [196, 536], [322, 516], [160, 596], [176, 560]] },
    // Heel, lace guard, toe
    { color: red, at: [[0, 498], [60, 500], [104, 520], [130, 566], [142, 640], [0, 640]], curved: true },
    { color: red, at: [[214, 330], [262, 340], [420, 520], [398, 540], [380, 566], [356, 556], [326, 508], [268, 482], [214, 470], [204, 420]] },
    { color: red, at: [[318, 640], [336, 590], [372, 552], [404, 548], [452, 578], [520, 584], [600, 566], [600, 640]], curved: true },
  ];
  const draw = (height: boolean) => print(2048, 2048, (ink) => {
    ink.scale(2048 / 600, 2048 / 600);
    ink.translate(0, -200);
    ink.fillStyle = height ? "#585858" : white;
    ink.fillRect(0, 200, 600, 600);
    panels.forEach(({ color, at, curved }, order) => {
      const path = new Path2D();
      if (curved) {
        const points = new THREE.SplineCurve(at.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(80);
        points.forEach(({ x, y }) => path.lineTo(x, y));
      } else at.forEach(([x, y]) => path.lineTo(x, y));
      path.closePath();
      ink.save();
      ink.lineJoin = "round";
      if (height) {
        ink.fillStyle = ink.strokeStyle = `rgb(${[1, 1, 1].map(() => 120 + order * 12).join()})`;
        ink.filter = "blur(2px)";
        ink.fill(path);
      } else {
        ink.fillStyle = color;
        ink.fill(path);
      }
      ink.filter = "none";
      ink.clip(path);
      ink.setLineDash([3.4, 2]);
      ink.lineWidth = 9;
      ink.strokeStyle = height ? "#fff" : color === black ? "#2b2c31" : "#e0525c";
      ink.stroke(path);
      ink.setLineDash([]);
      ink.lineWidth = 7.4;
      ink.strokeStyle = height ? ink.fillStyle : color;
      ink.stroke(path);
      ink.restore();
    });
  }, !height);
  const body = sculpt(upper, [-1.62, 0.1, -0.64], [1.62, 1.86, 0.64], 0.03);
  const spots = body.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < spots.count; i++) uv.push((spots.getX(i) * 190 + 300) / 600, 1 - (690 - spots.getY(i) * 190 - 200) / 600);
  body.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));

  // Tongue and laces follow the slope of the front
  const slope = new THREE.CatmullRomCurve3([[404, 526], [340, 484], [290, 430], [250, 380], [222, 338], [210, 312]].map(([x, y]) => new THREE.Vector3(X(x), Y(y) - 0.035, 0)));
  const strip = (half: number, thick: number) => outline([[-thick, -half], [thick, -half], [thick, half], [-thick, half]]);
  const tongue = new THREE.ExtrudeGeometry(strip(0.11, 0.03), { steps: 40, bevelEnabled: false, extrudePath: slope });
  const holes: [THREE.Vector3, THREE.Vector3][] = [];
  const ROWS = 7;
  for (let i = 0; i < ROWS; i++) {
    const at = slope.getPoint(0.06 + (i / (ROWS - 1)) * 0.66);
    const seat = (z: number) => onto(upper, [at.x, at.y, z], 0.014);
    holes.push([seat(-0.235), seat(0.235)]);
  }
  const laces: THREE.BufferGeometry[] = [];
  const lace = (from: THREE.Vector3, to: THREE.Vector3, rise: number) => {
    const middle = from.clone().add(to).multiplyScalar(0.5);
    const out = new THREE.Vector3(0.66, 0.75, 0).multiplyScalar(rise);
    laces.push(tube([from, from.clone().lerp(middle, 0.55).add(out), middle.add(out), to.clone().lerp(middle, 0.55).add(out.multiplyScalar(0.8)), to], 0.029, 28));
  };
  holes.forEach(([left, right], i) => {
    if (i === 0) return lace(left, right, 0.09);
    lace(holes[i - 1][0], right, 0.085);
    lace(holes[i - 1][1], left, 0.115);
  });

  const foot = (grow: number) => {
    const shape = new THREE.Shape();
    const [from, to] = [-1.54, 1.56];
    for (let i = 0; i <= 180; i++) {
      const t = i <= 90 ? i / 90 : 2 - i / 90;
      const x = (from + to) / 2 - (Math.cos(t * Math.PI) * (to - from)) / 2;
      const z = wide(x * 0.9999) * (i <= 90 ? 1 : -1);
      const push = new THREE.Vector2(x * 0.25, z).normalize().multiplyScalar(grow);
      if (i) shape.lineTo(x + push.x, z + push.y);
      else shape.moveTo(x + push.x, z + push.y);
    }
    return shape;
  };
  const slab = (grow: number, low: number, high: number, bevel: number) =>
    extrude(foot(grow), high - low - bevel * 2, bevel, 4).rotateX(Math.PI / 2).translate(0, (low + high) / 2, 0);
  const pores = [[0.74, 3], [0.84, 4], [0.94, 5], [1.04, 4], [1.14, 3]].flatMap(([x, n]) =>
    Array.from({ length: n }, (_, i) => dot(upper, [x, 0.86, (i - (n - 1) / 2) * 0.09], 0.014, 0.003, 10)));
  const rubber = satin(white, { roughness: 0.55 });
  return place(group(
    mesh(body, printed(draw(false), { bumpMap: draw(true), bumpScale: 5, clearcoat: 0.25 })),
    mesh(tongue, satin(white, { roughness: 0.6 })),
    place(group(
      mesh(box(0.09, 0.42, 0.5, 0.045, 5), satin(white, { roughness: 0.6 })),
      mesh(box(0.02, 0.17, 0.3, 0.01), satin(red), { at: [0.045, 0.09, 0] }),
    ), { at: [X(222), Y(352), 0], turn: [0, 0, 0.46] }),
    mesh(mergeGeometries(laces), satin(black, { roughness: 0.7 })),
    mesh(mergeGeometries(pores), satin("#8d8b88")),
    mesh(slab(-0.012, 0.09, 0.35, 0.03), rubber),
    mesh(slab(-0.004, 0.29, 0.306, 0.004), satin("#d8d5cf")),
    mesh(slab(-0.008, 0, 0.1, 0.02), satin(red)),
  ), { turn: [0.06, -0.26, 0.03] });
}

/** A block bear in mirror chrome, with speaker mesh in its ears. */
function bear() {
  // Chrome is only as bright as what it mirrors, so it gets a pale studio of its own
  const room = print(1024, 512, (ink) => {
    const wall = ink.createLinearGradient(0, 0, 0, 512);
    for (const [at, tone] of [[0, 255], [0.3, 236], [0.44, 196], [0.5, 150], [0.53, 88], [0.6, 128], [0.78, 186], [1, 120]]) wall.addColorStop(at, `rgb(${tone},${tone},${tone + 3})`);
    ink.fillStyle = wall;
    ink.fillRect(0, 0, 1024, 512);
    ink.filter = "blur(14px)";
    for (const [x, w, tone] of [[60, 70, "0 0 0 / 0.6"], [330, 60, "0 0 0 / 0.55"], [470, 90, "255 255 255 / 0.9"], [640, 70, "0 0 0 / 0.55"], [860, 110, "255 255 255 / 0.9"]] as const) {
      ink.fillStyle = `rgb(${tone})`;
      ink.fillRect(x, 60, w, 330);
    }
  });
  room.mapping = THREE.EquirectangularReflectionMapping;
  const chrome = steel("#e6e8ec", 0.09);
  chrome.envMap = room;
  chrome.envMapIntensity = 1.1;
  const hollow = satin("#0c0d0f", { roughness: 1, clearcoat: 0 });
  const part = (field: Field, low: Spot, high: Spot, cell = 0.022) => mesh(sculpt(field, low, high, cell), chrome);

  const head = part((x, y, z) => {
    const ax = abs(x);
    const swell = 1 + (2.1 - y) * 0.12;
    let d = block(x / swell, y - 2.06, z / swell, 0.51, 0.415, 0.43, 0.34);
    d = join(d, oval(x, y - 1.9, z - 0.34, 0.35, 0.2, 0.2), 0.07);
    const ear = carve(oval(ax - 0.44, y - 2.5, z, 0.215, 0.215, 0.12), oval(ax - 0.445, y - 2.505, z - 0.14, 0.17, 0.17, 0.1), 0.025);
    return join(d, ear, 0.03);
  }, [-0.74, 1.58, -0.52], [0.74, 2.8, 0.66]);

  const nose = mesh(new THREE.SphereGeometry(1, 32, 24), chrome, { at: [0, 2.03, 0.5], size: [0.07, 0.036, 0.045] });
  const speaker = print(256, 256, (ink) => {
    ink.fillStyle = "#c9ccd3";
    ink.fillRect(0, 0, 256, 256);
    ink.fillStyle = "#1b1c20";
    for (let row = 0; row < 20; row++) for (let i = 0; i < 20; i++) {
      ink.beginPath();
      ink.arc(i * 13.5 + (row % 2) * 6.75, row * 13.5, 4.1, 0, TAU);
      ink.fill();
    }
  });
  const ear = () => mesh(new THREE.CircleGeometry(0.152, 48), printed(speaker, { metalness: 0.6, roughness: 0.35 }), { at: [0.445, 2.505, 0.062] });

  // Boxy at the shoulders, pinched under the chest, round at the belly
  const torso = part((x, y, z) => {
    const width = 1 - 0.05 * Math.exp(-(((y - 1.38) / 0.1) ** 2)) + 0.03 * Math.exp(-(((y - 1.13) / 0.14) ** 2));
    return join(block(x / width, y - 1.3, z / width, 0.42, 0.34, 0.27, 0.075), oval(x, y - 1.16, z - 0.1, 0.36, 0.2, 0.235), 0.1) * 0.9;
  }, [-0.52, 0.9, -0.36], [0.52, 1.72, 0.44]);
  const hips = part((x, y, z) => join(block(x, y - 0.88, z, 0.34, 0.09, 0.24, 0.04), block(x, y - 0.74, z, 0.07, 0.17, 0.2, 0.05), 0.05), [-0.42, 0.5, -0.32], [0.42, 1.04, 0.32]);

  const limbs = () => group(
    ear(),
    part((x, y, z) => {
      const d = join(limb(x, y, z, [0.52, 1.47, 0], [0.63, 1.06, 0.06], 0.135, 0.122), oval(x - 0.5, y - 1.5, z, 0.12, 0.13, 0.135), 0.04);
      return meet(d, 0.97 - y, 0.03);
    }, [0.34, 0.9, -0.2], [0.82, 1.68, 0.24], 0.018),
    // Hands that can hold something
    part((x, y, z) => {
      const [px, py, pz] = [x - 0.645, y - 0.82, z - 0.09];
      let d = meet(abs(Math.sqrt(py * py + pz * pz) - 0.095) - 0.042, abs(px) - 0.085, 0.04);
      d = carve(d, block((py + pz) * 0.7, 0, (py - pz) * 0.7 + 0.14, 0.055, 1, 0.12, 0.02), 0.025);
      return join(d, limb(px, py, pz, [0, 0.1, -0.02], [-0.005, 0.19, -0.03], 0.062), 0.03);
    }, [0.51, 0.64, -0.1], [0.78, 1.08, 0.28], 0.014),
    part((x, y, z) => {
      let d = block(x - 0.215, y - 0.42, z, 0.192, 0.4, 0.215, 0.05);
      d = join(d, block(x - 0.215, y - 0.13, z - 0.13, 0.192, 0.13, 0.25, 0.1), 0.05);
      return meet(d, 0.015 - y, 0.02);
    }, [0, -0.04, -0.28], [0.44, 0.88, 0.44], 0.018),
    // The peg hole in each foot
    mesh(rod(0.05, 0.05, 0.012, 32), hollow, { at: [0.215, 0.17, 0.373], turn: [1.15, 0, 0] }),
    mesh(new THREE.TorusGeometry(0.052, 0.009, 12, 40), chrome, { at: [0.215, 0.172, 0.377], turn: [1.15 - Math.PI / 2, 0, 0] }),
  );
  return place(group(head, nose, torso, hips, pair(limbs)), { turn: [0, -0.2, 0] });
}

/** Handwriting for the box, as pen strokes on a 1 by 1 letter. */
const letters: Record<string, [width: number, ...strokes: [number, number][][]]> = {
  T: [0.8, [[0, 0.04], [0.8, 0]], [[0.42, 0.02], [0.38, 1]]],
  O: [0.86, [[0.45, 0], [0.12, 0.16], [0, 0.55], [0.2, 0.96], [0.6, 0.96], [0.84, 0.55], [0.72, 0.12], [0.4, 0]]],
  N: [0.8, [[0.04, 1], [0, 0.02], [0.74, 0.98], [0.76, 0]]],
  h: [0.52, [[0.04, 0.02], [0, 1]], [[0.02, 0.7], [0.28, 0.5], [0.46, 0.64], [0.48, 1]]],
  e: [0.52, [[0.04, 0.74], [0.48, 0.7], [0.36, 0.48], [0.1, 0.54], [0.02, 0.8], [0.2, 1], [0.5, 0.92]]],
  d: [0.54, [[0.46, 0.56], [0.16, 0.5], [0, 0.78], [0.16, 1], [0.44, 0.86]], [[0.5, 0], [0.46, 0.6], [0.54, 1]]],
  n: [0.52, [[0, 0.5], [0.03, 1]], [[0.02, 0.7], [0.26, 0.5], [0.46, 0.62], [0.5, 1]]],
  s: [0.42, [[0.4, 0.54], [0.12, 0.5], [0.06, 0.68], [0.36, 0.8], [0.34, 0.98], [0, 0.98]]],
  r: [0.4, [[0, 0.5], [0.03, 1]], [[0.02, 0.74], [0.18, 0.52], [0.4, 0.54]]],
  i: [0.1, [[0.04, 0.52], [0.06, 1]], [[0.04, 0.24], [0.05, 0.27]]],
  o: [0.5, [[0.26, 0.5], [0.02, 0.66], [0.06, 0.94], [0.34, 1], [0.5, 0.74], [0.24, 0.5]]],
  "0": [0.7, [[0.36, 0], [0.04, 0.3], [0.06, 0.84], [0.38, 1], [0.68, 0.68], [0.62, 0.14], [0.34, 0]]],
  "1": [0.34, [[0, 0.2], [0.26, 0], [0.26, 1]]],
  " ": [0.34],
};

/** A blind box in brown card, tied shut. */
function blindBox() {
  const brown = "#3a1c10";
  const pencil = (ink: CanvasRenderingContext2D, points: [number, number][]) => {
    ink.beginPath();
    new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(points.length * 8).forEach(({ x, y }) => ink.lineTo(x, y));
    ink.stroke();
  };
  const write = (ink: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number) => {
    ink.lineWidth = weight;
    for (const letter of text) {
      const [width, ...strokes] = letters[letter];
      for (const stroke of strokes) pencil(ink, stroke.map(([px, py]) => [x + px * size, y + py * size]));
      x += (width + 0.2) * size;
    }
  };
  const start = (ink: CanvasRenderingContext2D) => {
    ink.strokeStyle = ink.fillStyle = brown;
    ink.lineCap = ink.lineJoin = "round";
  };
  const front = print(1000, 1700, (ink) => {
    start(ink);
    write(ink, "01", 120, 730, 100, 17);
    write(ink, "series", 122, 840, 58, 7);
    write(ink, "Nod", 120, 985, 92, 11);
    write(ink, "The", 110, 1125, 150, 21);
    write(ink, "Odd", 110, 1285, 150, 21);
    write(ink, "Ones", 110, 1445, 150, 21);
  });
  // Twelve to find, each with something different on its head
  const hats: ((ink: CanvasRenderingContext2D) => void)[] = [
    (ink) => pencil(ink, [[-46, 20], [-52, -30], [0, -62], [52, -30], [46, 20]]),
    (ink) => { pencil(ink, [[-22, -40], [-2, -92], [0, -94]]); pencil(ink, [[0, -94], [2, -92], [24, -38]]); },
    (ink) => { for (const s of [1, -1]) { pencil(ink, [[s * 14, -42], [s * 32, -76]]); pencil(ink, [[s * 32, -76], [s * 40, -22]]); } },
    (ink) => { pencil(ink, [[-42, -14], [-30, -54], [0, -64], [30, -54], [42, -14]]); pencil(ink, [[-44, -16], [0, -28], [44, -16]]); ink.beginPath(); ink.arc(0, -74, 9, 0, TAU); ink.stroke(); },
    (ink) => { pencil(ink, [[0, -44], [2, -66], [-2, -74]]); pencil(ink, [[0, -72], [-26, -88], [-30, -70], [0, -72]]); pencil(ink, [[0, -72], [24, -92], [32, -74], [0, -72]]); },
    (ink) => { for (const s of [1, -1]) pencil(ink, [[s * 18, -40], [s * 40, -56], [s * 34, -82]]); },
    (ink) => { ink.beginPath(); [[-30, -36], [-34, -74], [-14, -54], [0, -80], [14, -54], [34, -74], [30, -36]].forEach(([x, y]) => ink.lineTo(x, y)); ink.stroke(); },
    (ink) => { ink.strokeRect(-40, -78, 80, 42); pencil(ink, [[-40, -78], [-58, -92]]); pencil(ink, [[40, -78], [58, -92]]); },
    (ink) => { for (const s of [1, -1]) pencil(ink, [[s * 8, -42], [s * 10, -92], [s * 26, -94], [s * 28, -36]]); },
    (ink) => { pencil(ink, [[-58, -28], [0, -40], [58, -28]]); pencil(ink, [[-30, -36], [-6, -88], [18, -98]]); pencil(ink, [[18, -98], [22, -70], [30, -36]]); },
    (ink) => { pencil(ink, [[0, -46], [-34, -66], [-34, -36], [0, -46], [34, -66], [34, -36], [0, -46]]); },
    (ink) => { for (let i = -2; i < 3; i++) pencil(ink, [[i * 12, -40], [i * 20, -66]]); },
  ];
  const right = print(1000, 1700, (ink) => {
    start(ink);
    const roll = dice(23);
    hats.forEach((hat, i) => {
      ink.save();
      ink.translate(200 + (i % 3) * 300, 260 + Math.floor(i / 3) * 385);
      ink.rotate((roll() - 0.5) * 0.14);
      ink.scale(1.5, 1.5);
      ink.lineWidth = 3.4;
      ink.beginPath();
      ink.ellipse(0, 0, 42, 40, 0, 0, TAU);
      ink.stroke();
      pencil(ink, [[-34, -18], [-18, -6], [-8, -22], [4, -8], [16, -22], [34, -14]]);
      for (const s of [1, -1]) {
        ink.beginPath();
        ink.ellipse(s * 15, 8, 4.5, 6.5, 0, 0, TAU);
        ink.fill();
        pencil(ink, [[s * 20, 44], [s * 28, 70], [s * 26, 92]]);
        pencil(ink, [[s * 24, 52], [s * 40, 72], [s * (i % 2 ? 34 : 46), 84]]);
        pencil(ink, [[s * 11, 92], [s * 12, 116], [s * 24, 118], [s * 22, 92]]);
      }
      pencil(ink, [[-5, 22], [0, 24 + (i % 3) * 2 - 2], [6, 22]]);
      pencil(ink, [[-26, 92], [0, 95], [26, 92]]);
      ink.lineWidth = 2.6;
      pencil(ink, [[-24, 138], [-12, 132], [0, 139], [12, 131], [26, 137]]);
      ink.restore();
      ink.save();
      ink.translate(200 + (i % 3) * 300, 260 + Math.floor(i / 3) * 385);
      ink.scale(1.5, 1.5);
      ink.lineWidth = 3.4;
      hat(ink);
      ink.restore();
    });
  });
  const kraft = print(1024, 1024, (ink) => {
    ink.fillStyle = "#c4935e";
    ink.fillRect(0, 0, 1024, 1024);
    const roll = dice(31);
    for (let i = 0; i < 9000; i++) {
      const tone = roll();
      ink.fillStyle = tone > 0.5 ? `rgb(226 184 132 / ${roll() * 0.4})` : `rgb(122 78 40 / ${roll() * 0.3})`;
      ink.beginPath();
      ink.ellipse(roll() * 1024, roll() * 1024, 1 + roll() * 6, 1 + roll() * 2, roll() * TAU, 0, TAU);
      ink.fill();
    }
  });
  const cardboard = printed(kraft, { roughness: 0.62, clearcoat: 0.12 });
  const drawn = (map: THREE.Texture) => printed(map, { transparent: true, roughness: 0.6, clearcoat: 0 });
  const string = satin("#efe2c4", { roughness: 0.6 });
  const [w, h, d] = [1.16, 1.98, 1.12];
  const flap = new THREE.Shape();
  const [top, low, r] = [h / 2 - 0.012, h / 2 - 0.42, 0.13];
  flap.moveTo(-w / 2 + 0.012, top);
  flap.lineTo(-w / 2 + 0.012, low + r);
  flap.quadraticCurveTo(-w / 2 + 0.012, low, -w / 2 + r, low);
  flap.lineTo(w / 2 - r, low);
  flap.quadraticCurveTo(w / 2 - 0.012, low, w / 2 - 0.012, low + r);
  flap.lineTo(w / 2 - 0.012, top);
  const button = (y: number) => group(
    mesh(rod(0.155, 0.155, 0.022, 60), satin("#dcb07c", { roughness: 0.6 }), { at: [0, y, d / 2 + 0.032], turn: [Math.PI / 2, 0, 0] }),
    mesh(new THREE.TorusGeometry(0.034, 0.011, 14, 40), steel("#dba63e", 0.3), { at: [0, y, d / 2 + 0.045] }),
  );
  return place(group(
    mesh(box(w, h, d, 0.022), cardboard),
    mesh(box(w + 0.012, 0.03, d + 0.012, 0.012), cardboard, { at: [0, h / 2, 0] }),
    mesh(extrude(flap, 0.012, 0.004, 2), satin("#c9995f", { roughness: 0.62, clearcoat: 0.12 }), { at: [0, 0, d / 2 + 0.008] }),
    button(h / 2 - 0.25),
    button(h / 2 - 0.92),
    ...[-0.045, 0.045].map((x) => mesh(rod(0.008, 0.008, 0.62, 10), string, { at: [x, h / 2 - 0.585, d / 2 + 0.05] })),
    mesh(new THREE.PlaneGeometry(w, h), drawn(front), { at: [0, 0, d / 2 + 0.003] }),
    mesh(new THREE.PlaneGeometry(d, h), drawn(right), { at: [w / 2 + 0.003, 0, 0], turn: [0, Math.PI / 2, 0] }),
  ), { turn: [0.14, -0.62, 0] });
}

/** An eight-sided steel watch with an open balance. */
function watch() {
  const brushed = steel("#b4b8c0", 0.34);
  const polished = steel("#e3e5ea", 0.14);
  const dark = satin("#15171b");
  const flat: Spot = [Math.PI / 2, 0, 0];

  const octagon = (r: number, soft: number) => {
    const corner = Array.from({ length: 8 }, (_, i) => new THREE.Vector2(Math.cos(((i + 0.5) / 8) * TAU) * r, Math.sin(((i + 0.5) / 8) * TAU) * r));
    const shape = new THREE.Shape();
    corner.forEach((at, i) => {
      const [before, after] = [corner[(i + 7) % 8], corner[(i + 1) % 8]];
      const [a, b] = [at.clone().lerp(before, soft), at.clone().lerp(after, soft)];
      if (i) shape.lineTo(a.x, a.y);
      else shape.moveTo(a.x, a.y);
      shape.quadraticCurveTo(at.x, at.y, b.x, b.y);
    });
    shape.closePath();
    return shape;
  };
  const bezel = octagon(0.9, 0.09);
  bezel.holes.push(new THREE.Path().absarc(0, 0, 0.73, 0, TAU, true));

  const tiles = (height: boolean) => print(1024, 1024, (ink) => {
    ink.fillStyle = height ? "#000" : "#0b2744";
    ink.fillRect(0, 0, 1024, 1024);
    for (let x = 0; x < 1024; x += 32) for (let y = 0; y < 1024; y += 32) {
      ink.fillStyle = height ? "#fff" : "#1d568a";
      ink.fillRect(x + 4, y + 4, 24, 24);
    }
    if (height) return;
    const shade = ink.createRadialGradient(512, 470, 80, 512, 512, 520);
    shade.addColorStop(0, "rgb(0 0 0 / 0)");
    shade.addColorStop(1, "rgb(3 8 18 / 0.82)");
    ink.fillStyle = shade;
    ink.fillRect(0, 0, 1024, 1024);
    ink.translate(512, 512);
    ink.fillStyle = "#e8ebf0";
    for (let i = 0; i < 60; i++) {
      ink.save();
      ink.rotate((i / 60) * TAU);
      ink.fillRect(-2, -500, 4, 18);
      ink.restore();
    }
  });
  const piece = group(
    // Case, dark gasket, bezel
    mesh(extrude(octagon(0.98, 0.3), 0.18, 0.05, 5), brushed, { at: [0, 0, -0.07] }),
    mesh(extrude(octagon(0.91, 0.09), 0.05, 0.004), dark, { at: [0, 0, 0.06] }),
    mesh(extrude(bezel, 0.05, 0.035, 2), polished, { at: [0, 0, 0.125] }),
    mesh(new THREE.ShapeGeometry(bezel, 40), brushed, { at: [0, 0, 0.1862] }),
    mesh(new THREE.CircleGeometry(0.75, 90), printed(tiles(false), { roughness: 0.32, metalness: 0.35, bumpMap: tiles(true), bumpScale: 2 }), { at: [0, 0, 0.092] }),
    mesh(new THREE.TorusGeometry(0.7, 0.014, 12, 100), polished, { at: [0, 0, 0.11] }),
    // Crown
    mesh(rod(0.1, 0.1, 0.13, 6), polished, { at: [1.0, 0, -0.03], turn: [0, 0, Math.PI / 2] }),
    mesh(rod(0.125, 0.125, 0.05, 6), brushed, { at: [0.94, 0, -0.03], turn: [0, 0, Math.PI / 2] }),
  );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    piece.add(place(group(
      mesh(rod(0.04, 0.04, 0.016, 6), polished, { turn: flat }),
      mesh(box(0.058, 0.01, 0.006, 0.002), dark, { at: [0, 0, 0.007], turn: [0, 0, a * 3] }),
    ), { at: [Math.cos(a) * 0.812, Math.sin(a) * 0.812, 0.19] }));
  }
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue;
    const a = (i / 12) * TAU;
    for (const x of i ? [0] : [-0.034, 0.034]) {
      const long = i ? 0.18 : 0.2;
      piece.add(place(group(mesh(box(0.042, long, 0.024, 0.01), polished, { at: [x, 0.545, 0] })), { at: [0, 0, 0.106], turn: [0, 0, -a] }));
    }
  }
  // The balance turns in a window at six
  const spokes = [0, 1, 2].map((i) => mesh(box(0.018, 0.37, 0.014, 0.005), polished, { turn: [0, 0, (i / 3) * Math.PI + 0.3] }));
  piece.add(place(group(
    mesh(new THREE.CircleGeometry(0.215, 60), dark),
    mesh(new THREE.TorusGeometry(0.215, 0.016, 14, 70), polished, { at: [0, 0, 0.008] }),
    mesh(new THREE.TorusGeometry(0.13, 0.012, 12, 60), steel("#d3a44c", 0.25), { at: [0, 0, 0.012] }),
    mesh(new THREE.TorusGeometry(0.178, 0.007, 10, 60), brushed, { at: [0, 0, 0.012] }),
    place(group(...spokes), { at: [0, 0, 0.022] }),
    mesh(rod(0.034, 0.034, 0.04, 24), polished, { at: [0, 0, 0.018], turn: flat }),
    mesh(rod(0.014, 0.014, 0.044, 16), satin("#b51d45"), { at: [0, 0, 0.02], turn: flat }),
  ), { at: [0, -0.4, 0.096] }));
  const hand = (length: number, width: number, a: number, z: number) =>
    place(group(mesh(box(width, length, 0.016, 0.006), polished, { at: [0, length / 2 - 0.09, 0] })), { at: [0, 0, z], turn: [0, 0, -a] });
  piece.add(
    hand(0.5, 0.05, TAU * (10.15 / 12), 0.13), hand(0.72, 0.04, TAU * (9 / 60), 0.146),
    mesh(rod(0.042, 0.042, 0.06, 28), polished, { at: [0, 0, 0.13], turn: flat }),
    mesh(new THREE.CircleGeometry(0.73, 70), clear({ opacity: 0.05 }), { at: [0, 0, 0.176] }),
  );

  // The bracelet closes behind the case, narrowing toward the clasp
  const loop = new THREE.CatmullRomCurve3([[0.86, -0.08], [1.08, -0.3], [1.17, -0.72], [1.06, -1.18], [0.68, -1.5], [0, -1.62], [-0.68, -1.5], [-1.06, -1.18], [-1.17, -0.72], [-1.08, -0.3], [-0.86, -0.08]]
    .map(([y, z]) => new THREE.Vector3(0, y, z)));
  const LINKS = 27;
  const pitch = loop.getLength() / LINKS;
  for (let i = 0; i < LINKS; i++) {
    const seat = (t: number, build: (w: number) => THREE.Object3D[]) => {
      const [at, way] = [loop.getPointAt(t), loop.getTangentAt(t)];
      const w = 0.62 + 0.46 * Math.abs(t * 2 - 1) ** 1.6;
      piece.add(place(group(...build(w)), { at: at.toArray(), turn: [Math.atan2(way.z, way.y), 0, 0] }));
    };
    seat((i + 0.5) / LINKS, (w) => [mesh(box(w, pitch * 0.84, 0.1, 0.018, 2), brushed)]);
    if (i) seat(i / LINKS, (w) => [-0.21, 0.21].map((x) => mesh(box(w * 0.2, pitch * 0.62, 0.108, 0.02, 2), polished, { at: [x * w, 0, 0] })));
  }
  return place(piece, { turn: [0.12, -0.62, 0.1] });
}

/** A big-headed vinyl figure, before the paint goes on. */
function bighead() {
  const grey = satin("#9a9ca3");
  const head = sculpt((x, y, z) => {
    const ax = abs(x);
    let d = block(x, y - 2.09, z, 0.87, 0.69, 0.7, 0.36);
    d = join(d, oval(x, y - 2.09, z, 0.9, 0.7, 0.74), 0.12);
    d = join(d, oval(ax - 0.885, y - 1.98, z + 0.02, 0.075, 0.165, 0.12), 0.03);
    return d;
  }, [-1.02, 1.34, -0.8], [1.02, 2.86, 0.86], 0.03);
  const body = sculpt((X, y, z) => {
    const x = abs(X);
    let d = block(x, y - 0.96, z, 0.33 - (y - 0.96) * 0.05, 0.42, 0.235, 0.17);
    d = join(d, limb(x, y, z, [0.24, 1.22, 0], [0.5, 0.97, 0.01], 0.15, 0.115), 0.16);
    d = join(d, limb(x, y, z, [0.5, 0.97, 0.01], [0.575, 0.73, 0.05], 0.112, 0.092), 0.05);
    // Hand: four fingers and a thumb
    d = join(d, oval(x - 0.585, y - 0.64, z - 0.06, 0.062, 0.085, 0.1), 0.05);
    for (let i = 0; i < 4; i++) d = join(d, limb(x, y, z, [0.59, 0.6, -0.01 + i * 0.047], [0.572, 0.49 + abs(i - 1.6) * 0.012, 0.0 + i * 0.044], 0.026, 0.022), 0.014);
    d = join(d, limb(x, y, z, [0.54, 0.66, 0.12], [0.475, 0.565, 0.15], 0.032, 0.025), 0.02);
    // Legs and feet
    d = join(d, limb(x, y, z, [0.18, 0.62, 0], [0.225, 0.14, 0], 0.158, 0.148), 0.05);
    d = join(d, oval(x - 0.25, y - 0.085, z - 0.12, 0.175, 0.145, 0.27), 0.05);
    return meet(d, 0.005 - y, 0.03);
  }, [-0.75, -0.04, -0.32], [0.75, 1.5, 0.48], 0.0195);
  const eye = new THREE.SphereGeometry(1, 48, 32);
  const nose = extrude(outline([[-0.045, 0], [0.045, 0], [0, 0.11]]), 0.03, 0.012);
  return place(group(
    mesh(head, grey), mesh(body, grey),
    ...[-0.47, 0.47].map((x) => mesh(eye, grey, { at: [x, 2.02, 0.69], size: [0.17, 0.165, 0.075] })),
    mesh(nose, grey, { at: [0, 1.84, 0.755], turn: [-0.12, 0, 0] }),
  ), { turn: [0, -0.24, 0] });
}

/** By category id. The order is set in landing-data. */
export const pieces: Record<string, () => THREE.Object3D> = {
  "action-figures": figure,
  "trading-cards": card,
  sneakers: sneaker,
  "designer-toys": bear,
  "blind-boxes": blindBox,
  watches: watch,
  "funko-pops": bighead,
};
