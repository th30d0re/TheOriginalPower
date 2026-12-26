import React, {useEffect, useRef, useState} from 'react';
import {
  AmbientLight, Box3, Color, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial, LineSegments,
  CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Scene, Sprite, SpriteMaterial, SRGBColorSpace,
  TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

export type PartName = 'lower' | 'upper' | 'barrel' | 'muzzle' | 'shroud' | 'stock' | 'tube' | 'grip' | 'magazine' | 'wood' | 'action' | 'foregrip' | 'launcher' | 'gasTube' | 'rearSight';

/** One feature on screen. `level` runs 0 to 1 as it arrives and back to 0 as it leaves. */
export type PartFocus = {
  part: PartName;
  level: number;
  move?: [number, number, number];
  scaleY?: number;
  /** `red` marks a part that the law's wording does not fit. */
  tone?: 'hot' | 'red';
  /** Draw a "no" sign over the part. */
  banned?: boolean;
  /** Paint this kit node instead of the whole named part. */
  node?: string;
  /** Lift the base part off by `move` and fade it to a ghost, with no paint and no camera pull. */
  detach?: boolean;
};

/** Variant meshes that share the base model's coordinate frame. */
export type RifleKit = {
  partsUrl: string;
  nodes: string[];
  hide: string[];
  muzzleAt?: [number, number, number];
  callout?: string;
  /** 0..1 opens the rifle on its front pin. */
  open?: number;
};

/** `half` is half the width of the view in decimeters. Use the same value to compare two rifles at true scale. */
type Props = {
  url: string;
  ms: number;
  focus?: PartFocus[];
  width: number;
  height: number;
  half?: number;
  /** 0..1 swaps the attached upper assembly for a shorter, cool-tinted duplicate. */
  upperSwap?: number;
  /** `width` frames to `half`. The default keeps the older minimum camera distance. */
  frame?: 'legacy' | 'width';
  /** Skip the fit loop so two views that share `half` stay at one scale. */
  lockScale?: boolean;
  kit?: RifleKit | null;
  /** Moves a part or a kit node away from its place, in model units. */
  offsets?: Record<string, [number, number, number]>;
  /** Turns the rifle to this angle in radians. The view then stays still, also when a part lights up. */
  yaw?: number;
  /** Draws the base rifle as a dark outline, so the kit parts stand out. */
  silhouette?: boolean;
};

const NO_FOCUS: PartFocus[] = [];

const BASE = new Color('#1f2226'); // black finish (was blue #52779a); WOOD stays on the Mini-14
const WOOD = new Color('#a06a3a');
const HOT = new Color('#f0a93a');
const GRIP_MARK = new Color('#ffe7a8');
const FIN = new Color('#8eacc6');
const LINE = new Color('#e8c99b');
const RED = new Color('#e05252');
const ALTERNATE = new Color('#4fc3e8');
const SHADE = new Color('#07090c');
/** The parts of the cut-open 5-round magazine have their own colors. */
const BLOCK5: Record<string, [string, number]> = {
  block5body: ['#3a4048', 0.6], block5block: ['#3f9fd0', 0.8], block5spring: ['#c3cad2', 0], block5follower: ['#7d8590', 0.3],
  block5case: ['#d0a548', 0.25], block5tip: ['#c4703f', 0.2],
};
/** Strength of the highlight. The armory uses the same number. */
const GLOW = 0.14;

/** A red circle with a slash, drawn on a canvas so it looks the same on every machine. */
function noSign(): Sprite {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  // A white outline under the red keeps the sign readable on a red part.
  for (const [width, colour] of [[40, '#ffffff'], [24, '#e01e1e']] as const) {
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.beginPath();
    g.arc(128, 128, 96, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(128 - 68, 128 - 68);
    g.lineTo(128 + 68, 128 + 68);
    g.stroke();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({map: tex, transparent: true, depthTest: false, depthWrite: false}));
  sprite.renderOrder = 10;
  sprite.visible = false;
  return sprite;
}

/** The pin at the front of the lower, where the rifle opens. */
const FRONT_PIN = [-1.77, -0.18] as const;
const OPEN_ANGLE = 0.34;

const boxCorners = ({min, max}: Box3) =>
  [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))));

type RenderPart = {group: Group; base: Color; fill: MeshStandardMaterial; line: LineBasicMaterial; lineBase: Color; lineRest: number; center: Vector3; top: number; corners: Vector3[]};

