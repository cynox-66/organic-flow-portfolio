import { useEffect, useRef } from "react";

// Dark glossy orb: ray-shaded sphere in a fragment shader (fresnel rim, soft spec, slow swirl).
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
void main(){
  vec2 uv = (gl_FragCoord.xy / uRes - 0.5) * 2.0;
  float r = length(uv);
  if (r > 1.0) { gl_FragColor = vec4(0.0); return; }
  float z = sqrt(1.0 - r*r);
  vec3 n = normalize(vec3(uv, z));
  float a = uTime * 0.25 + uMouse.x * 1.2;
  mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 q = R * n.xy;
  float swirl = sin(q.x*4.0 + sin(q.y*3.0 + uTime*0.4)*1.5) * 0.5 + 0.5;
  vec3 L = normalize(vec3(-0.5 + uMouse.x*0.4, 0.6 + uMouse.y*0.3, 0.8));
  float diff = max(dot(n, L), 0.0);
  vec3 H = normalize(L + vec3(0.0,0.0,1.0));
  float spec = pow(max(dot(n, H), 0.0), 60.0);
  float fres = pow(1.0 - z, 2.4);
  vec3 base = mix(vec3(0.05,0.045,0.09), vec3(0.22,0.12,0.32), swirl*0.55);
  vec3 col = base * (0.35 + diff*0.9) + vec3(1.0,0.7,0.52) * fres * 0.55 + vec3(1.0) * spec * 0.55;
  float edge = smoothstep(1.0, 0.985, r);
  float al = edge * clamp(0.5 + fres * 0.9 + spec * 0.8 + (1.0 - z) * 0.1, 0.0, 1.0); // glass: see-through core, solid rim
  gl_FragColor = vec4(col * al, al);
}`;
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const Orb = ({ className = "" }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    const mk = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "uRes"), uT = gl.getUniformLocation(pr, "uTime"), uM = gl.getUniformLocation(pr, "uMouse");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = { x: 0, y: 0, tx: 0, ty: 0 }; let vis = true, raf = 0; const t0 = performance.now();
    const rs = () => { const d = Math.min(devicePixelRatio || 1, 1.5); c.width = c.clientWidth * d; c.height = c.clientHeight * d; gl.viewport(0, 0, c.width, c.height); };
    const mv = (e: PointerEvent) => { m.tx = e.clientX / innerWidth - 0.5; m.ty = 0.5 - e.clientY / innerHeight; };
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting)); io.observe(c);
    const f = () => { raf = requestAnimationFrame(f); if (!vis || c.parentElement?.dataset.on === "0") return; m.x += (m.tx - m.x) * 0.05; m.y += (m.ty - m.y) * 0.05;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, reduce ? 2 : (performance.now() - t0) / 1000); gl.uniform2f(uM, m.x, m.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3); };
    rs(); addEventListener("resize", rs); addEventListener("pointermove", mv); f();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", rs); removeEventListener("pointermove", mv); };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
};
export default Orb;
