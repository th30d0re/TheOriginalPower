import React, {useEffect, useRef} from 'react';
import {
  AmbientLight, Color, DirectionalLight, DoubleSide, Group, LatheGeometry, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, Shape, ShapeGeometry, SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three';

// .223 Remington / 5.56 outline in centimeters: [distance from the base, radius].
const CASE: [number, number][] = [
  [0, 0], [0, 0.48], [0.11, 0.48], [0.11, 0.42], [0.2, 0.42], [0.32, 0.478], [3.65, 0.45], [3.95, 0.321], [4.47, 0.321],
];
const BULLET: [number, number][] = [[4.4, 0.2845], [4.75, 0.2845], [5.15, 0.23], [5.5, 0.13], [5.74, 0]];
const BORE = 0.2845;

const lathe = (points: [number, number][], from = 0, length = Math.PI * 2) =>
  new LatheGeometry(points.map(([y, r]) => new Vector2(Math.max(r, 0.0001), y)), 64, from, length).rotateZ(Math.PI / 2);

type Props = {t: number; width: number; height: number};

/** A barrel cut in half lengthwise. The round slides into the chamber as `t` runs from 0 to 1. */
export function Round3D({t, width, height}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<{renderer: WebGLRenderer; scene: Scene; camera: PerspectiveCamera; round: Group} | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const renderer = new WebGLRenderer({canvas: canvas.current, antialias: true, alpha: true, preserveDrawingBuffer: true});
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    const scene = new Scene();
    scene.add(new AmbientLight('#cfe0f0', 1.4));
    for (const [power, x, y, z] of [[2.8, 2, 5, 7], [1.2, -6, -2, 4]] as const) {
      const light = new DirectionalLight('#ffffff', power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const steel = new MeshStandardMaterial({color: '#52779a', metalness: 0.35, roughness: 0.5, side: DoubleSide});
    const cut = new MeshStandardMaterial({color: '#7fa6c9', metalness: 0.1, roughness: 0.7, side: DoubleSide});
    const gap = 0.02;
    const inner: [number, number][] = [[0.3, 0.478 + gap], [3.65, 0.45 + gap], [3.95, 0.321 + gap], [4.55, 0.321 + gap], [4.75, BORE], [9.5, BORE]];
    const wall: [number, number][] = [...inner, [9.5, 0.95], [5.2, 0.95], [4.9, 1.2], [0.3, 1.2], [0.3, 0.478 + gap]];
    const barrel = new Group();
    barrel.add(new Mesh(lathe(wall, Math.PI / 2, Math.PI), steel));
    for (const side of [1, -1]) {
      const shape = new Shape(wall.map(([y, r]) => new Vector2(-y, side * r)));
      barrel.add(new Mesh(new ShapeGeometry(shape), cut));
    }
    const round = new Group();
    round.add(
      new Mesh(lathe(CASE), new MeshStandardMaterial({color: new Color('#e0ac48'), metalness: 0.55, roughness: 0.32, side: DoubleSide})),
      new Mesh(lathe(BULLET), new MeshStandardMaterial({color: new Color('#c9713f'), metalness: 0.5, roughness: 0.35, side: DoubleSide})),
    );
    scene.add(barrel, round);
    const camera = new PerspectiveCamera(20, width / height, 0.1, 100);
    rig.current = {renderer, scene, camera, round};
    return () => {
      rig.current = null;
      renderer.dispose();
    };
  }, [width, height]);

  useEffect(() => {
    const r = rig.current;
    if (!r) return;
    const x = Math.max(0, Math.min(1, t));
    const k = x * x * (3 - 2 * x);
    r.round.position.x = 6.2 * (1 - k);
    const cx = -1.65 - 2.6 * k;
    r.camera.position.set(cx, 1.6, 20 - 6.5 * k);
    r.camera.lookAt(cx, 0, 0);
    r.renderer.render(r.scene, r.camera);
  }, [t, width, height]);

  return <canvas ref={canvas} width={width} height={height} style={{width, height, display: 'block'}} />;
}
