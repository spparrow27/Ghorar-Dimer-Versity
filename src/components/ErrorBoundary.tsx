import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'অপ্রত্যাশিত সমস্যা হয়েছে।',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Campus ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1020] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111827] border border-white/10 rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-[#FACC15] mb-3">
              ক্যাম্পাসে একটু গোলমাল হয়েছে!
            </h1>
            <p className="text-sm text-slate-300 mb-6 break-words">
              {this.state.message.includes('PERMISSION_DENIED')
                ? 'এই কাজটি করার অনুমতি নেই। দয়া করে লগইন করুন অথবা পেজটি রিলোড দিন।'
                : 'পেজটি রিলোড দিয়ে আবার চেষ্টা করুন।'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#FACC15] text-[#111827] font-bold hover:bg-yellow-300 transition-colors cursor-pointer"
            >
              পেজ রিলোড দিন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
