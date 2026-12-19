import { Component, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import { RotateCcw, Pause, Play, Move, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCountry } from '@/contexts/CountryContext';
import * as THREE from 'three';

type Vec3 = [number, number, number];
type Palette = { skin: string; lip: string; background: string; primary: string };
const readPalette = (): Palette => {
  const css = getComputedStyle(document.documentElement);
  const color = (token: string) => `hsl(${css.getPropertyValue(token).trim()})`;
  return {skin:color('--fetal-skin'), lip:color('--fetal-detail'), background:color('--background'), primary:color('--primary')};
};

// Original procedural artwork, not a scan or a clinically validated anatomy model.
function FetalArtwork({ week, palette }: {week: number; palette: Palette}) {
  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({color:palette.skin, roughness:0.62, metalness:0, clearcoat:0.08, clearcoatRoughness:0.8}), [palette.skin]);
  const detail = useMemo(() => new THREE.MeshStandardMaterial({color:palette.lip, roughness:0.8}), [palette.lip]);
  useEffect(()=>()=>{skin.dispose();detail.dispose();},[skin,detail]);
  const t = Math.max(0, Math.min(1,(week-10)/30));
  const head = 0.53 - t*0.07;
  const full = week >= 10;
  const scale = week < 10 ? 0.58+(week-4)*0.055 : 0.8+t*0.2;
  const oval = (key: string, pos: Vec3, sizes: Vec3, mat: THREE.Material=skin, rotation: Vec3=[0,0,0]) => <mesh key={key} position={pos} scale={sizes} rotation={rotation} material={mat}><sphereGeometry args={[1,48,32]} /></mesh>;
  const limb = (key: string, start: Vec3, end: Vec3, radius: number) => {
    const a=new THREE.Vector3(...start), b=new THREE.Vector3(...end), delta=b.clone().sub(a);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
    return <mesh key={key} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={skin}><capsuleGeometry args={[radius, Math.max(0.01,delta.length()-radius*1.5),8,24]} /></mesh>;
  };
  return <group scale={scale} rotation={[0,-0.22,-0.12]} position={[0,0.12,0]}>
    {oval('cranium',[0,0.85,0],[head,head*1.12,head*0.95])}
    {oval('jaw',[0,0.63,0.23],[head*0.78,head*0.7,head*0.68])}
    {oval('neck',[0,0.38,0],[0.19,0.24,0.18])}
    {oval('chest',[0,0.02,0],[0.35+t*0.04,0.54,0.29])}
    {oval('abdomen',[0,-0.24,0.1],[0.36+t*0.05,0.42,0.33])}
    {oval('pelvis',[0,-0.5,0.04],[0.32,0.26,0.28])}
    {full && <>
      {[-1,1].map(side=><group key={side}>
        {oval(`cheek${side}`,[side*0.22,0.68,0.35],[0.18,0.15,0.14])}
        {oval(`eyelid${side}`,[side*0.19,0.86,0.425],[0.115,0.045,0.028])}
        <Line points={[[side*0.10,0.855,0.444],[side*0.19,0.84,0.457],[side*0.28,0.854,0.426]]} color={palette.lip} lineWidth={1.4} />
        {oval(`ear${side}`,[side*head*0.91,0.82,0.04],[0.07,0.13,0.08])}
        {oval(`earInner${side}`,[side*head*0.97,0.82,0.08],[0.025,0.075,0.035],detail)}
        {limb(`upperArm${side}`,[side*0.3,0.22,0],[side*0.51,-0.1,0.17],0.105+t*0.025)}
        {limb(`forearm${side}`,[side*0.51,-0.1,0.17],[side*0.26,0.37,0.4],0.085+t*0.018)}
        {oval(`palm${side}`,[side*0.25,0.4,0.43],[0.095,0.12,0.045],skin,[0,0,side*0.2])}
        {[0,1,2,3].map(i=>limb(`finger${side}-${i}`,[side*(0.19+i*0.035),0.44,0.445],[side*(0.185+i*0.036),0.54-(i===3?0.025:0),0.46],0.017))}
        {limb(`thumb${side}`,[side*0.16,0.38,0.45],[side*0.12,0.44,0.47],0.024)}
        {limb(`thigh${side}`,[side*0.2,-0.45,0.05],[side*0.43,-0.67,0.58],0.155+t*0.015)}
        {limb(`shin${side}`,[side*0.43,-0.67,0.58],[side*0.26,-1.03,0.22],0.11)}
        {oval(`foot${side}`,[side*0.24,-1.04,0.35],[0.10,0.075,0.21],skin,[0,side*0.18,0])}
        {[0,1,2,3,4].map(i=>oval(`toe${side}-${i}`,[side*(0.16+i*0.036),-1.035,0.52-i*0.012],[0.025-i*0.002,0.03,0.045]))}
      </group>)}
      {oval('noseBridge',[0,0.8,0.44],[0.065,0.095,0.06])}
      {oval('noseTip',[0,0.745,0.485],[0.075,0.047,0.055])}
      {oval('upperLip',[0,0.635,0.431],[0.102,0.025,0.028],detail)}
      {oval('lowerLip',[0,0.602,0.43],[0.09,0.025,0.027],detail)}
      {oval('chin',[0,0.535,0.36],[0.14,0.08,0.09])}
      <Line points={[[0,-0.22,0.44],[0.22,-0.3,0.55],[0.39,-0.45,0.46],[0.55,-0.32,0.28],[0.65,-0.12,0]]} color={palette.skin} lineWidth={9} />
    </>}
    {!full && <>{oval('embryoTail',[0.12,-0.59,0.02],[0.2,0.3,0.18],skin,[0,0,-0.6])}{oval('armBud',[-0.29,0,0.15],[0.13,0.16,0.12])}</>}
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
      {palette && <SceneBoundary fallback={fallback}><Canvas key={reset} camera={{position:[0,0.1,4.6],fov:42}} dpr={[1,1.5]} gl={{antialias:true,alpha:false}} frameloop={rotate&&!reduced?'always':'demand'} fallback={fallback}><color attach="background" args={[palette.background]} /><ambientLight intensity={1.2} /><directionalLight position={[3,4,5]} intensity={3} /><directionalLight position={[-4,1,2]} intensity={1.2} /><pointLight position={[0,1,-3]} color={palette.primary} intensity={2} /><FetalArtwork week={week} palette={palette} /><OrbitControls enablePan={false} minDistance={3} maxDistance={6} target={[0,0.1,0]} autoRotate={rotate&&!reduced} autoRotateSpeed={0.45} /></Canvas></SceneBoundary>}
      <p className="absolute bottom-3 inset-x-3 pointer-events-none flex gap-2 justify-center text-xs text-muted-foreground"><Move className="w-3.5 h-3.5" />{isUSA?'Drag to rotate · Pinch to zoom':'Arraste para girar · Use dois dedos para ampliar'}</p>
    </div>
    <div className="flex gap-2 p-3 border-t border-primary/15"><Button variant="outline" size="sm" onClick={()=>setReset(n=>n+1)}><RotateCcw className="w-4 h-4 mr-2" />{isUSA?'Reset view':'Restaurar posição'}</Button><Button variant="ghost" size="sm" disabled={reduced} aria-pressed={rotate&&!reduced} onClick={()=>setRotate(v=>!v)}>{rotate&&!reduced?<Pause className="w-4 h-4 mr-2" />:<Play className="w-4 h-4 mr-2" />}{isUSA?'Auto rotation':'Rotação automática'}</Button></div>
    <p className="flex gap-2 px-4 pb-4 text-xs leading-5 text-muted-foreground"><Info className="w-4 h-4 shrink-0 mt-0.5" />{isUSA?'Artistic illustration of stages, not an ultrasound, a prediction of your baby’s appearance or a medical assessment.':'Representação artística das fases. Não é ultrassom, previsão da aparência do seu bebê ou avaliação médica.'}</p>
  </section>;
}
