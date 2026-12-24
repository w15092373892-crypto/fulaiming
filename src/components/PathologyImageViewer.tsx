import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, X, Microscope } from 'lucide-react';

interface PathologyImageViewerProps {
  src: string;
  caption?: string | null;
}

export const PathologyImageViewer: React.FC<PathologyImageViewerProps> = ({ src, caption }) => {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartScale = useRef(1);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(4, +(s + 0.35).toFixed(2)));
      if (e.key === '-') setScale((s) => Math.max(0.6, +(s - 0.35).toFixed(2)));
      if (e.key === '0') {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const reset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setScale((s) => Math.min(4, Math.max(0.6, +(s + delta).toFixed(2))));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    dragging.current = true;
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  // 双指缩放支持（移动端 / iPad）
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartScale.current = scale;
    } else if (e.touches.length === 1) {
      dragging.current = true;
      dragStart.current = {
        x: e.touches[0].clientX - offset.x,
        y: e.touches[0].clientY - offset.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchStartDist.current;
      setScale(Math.min(4, Math.max(0.6, +(pinchStartScale.current * ratio).toFixed(2))));
    } else if (e.touches.length === 1 && dragging.current) {
      setOffset({
        x: e.touches[0].clientX - dragStart.current.x,
        y: e.touches[0].clientY - dragStart.current.y,
      });
    }
  };

  const handleTouchEnd = () => {
    dragging.current = false;
    pinchStartDist.current = null;
  };

  return (
    <>
      {/* 内嵌缩略图卡片 */}
      <div className="my-4 rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg)] group">
        <div
          onClick={() => {
            reset();
            setOpen(true);
          }}
          className="relative cursor-zoom-in overflow-hidden"
        >
          <img
            src={src}
            alt={caption || '病理切片 / 标本图示'}
            className="w-full max-h-64 object-contain bg-[var(--bg)] transition-transform duration-300 group-hover:scale-[1.015]"
          />
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-[11.5px] font-medium">
            <Maximize2 className="w-3.5 h-3.5" />
            <span>高清放大查看</span>
          </div>
        </div>
        {caption && (
          <div className="px-3.5 py-2.5 border-t border-[var(--border)] flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
            <Microscope className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" />
            <span>{caption}</span>
          </div>
        )}
      </div>

      {/* 全屏高清缩放暗房查看器 */}
      {open && (
        <div
          className="fixed inset-0 z-[90] bg-black/88 backdrop-blur-md flex flex-col select-none"
          onWheel={handleWheel}
        >
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 text-white/90 border-b border-white/10">
            <div className="flex items-center gap-2 text-[13.5px] min-w-0">
              <Microscope className="w-4 h-4 text-[#8BC3AA] shrink-0" />
              <span className="truncate">{caption || '病理高清观察视图（滚轮/双指缩放，拖拽移动）'}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setScale((s) => Math.max(0.6, +(s - 0.35).toFixed(2)))}
                className="p-2 rounded-xl hover:bg-white/12 transition-colors cursor-pointer"
                title="缩小 (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[12px] font-mono w-12 text-center text-white/75">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={() => setScale((s) => Math.min(4, +(s + 0.35).toFixed(2)))}
                className="p-2 rounded-xl hover:bg-white/12 transition-colors cursor-pointer"
                title="放大 (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={reset}
                className="p-2 rounded-xl hover:bg-white/12 transition-colors cursor-pointer"
                title="重置视图 (0)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl bg-white/12 hover:bg-white/20 transition-colors ml-1 cursor-pointer"
                title="关闭 (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={src}
              alt={caption || '病理高清图'}
              draggable={false}
              className="max-w-[92vw] max-h-[80vh] object-contain rounded-xl transition-transform duration-75"
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              }}
            />
          </div>

          <div className="text-center py-2.5 text-[12px] text-white/55">
            支持鼠标滚轮 / 双指缩放 · 按住拖拽观察切片细节 · 按 Esc 退出
          </div>
        </div>
      )}
    </>
  );
};
