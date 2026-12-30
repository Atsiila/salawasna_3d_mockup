import React, { Component } from 'react';
import { AlertTriangle, Layers } from 'lucide-react';

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
  onFallbackTo2D: () => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Biarkan fallback UI menangani pengalihan ramah ke mode 2D tanpa menjatuhkan aplikasi
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="h-[460px] rounded-[24px] bg-white/80 border border-white p-6 flex flex-col items-center justify-center text-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF4E4] text-[#854D0E] border border-[#F2D199]">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="font-serif-editorial text-xl text-[#1E1916]">
            Pratinjau 3D Tidak Tersedia di Perangkat Ini
          </h3>
          <p className="text-xs text-[#574B43] max-w-md leading-relaxed">
             Akselerasi grafis WebGL tidak aktif atau terputus pada browser Anda. Seluruh desain,
            warna, dan ukuran logo tetap aman pada Kanvas 2D Interaktif.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onFallbackTo2D();
            }}
            className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#1E1916] hover:bg-[#2E2621] text-[#F7F0E8] px-5 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#D4B492]" />
            <span>Kembali ke Kanvas 2D Interaktif</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
