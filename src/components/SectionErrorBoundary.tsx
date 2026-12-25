import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Clock } from 'lucide-react';

interface SectionErrorBoundaryProps {
  children: ReactNode;
  sectionName?: string;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
}

export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  public state: SectionErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Section error in ${this.props.sectionName ?? 'section'}:`, error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <section className="py-16 px-5 sm:px-8 border-b border-white/10 bg-[#081229]">
          <div className="max-w-xl mx-auto rounded-2xl bg-[#0D1A3B]/80 border border-[#F5C542]/30 p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F5C542]/15 text-[#F5C542] flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold italic text-[#FDE047]">Coming Soon</h2>
            <p className="mt-2 text-sm text-slate-300">
              This section is temporarily unavailable and will be back shortly.
            </p>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
