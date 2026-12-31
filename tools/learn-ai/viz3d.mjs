// Tiny 3D drawing on a 2D canvas. No libraries.
// Points are {x, y, z, color, r, label}. Segments join two points in space.

// Turn a point around the vertical axis. Angle is in radians.
export function rotateY(p, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = p.x || 0;
  const z = p.z || 0;
  return { ...p, x: x * c + z * s, z: -x * s + z * c };
}

// Turn a point around the sideways axis. Angle is in radians.
export function rotateX(p, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const y = p.y || 0;
  const z = p.z || 0;
  return { ...p, y: y * c - z * s, z: y * s + z * c };
}

// Project a 3D point to 2D. rot is {x, y} in radians.
// scale is pixels per world unit. cx, cy is the centre of the canvas.
// Returns {x, y, z, s, f} where z is depth after turning and s is the
// perspective size factor. A point turned toward us has a bigger s.
export function projectPoint(p, rot, scale, cx, cy) {
  const turned = rotateX(rotateY(p, (rot && rot.y) || 0), (rot && rot.x) || 0);
  const cam = 6;
  const denom = Math.max(1.5, cam - (turned.z || 0));
  const s = cam / denom;
  return {
    x: cx + (turned.x || 0) * scale * s,
    y: cy - (turned.y || 0) * scale * s,
    z: turned.z || 0,
    s,
    f: scale * s,
  };
}

const CAM_LINE = "rgba(255,255,255,0.16)";

