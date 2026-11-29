import { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';

export interface PlotlyClickPoint {
  customdata?: unknown;
  x?: unknown;
  y?: unknown;
  z?: unknown;
  text?: string;
  pointIndex?: number;
  pointNumber?: number;
  curveNumber?: number;
  data?: { customdata?: unknown[] };
}

export interface PlotlyClickEvent {
  points: PlotlyClickPoint[];
}

interface PlotlyDivElement extends HTMLDivElement {
  on?: (event: string, handler: (data: PlotlyClickEvent) => void) => void;
  removeAllListeners?: (event: string) => void;
}

interface PlotlyChartProps {
  data: Record<string, unknown>[];
  layout: Record<string, unknown>;
  config?: Record<string, unknown>;
  className?: string;
  style?: React.CSSProperties;
  onPointClick?: (point: PlotlyClickPoint) => void;
}

export function PlotlyChart({
  data,
  layout,
  config,
  className = '',
  style,
  onPointClick,
}: PlotlyChartProps) {
  const containerRef = useRef<PlotlyDivElement | null>(null);
  const onPointClickRef = useRef(onPointClick);
  onPointClickRef.current = onPointClick;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let mounted = true;
    const mergedConfig: Record<string, unknown> = {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['lasso2d', 'select2d', 'sendDataToCloud'],
      ...config,
    };

    Plotly.react(el, data, layout, mergedConfig).then(() => {
      if (!mounted || !el.on) return;
      el.removeAllListeners?.('plotly_click');
      el.on('plotly_click', (event: PlotlyClickEvent) => {
        if (event.points && event.points.length > 0 && onPointClickRef.current) {
          onPointClickRef.current(event.points[0]);
        }
      });
    });

    const observer = new ResizeObserver(() => {
      if (mounted && containerRef.current) {
        try {
          Plotly.Plots.resize(containerRef.current);
        } catch {
          // Ignore resize errors during teardown
        }
      }
    });
    observer.observe(el);

    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [data, layout, config]);

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      if (el) {
        try {
          Plotly.purge(el);
        } catch {
          // Ignore purge errors
        }
      }
    };
  }, []);

  return <div ref={containerRef} className={className} style={style} />;
}
