"use client";

import { useEffect, useRef } from "react";
import { CLYRION_PATH } from "./clyrion-path";

type Props = {
  className?: string;
  /** Particle count (lower on low-end devices). */
  count?: number;
  /** Twinkling background stars. */
  stars?: boolean;
  /** Render only a full-canvas star field, without the particle logo. */
  starsOnly?: boolean;
  /** Milliseconds the sphere / logo stay on screen before switching. */
  holdSphere?: number;
  holdLogo?: number;
  color?: string;
};

export default function ParticleMark({
  className = "",
  count = 24000,
  stars = true,
  starsOnly = false,
  holdSphere = 5000,
  holdLogo = 6500,
  color = "#AC201C",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    if (starsOnly) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let W = 0, H = 0, dpr = 1, raf = 0, last = 0;
      // Normalized coordinates and velocities make the field drift smoothly
      // across any viewport size; stars wrap to the opposite edge forever.
      const starPoints = Array.from({ length: 220 }, () => [
        Math.random(),
        Math.random(),
        Math.random(),
        (0.012 + Math.random() * 0.024) * (Math.random() < 0.5 ? -1 : 1),
        (0.002 + Math.random() * 0.008) * (Math.random() < 0.5 ? -1 : 1),
      ]);
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = cv.clientWidth;
        H = cv.clientHeight;
        cv.width = Math.max(1, Math.round(W * dpr));
        cv.height = Math.max(1, Math.round(H * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(cv);
      resize();
      const frame = (now: number) => {
        const dt = Math.min((now - (last || now)) / 1000, 0.05);
        last = now;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "rgb(200,210,255)";
        for (const st of starPoints) {
          // Keep the motion subtle but continuous, even with reduced-motion enabled.
          const motionScale = reduce ? 0.35 : 1;
          st[0] += st[3] * dt * motionScale;
          st[1] += st[4] * dt * motionScale;
          if (st[0] < 0) st[0] += 1;
          else if (st[0] > 1) st[0] -= 1;
          if (st[1] < 0) st[1] += 1;
          else if (st[1] > 1) st[1] -= 1;
          const twinkle = reduce ? 0.72 : 0.4 + 0.6 * Math.abs(Math.sin(now * 0.0004 * (1 + st[2] * 2) + st[2] * 20));
          ctx.globalAlpha = 0.6 * twinkle;
          const size = st[2] > 0.88 ? 1.6 : 1;
          ctx.fillRect(st[0] * W, st[1] * H, size, size);
        }
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      };
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = Math.max(100, Math.floor(count));
    let W = 0, H = 0, R = 0, cx = 0, cy = 0;

    // Rasterize the SVG path into an offscreen canvas, then sample its pixels.
    const SW = 790, SH = 712;
    const off = document.createElement("canvas");
    off.width = SW;
    off.height = SH;
    const oc = off.getContext("2d");
    if (!oc) return;
    oc.setTransform(1, 0, 0, 1, -30, -35);
    oc.fillStyle = "#fff";
    oc.fill(new Path2D(CLYRION_PATH), "evenodd");
    const px = oc.getImageData(0, 0, SW, SH).data;
    const on = (x: number, y: number) => px[(y * SW + x) * 4 + 3] > 127;
    const inside: number[] = [], edge: number[] = [];
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        if (!on(x, y)) continue;
        if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push(x, y);
        else inside.push(x, y);
      }
    }
    const source = inside.length ? inside : edge;
    if (!source.length) return;

    // Sphere (A) and logo (B) positions.
    const A = new Float32Array(N * 3), B = new Float32Array(N * 3), SEED = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const r = Math.random() < 0.55 ? 1 - Math.pow(Math.random(), 4) * 0.06 : Math.cbrt(Math.random());
      A[i * 3] = s * Math.cos(t) * r;
      A[i * 3 + 1] = u * r;
      A[i * 3 + 2] = s * Math.sin(t) * r;
      const src = Math.random() < 0.38 && edge.length ? edge : source;
      const k = ((Math.random() * (src.length / 2)) | 0) * 2;
      B[i * 3] = ((src[k] + Math.random() - SW / 2) / (SW / 2)) * 0.95;
      B[i * 3 + 1] = ((src[k + 1] + Math.random() - SH / 2) / (SW / 2)) * 0.95;
      B[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
      SEED[i] = Math.random();
    }
    const S = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * 0.44;
      cx = W / 2;
      cy = H / 2;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    let spin = 0, form = 0, target = 0, dYaw = 0, dPitch = 0, last = 0, raf = 0;
    let drag = false, lx = 0, ly = 0;
    const wrap = (a: number) => {
      a %= Math.PI * 2;
      return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a;
    };
    let timer: ReturnType<typeof setTimeout>;
    const schedule = (first?: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        target = 1 - target;
        if (target === 1) spin = wrap(spin);
        schedule();
      }, first ?? (target === 1 ? holdLogo : holdSphere));
    };
    schedule(2600);

    const down = (e: PointerEvent) => {
      drag = true; lx = e.clientX; ly = e.clientY;
      cv.setPointerCapture(e.pointerId);
    };
    const up = () => { drag = false; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      dYaw += (e.clientX - lx) * 0.006;
      dPitch = Math.max(-1.1, Math.min(1.1, dPitch + (e.clientY - ly) * 0.006));
      lx = e.clientX; ly = e.clientY;
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointermove", move);

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      form += (Math.max(-1, Math.min(1, (target - form) * 10)) * dt) / 2.4;
      form = Math.max(0, Math.min(1, form));
      const f = form * form * (3 - 2 * form);
      spin += dt * (reduce ? 0.08 : 0.2) * (1 - f);
      if (!drag) {
        const dec = 1 - 0.04 * f;
        dYaw *= dec;
        dPitch *= dec;
      }
      const sway = Math.sin(now * 0.0007) * (reduce ? 0.12 : 0.5);
      const yaw = spin * (1 - f) + sway * f + dYaw;
      const pitch = 0.35 * (1 - f) + 0.04 * f + dPitch;

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      if (stars) {
        ctx.fillStyle = "rgb(200,210,255)";
        for (const st of S) {
          ctx.globalAlpha = 0.6 * (0.4 + 0.6 * Math.abs(Math.sin(now * 0.0004 * (1 + st[2] * 2) + st[2] * 20)));
          ctx.fillRect(st[0] * W, st[1] * H, 1, 1);
        }
      }

      const c1 = Math.cos(yaw), s1 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < N; i++) {
        const seed = SEED[i];
        const tt = Math.max(0, Math.min(1, form * 1.7 - seed * 0.7));
        const e = tt * tt * (3 - 2 * tt);
        const j = i * 3;
        const x = A[j] + (B[j] - A[j]) * e;
        const y = A[j + 1] + (B[j + 1] - A[j + 1]) * e;
        const z = A[j + 2] + (B[j + 2] - A[j + 2]) * e;
        const x1 = x * c1 + z * s1, z1 = -x * s1 + z * c1;
        const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const pr = 1 / (1 - z2 * 0.18);
        ctx.globalAlpha = (0.25 + (z2 + 1) * 0.325) * (0.55 + seed * 0.45) * 1.15;
        ctx.fillStyle = seed > 0.985 ? "#ff6a5a" : color;
        const sz = seed > 0.9 ? 1.8 : 1.2;
        ctx.fillRect(cx + x1 * R * pr, cy + y1 * R * pr, sz, sz);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      ro.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("pointermove", move);
    };
  }, [count, stars, starsOnly, holdSphere, holdLogo, color]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Clyrion logo formed from red particles"
      className={`block h-full w-full touch-none ${className}`}
    />
  );
}
