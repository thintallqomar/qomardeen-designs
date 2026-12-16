import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/*
 * The night over the hero, drawn in one fragment shader: light falls from above through a high window,
 * picks out the diaper lattice in gold where it lands, and embers drift up through it. The light leans
 * toward the pointer. It sleeps when off screen, draws one still frame under reduced motion, and the
 * section's own colour shows if WebGL is refused.
 */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;vec2 q=(gl_FragCoord.xy-.5*r)/r.y;
 vec3 sable=vec3(.055,.058,.075);vec3 azure=vec3(.114,.31,.62);vec3 or=vec3(.878,.647,.149);
 // the window the light falls from, leaning toward the pointer
 vec2 src=vec2(mix(-.15,.25,m.x),.62);
 vec2 d=q-src;float ang=atan(d.x,-d.y);float dist=length(d);
 float rays=fbm(vec2(ang*7.,t*.06))*.75+fbm(vec2(ang*19.,-t*.04))*.35;
 rays=smoothstep(.35,1.05,rays);
 float cone=smoothstep(.95,.0,abs(ang))*exp(-dist*.9);
 float light=rays*cone;
 // a soft pool where the light lands
 float pool=exp(-length((q-vec2(src.x*.6,-.55))*vec2(.9,2.2))*2.2);
 // the diaper lattice, glinting where it is lit
 vec2 g=q*s;vec2 dg=vec2(g.x+g.y,g.x-g.y);vec2 f=abs(fract(dg)-.5);
 float line=smoothstep(.035,.0,min(f.x,f.y));
 float dotc=smoothstep(.09,.0,length(fract(dg)-.5));
 float lattice=(line*.55+dotc)*(light*1.6+pool*.5+.05);
 vec3 col=mix(sable,azure*.55,smoothstep(-.6,.9,q.y)*.55);
 col+=or*light*.55+vec3(1.,.86,.55)*light*light*.35;
 col+=or*lattice*.5;
 col+=or*pool*.10;
 // embers drifting up
 for(int i=0;i<3;i++){
  float fi=float(i);vec2 eg=vec2(q.x*(9.+fi*5.),q.y*(9.+fi*5.)-t*(.25+fi*.12));
  vec2 id=floor(eg);vec2 e=fract(eg)-.5;float rnd=h(id+fi*7.);
  vec2 off=vec2(sin(t*.7+rnd*6.28)*.25,(rnd-.5)*.5);
  float ember=smoothstep(.06,.0,length(e-off))*step(.86,rnd);
  float flick=.6+.4*sin(t*3.+rnd*40.);
  col+=vec3(1.,.55,.18)*ember*flick*(.9-fi*.25);
 }
 // vignette
 col*=smoothstep(1.35,.25,length((uv-.5)*vec2(1.2,1.)));
 gl_FragColor=vec4(col,1.);
}`;

export const Night = ({ className = '' }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const o = gl.createShader(type)!;
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return o;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm'), uS = gl.getUniformLocation(pr, 's');

    let w = 0, h = 0, raf = 0, visible = true, mx = 0.5, tx = 0.5;
    const start = performance.now();
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.round(cv.clientWidth * dpr));
      h = Math.max(1, Math.round(cv.clientHeight * dpr));
      cv.width = w; cv.height = h;
      gl.viewport(0, 0, w, h);
    };
    const draw = (now: number) => {
      mx += (tx - mx) * 0.04;
      gl.uniform2f(uR, w, h);
      gl.uniform1f(uT, reduce ? 12 : (now - start) / 1000);
      gl.uniform2f(uM, mx, 0.5);
      gl.uniform1f(uS, cv.clientWidth < 700 ? 9 : 13);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(() => { size(); if (reduce || !visible) draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    const move = (e: PointerEvent) => { tx = e.clientX / window.innerWidth; };
    window.addEventListener('pointermove', move, { passive: true });
    size();
    cv.style.opacity = '1';
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [reduce]);

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 ${className}`} />;
};
