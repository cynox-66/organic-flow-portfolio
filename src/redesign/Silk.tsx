import { useEffect, useRef } from "react";

// Flowing silk-style shader, inspired by the React Bits Silk background.
// Raw WebGL, no dependencies, pauses off-screen, respects reduced motion.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
float noise(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(uRes.x/uRes.y, 1.0) * 3.0;
  p += (uMouse - 0.5) * 0.35;
  float t = uTime * 0.18;
  float v = 0.0;
  vec2 q = p;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    q += vec2(sin(q.y*1.3 + t*(1.0+fi*0.2) + fi), cos(q.x*1.1 - t*(0.8+fi*0.15) + fi*1.7)) * 0.55;
    v += sin(q.x*1.2 + q.y*0.9 + fi) * 0.5 / (1.0 + fi*0.5);
  }
  float s = 0.5 + 0.5 * sin(v * 3.0 + t);
  s = pow(s, 2.2);
  vec3 base = vec3(0.035, 0.035, 0.05);
  vec3 c1 = vec3(0.98, 0.62, 0.42);
  vec3 c2 = vec3(0.55, 0.36, 0.95);
  vec3 col = base + mix(c2, c1, uv.x + 0.2*sin(v)) * s * 0.55;
  col += (noise(gl_FragCoord.xy + uTime) - 0.5) * 0.025;
  float vig = smoothstep(1.25, 0.2, length(uv - vec2(0.62, 0.5)));
  col *= 0.35 + 0.65 * vig;
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const Silk = ({ className = "" }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let raf = 0, visible = true;
    const lite0 = window.matchMedia("(pointer:coarse), (max-width:860px)").matches;
    const resize = () => {
      const lite = window.matchMedia("(pointer:coarse), (max-width:860px)").matches;
      const scale = lite ? 0.4 : Math.min(window.devicePixelRatio || 1, 1.25) * 0.6;
      canvas.width = Math.max(2, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(2, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = 1 - e.clientY / window.innerHeight;
    };
    const start = performance.now();
    let lastT = 0;
    const frame = (now = 0) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (lite0 && now - lastT < 33) return;
      lastT = now;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduce ? 4 : (performance.now() - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    frame();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
};
export default Silk;
