import { useEffect, useRef } from 'react';

/**
 * Atlas's mark: a sphere of liquid light. Rivers of colour (the site's cyan, blue, violet and pink)
 * flow over a dark glass core, thin bright currents trace through them, and a film of iridescence
 * catches the rim. It is drawn live with one small WebGL shader (original artwork).
 *
 *   idle      → a slow, calm drift; the highlight turns toward your pointer
 *   thinking  → the currents speed up and a ring of light starts orbiting
 *   speaking  → the surface swells with the voice (real loudness when audio plays)
 *   listening → light is drawn inward, ripple by ripple
 *
 * Typing in the composer sends a ripple through it (pulseAtlasOrb). It only animates while on screen
 * and while the tab is visible, eases off when calm, and shows one still frame with reduced motion.
 * Without WebGL it falls back to a still CSS gradient orb. Decorative: hidden from screen readers.
 */
export type OrbState = 'idle' | 'thinking' | 'speaking' | 'listening';

const MODE: Record<OrbState, { speed: number; energy: number; ring: number; listen: number }> = {
  idle: { speed: 0.35, energy: 0.32, ring: 0, listen: 0 },
  thinking: { speed: 1.25, energy: 0.9, ring: 1, listen: 0 },
  speaking: { speed: 0.7, energy: 0.62, ring: 0, listen: 0 },
  listening: { speed: 0.55, energy: 0.55, ring: 0, listen: 1 },
};

/* Signals shared by every orb on the page: a typing ripple and the loudness of Atlas's voice. */
const signal = { pulse: 0, level: 0 };
/** A ripple through the orb, e.g. on each keystroke. */
export const pulseAtlasOrb = (amount = 0.55) => { signal.pulse = Math.min(1, signal.pulse + amount); };
/** Loudness of the voice that is playing, 0–1 (0 when quiet). */
export const setAtlasVoiceLevel = (level: number) => { signal.level = Math.max(0, Math.min(1, level)); };

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uEnergy; uniform float uRing; uniform float uListen;
uniform vec2 uLook; uniform float uLevel; uniform float uPulse; uniform float uPx;

