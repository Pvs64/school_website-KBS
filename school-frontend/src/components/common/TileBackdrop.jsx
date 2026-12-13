import { useEffect, useMemo, useRef, useState } from 'react';

const computeTileCount = () => {
  if (typeof window === 'undefined') return 900;
  const tileSize = window.innerWidth >= 1024 ? 32 : 26;
  const cols = Math.ceil(window.innerWidth / tileSize) + 2;
  const rows = Math.ceil(window.innerHeight / tileSize) + 2;
  return Math.min(1400, Math.max(320, cols * rows));
};

const TileBackdrop = () => {
  const containerRef = useRef(null);
  const gridRef = useRef(null);
  const lastActiveIndexRef = useRef(-1);
  const timersRef = useRef(new Map());
  const metricsRef = useRef({ width: 0, cols: 0, colWidth: 32, rowHeight: 32, left: 0, top: 0 });
  const [tileCount, setTileCount] = useState(computeTileCount);

  const tiles = useMemo(() => Array.from({ length: tileCount }, (_, idx) => idx), [tileCount]);

  useEffect(() => {
    const timers = timersRef.current;

    const measureGridMetrics = () => {
      const grid = gridRef.current;
      if (!grid || grid.children.length === 0) return null;

      const gridRect = grid.getBoundingClientRect();
      const firstTile = grid.children[0];
      const firstRect = firstTile.getBoundingClientRect();

      let cols = 1;
      while (
        cols < grid.children.length &&
        Math.abs(grid.children[cols].getBoundingClientRect().top - firstRect.top) < 1
      ) {
        cols += 1;
      }

      const rowHeight =
        cols < grid.children.length
          ? grid.children[cols].getBoundingClientRect().top - firstRect.top
          : firstRect.height || 32;
      const metrics = {
        width: gridRect.width,
        left: gridRect.left,
        top: gridRect.top,
        cols,
        colWidth: gridRect.width / cols,
        rowHeight,
      };
      metricsRef.current = metrics;
      return metrics;
    };

    const handlePointerMove = (e) => {
      const container = containerRef.current;
      const grid = gridRef.current;
      if (!container || !grid) return;

      container.style.setProperty('--spot-x', `${e.clientX}px`);
      container.style.setProperty('--spot-y', `${e.clientY}px`);

      const gridRect = grid.getBoundingClientRect();
      let metrics = metricsRef.current;
      if (
        !metrics.cols ||
        Math.abs(metrics.width - gridRect.width) > 0.5 ||
        metrics.left !== gridRect.left ||
        metrics.top !== gridRect.top
      ) {
        metrics = measureGridMetrics();
        if (!metrics) return;
      }

      const col = Math.floor((e.clientX - metrics.left) / metrics.colWidth);
      const row = Math.floor((e.clientY - metrics.top) / metrics.rowHeight);

      if (col < 0 || row < 0 || col >= metrics.cols) return;

      const idx = row * metrics.cols + col;
      if (idx === lastActiveIndexRef.current || idx < 0 || idx >= grid.children.length) return;
      if (lastActiveIndexRef.current >= 0) {
        const prevEl = grid.children[lastActiveIndexRef.current];
        if (prevEl) {
          // Allow CSS fade-out timer to run smoothly; clear existing timer only for re-entered tile
        }
      }
      lastActiveIndexRef.current = idx;

      const tileEl = grid.children[idx];
      if (!tileEl) return;

      tileEl.classList.add('kbs-tile-active');
      const prevTimer = timers.get(idx);
      if (prevTimer) clearTimeout(prevTimer);

      const timer = setTimeout(() => {
        tileEl.classList.remove('kbs-tile-active');
        timers.delete(idx);
      }, 650);
      timers.set(idx, timer);
    };

    const handleResize = () => {
      metricsRef.current.width = 0;
      setTileCount(computeTileCount());
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-white pointer-events-none select-none"
      style={{ '--spot-x': '50vw', '--spot-y': '35vh' }}
    >
      {/* Ambient Theme Glows */}
      <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-200/35 blur-3xl" />
      <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-purple-200/30 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-amber-100/45 blur-3xl" />

      {/* Cursor Radial Spotlight */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(420px circle at var(--spot-x) var(--spot-y), rgba(59, 130, 246, 0.13), rgba(147, 51, 234, 0.06) 42%, transparent 72%)',
        }}
      />

      {/* Interactive Small Square Tile Grid */}
      <div ref={gridRef} className="kbs-tile-grid absolute inset-0 overflow-hidden">
        {tiles.map((idx) => (
          <div key={idx} className="kbs-tile" />
        ))}
      </div>
    </div>
  );
};

export default TileBackdrop;