type VariantPart = RenderPart & {replaces: string};

type Rig = {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  parts: Map<string, RenderPart>;
  alternateParts: Map<string, RenderPart>;
  variants: Map<string, VariantPart>;
  center: Vector3;
  muzzleRear: Vector3;
  sign: Sprite;
  ring: Mesh;
};

const partKey = (name: string) => name.replace(/\./g, '');

function partRole(name: string): string {
  const key = partKey(name);
  if (key.startsWith('frontSight') || key.startsWith('carryHandle') || key.startsWith('magLock')) return 'add';
  if (key.startsWith('grip')) return 'grip';
  if (key.startsWith('stock')) return 'stock';
  if (key.startsWith('muzzle')) return 'muzzle';
  if (key.startsWith('magazine')) return 'magazine';
  if (key.startsWith('barrel')) return 'barrel';
  if (key.startsWith('shroud')) return 'shroud';
  if (key.startsWith('upper')) return 'upper';
  return key;
}

function loadGltf(url: string) {
  return new Promise<import('three/examples/jsm/loaders/GLTFLoader.js').GLTF>((resolve, reject) => {
    new GLTFLoader().load(url, resolve, undefined, reject);
  });
}

function adopt(mesh: Mesh, base: Color, edge = 42, lineColor = LINE, lineRest = 0.42): RenderPart {
  mesh.updateWorldMatrix(true, false);
  const geometry = mesh.geometry.clone();
  geometry.applyMatrix4(mesh.matrixWorld);
  const fill = new MeshStandardMaterial({color: base, metalness: 0.35, roughness: 0.5, side: DoubleSide});
  const line = new LineBasicMaterial({color: lineColor, transparent: true, opacity: lineRest});
  const group = new Group();
  group.add(new Mesh(geometry, fill), new LineSegments(new EdgesGeometry(geometry, edge), line));
  const box = new Box3().setFromObject(group);
  return {group, base, fill, line, lineBase: new Color(lineColor), lineRest, center: box.getCenter(new Vector3()), top: box.max.y, corners: boxCorners(box)};
}

/** An exterior rifle model. The picture depends only on the input props. */
const UPPER_PARTS = new Set<PartName>(['upper', 'barrel', 'shroud', 'muzzle', 'foregrip', 'gasTube', 'rearSight']);
const SHORT_UPPER: Partial<Record<PartName, {scaleX: number; shiftX: number}>> = {
  upper: {scaleX: 1, shiftX: 0},
  shroud: {scaleX: 0.78, shiftX: -0.396},
  barrel: {scaleX: 0.7, shiftX: -0.54},
  muzzle: {scaleX: 1, shiftX: 1.003}, // tuned to the barrel of ar15_dd.glb (the barrel scales about x=0)
  foregrip: {scaleX: 1, shiftX: 0.42},
  gasTube: {scaleX: 0.7, shiftX: -0.54},
  rearSight: {scaleX: 1, shiftX: 0},
};

const smooth = (value: number) => {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
};