float hash(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){float a=0.5,s=0.0;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.02+vec3(1.7,9.2,3.1);a*=0.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

void main(){
  vec3 cyan=vec3(0.13,0.86,0.96), blue=vec3(0.22,0.46,1.0), violet=vec3(0.55,0.3,1.0), pink=vec3(1.0,0.3,0.62);
  vec2 uv=(gl_FragCoord.xy*2.0-uRes)/uRes.y*1.5;
  float t=uTime;
  float r=length(uv); float ang=atan(uv.y,uv.x);

  // the edge swells with the voice and shivers a little when typed into
  float wob=uLevel*0.045*(0.6*sin(ang*3.0+t*7.0)+0.4*sin(ang*5.0-t*9.0))+uPulse*0.02*sin(ang*6.0+t*12.0);
  float R=1.0+wob+uLevel*0.03;
  float rr=r/R;
  float a=smoothstep(1.0+uPx,1.0-uPx,rr);

  vec3 col=vec3(0.0);
  if(rr<1.0+uPx){
    vec2 q=uv/R;
    float z=sqrt(max(1.0-dot(q,q),0.0));
    vec3 n=vec3(q,z);
    // seen through curved glass: the middle is magnified, the edge compressed
    vec2 w=q*(0.78+0.22*z);
    w-=uLook*0.12*z;
    // a slow swirl, faster while thinking, drawn in while listening
    float tt=t*0.55;
    float sw=(0.9+uEnergy*0.8)*(1.0-dot(w,w)*0.6);
    w=rot(sw*0.6*sin(tt*0.5)+dot(w,w)*1.2*(0.4+uEnergy))*w;
    w+=0.22*vec2(sin(w.y*2.3+tt*1.3),cos(w.x*2.1-tt*1.1));
    w+=0.09*vec2(sin(w.y*4.7-tt*1.9),cos(w.x*4.3+tt*1.7));
    w*=1.0+uListen*0.35*(0.5+0.5*sin(t*3.0));

    // deep indigo glass
    col=mix(vec3(0.02,0.03,0.11),vec3(0.06,0.05,0.2),z);

    // four lights drifting inside the sphere, each a soft cloud of one colour
    float spread=0.62+0.12*uLevel-0.2*uListen;
    for(int i=0;i<4;i++){
      float fi=float(i);
      float ph=fi*1.618*3.14159;
      vec3 c=vec3(sin(tt*(0.55+fi*0.09)+ph),cos(tt*(0.7-fi*0.07)+ph*1.3),sin(tt*0.5+ph*0.7));
      vec2 d=w-c.xy*spread;
      float size=2.6+fi*0.4-uLevel*0.6;
      float g=exp(-dot(d,d)*size*(1.6-0.5*c.z));
      vec3 lc=i==0?cyan:i==1?violet:i==2?pink:blue;
      col+=lc*lc*g*(0.55+0.45*c.z)*(0.9+0.9*uEnergy+0.8*uLevel);
    }
    // silk: soft folds of light through the colour
    float fold=sin(w.x*5.0+w.y*3.0+t*0.9+2.0*fbm(vec3(w*1.6,t*0.15)));
    float silk=pow(0.5+0.5*fold,14.0);
    col+=mix(col,vec3(1.0),0.25)*silk*(0.35+0.4*uEnergy);
    // a white-hot core that brightens with energy and voice
    col+=vec3(0.85,0.92,1.0)*exp(-dot(w,w)*7.0)*(0.08+0.25*uEnergy+0.5*uLevel);

    // light pulled inward while listening
    col+=cyan*pow(0.5+0.5*sin(rr*16.0+t*5.0),8.0)*(1.0-rr)*uListen*0.5;
    // the typing ripple travels from the rim to the core
    col+=mix(cyan,vec3(1.0),0.5)*exp(-pow((rr-(1.0-uPulse))*7.0,2.0))*uPulse*0.6;

    // glass: iridescent rim, light gathered at the bottom, a crisp key light and a broad sheen
    float fres=pow(1.0-z,2.2);
    vec3 film=mix(mix(cyan,violet,0.5+0.5*sin(ang+t*0.4)),pink,0.35+0.35*sin(ang*2.0-t*0.5));
    col=mix(col,film*film*1.3,fres*0.5);
    col+=mix(blue,cyan,0.5)*pow(max(-n.y,0.0),2.5)*(1.0-fres)*0.35;
    vec3 L=normalize(vec3(-0.45+uLook.x*0.6,0.6+uLook.y*0.5,0.66));
    vec3 H=normalize(L+vec3(0.0,0.0,1.0));
    float nh=max(dot(n,H),0.0);
    col+=vec3(1.0)*(pow(nh,240.0)*1.4+pow(nh,24.0)*0.12);
    // a thin bright edge where the glass turns away
    col+=vec3(0.85,0.92,1.0)*smoothstep(0.86,0.99,rr)*smoothstep(1.0,0.97,rr)*0.35*(0.6+0.4*n.y);
    col=1.0-exp(-col*1.35);
  }

  // halo: coloured light spilling around the glass
  float halo=exp(-max(rr-1.0,0.0)*6.5)*smoothstep(1.6,1.0,rr)*(0.22+0.35*uEnergy+0.45*uLevel);
  vec3 haloCol=mix(mix(cyan,violet,0.5+0.5*sin(ang+t*0.5)),pink,0.3+0.3*sin(ang*2.0-t*0.7));

  // the orbit ring (thinking): a tilted ellipse of light with bright beads travelling along it
  vec2 o=rot(-0.42)*uv;
  float band=exp(-pow((length(vec2(o.x,o.y/0.26))-1.24)*18.0,2.0));
  float oa=atan(o.y/0.26,o.x);
  float beads=pow(0.5+0.5*sin(oa*3.0-t*3.2),10.0);
  float behind=step(0.0,o.y)*step(rr,1.0);   // the far half passes behind the sphere
  float ring=band*(0.2+1.0*beads)*uRing*(1.0-behind*0.92);
  vec3 ringCol=mix(mix(cyan,violet,0.5+0.5*sin(oa-t)),vec3(1.0),beads*0.5);

  // composite, premultiplied: sphere over halo, ring over both
  vec3 rgb=col*a+haloCol*halo*(1.0-a);
  float alpha=a+halo*(1.0-a);
  rgb=rgb*(1.0-ring)+ringCol*ring;
  alpha=alpha+ring*(1.0-alpha);
  gl_FragColor=vec4(rgb,clamp(alpha,0.0,1.0));
}`;

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

type Uniforms = { time: number; energy: number; ring: number; listen: number; lookX: number; lookY: number; level: number; pulse: number };
type Draw = (u: Uniforms) => void;

function setup(canvas: HTMLCanvasElement): Draw | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const at = {
    res: u('uRes'), time: u('uTime'), energy: u('uEnergy'), ring: u('uRing'), listen: u('uListen'),
    look: u('uLook'), level: u('uLevel'), pulse: u('uPulse'), px: u('uPx'),
  };
  return v => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.res, canvas.width, canvas.height);
    gl.uniform1f(at.px, 3.2 / canvas.height);
    gl.uniform1f(at.time, v.time);
    gl.uniform1f(at.energy, v.energy);
    gl.uniform1f(at.ring, v.ring);
    gl.uniform1f(at.listen, v.listen);
    gl.uniform2f(at.look, v.lookX, v.lookY);
    gl.uniform1f(at.level, v.level);
    gl.uniform1f(at.pulse, v.pulse);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

const FALLBACK =
  'radial-gradient(circle at 34% 28%, rgba(255,255,255,.55), transparent 22%),' +
  'radial-gradient(circle at 70% 70%, rgba(236,72,153,.55), transparent 50%),' +
  'radial-gradient(circle at 62% 38%, rgba(139,92,246,.75), transparent 55%),' +
  'radial-gradient(circle at 36% 62%, rgba(34,211,238,.8), transparent 55%), #050b1c';

/** How much larger than the sphere the canvas is, for the halo and the orbit ring. */
const SPILL = 1.5;

type Props = {
  size?: number;
  state?: OrbState;
  className?: string;
  /** Turn the highlight toward the pointer. */
  follow?: boolean;
  /** Start out drawn at this size (crisp while a shared-layout move scales it), then settle to its own. */
  startRes?: number;
};

const AtlasOrb = ({ size = 32, state = 'idle', className = '', follow = false, startRes }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const fallbackRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const followRef = useRef(follow);
  followRef.current = follow;

  useEffect(() => {
    const canvas = ref.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Small orbs get full sharpness; large ones are capped to stay light on phones.
    const backing = (css: number) => Math.min(520, Math.round(css * SPILL * (css <= 48 ? dpr : Math.min(dpr, 1.75))));
    const resize = (css: number) => {
      const px = backing(css);
      if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    };
    resize(Math.max(size, startRes ?? 0));
    const draw = setup(canvas);
    if (!draw) {
      canvas.style.display = 'none';
      if (fallbackRef.current) fallbackRef.current.style.display = 'block';
      return;
    }
    const m0 = MODE[stateRef.current];
    const u: Uniforms = { time: 7.3, energy: m0.energy, ring: m0.ring, listen: m0.listen, lookX: 0, lookY: 0, level: 0, pulse: 0 };
    draw(u);
    let settle = 0;
    if (startRes && startRes > size) settle = window.setTimeout(() => { resize(size); draw(u); }, 900);
    // free the GPU context as soon as this orb goes (orbs come and go as Atlas opens and closes)
    const release = () => window.setTimeout(() => {
      if (!canvas.isConnected) (canvas.getContext('webgl') as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
    }, 0);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => { window.clearTimeout(settle); release(); };

    let raf = 0;
    let last = 0;
    let speed = m0.speed;
    let onScreen = false;
    let lastScroll = 0;
    let lookTX = 0, lookTY = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    const onPointer = (e: PointerEvent) => {
      if (!followRef.current || e.pointerType === 'touch') return;
      const b = wrap.getBoundingClientRect();
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const reach = Math.max(260, b.width * 3);
      lookTX = Math.max(-1, Math.min(1, (e.clientX - cx) / reach));
      lookTY = Math.max(-1, Math.min(1, -(e.clientY - cy) / reach));
    };
    const tick = (now: number) => {
      const s = stateRef.current;
      const calm = s === 'idle' && signal.pulse < 0.01;
      // Calm: ~30 frames a second looks the same; while the page scrolls the calm orb holds still.
      if (calm && last && (now - last < 33 || now - lastScroll < 180)) { raf = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const m = MODE[s];
      const k = Math.min(1, dt * 3);
      speed += (m.speed - speed) * k;
      u.energy += (m.energy - u.energy) * Math.min(1, dt * 4);
      u.ring += (m.ring - u.ring) * Math.min(1, dt * 2.5);
      u.listen += (m.listen - u.listen) * k;
      // the voice: real loudness when there is some, otherwise a gentle synthetic breath
      const voice = s === 'speaking' ? (signal.level > 0.02 ? signal.level : 0.35 + 0.3 * Math.sin(now / 170) * Math.sin(now / 410)) : 0;
      u.level += (voice - u.level) * Math.min(1, dt * 14);
      u.pulse = signal.pulse;
      u.lookX += (lookTX - u.lookX) * Math.min(1, dt * 3.5);
      u.lookY += (lookTY - u.lookY) * Math.min(1, dt * 3.5);
      u.time += dt * (speed + u.pulse * 1.2);
      draw(u);
      raf = requestAnimationFrame(tick);
    };
    // the ripple fades out on its own (shared by all orbs)
    const decay = window.setInterval(() => { signal.pulse *= 0.86; if (signal.pulse < 0.005) signal.pulse = 0; }, 40);
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (onScreen && document.visibilityState === 'visible') raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    io.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.clearInterval(decay);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('pointermove', onPointer);
      release();
    };
  }, [size, startRes]);

  const outer = Math.round(size * SPILL);
  return (
    <span
      ref={wrapRef}
      className={`atlas-orb relative inline-grid place-items-center shrink-0 rounded-full ${className}`}
      data-state={state}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <canvas
        ref={ref}
        className="pointer-events-none absolute block"
        style={{ width: outer, height: outer, left: (size - outer) / 2, top: (size - outer) / 2 }}
      />
      <span ref={fallbackRef} className="hidden h-full w-full rounded-full" style={{ background: FALLBACK }} />
    </span>
  );
};

export default AtlasOrb;
