import React, { useEffect, useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

interface SignaturePadProps {
  label: string;
  signerName: string;
  onSignerNameChange: (name: string) => void;
  svgValue: string;
  onSvgChange: (svg: string) => void;
  placeholderName?: string;
}

type Point = { x: number; y: number };

function extractPathsFromSvg(svg: string): string[] {
  if (!svg) return [];
  const matches = [...svg.matchAll(/d="([^"]+)"/g)];
  return matches.map((m) => m[1]);
}

function buildCompactSvg(paths: string[]): string {
  if (paths.length === 0) return '';
  const pathEls = paths
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110">${pathEls}</svg>`;
}

export function SignaturePad({
  label,
  signerName,
  onSignerNameChange,
  svgValue,
  onSvgChange,
  placeholderName = 'Nombre y apellido',
}: SignaturePadProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [paths, setPaths] = useState<string[]>(() => extractPathsFromSvg(svgValue));
  const [activePoints, setActivePoints] = useState<Point[]>([]);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    setPaths(extractPathsFromSvg(svgValue));
  }, [svgValue]);

  const getCoords = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 360 * 10) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 110 * 10) / 10;
    return {
      x: Math.max(0, Math.min(360, x)),
      y: Math.max(0, Math.min(110, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCoords(e);
    setDrawing(true);
    setActivePoints([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    const pt = getCoords(e);
    setActivePoints((prev) => {
      const last = prev[prev.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 1.8) {
        return prev;
      }
      return [...prev, pt];
    });
  };

  const finishStroke = () => {
    if (!drawing) return;
    setDrawing(false);
    if (activePoints.length > 0) {
      const d =
        activePoints.length === 1
          ? `M${activePoints[0].x} ${activePoints[0].y} l0.5 0.5`
          : activePoints
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
              .join(' ');
      const nextPaths = [...paths, d].slice(-60);
      setPaths(nextPaths);
      onSvgChange(buildCompactSvg(nextPaths));
    }
    setActivePoints([]);
  };

  const handleClear = () => {
    setPaths([]);
    setActivePoints([]);
    onSvgChange('');
  };

  const activePathD =
    activePoints.length > 0
      ? activePoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ')
      : '';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <label className="text-sm font-semibold text-slate-900">{label}</label>
        <button
          type="button"
          onClick={handleClear}
          disabled={paths.length === 0 && activePoints.length === 0}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40 border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Eraser className="w-3.5 h-3.5" />
          Limpiar trazo
        </button>
      </div>

      <div className="relative bg-slate-50 border border-slate-300 rounded-lg overflow-hidden">
        <svg
          ref={svgRef}
          viewBox="0 0 360 110"
          className="w-full h-28 touch-none select-none cursor-crosshair block"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        >
          <line
            x1="16"
            y1="88"
            x2="344"
            y2="88"
            stroke="#cbd5e1"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {activePathD && (
            <path
              d={activePathD}
              fill="none"
              stroke="#0f766e"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
        {paths.length === 0 && !drawing && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
            Dibuja la firma aquí con el dedo o mouse
          </span>
        )}
      </div>

      <div>
        <input
          type="text"
          value={signerName}
          onChange={(e) => onSignerNameChange(e.target.value)}
          maxLength={120}
          placeholder={`Aclaración (${placeholderName})`}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
        />
      </div>
    </div>
  );
}