export class Scene3D {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.points = [];
    this.segments = [];
    this.rot = { x: -0.32, y: 0.62 };
    this.zoom = 1;
    this.ground = options.ground === true;
    this.showLabels = options.showLabels !== false;
    this.w = 780;
    this.h = 520;
    this.dirty = true;
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.lastInteract = 0;
    this.raf = 0;
    this.reduced = Boolean(
      typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    canvas.style.touchAction = "none";

    this.onPointerDown = (event) => {
      this.dragging = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.lastInteract = performance.now();
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    };
    this.onPointerMove = (event) => {
      if (!this.dragging) return;
      const dx = event.clientX - this.lastX;
      const dy = event.clientY - this.lastY;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      this.rot.y += dx * 0.01;
      this.rot.x = Math.max(-1.25, Math.min(1.25, this.rot.x + dy * 0.01));
      this.lastInteract = performance.now();
      this.dirty = true;
    };
    this.onPointerEnd = () => {
      this.dragging = false;
      this.lastInteract = performance.now();
      this.dirty = true;
    };
    this.onWheel = (event) => {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0012);
      this.zoom = Math.max(0.5, Math.min(2.5, this.zoom * factor));
      this.lastInteract = performance.now();
      this.dirty = true;
    };
    this.onKeyDown = (event) => {
      const step = 0.16;
      if (event.key === "ArrowLeft") this.rot.y -= step;
      else if (event.key === "ArrowRight") this.rot.y += step;
      else if (event.key === "ArrowUp") this.rot.x = Math.max(-1.25, this.rot.x - step);
      else if (event.key === "ArrowDown") this.rot.x = Math.min(1.25, this.rot.x + step);
      else if (event.key === "+" || event.key === "=") this.zoom = Math.min(2.5, this.zoom * 1.12);
      else if (event.key === "-" || event.key === "_") this.zoom = Math.max(0.5, this.zoom / 1.12);
      else return;
      event.preventDefault();
      this.lastInteract = performance.now();
      this.dirty = true;
    };
    this.onResize = () => this.resize();

    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerEnd);
    canvas.addEventListener("pointercancel", this.onPointerEnd);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    canvas.addEventListener("keydown", this.onKeyDown);
    if (typeof window !== "undefined") window.addEventListener("resize", this.onResize);
    this.ro = null;
    if (typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
    }
    this.resize();
  }

  setPoints(points) {
    this.points = Array.isArray(points) ? points.slice() : [];
    this.dirty = true;
  }

  // Segments as {a, b, color} where a and b are points in space.
  setSegments(segments) {
    this.segments = Array.isArray(segments) ? segments.slice() : [];
    this.dirty = true;
  }

  // Also accepts index pairs like [2, 5, "#ffffff"] when points are set.
  setLines(lines) {
    if (!Array.isArray(lines)) {
      this.segments = [];
      this.dirty = true;
      return;
    }
    this.segments = lines.map((line) => {
      if (Array.isArray(line)) {
        return {
          a: this.points[line[0]] || { x: 0, y: 0, z: 0 },
          b: this.points[line[1]] || { x: 0, y: 0, z: 0 },
          color: line[2] || "#8f8aa8",
        };
      }
      if (line && typeof line === "object" && "a" in line && "b" in line) return line;
      if (line && typeof line === "object" && "i" in line) {
        return {
          a: this.points[line.i] || { x: 0, y: 0, z: 0 },
          b: this.points[line.j] || { x: 0, y: 0, z: 0 },
          color: line.color || "#8f8aa8",
        };
      }
      return { a: { x: 0, y: 0, z: 0 }, b: { x: 0, y: 0, z: 0 }, color: "#8f8aa8" };
    });
    this.dirty = true;
  }

  resize() {
    const w = this.canvas.clientWidth || 780;
    const h = this.canvas.clientHeight || Math.round((w * 520) / 780);
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    const pxW = Math.max(1, Math.round(w * dpr));
    const pxH = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.dirty = true;
  }

  scaleNow() {
    return Math.min(this.w, this.h) * 0.26 * this.zoom;
  }

  drawGround(cx, cy, scale) {
    const y = -1.7;
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = CAM_LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let v = -3; v <= 3; v += 1) {
      const a = projectPoint({ x: v, y, z: -3 }, this.rot, scale, cx, cy);
      const b = projectPoint({ x: v, y, z: 3 }, this.rot, scale, cx, cy);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      const c = projectPoint({ x: -3, y, z: v }, this.rot, scale, cx, cy);
      const d = projectPoint({ x: 3, y, z: v }, this.rot, scale, cx, cy);
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  render() {
    const ctx = this.ctx;
    if (!ctx) return;
    this.resize();
    const cx = this.w / 2;
    const cy = this.h / 2;
    const scale = this.scaleNow();
    ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    if (this.ground) this.drawGround(cx, cy, scale);

    const drawnSegments = this.segments
      .map((seg) => {
        if (!seg || !seg.a || !seg.b) return null;
        const a = projectPoint(seg.a, this.rot, scale, cx, cy);
        const b = projectPoint(seg.b, this.rot, scale, cx, cy);
        return { a, b, depth: (a.z + b.z) / 2, color: seg.color || "#8f8aa8", width: seg.width || 1.5 };
      })
      .filter(Boolean)
      .sort((p, q) => p.depth - q.depth);

    ctx.save();
    ctx.lineCap = "round";
    for (const seg of drawnSegments) {
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = seg.width;
      ctx.beginPath();
      ctx.moveTo(seg.a.x, seg.a.y);
      ctx.lineTo(seg.b.x, seg.b.y);
      ctx.stroke();
    }
    ctx.restore();

    const drawnPoints = this.points
      .map((p) => ({ p, s: projectPoint(p, this.rot, scale, cx, cy) }))
      .sort((a, b) => a.s.z - b.s.z);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (const item of drawnPoints) {
      const p = item.p;
      const s = item.s;
      const r = Math.max(1.2, (p.r || 5) * s.s);
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.color || "#f5f4f9";
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1;
      ctx.stroke();
      if (this.showLabels && p.label) {
        ctx.font = "700 13px Nunito, system-ui, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(String(p.label), s.x, s.y - r - 5);
      }
    }
    ctx.restore();
    this.dirty = false;
  }

  start() {
    if (this.reduced) {
      this.render();
      return;
    }
    if (this.raf) return;
    const tick = () => {
      const now = performance.now();
      const idle = !this.dragging && now - this.lastInteract > 4000;
      if (idle) {
        this.rot.y += 0.0032;
        this.dirty = true;
      }
      if (this.dirty) this.render();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    if (this.raf && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(this.raf);
    this.raf = 0;
    const canvas = this.canvas;
    canvas.removeEventListener("pointerdown", this.onPointerDown);
    canvas.removeEventListener("pointermove", this.onPointerMove);
    canvas.removeEventListener("pointerup", this.onPointerEnd);
    canvas.removeEventListener("pointercancel", this.onPointerEnd);
    canvas.removeEventListener("wheel", this.onWheel);
    canvas.removeEventListener("keydown", this.onKeyDown);
    if (typeof window !== "undefined") window.removeEventListener("resize", this.onResize);
    if (this.ro) this.ro.disconnect();
  }
}
