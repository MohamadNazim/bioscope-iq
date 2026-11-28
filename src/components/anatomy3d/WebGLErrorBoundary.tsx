import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { STREAM_LIST } from '../../data/streams';
import { TherapeuticStreamId } from '../../types/biomarker';

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
  selectedStream: TherapeuticStreamId | 'all';
  onSelectStream: (stream: TherapeuticStreamId | 'all') => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): WebGLErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'WebGL rendering context could not be initialized.',
    };
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[380px] p-6 text-center rounded-2xl bg-slate-900/5 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
        </div>
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
          3D WebGL Context Unavailable
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mb-5">
          {this.state.errorMessage} Use the quick organ stream selector below to filter the
          platform, or retry initializing the 3D viewport.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
          {STREAM_LIST.map((stream) => {
            const active = this.props.selectedStream === stream.id;
            return (
              <button
                key={stream.id}
                type="button"
                onClick={() =>
                  this.props.onSelectStream(active ? 'all' : stream.id)
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                {stream.organLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={this.handleRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Retry 3D Viewport
        </button>
      </div>
    );
  }
}
