import { Component, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import { RotateCcw, Pause, Play, Move, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCountry } from '@/contexts/CountryContext';
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

type Vec3 = [number, number, number];
type Palette = { skin: string; lip: string; background: string; primary: string };
const readPalette = (): Palette => {
  const css = getComputedStyle(document.documentElement);
  // Three r160 does not parse modern space-separated HSL. Let the browser resolve it.
  const probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const color = (token: string) => {
    probe.style.color = `hsl(${css.getPropertyValue(token).trim()})`;
    return getComputedStyle(probe).color;
  };
  const palette = {skin:color('--fetal-skin'), lip:color('--fetal-detail'), background:color('--background'), primary:color('--primary')};
  probe.remove();
  return palette;
};

// An original, smooth sculptural illustration — not a scan or validated fetal anatomy.
// The body is a single implicit surface: no visible intersections between primitive shapes.
type Volume = { center: THREE.Vector3; radii: Vec3; inverse: THREE.Quaternion };
function sculptBody(week: number) {
  const mature = Math.max(0, Math.min(1, (week - 12) / 28));
  const volumes: Volume[] = [];
  const add = (center: Vec3, radii: Vec3, rotation: Vec3 = [0, 0, 0]) => {
    volumes.push({ center: new THREE.Vector3(...center), radii,
      inverse: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)).invert() });
  };
  const limb = (start: Vec3, end: Vec3, width: number) => {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const delta = b.clone().sub(a);
    volumes.push({ center: a.add(b).multiplyScalar(0.5), radii: [width, delta.length() / 2 + width * 0.6, width],
      inverse: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()).invert() });
  };
  const head = 0.46 - mature * 0.025;
  add([0, 0.78, 0], [head, 0.54, 0.40]);
  add([0, 0.59, 0.16], [0.33, 0.32, 0.31]);
  add([0, 0.38, -0.07], [0.18, 0.25, 0.18]);
  add([0, -0.04, -0.12], [0.30 + mature * 0.04, 0.48, 0.26], [0.20, 0, 0]);
  add([0, -0.29, 0.03], [0.34 + mature * 0.03, 0.36, 0.33]);
  add([0, -0.50, -0.03], [0.29, 0.24, 0.27]);
  if (week < 10) {
    add([0.15, -0.55, 0.03], [0.18, 0.27, 0.16], [0, 0, -0.7]);
    add([-0.27, 0.04, 0.05], [0.12, 0.15, 0.12]);
    add([0.27, 0.04, 0.05], [0.12, 0.15, 0.12]);
  } else {
    // Soft cheekbones, a continuous nose bridge and rounded chin.
    add([0, 0.72, 0.41], [0.050, 0.11, 0.074]);
    add([0, 0.66, 0.485], [0.064, 0.045, 0.054]);
    add([0, 0.43, 0.33], [0.15, 0.10, 0.13]);
    for (const side of [-1, 1]) {
      add([side * 0.21, 0.60, 0.32], [0.15, 0.13, 0.12]);
      add([side * 0.435, 0.72, 0.0], [0.058, 0.12, 0.075], [0, side * 0.2, side * 0.1]);
      limb([side * 0.27, 0.19, -0.08], [side * 0.44, -0.12, 0.15], 0.105 + mature * 0.02);
      limb([side * 0.44, -0.12, 0.15], [side * 0.24, 0.27, 0.42], 0.084 + mature * 0.015);
      add([side * 0.23, 0.30, 0.42], [0.083, 0.105, 0.052], [0, 0, side * 0.3]);
      // Knees drawn toward the abdomen, with lower legs folded underneath.
      limb([side * 0.17, -0.46, 0.02], [side * 0.36, -0.43, 0.53], 0.15 + mature * 0.025);
      limb([side * 0.36, -0.43, 0.53], [side * 0.20, -0.91, 0.28], 0.10 + mature * 0.01);
      add([side * 0.18, -0.91, 0.38], [0.105, 0.073, 0.18], [0, side * 0.24, 0]);
    }
  }
  const material = new THREE.MeshBasicMaterial();
  const surface = new MarchingCubes(76, material, true, false, 65000);
  surface.isolation = 0;
  const extent = 1.6;
  const point = new THREE.Vector3();
  const local = new THREE.Vector3();
  const blend = 0.065;
  for (let z = 0; z < surface.size; z++) {
    for (let y = 0; y < surface.size; y++) {
      for (let x = 0; x < surface.size; x++) {
        point.set((x / surface.size * 2 - 1) * extent,
          (y / surface.size * 2 - 1) * extent, (z / surface.size * 2 - 1) * extent);
        let distance = 10;
        for (const volume of volumes) {
          local.copy(point).sub(volume.center).applyQuaternion(volume.inverse);
          const [rx, ry, rz] = volume.radii;
          const normalized = Math.sqrt((local.x / rx) ** 2 + (local.y / ry) ** 2 + (local.z / rz) ** 2);
          const d = (normalized - 1) * Math.min(rx, ry, rz);
          const h = Math.max(blend - Math.abs(distance - d), 0) / blend;
          distance = Math.min(distance, d) - h * h * blend * 0.25;
        }
        surface.field[z * surface.size2 + y * surface.size + x] = -distance;
      }
    }
  }
  surface.update();
  // Copy only populated vertices; dispose the large temporary marching-cubes buffers.
  const geometry = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const attribute = surface.geometry.getAttribute(name);
    geometry.setAttribute(name, new THREE.BufferAttribute(
      new Float32Array(attribute.array.slice(0, surface.count * attribute.itemSize)), attribute.itemSize));
  }
  geometry.scale(extent, extent, extent);
  geometry.computeBoundingSphere();
  surface.geometry.dispose();
  material.dispose();
  return geometry;
}

