/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, LogOut } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in application:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAuth = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen premium-bg text-gray-200 font-sans antialiased flex items-center justify-center p-4 relative overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] h-[40rem] w-[40rem] rounded-full bg-rose-600/15 filter blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] h-[40rem] w-[40rem] rounded-full bg-purple-600/15 filter blur-[120px] pointer-events-none" />

          <div className="max-w-md w-full glass-card rounded-3xl p-8 relative z-10 border border-rose-500/30 shadow-[0_0_50px_rgba(244,63,94,0.15)] space-y-6">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                <AlertTriangle className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">Something went wrong</h2>
                <p className="text-xs text-rose-200/60">An unexpected rendering error occurred.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs text-rose-300 font-mono overflow-auto max-h-48 leading-relaxed">
              <p className="font-bold text-white mb-1">Error Message:</p>
              <p>{this.state.error?.message || String(this.state.error)}</p>
            </div>

            <p className="text-xs text-white/60 leading-relaxed">
              If this happened right after logging in or creating an account, your session token might be invalid or out of sync. Try resetting your session below.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 transition-all text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reload Page
              </button>
              <button
                onClick={this.handleResetAuth}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 hover:bg-rose-500/25 transition-all text-xs font-bold cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Reset Session & Sign Out
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
