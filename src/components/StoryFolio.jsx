import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize, Minimize, Shuffle, X } from "lucide-react";
import { preview } from "../preview.js";
import "../styles/story-folio.css";

const pad = (n) => String(n).padStart(2, "0");
const title = (item) => item.label.split(" · ").at(-1);

function Cover({ item, index }) {
  return (
    <span className="folio-cover">
      <img src={preview(item.src)} alt={item.label} decoding="async" loading="lazy" draggable={false} />
      <span aria-hidden="true">
        <b>{title(item)}</b>
        <small>VOL. {pad(index + 1)}</small>
      </span>
    </span>
  );
}

export default function StoryFolio({ items }) {
  const [active, setActive] = useState(0);
  const [shelf, setShelf] = useState(false);
  const [panel, setPanel] = useState(null);
  const [full, setFull] = useState(false);
  const [offset, setOffset] = useState(0);
  const root = useRef(null);
  const stage = useRef(null);
  const dialog = useRef(null);
  const drag = useRef(null);
  const count = items.length;
  const item = items[active];
  const step = (delta) => setActive((n) => (n + (delta % count) + count) % count);

  useEffect(() => {
    const update = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => {
    if (panel) dialog.current.showModal();
  }, [panel]);

  useEffect(() => {
    const row = stage.current;
    let distance = 0;
    let last = 0;
    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp - last > 200) distance = 0;
      last = event.timeStamp;
      distance += event.deltaX;
      if (Math.abs(distance) >= 90) {
        const delta = Math.sign(distance);
        setActive((n) => (n + delta + count) % count);
        distance = 0;
      }
    }
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, [count]);

  function onKey(event) {
    if (panel === "index") return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      if (event.target.closest(".folio-book")) {
        stage.current
          .querySelectorAll(".folio-book")
          [(active + delta + count) % count].focus({ preventScroll: true });
      }
      step(delta);
    }
  }

  function startDrag(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    drag.current = {
      x: event.clientX,
      pitch: event.currentTarget.clientWidth * (shelf ? 0.09 : 0.2),
      moved: false,
    };
  }

  function moveDrag(event) {
    const gesture = drag.current;
    if (!gesture || !event.isPrimary) return;
    const dx = gesture.x - event.clientX;
    if (Math.abs(dx) < 6 && !gesture.moved) return;
    gesture.moved = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset(Math.max(-5, Math.min(5, dx / Math.max(70, gesture.pitch))));
  }

  function finishDrag(event) {
    if (!drag.current || !event.isPrimary) return;
    if (drag.current.moved && event.type !== "pointercancel") {
      step(Math.sign(offset) * Math.floor(Math.abs(offset) + 0.72));
    }
    drag.current = null;
    setOffset(0);
  }

  const arrows = (
    <div className="folio-arrows">
      <button type="button" aria-label="上一张活动照片" onClick={() => step(-1)}>
        <ArrowLeft />
      </button>
      <button type="button" aria-label="下一张活动照片" onClick={() => step(1)}>
        <ArrowRight />
      </button>
    </div>
  );

  return (
    <div ref={root} className="folio" data-testid="story-track" onKeyDown={onKey}>
      <div className="folio-bar">
        <strong>FOLIO</strong>
        <button type="button" onClick={() => setPanel("index")}>
          目录
        </button>
        <span>活动档案</span>
        {document.fullscreenEnabled && (
          <button
            type="button"
            className="folio-full"
            aria-label={full ? "退出全屏" : "全屏浏览"}
            onClick={() => (full ? document.exitFullscreen() : root.current.requestFullscreen())}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        )}
        <div className="folio-modes" role="group" aria-label="相册布局">
          <button type="button" aria-pressed={!shelf} onClick={() => setShelf(false)}>
            波浪
          </button>
          <button type="button" aria-pressed={shelf} onClick={() => setShelf(true)}>
            书架
          </button>
        </div>
        <button
          type="button"
          aria-label="随机一册"
          onClick={() => step(1 + Math.floor(Math.random() * (count - 1)))}
        >
          <Shuffle />
        </button>
      </div>
      <div
        ref={stage}
        className={"folio-stage" + (shelf ? " is-shelf" : "") + (offset ? " dragging" : "")}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
      >
        {items.map((photo, i) => {
          // Wrap the row off screen so both ends always have neighbouring books.
          const distance = i - active - offset;
          const o = distance - count * Math.round(distance / count);
          const a = Math.max(0, 1 - Math.abs(o));
          const x = shelf ? o * 23 + Math.sign(o) * (1 - a) * 49 : o * 89;
          const y = shelf ? -a * 4 : Math.tanh(o / 2) * 23 - a * 3;
          const angle = shelf ? 90 - a * 97 : -42 + a * 17;
          const scale = shelf ? 0.86 + a * 0.14 : 1 - Math.min(4, Math.abs(o)) * 0.075;
          return (
            <button
              key={photo.src}
              type="button"
              className="folio-book"
              style={{
                zIndex: Math.round(100 - Math.abs(o) * 10),
                transform: "translate(-50%,-50%) translate(" + x + "%," + y + "%) scale(" + scale + ")",
                "--pose":
                  "perspective(75em) rotateY(" +
                  angle +
                  "deg) rotateX(" +
                  (shelf ? 0 : 10) +
                  "deg) rotateZ(" +
                  (shelf ? 0 : 15 - a * 4) +
                  "deg)",
                transition: Math.abs(o) > 6 ? "none" : undefined,
              }}
              data-testid={"story-card-" + i}
              tabIndex={i === active ? 0 : -1}
              aria-label={"打开相册 · " + photo.label}
              aria-current={i === active}
              onClick={() => {
                setActive(i);
                setPanel("photo");
              }}
            >
              <span className="folio-volume">
                <Cover item={photo} index={i} />
                <span className="folio-spine" aria-hidden="true">
                  {pad(i + 1)}
                  <b>{title(photo)}</b>✳
                </span>
                <span className="folio-edge" />
              </span>
            </button>
          );
        })}
        <button type="button" className="folio-tag" onClick={() => setPanel("photo")}>
          <span>生日会 · {pad(active + 1)}</span>
          <small>翻开相册 ↗</small>
        </button>
      </div>
      <div className="folio-ruler" aria-label="选择照片">
        {items.map((photo, i) => (
          <button
            type="button"
            key={photo.src}
            aria-label={"选择" + title(photo)}
            aria-current={i === active}
            onClick={() => setActive(i)}
          >
            {pad(i + 1)}
          </button>
        ))}
      </div>
      <div className="folio-caption">
        <div aria-live="polite">
          <small>
            {pad(active + 1)} / {count}　 ·　 生日会
          </small>
          <strong>{title(item)}</strong>
        </div>
        <span>左右拖动选册，点击封面看大图</span>
        {arrows}
      </div>
      <dialog
        ref={dialog}
        className="folio-dialog"
        aria-label={panel === "index" ? "活动目录" : item.label}
        onClose={() => setPanel(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          type="button"
          className="folio-close"
          aria-label="关闭"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        {panel === "index" && (
          <div className="folio-index">
            {items.map((photo, i) => (
              <button
                type="button"
                key={photo.src}
                aria-current={active === i}
                onClick={() => {
                  setActive(i);
                  dialog.current.close();
                }}
              >
                <small>{pad(i + 1)}</small>
                {photo.label}
                <ArrowRight />
              </button>
            ))}
          </div>
        )}
        {panel === "photo" && (
          <>
            <div className="folio-print" key={item.src}>
              <img src={item.src} alt={item.label} />
              <span className="folio-flip" aria-hidden="true">
                <Cover item={item} index={active} />
              </span>
            </div>
            <div className="folio-reader">
              <span aria-live="polite">
                {pad(active + 1)} / {count}　{item.label}
              </span>
              {arrows}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
