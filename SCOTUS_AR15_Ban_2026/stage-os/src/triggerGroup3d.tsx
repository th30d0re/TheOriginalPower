import React, {useEffect, useRef, useState} from 'react';
import {AmbientLight, Color, DirectionalLight, DoubleSide, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, OrthographicCamera, Scene, SRGBColorSpace, WebGLRenderer} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Degrees about each part's own pin. The angles where the hammer latches come from the outlines of the CAD parts. */
export type TriggerPose = {hammer: number; trigger: number};
const READY = -60; // the hammer rests on the trigger's front edge
const CAUGHT = -68; // the disconnector holds the hammer
const DOWN = -80; // the bolt carrier has pushed the hammer all the way back
const PULLED = 8;

const PIN: Record<string, [number, number]> = {hammer: [-0.9, -0.32], trigger: [-0.685, -0.4], disconnector: [-0.685, -0.4]};
const LOOK: Record<string, {color: string; opacity: number}> = {
  lower: {color: '#5b6b7c', opacity: 0.16},
  safety: {color: '#7f8d9b', opacity: 0.35},
  pins: {color: '#e8eef4', opacity: 1},
  trigger: {color: '#4fc3e8', opacity: 1},
  hammer: {color: '#f0a93c', opacity: 1},
  disconnector: {color: '#5fc98a', opacity: 1},
};

const ramp = (p: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (p - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

/** One firing cycle of the semi-auto group. `p` runs 0 to 1: pull, shot, hammer pushed back, caught, let go, ready. */
export function semiCycle(p: number): TriggerPose & {step: 'ready' | 'shot' | 'caught' | 'reset'} {
  const trigger = PULLED * (ramp(p, 0.08, 0.2) - ramp(p, 0.78, 0.9));
  const hammer = READY - READY * ramp(p, 0.16, 0.22) + DOWN * ramp(p, 0.3, 0.4) + (CAUGHT - DOWN) * ramp(p, 0.42, 0.48) + (READY - CAUGHT) * ramp(p, 0.84, 0.9);
  return {hammer, trigger, step: p < 0.18 ? 'ready' : p < 0.42 ? 'shot' : p < 0.8 ? 'caught' : 'reset'};
}

export function TriggerGroup3D({pose, glow, width, height}: {pose: TriggerPose; glow: number; width: number; height: number}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<{draw: (pose: TriggerPose, glow: number) => void} | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    let dead = false;
    const renderer = new WebGLRenderer({canvas: canvas.current, antialias: true, alpha: true, preserveDrawingBuffer: true});
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    const scene = new Scene();
    scene.add(new AmbientLight('#d5e3f0', 1.7));
    for (const [x, y, z, power] of [[-3, 5, 6, 2.4], [5, 2, 4, 1.4]] as const) {
      const light = new DirectionalLight('#ffffff', power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const tall = 0.62;
    const camera = new OrthographicCamera((-tall * width) / height, (tall * width) / height, tall, -tall, 0.1, 50);
    camera.position.set(-0.98, -0.12, 8);
    camera.lookAt(-0.68, -0.32, 0);
    new GLTFLoader().load(import.meta.env.BASE_URL + 'assets/models/trigger_semi.glb', (gltf) => {
      if (dead) return;
      const turning = new Map<string, Group>();
      let disconnector: MeshStandardMaterial | null = null;
      const meshes: Mesh[] = [];
      gltf.scene.traverse((o) => {
        if (o instanceof Mesh) meshes.push(o);
      });
      for (const mesh of meshes) {
        const name = mesh.name || mesh.parent?.name || '';
        const look = LOOK[name];
        if (!look) continue;
        mesh.updateWorldMatrix(true, false);
        const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
        const [x, y] = PIN[name] ?? [0, 0];
        geometry.translate(-x, -y, 0);
        const clear = look.opacity < 1;
        const fill = new MeshStandardMaterial({color: look.color, metalness: 0.25, roughness: 0.5, side: DoubleSide, transparent: clear, opacity: look.opacity, depthWrite: !clear});
        const line = new LineBasicMaterial({color: clear ? '#9fb3c6' : '#0c1826', transparent: true, opacity: clear ? 0.4 : 0.85});
        const group = new Group();
        group.add(new Mesh(geometry, fill), new LineSegments(new EdgesGeometry(geometry, 35), line));
        group.position.set(x, y, 0);
        group.renderOrder = clear ? 1 : 0;
        scene.add(group);
        turning.set(name, group);
        if (name === 'disconnector') disconnector = fill;
      }
      const turn = (name: string, degrees: number) => {
        const group = turning.get(name);
        if (group) group.rotation.z = (degrees * Math.PI) / 180;
      };
      rig.current = {
        draw: (p, g) => {
          turn('hammer', p.hammer);
          turn('trigger', p.trigger);
          turn('disconnector', p.trigger);
          disconnector?.emissive.copy(new Color('#5fc98a')).multiplyScalar(0.55 * g);
          renderer.render(scene, camera);
        },
      };
      setReady(true);
    });
    return () => {
      dead = true;
      rig.current = null;
      scene.traverse((o) => {
        if (o instanceof Mesh || o instanceof LineSegments) o.geometry.dispose();
      });
      renderer.dispose();
    };
  }, [width, height]);

  useEffect(() => {
    rig.current?.draw(pose, glow);
  }, [pose, glow, ready]);

  return <canvas ref={canvas} data-model-ready={ready ? '1' : '0'} width={width} height={height} style={{width, height, display: 'block'}} />;
}
