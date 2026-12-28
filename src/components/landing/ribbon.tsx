"use client";

import { useEffect, useRef } from "react";

const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// The stage's band of light, folded like cloth. It dips behind the vault and rises on both sides
const fragment = `
precision highp float;
uniform vec2 size;
uniform float time;
float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  float aspect=size.x/size.y;
  float x=(uv.x-.5)*clamp(aspect,.72,1.9);
  float t=time*.11;
  float center=.2+x*x*.62+x*.2+.025*sin(x*3.2+t*2.);
  float width=.19+.045*sin(x*2.3-t*1.4+1.);
  float d=(uv.y-center)/width;
  float twist=x*2.7+.7*sin(x*2.1+t*1.7)+t;
  float cloth=d*1.35+.55*sin(d*1.8+twist)+.28*sin(d*4.2-twist*1.6);
  float fold=.5+.5*cos(cloth*3.1+twist*1.3);
  float fine=.5+.5*cos(cloth*11.+twist*2.);
  vec3 deep=vec3(.075,.078,.09);
  vec3 pale=vec3(.60,.61,.65);
  vec3 lit=vec3(1.,1.,1.);
  vec3 color=mix(deep,pale,smoothstep(.02,.72,fold));
  color=mix(color,lit,pow(fold,7.)*(.45+.3*fine));
  color*=.88+.12*fine;
  float edge=smoothstep(1.,.955,abs(d));
  color+=lit*.28*smoothstep(.9,.985,abs(d))*edge;
  float alpha=edge*smoothstep(0.,.12,uv.y);
  color+=(noise(gl_FragCoord.xy)-.5)*.035;
  gl_FragColor=vec4(color*alpha,alpha);
}`;

/** Drawn on the graphics card. Still for reduced motion, paused off screen, and simply absent without WebGL. */
export function Ribbon({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    const draw = (now: number) => {
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, still.matches ? 4 : 4 + now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = visible && !still.matches ? requestAnimationFrame(draw) : 0;
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    const resize = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      restart();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restart();
    });
    resize.observe(canvas);
    view.observe(canvas);
    still.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      still.removeEventListener("change", restart);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
