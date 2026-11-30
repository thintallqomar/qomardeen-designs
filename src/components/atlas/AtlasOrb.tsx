import { useEffect, useRef } from 'react';

/**
 * Atlas's mark: a dark glass sphere with three ribbons of silk light folding inside it.
 * Drawn live with a small WebGL shader (original artwork, the site's cyan / blue / violet / pink palette).
 *   idle → slow, calm drift · thinking → faster and brighter · speaking → it breathes.
 * It only animates while on screen and while the tab is visible; with reduced motion it shows one still frame.
 * Without WebGL it falls back to a still CSS gradient orb. Decorative: hidden from screen readers.
 */
export type OrbState = 'idle' | 'thinking' | 'speaking';

const SPEED: Record<OrbState, number> = { idle: 0.45, thinking: 1.4, speaking: 0.9 };
const ENERGY: Record<OrbState, number> = { idle: 0.35, thinking: 0.85, speaking: 0.6 };

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uEnergy;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// one silk ribbon: a soft sheet that folds along a travelling wave, pinched at both ends, with bright hems
vec3 ribbon(vec2 uv,float t,float ph,float ang,float amp,float k,vec3 colA,vec3 colB){
  vec2 p=rot(ang+0.35*sin(t*0.4+ph))*uv;
  float x=p.x;
  float env=pow(clamp(1.0-x*x/0.92,0.0,1.0),1.4);
  float c=amp*sin(x*k+t*1.1+ph)*env+0.18*sin(x*2.3-t*0.7+ph*1.7)*env;
  float w=(0.10+0.22*(0.5+0.5*sin(x*3.1+t*0.9+ph*2.0)))*env+0.004;
  float d=(p.y-c)/w;
  float sheet=exp(-d*d*1.6);
  float hem=exp(-pow(abs(d)-1.0,2.0)*14.0)*smoothstep(0.0,0.25,env);
  float twist=0.5+0.5*sin(x*6.0-t*1.6+ph); // the fold catching light
  vec3 col=mix(colA,colB,clamp(0.5+0.5*x+0.3*sin(t+ph),0.0,1.0));
  return col*(sheet*(0.22+0.35*twist)+hem*(0.55+0.6*twist))*env;
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.0-uRes)/uRes.y; uv*=1.3;
  float r=length(uv); float px=2.4/uRes.y;
  float t=uTime;
  vec3 cyan=vec3(0.16,0.85,0.95), blue=vec3(0.28,0.5,1.0), violet=vec3(0.58,0.38,1.0), pink=vec3(1.0,0.36,0.66), white=vec3(0.9,0.97,1.0);
  float ang=atan(uv.y,uv.x);
  // halo outside the glass
  float halo=exp(-max(r-1.0,0.0)*10.0)*smoothstep(1.4,1.0,r)*(0.35+0.25*uEnergy);
  vec3 haloCol=mix(mix(cyan,violet,0.5+0.5*sin(ang+t*0.6)),pink,0.3+0.3*sin(ang*2.0-t*0.9));
  vec3 col=vec3(0.0); float a=smoothstep(1.0+px,1.0-px,r);
  if(r<1.0+px){
    float z=sqrt(max(1.0-r*r,0.0));
    // deep glass body with a faint coloured bloom
    vec3 body=vec3(0.01,0.018,0.045)+mix(blue,violet,0.5+0.5*sin(t*0.3))*0.06*z;
    vec3 silk=vec3(0.0);
    float e=0.75+0.5*uEnergy;
    silk+=ribbon(uv,t*0.9,0.0, 0.3,0.34,2.6,cyan,blue);
    silk+=ribbon(uv,t*0.8,2.1,-0.9,0.30,3.1,violet,cyan);
    silk+=ribbon(uv,t*1.0,4.2, 1.9,0.26,2.2,pink,violet)*0.75;
    silk*=e*(0.55+0.45*z);
    // where ribbons overlap they bloom toward white
    float lum=dot(silk,vec3(0.33));
    silk+=white*smoothstep(0.55,1.4,lum)*0.5;
    float core=exp(-r*r*7.0)*(0.08+0.18*uEnergy);
    float fres=pow(1.0-z,2.6);
    vec3 rim=mix(mix(cyan,violet,0.5+0.5*sin(ang+t*0.8)),pink,0.25+0.25*sin(ang*3.0-t));
    float spec=pow(max(dot(vec3(uv,z),normalize(vec3(-0.5,0.6,0.62))),0.0),40.0);
    col=body+silk+white*core+rim*fres*0.5+white*spec*0.28;
  }
  col=mix(haloCol*halo,col,a);
  float alpha=max(a,halo);
  col=1.0-exp(-col*1.65);
  gl_FragColor=vec4(col*alpha,alpha);
}`;

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

type Draw = (time: number, energy: number) => void;

function setup(canvas: HTMLCanvasElement): Draw | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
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
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uEnergy = gl.getUniformLocation(prog, 'uEnergy');
  return (time, energy) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    gl.uniform1f(uEnergy, energy);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

const FALLBACK =
  'radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), transparent 30%),' +
  'radial-gradient(circle at 60% 60%, rgba(139,92,246,.7), transparent 55%),' +
  'radial-gradient(circle at 40% 55%, rgba(44,212,236,.75), transparent 55%), #050b1c';

const AtlasOrb = ({ size = 32, state = 'idle', className = '' }: { size?: number; state?: OrbState; className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    // the halo spills past the sphere, so the canvas is a little larger than the orb
    const px = Math.round(size * 1.3 * dpr);
    canvas.width = px;
    canvas.height = px;
    const draw = setup(canvas);
    if (!draw) {
      canvas.style.display = 'none';
      if (fallbackRef.current) fallbackRef.current.style.display = 'block';
      return;
    }
    let t = 3.2; // a good-looking first pose, also the still frame
    let energy = ENERGY[stateRef.current];
    draw(t, energy);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let last = 0;
    let speed = SPEED[stateRef.current];
    let onScreen = false;
    let lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    const tick = (now: number) => {
      const s = stateRef.current;
      // While idle the drift is slow, so ~24 frames a second looks the same and saves most of the work;
      // and while the page is being scrolled the idle orb holds still, leaving the frame budget to the scroll.
      if (s === 'idle' && last && (now - last < 40 || now - lastScroll < 180)) { raf = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      // ease between states so a change never jumps
      speed += (SPEED[s] - speed) * Math.min(1, dt * 3);
      const target = s === 'speaking' ? ENERGY.speaking + 0.25 * Math.sin(now / 180) : ENERGY[s];
      energy += (target - energy) * Math.min(1, dt * 4);
      t += dt * speed;
      draw(t, energy);
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (onScreen && document.visibilityState === 'visible') raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    io.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [size]);

  const outer = Math.round(size * 1.3);
  return (
    <span
      className={`atlas-orb relative inline-grid place-items-center shrink-0 rounded-full ${className}`}
      data-state={state}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <canvas ref={ref} className="pointer-events-none absolute block" style={{ width: outer, height: outer, left: (size - outer) / 2, top: (size - outer) / 2 }} />
      <span ref={fallbackRef} className="hidden h-full w-full rounded-full" style={{ background: FALLBACK }} />
    </span>
  );
};

export default AtlasOrb;