function FetalArtwork({ week, palette }: { week: number; palette: Palette }) {
  const geometry = useMemo(() => sculptBody(week), [week]);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const pixels = ctx.createImageData(128, 128);
    let seed = 73;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const grain = 120 + (seed >>> 27);
      pixels.data.set([grain, grain, grain, 255], i);
    }
    ctx.putImageData(pixels, 0, 0);
    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(5, 5);
    return map;
  }, []);
  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: palette.skin, roughness: 0.53, metalness: 0,
    clearcoat: 0.06, clearcoatRoughness: 0.7, sheen: 0.28,
    sheenColor: new THREE.Color(palette.skin), sheenRoughness: 0.85,
    bumpMap: texture, bumpScale: 0.006,
  }), [palette.skin, texture]);
  const detail = useMemo(() => new THREE.MeshStandardMaterial({ color: palette.lip, roughness: 0.68 }), [palette.lip]);
  useEffect(() => () => { geometry.dispose(); }, [geometry]);
  useEffect(() => () => { skin.dispose(); detail.dispose(); }, [skin, detail]);
  useEffect(() => () => { texture?.dispose(); }, [texture]);
  const tube = (key: string, points: Vec3[], radius: number, material: THREE.Material = skin) =>
    <mesh key={key} material={material}><tubeGeometry args={[new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 20, radius, 8, false]} /></mesh>;
  return <group scale={week < 10 ? 0.65 : 0.94} rotation={[0.04, -0.18, -0.14]} position={[0, 0.03, 0]}>
    <mesh geometry={geometry} material={skin} />
    {week >= 10 && <>
      {[-1, 1].map(side => <group key={side}>
        <mesh position={[side * 0.17, 0.765, 0.401]} rotation={[0, side * 0.2, side * 0.06]} scale={[0.096, 0.028, 0.035]} material={skin}><sphereGeometry args={[1, 24, 16]} /></mesh>
        <Line points={[[side * 0.083, 0.762, 0.429], [side * 0.17, 0.748, 0.439], [side * 0.252, 0.760, 0.408]]} color={palette.lip} transparent opacity={0.7} lineWidth={1.1} />
        <mesh position={[side * 0.447, 0.72, 0.043]} rotation={[0, side * 0.45, 0]} scale={[0.012, 0.066, 0.016]} material={detail}><sphereGeometry args={[1, 20, 14]} /></mesh>
        {[0, 1, 2, 3].map(i => tube(`finger-${side}-${i}`, [
          [side * (0.177 + i * 0.032), 0.35, 0.445],
          [side * (0.17 + i * 0.032), 0.425 - i * 0.012, 0.47],
          [side * (0.16 + i * 0.032), 0.445 - i * 0.013, 0.44],
        ], 0.015))}
        {tube(`thumb-${side}`, [[side * 0.17, 0.28, 0.447], [side * 0.13, 0.32, 0.474], [side * 0.14, 0.365, 0.46]], 0.022)}
        {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[side * (0.115 + i * 0.031), -0.91, 0.535 - i * 0.009]} scale={[0.025 - i * 0.002, 0.026, 0.039]} material={skin}><sphereGeometry args={[1, 16, 12]} /></mesh>)}
      </group>)}
      {tube('upper-lip', [[-0.078, 0.541, 0.459], [-0.027, 0.547, 0.476], [0, 0.541, 0.478], [0.027, 0.547, 0.476], [0.078, 0.541, 0.459]], 0.009, detail)}
      {tube('lower-lip', [[-0.073, 0.532, 0.459], [0, 0.521, 0.474], [0.073, 0.532, 0.459]], 0.013, detail)}
      {tube('cord', [[0, -0.24, 0.355], [0.14, -0.27, 0.49], [0.27, -0.13, 0.56], [0.43, -0.05, 0.49], [0.58, -0.21, 0.28]], 0.034)}
    </>}
  </group>;
}
class SceneBoundary extends Component<{children:ReactNode; fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export default function Baby3D({week}:{week:number}) {
  const {isUSA}=useCountry();
  const [palette,setPalette]=useState<Palette|null>(null);
  const [rotate,setRotate]=useState(false);
  const [reset,setReset]=useState(0);
  const [reduced,setReduced]=useState(false);
  useEffect(()=>{setPalette(readPalette());const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);change();media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  const fallback=<div role="status" className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">{isUSA?'3D is not available on this device. Week information remains available below.':'O 3D não está disponível neste aparelho. As informações da semana continuam disponíveis abaixo.'}</div>;
  return <section className="rounded-2xl border border-primary/20 overflow-hidden bg-card" aria-label={isUSA?'Interactive baby illustration':'Ilustração interativa do bebê'}>
    <div className="px-4 py-3 flex items-center justify-between border-b border-primary/15"><span className="text-sm font-semibold">{isUSA?'Baby · 3D illustration':'Bebê · Ilustração 3D'}</span><span className="text-xs text-primary">{week} {isUSA?'weeks':'semanas'}</span></div>
    <div className="relative h-80 sm:h-96" data-testid="baby-3d-stage">
      {palette && <SceneBoundary fallback={fallback}><Canvas key={reset} camera={{position:[0,0.15,4.6],fov:38}} dpr={[1,1.5]} gl={{antialias:true,alpha:false}} frameloop={rotate&&!reduced?'always':'demand'} fallback={fallback}><color attach="background" args={[palette.background]} /><hemisphereLight args={[palette.skin,palette.background,0.7]} /><directionalLight position={[-3,4,5]} intensity={2.4} /><directionalLight position={[4,0,3]} intensity={0.65} /><directionalLight position={[1,3,-3]} color={palette.skin} intensity={2} /><pointLight position={[-2,-1,-2]} color={palette.primary} intensity={0.6} /><FetalArtwork week={week} palette={palette} /><OrbitControls enablePan={false} minDistance={3} maxDistance={6} target={[0,0.1,0]} autoRotate={rotate&&!reduced} autoRotateSpeed={0.45} /></Canvas></SceneBoundary>}
      <p className="absolute bottom-3 inset-x-3 pointer-events-none flex gap-2 justify-center text-xs text-muted-foreground"><Move className="w-3.5 h-3.5" />{isUSA?'Drag to rotate · Pinch to zoom':'Arraste para girar · Use dois dedos para ampliar'}</p>
    </div>
    <div className="flex flex-wrap gap-2 p-3 border-t border-primary/15"><Button variant="outline" size="sm" onClick={()=>setReset(n=>n+1)}><RotateCcw className="w-4 h-4 mr-2" />{isUSA?'Reset view':'Restaurar posição'}</Button><Button variant="ghost" size="sm" disabled={reduced} aria-pressed={rotate&&!reduced} onClick={()=>setRotate(v=>!v)}>{rotate&&!reduced?<Pause className="w-4 h-4 mr-2" />:<Play className="w-4 h-4 mr-2" />}{isUSA?'Auto rotation':'Rotação automática'}</Button></div>
    <p className="flex gap-2 px-4 pb-4 text-xs leading-5 text-muted-foreground"><Info className="w-4 h-4 shrink-0 mt-0.5" />{isUSA?'Artistic illustration of stages, not an ultrasound, a prediction of your baby’s appearance or a medical assessment.':'Representação artística das fases. Não é ultrassom, previsão da aparência do seu bebê ou avaliação médica.'}</p>
  </section>;
}