export function Rifle3D({url, ms, focus = NO_FOCUS, width, height, half = 4.35, upperSwap = 0, frame = 'legacy', lockScale = false, kit = null, offsets, yaw: fixedYaw, silhouette = false}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const kitRef = useRef(kit);
  kitRef.current = kit;
  const [ready, setReady] = useState(false);
  const partsUrl = kit?.partsUrl ?? '';

  useEffect(() => {
    if (!canvas.current) return;
    let dead = false;
    const renderer = new WebGLRenderer({canvas: canvas.current, antialias: true, alpha: true, preserveDrawingBuffer: true});
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(1);
    renderer.setSize(canvas.current.width, canvas.current.height, false);
    setReady(false);
    const scene = new Scene();
    scene.add(new AmbientLight('#b9d2ea', 1.5));
    for (const [color, power, x, y, z] of [
      ['#ffffff', 2.6, -3, 5, 6],
      ['#ffd9a0', 1.6, 6, 2, 3],
      ['#4fc3e8', 2.0, -2, -3, -5],
    ] as const) {
      const light = new DirectionalLight(color, power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const camera = new PerspectiveCamera(24, width / height, 0.1, 100);
    const ring = new Mesh(
      new TorusGeometry(0.28, 0.02, 10, 40),
      new MeshBasicMaterial({color: '#f0c14a', transparent: true, opacity: 0.95, depthTest: false}),
    );
    ring.visible = false;
    ring.renderOrder = 9;
    scene.add(ring);
    void (async () => {
      const gltf = await loadGltf(url);
      const extras = partsUrl ? await loadGltf(partsUrl) : null;
      if (dead) return;
      const parts: Rig['parts'] = new Map();
      const alternateParts: Rig['alternateParts'] = new Map();
      const variants: Rig['variants'] = new Map();
      const whole = new Box3();
      const meshes: Mesh[] = [];
      gltf.scene.traverse((o) => {
        if (o instanceof Mesh) meshes.push(o);
      });
      let muzzleRear = new Vector3();
      for (const mesh of meshes) {
        const name = (mesh.name || mesh.parent?.name || '').replace(/^mini_/, '');
        const own = BLOCK5[partKey(name)];
        const base = own ? new Color(own[0]) : name.endsWith('wood') ? WOOD : BASE;
        const part = adopt(mesh, base, 42, LINE, own?.[1]);
        if (name !== 'launcher') whole.union(new Box3().setFromObject(part.group));
        scene.add(part.group);
        parts.set(name, part);
        if (name === 'muzzle') {
          const box = new Box3().setFromObject(part.group);
          muzzleRear = new Vector3(box.max.x, part.center.y, part.center.z);
        }
        const partName = name as PartName;
        if (UPPER_PARTS.has(partName)) {
          const alternate = adopt(mesh, base, 42, ALTERNATE, 0.9);
          alternate.group.visible = false;
          scene.add(alternate.group);
          alternateParts.set(partName, alternate);
        }
      }
      if (extras) {
        const extraMeshes: Mesh[] = [];
        extras.scene.traverse((o) => {
          if (o instanceof Mesh) extraMeshes.push(o);
        });
        for (const mesh of extraMeshes) {
          const name = mesh.name || mesh.parent?.name || '';
          const fin = partKey(name) === 'gripfin';
          const own = BLOCK5[partKey(name)];
          const part = fin ? adopt(mesh, FIN, 15, new Color('#fff4e2'), 0.95) : own ? adopt(mesh, new Color(own[0]), 42, LINE, own[1]) : adopt(mesh, BASE);
          part.group.visible = false;
          scene.add(part.group);
          variants.set(partKey(name), {...part, replaces: partRole(name)});
        }
      }
      const sign = noSign();
      scene.add(sign);
      if (canvas.current) canvas.current.dataset.loaded = [...variants.keys()].join(' ');
      rig.current = {renderer, scene, camera, parts, alternateParts, variants, center: whole.getCenter(new Vector3()), muzzleRear, sign, ring};
      setReady(true);
    })();
    return () => {
      dead = true;
      rig.current = null;
      renderer.dispose();
    };
  }, [url, partsUrl]);

  useEffect(() => {
    const r = rig.current;
    if (!r) return;
    r.renderer.setSize(width, height, false);
    r.camera.aspect = width / height;
    r.camera.updateProjectionMatrix();
  }, [width, height, ready]);

  useEffect(() => {
    const r = rig.current;
    if (!r) return;
    const target = r.center.clone();
    let zoom = 0;
    r.sign.visible = false;
    const active = kitRef.current;
    const hidden = new Set(active?.hide ?? []);
    const shown = new Set((active?.nodes ?? []).map(partKey));
    for (const [name, p] of r.parts) {
      p.group.visible = !hidden.has(name);
      p.group.position.set(0, 0, 0);
      p.group.scale.set(1, 1, 1);
      p.group.rotation.z = 0;
      p.fill.color.copy(p.base);
      p.fill.emissive.set('#000000');
      p.fill.transparent = false;
      p.fill.opacity = 1;
      p.line.color.copy(p.lineBase);
      p.line.opacity = p.lineRest;
      if (silhouette) {
        p.fill.color.copy(SHADE);
        p.line.opacity = p.lineRest * 0.4;
      }
    }
    // The grenade launcher is an extra. It rises onto the rail while a feature names it, and the forward grip makes room.
    const launcher = r.parts.get('launcher');
    if (launcher) {
      const on = Math.max(0, ...focus.filter((f) => f.part === 'launcher').map((f) => f.level));
      launcher.group.visible = on > 0 && !hidden.has('launcher');
      launcher.group.position.y = -0.9 * (1 - on);
      const foregrip = r.parts.get('foregrip');
      for (const [p, level] of [[launcher, on], [foregrip, 1 - on]] as const) {
        if (!p || on === 0) continue;
        p.fill.transparent = level < 1;
        p.fill.opacity = level;
        p.line.opacity = p.lineRest * level;
        if (level === 0) p.group.visible = false;
      }
    }
    for (const [name, p] of r.variants) {
      p.group.visible = shown.has(name);
      p.group.position.set(0, 0, 0);
      p.group.scale.set(1, 1, 1);
      p.fill.color.copy(p.base);
      p.fill.emissive.set('#000000');
      p.line.color.copy(p.lineBase);
      p.line.opacity = p.lineRest;
    }
    if (active?.muzzleAt) {
      const shift = new Vector3(active.muzzleAt[0] - r.muzzleRear.x, active.muzzleAt[1] - r.muzzleRear.y, active.muzzleAt[2] - r.muzzleRear.z);
      const baseMuzzle = r.parts.get('muzzle');
      if (baseMuzzle?.group.visible) baseMuzzle.group.position.copy(shift);
      for (const [name, p] of r.variants) {
        if (p.group.visible && name.startsWith('muzzle')) p.group.position.copy(shift);
      }
    }
    r.ring.visible = false;
    for (const [name, p] of r.alternateParts) {
      const shape = SHORT_UPPER[name as PartName] ?? {scaleX: 1, shiftX: 0};
      p.group.visible = false;
      p.group.position.set(shape.shiftX, 0, 0);
      p.group.scale.set(shape.scaleX, 1, 1);
      p.fill.color.copy(p.base);
      p.fill.emissive.copy(ALTERNATE).multiplyScalar(GLOW);
    }
    const lift = (p: RenderPart, f: PartFocus) => {
      if (!p.group.visible || f.level <= 0) return;
      const [x, y, z] = f.move ?? [0, 0, 0];
      p.group.position.set(p.group.position.x + x * f.level, p.group.position.y + y * f.level, p.group.position.z + z * f.level);
      p.fill.transparent = true;
      p.fill.opacity = 1 - 0.78 * f.level;
      p.line.opacity = p.lineRest * (1 - 0.5 * f.level);
    };
    const paint = (p: RenderPart, f: PartFocus) => {
      if (!p.group.visible || f.level <= 0) return;
      const tone = f.tone === 'red' ? RED : f.part === 'grip' ? GRIP_MARK : HOT;
      // The same highlight as the armory: a faint glow and bright edges. The part keeps its own color, so its shape stays clear.
      p.fill.emissive.copy(tone).multiplyScalar(GLOW * f.level);
      p.line.color.lerp(tone, f.level);
      p.line.opacity = p.lineRest + (0.9 - p.lineRest) * f.level;
      const [x, y, z] = f.move ?? [0, 0, 0];
      p.group.position.set(p.group.position.x + x * f.level, p.group.position.y + y * f.level, p.group.position.z + z * f.level);
      if (f.scaleY) {
        const s = 1 + (f.scaleY - 1) * f.level;
        p.group.scale.y = s;
        p.group.position.y += p.top * (1 - s);
      }
      if (f.banned) {
        const size = (frame === 'width' ? 1.35 : 1.9) * f.level;
        r.sign.visible = true;
        r.sign.position.copy(p.center).add(p.group.position);
        r.sign.scale.set(size, size, 1);
        r.sign.material.opacity = f.level;
      }
      if (f.tone !== 'red') target.lerp(p.center, (frame === 'width' ? 0.05 : 0.16) * f.level);
      zoom = Math.max(zoom, f.level);
    };
    for (const f of focus) {
      if (f.detach) {
        const base = r.parts.get(f.part);
        if (base) lift(base, f);
        continue;
      }
      if (f.node) {
        const named = r.variants.get(partKey(f.node));
        if (named) paint(named, f);
        continue;
      }
      const variant = [...r.variants.values()].find((part) => part.replaces === f.part && part.group.visible);
      const p = variant ?? r.parts.get(f.part);
      if (p) paint(p, f);
    }
    // Everything above the seam turns as one piece about the front pin.
    const turn = OPEN_ANGLE * (active?.open ?? 0);
    for (const [name, p] of [...r.parts, ...r.variants]) {
      if (!/^(upper|barrel|shroud|muzzle|gasTube|rearSight|sling)/.test(name)) continue;
      const {x, y} = p.group.position;
      const dx = x - FRONT_PIN[0];
      const dy = y - FRONT_PIN[1];
      p.group.rotation.z = turn;
      if (turn) p.group.position.set(FRONT_PIN[0] + dx * Math.cos(turn) - dy * Math.sin(turn), FRONT_PIN[1] + dx * Math.sin(turn) + dy * Math.cos(turn), p.group.position.z);
    }
    for (const [name, [x, y, z]] of Object.entries(offsets ?? {})) {
      const p = r.variants.get(partKey(name)) ?? r.parts.get(name);
      p?.group.position.add(new Vector3(x, y, z));
    }
    if (fixedYaw !== undefined) {
      target.copy(r.center);
      zoom = 0;
    }
    if (active?.callout) {
      const block = r.variants.get(partKey(active.callout));
      if (block) {
        const pulse = 1 + 0.08 * Math.sin(ms / 420);
        r.ring.visible = true;
        r.ring.position.copy(block.center);
        r.ring.scale.set(pulse, pulse, pulse);
        target.lerp(block.center, 0.28);
        zoom = Math.max(zoom, 0.35);
      }
    }
    if (upperSwap > 0) {
      const outgoing = smooth(upperSwap / 0.56);
      const incoming = smooth((upperSwap - 0.2) / 0.8);
      for (const name of UPPER_PARTS) {
        const original = r.parts.get(name);
        if (original) {
          original.group.visible = outgoing < 0.985;
          original.group.position.set(-0.9 * outgoing, 0.78 * outgoing, 0);
        }
        const alternate = r.alternateParts.get(name);
        if (alternate) {
          const shape = SHORT_UPPER[name] ?? {scaleX: 1, shiftX: 0};
          alternate.group.visible = incoming > 0;
          alternate.group.position.set(shape.shiftX + 0.86 * (1 - incoming), 0.92 * (1 - incoming), 0);
        }
      }
      zoom = Math.max(zoom, Math.min(1, upperSwap * 1.2));
    }
    const comparing = frame !== 'width' && half !== 4.35;
    const yaw = fixedYaw !== undefined ? fixedYaw : frame === 'width' ? 0.16 * Math.sin(ms / 7000) : (comparing ? 0.2 : 0.3) * Math.sin(ms / 7000) - (comparing ? 0 : 0.34);
    const pitch = frame === 'width' ? 0.1 + 0.04 * Math.sin(ms / 5200) : 0.16 + 0.05 * Math.sin(ms / 5200);
    const fit = half / (Math.tan((12 * Math.PI) / 180) * r.camera.aspect);
    const floor = frame === 'width' || lockScale ? 0 : (comparing ? 0 : 2.05) / Math.tan((12 * Math.PI) / 180);
    let d = Math.max(fit, floor) * (1 - (active?.callout ? 0.16 : 0.07) * zoom);
    const place = () => {
      r.camera.position.set(
        target.x + d * Math.sin(yaw) * Math.cos(pitch),
        target.y + d * Math.sin(pitch),
        target.z + d * Math.cos(yaw) * Math.cos(pitch),
      );
      r.camera.lookAt(target);
      r.camera.updateMatrixWorld();
      if (r.ring.visible) r.ring.lookAt(r.camera.position);
      // The farthest point from the middle of the picture. 1 is the edge.
      let edge = 0;
      for (const p of [...r.parts.values(), ...r.alternateParts.values(), ...r.variants.values()]) {
        if (!p.group.visible) continue;
        p.group.updateMatrixWorld();
        for (const c of p.corners) {
          const v = c.clone().applyMatrix4(p.group.matrixWorld).project(r.camera);
          edge = Math.max(edge, Math.abs(v.x), Math.abs(v.y));
        }
      }
      return edge;
    };
    let edge = place();
    // Step back until every part is inside the picture. A locked comparison keeps one scale.
    for (let i = 0; !comparing && !lockScale && edge > 0.93 && i < 6; i += 1) {
      d *= edge / 0.9;
      edge = place();
    }
    if (canvas.current) {
      canvas.current.dataset.edge = edge.toFixed(3);
      canvas.current.dataset.shown = [...r.variants].filter(([, part]) => part.group.visible).map(([name]) => name).join(' ');
    }
    r.renderer.render(r.scene, r.camera);
  }, [ms, focus, ready, half, upperSwap, frame, lockScale, width, height, offsets, fixedYaw, silhouette]);

  return <canvas ref={canvas} data-model-ready={ready ? '1' : '0'} width={width} height={height} style={{width, height, display: 'block'}} />;
}
