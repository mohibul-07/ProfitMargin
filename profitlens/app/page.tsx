import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col">
      {/* Nav */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>
            </div>
            <span className="text-lg font-semibold text-neutral-900 dark:text-white">ProfitLens</span>
          </div>
          <Link href="/dashboard" className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-medium">
            View demo →
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-lg text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center mx-auto mb-8">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>
          </div>

          <h1 className="text-4xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Know your real profit
          </h1>
          <p className="mt-4 text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
            ProfitLens connects to your Etsy shop and shows you exactly how much you make on every product — after fees, materials, labor, and packaging.
          </p>
          <p className="mt-2 text-lg text-neutral-500 dark:text-neutral-400">
            No more spreadsheets. No more guessing.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="http://localhost:8000/auth/login"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" /></svg>
              Connect your Etsy shop
            </a>
            <Link href="/dashboard"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-medium transition-colors">
              Try with demo data
            </Link>
          </div>

          {/* Features */}
          <div className="mt-16 grid grid-cols-3 gap-6 text-left">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
              </div>
              <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Real-time profit</h3>
              <p className="text-xs text-neutral-400 mt-1">See profit per product after all fees and costs</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round"><path d="M12 20V10M18 20V4M6 20v-4" /></svg>
              </div>
              <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Trend tracking</h3>
              <p className="text-xs text-neutral-400 mt-1">Monthly revenue and profit trends at a glance</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" /></svg>
              </div>
              <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Margin alerts</h3>
              <p className="text-xs text-neutral-400 mt-1">Spot products losing money before it adds up</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-neutral-400">
        ProfitLens · Built for Etsy sellers who want to know their numbers
      </footer>
    </div>
  );
}
