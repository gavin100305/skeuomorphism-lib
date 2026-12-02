"use client";

import { useEffect, useRef, type RefObject } from "react";

export type BurstTimeline = { start: number; duration: number };

const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform float aspect;
uniform float entry;
uniform float dark;
uniform float swell;
uniform vec2 tilt;

vec3 pearl(float t) {
  vec3 silver = vec3(0.94, 0.96, 0.95);
  vec3 sage = vec3(0.27, 0.79, 0.60);
  vec3 blue = vec3(0.37, 0.57, 0.94);
  vec3 gold = vec3(0.98, 0.73, 0.39);
  return mix(mix(silver, sage, smoothstep(0.0, 0.38, t)),
    mix(blue, gold, smoothstep(0.69, 1.0, t)), smoothstep(0.36, 0.74, t));
}

float crestGrain(float angle, float wave, float ridge) {
  float band = floor(wave);
  // Group fine glints into short runs along each crest.
  float run = smoothstep(-0.05, 0.80, cos(angle * 11.0 + band * 2.39));
  float grain = cos(angle * 143.0 + 1.6 * sin(angle * 53.0 + band * 2.1));
  float flecks = smoothstep(0.18, 0.86, grain);
  return run * flecks * pow(ridge, 64.0);
}

void main() {
  vec2 p = (uv - 0.5) * vec2(max(aspect, 0.8), 1.0);
  float radius = length(p);
  float angle = atan(p.y, p.x + 0.0001);
  float edge = radius / (0.5 * length(vec2(max(aspect, 0.8), 1.0)));
  float front = 1.33 * (1.0 - pow(1.0 - entry, 1.65));
  float reveal = 1.0 - smoothstep(front - 0.10, front + 0.07, edge);
  float crest = (1.0 - smoothstep(0.0, 0.11, abs(edge - front)))
    * smoothstep(0.0, 0.14, entry) * (1.0 - smoothstep(0.70, 1.0, entry));
  float twist = angle + radius * 2.2;
  float fold = radius + 0.085 * sin(twist * 3.0)
    + 0.032 * sin(twist * 5.0 + radius * 4.0);
  // Shift the wave ridges radially while keeping their angular shape fixed.
  float bend = fold * 23.0 + swell - crest * 0.7;
  vec2 radial = p / max(radius, 0.001);
  float facing = dot(radial, normalize(vec2(-0.8, 0.6) + tilt * 0.48));
  float reflection = bend + facing * 0.9;
  float slope = sin(reflection) * 0.7 + sin(bend * 1.83 + sin(angle * 2.0)) * 0.3;
  float t = clamp(0.51 + 0.46 * slope + 0.12 * sin(twist * 2.0)
    + dot(tilt, vec2(0.11, 0.08)), 0.0, 1.0);
  float ridgePhase = reflection + 0.50;
  float ridge = max(0.0, cos(ridgePhase));
  float brush = cos(fold * 410.0 + sin(angle * 9.0) * 2.0);
  float glint = pow(ridge, 17.0) * (0.82 + 0.18 * facing);
  glint += pow(ridge, 5.0) * (0.08 + 0.05 * brush);
  float light = 0.72 + 0.27 * cos(reflection - 0.8);
  vec3 orange = vec3(0.97, 0.74, 0.53);
  vec3 blue = vec3(0.20, 0.46, 0.98);
  vec3 green = mix(vec3(0.08, 0.36, 0.40), vec3(0.13, 0.72, 0.48), t);
  float hue = sin(twist * 2.0 + bend * 0.27);
  float blueBand = 1.0 - smoothstep(-0.71, -0.38, hue);
  float orangeBand = smoothstep(0.91, 0.995, hue);
  float foilDepth = mix(0.24, 1.0, smoothstep(0.08, 0.91, t));
  vec3 pigment = mix(mix(green, blue, blueBand), orange, orangeBand);
  vec3 color = mix(pearl(t), pigment * foilDepth * light, dark);
  vec3 coolMetal = mix(vec3(0.72, 0.97, 0.88), vec3(0.78, 0.87, 1.0), blueBand);
  vec3 metal = mix(coolMetal, vec3(1.0, 0.90, 0.78), orangeBand);
  float polish = glint * mix(0.85, 0.91, dark) + crest * 0.15;
  float grain = crestGrain(angle, ridgePhase / 6.2831853 + 0.5, ridge);
  vec3 highlight = mix(mix(vec3(1.0), metal, dark), vec3(1.0, 0.99, 0.98), grain * 0.8);
  color = mix(color, highlight, clamp(polish + grain * 0.34, 0.0, 1.0));
  float opacity = mix(0.85, 0.94, dark) * (0.85 + 0.15 * light);
  opacity = mix(opacity, 1.0, grain * 0.65) * reveal;
  gl_FragColor = vec4(color * opacity, opacity);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function HeroArtwork({ burstRef }: { burstRef: RefObject<BurstTimeline | null> }) {
  const artwork = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = artwork.current;
    const surface = canvas?.parentElement;
    const hero = canvas?.closest<HTMLElement>(".desk-hero");
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!canvas || !surface || !hero || !gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const dispose = () => {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
    if (!vertex || !fragment || !program || !buffer) {
      dispose();
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      dispose();
      return;
    }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const aspect = gl.getUniformLocation(program, "aspect");
    const entry = gl.getUniformLocation(program, "entry");
    const dark = gl.getUniformLocation(program, "dark");
    const swell = gl.getUniformLocation(program, "swell");
    const tilt = gl.getUniformLocation(program, "tilt");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    let last = 0;
    let swellTime = 0;
    const swellPeriod = 8000;
    let bounds = { left: 0, top: 0, width: 1, height: 1 };
    const pointer = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    function draw(now = performance.now()) {
      if (!gl) return;
      const timeline = burstRef.current;
      const progress = reduced.matches ? 1 : timeline
        ? Math.min(1, Math.max(0, (now - timeline.start) / timeline.duration))
        : 0;
      gl.uniform1f(entry, progress);
      gl.uniform1f(swell, reduced.matches ? 0 : 0.36 * Math.sin(swellTime / swellPeriod * 2 * Math.PI));
      gl.uniform2f(tilt, current.x, current.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function resize() {
      if (!canvas || !gl) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      bounds = { left: left + scrollX, top: top + scrollY, width, height };
      const scale = Math.min(0.65, 840 / width);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(aspect, width / height);
      gl.uniform1f(dark, getComputedStyle(canvas).colorScheme === "dark" ? 1 : 0);
      draw();
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const timeline = burstRef.current;
      const entering = timeline && now >= timeline.start && now < timeline.start + timeline.duration;
      if (now - last < (entering ? 15 : 40)) return;
      if (last) swellTime = (swellTime + Math.min(now - last, 80)) % swellPeriod;
      last = now;
      current.x += (pointer.x - current.x) * 0.12;
      current.y += (pointer.y - current.y) * 0.12;
      draw(now);
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      if (document.hidden || !visible) return;
      if (reduced.matches) {
        current.x = current.y = pointer.x = pointer.y = 0;
        draw();
        return;
      }
      last = 0;
      frame = requestAnimationFrame(tick);
    }

    const move = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      pointer.x = 0.35 * (2 * (event.pageX - bounds.left) / bounds.width - 1);
      pointer.y = 0.35 * (2 * (event.pageY - bounds.top) / bounds.height - 1);
    };
    const clear = () => { pointer.x = pointer.y = 0; };
    const size = new ResizeObserver(resize);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    });
    const theme = new MutationObserver(resize);
    resize();
    surface.dataset.foilReady = "";
    size.observe(canvas);
    viewport.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    reduced.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", clear);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      viewport.disconnect();
      theme.disconnect();
      reduced.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateMotion);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", clear);
      delete surface.dataset.foilReady;
      dispose();
    };
  }, [burstRef]);

  return (
    <div className="desk-artwork" aria-hidden="true">
      <canvas className="desk-artwork-foil" ref={artwork} />
    </div>
  );
}
