import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { preview } from "../preview.js";
import { looks } from "./looks.js";
import "../styles/work-gallery.css";

function FurFrame({ tone, moving }) {
  const canvas = useRef(null);
  const renderer = useRef(null);
  const settings = useRef({ tone, moving });
  useEffect(() => {
    settings.current = { tone, moving };
    renderer.current?.update();
  }, [tone, moving]);

  useEffect(() => {
    const el = canvas.current;
    let alive = true,
      visible = false,
      pending = false,
      ring,
      frame,
      last = 0,
      time = 0;
    const pointer = { on: false, x: 0, y: 0, vx: 0, vy: 0, push: 0 };
    function brush(event) {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5,
        y = 0.5 - (event.clientY - box.top) / box.height;
      if (pointer.on) {
        pointer.vx += (x - pointer.x) * 9;
        pointer.vy += (y - pointer.y) * 9;
      }
      Object.assign(pointer, { on: true, x, y, push: 1 });
    }
    function leave() {
      pointer.on = false;
    }
    function tick(now) {
      if (now - last >= 32) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt;
        ring.render(time, dt);
        pointer.vx *= 0.73;
        pointer.vy *= 0.73;
        pointer.push *= 0.92;
      }
      frame = requestAnimationFrame(tick);
    }
    async function update() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || (!ring && !settings.current.moving)) {
        el.hidden = true;
        return;
      }
      if (!ring) {
        if (pending) return;
        pending = true;
        try {
          const { createFurRing } = await import("./furRing.js");
          if (!alive) return;
          ring = createFurRing(el);
          if (!ring) {
            el.parentElement.classList.add("still-frame");
            return;
          }
          Object.assign(ring.state, { pointer, zoom: 0.94, x: 0, y: 0 });
          const size = Math.min(820, Math.ceil(el.parentElement.clientWidth * window.devicePixelRatio));
          ring.resize(size, size);
        } catch {
          // The matching prerendered frame is also the non-WebGL version.
          el.parentElement.classList.add("still-frame");
          el.hidden = true;
          return;
        }
        if (!visible || !settings.current.moving || document.hidden) return;
      }
      ring.setLook(looks[settings.current.tone]);
      ring.render(time);
      el.hidden = false;
      last = performance.now();
      if (settings.current.moving) frame = requestAnimationFrame(tick);
    }
    renderer.current = { update };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el.parentElement);
    const parent = el.parentElement;
    parent.addEventListener("pointermove", brush);
    parent.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", update);
    return () => {
      alive = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      parent.removeEventListener("pointermove", brush);
      parent.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", update);
      ring?.destroy();
      renderer.current = null;
    };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" hidden />;
}

export default function WorkGallery({ items }) {
  const [selected, select] = useState(items[0]);
  const current = Math.max(0, items.indexOf(selected));
  const [tone, setTone] = useState(0);
  const [moving, setMoving] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches,
  );
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const start = useRef(null);
  const active = items[current],
    look = looks[tone];
  const step = (delta) => select(items[(current + items.length + delta) % items.length]);
  function zoom() {
    setOpen(true);
    dialog.current.showModal();
  }
  const arrows = (
    <div className="work-arrows">
      <button type="button" aria-label="上一件作品" onClick={() => step(-1)}>
        <ChevronLeft />
      </button>
      <button type="button" aria-label="下一件作品" onClick={() => step(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <div
      className="work-gallery"
      data-testid="yt-photo-wall"
      style={{ "--work-ink": look.ink, "--work-bg": look.bg, "--work-panel": look.panel }}
      onKeyDown={(event) => {
        if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div
        className="work-stage"
        onPointerDown={(e) => {
          start.current = e.clientX;
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          if (start.current !== null && Math.abs(start.current - e.clientX) > 45)
            step(start.current > e.clientX ? 1 : -1);
        }}
      >
        <div className="work-ring" data-moving={moving}>
          <img className="ring-image" loading="lazy" decoding="async" src={"/media/frames/ring-" + tone + ".webp"} alt="" />
          <FurFrame moving={moving} tone={tone} />
          <button
            type="button"
            className="work-disc"
            aria-label={"放大查看" + active.title}
            onClick={(e) => {
              if (!e.detail || start.current === null || Math.abs(start.current - e.clientX) <= 45) zoom();
            }}
          >
            <img loading="lazy" decoding="async" src={preview(active.image)} alt="" />
          </button>
        </div>
        <div className="work-count" aria-live="polite">
          {String(current + 1).padStart(2, "0")} <span>/ {String(items.length).padStart(2, "0")}</span>
        </div>
        {arrows}
        <div className="work-label">
          <div className="work-swatches" role="group" aria-label="相框配色">
            {looks.map((m, i) => (
              <button
                key={m.name}
                type="button"
                style={{ "--swatch": m.b, "--light": m.a }}
                aria-label={m.name}
                aria-pressed={tone === i}
                onClick={() => setTone(i)}
              />
            ))}
          </div>
          <h4>{active.title}</h4>
        </div>
        <button
          type="button"
          className="work-play"
          aria-label={moving ? "暂停相框动效" : "播放相框动效"}
          onClick={() => setMoving(!moving)}
        >
          {moving ? <Pause /> : <Play />}
        </button>
        <button type="button" className="work-open" onClick={zoom}>
          查看原图 <ArrowUpRight />
        </button>
      </div>
      <div className="work-thumbs" aria-label="选择课堂作品">
        {items.map((item, i) => (
          <button
            key={item.image}
            type="button"
            aria-current={current === i}
            onClick={() => {
              select(item);
              if (items.length > 6) dialog.current.closest(".work-gallery").scrollIntoView({ block: "start" });
            }}
          >
            <img src={item.image} srcSet={preview(item.image) + " 1x"} alt={item.title} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      <dialog
        className="work-viewer"
        ref={dialog}
        aria-label={active.title}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button className="work-close" type="button" aria-label="关闭大图" onClick={() => dialog.current.close()}>
          <X />
        </button>
        {open && <img src={active.image} alt={active.title} />}
        <div>
          <strong>{active.title}</strong>
          {arrows}
        </div>
      </dialog>
    </div>
  );
}
