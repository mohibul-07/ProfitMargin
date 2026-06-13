"use client";

import { useState } from "react";
import { mockListings, Listing, getListingProfit, getListingMargin } from "@/lib/mock-data";
import Link from "next/link";

function formatCurrency(n: number) {
  return "$" + n.toFixed(2);
}

function CostEditor({ listing, onSave, onCancel }: { listing: Listing; onSave: (costs: Partial<Listing>) => void; onCancel: () => void }) {
  const [material, setMaterial] = useState(listing.materialCost.toString());
  const [labor, setLabor] = useState(listing.laborCost.toString());
  const [packaging, setPackaging] = useState(listing.packagingCost.toString());
  const [other, setOther] = useState(listing.otherCost.toString());

  const totalCost = (parseFloat(material) || 0) + (parseFloat(labor) || 0) + (parseFloat(packaging) || 0) + (parseFloat(other) || 0) + listing.etsyFees;
  const profit = listing.price - totalCost;
  const margin = listing.price > 0 ? (profit / listing.price) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div className="bg-white dark:bg-neutral-900 rounded-2xl w-full max-w-md p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">Edit costs</h2>
        <p className="text-sm text-neutral-400 mb-6 truncate">{listing.title}</p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-neutral-500 dark:text-neutral-400">Material cost</label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">$</span>
              <input type="number" step="0.01" value={material} onChange={(e) => setMaterial(e.target.value)}
                className="w-full pl-7 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="text-sm text-neutral-500 dark:text-neutral-400">Labor cost</label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">$</span>
              <input type="number" step="0.01" value={labor} onChange={(e) => setLabor(e.target.value)}
                className="w-full pl-7 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="text-sm text-neutral-500 dark:text-neutral-400">Packaging cost</label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">$</span>
              <input type="number" step="0.01" value={packaging} onChange={(e) => setPackaging(e.target.value)}
                className="w-full pl-7 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="text-sm text-neutral-500 dark:text-neutral-400">Other costs</label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">$</span>
              <input type="number" step="0.01" value={other} onChange={(e) => setOther(e.target.value)}
                className="w-full pl-7 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
        </div>

        {/* Live preview */}
        <div className="mt-6 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">Selling price</span>
            <span className="text-neutral-800 dark:text-neutral-200">{formatCurrency(listing.price)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">Etsy fees</span>
            <span className="text-red-500">-{formatCurrency(listing.etsyFees)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">Your costs</span>
            <span className="text-red-500">-{formatCurrency(totalCost - listing.etsyFees)}</span>
          </div>
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-2 flex justify-between text-sm font-semibold">
            <span className="text-neutral-700 dark:text-neutral-300">Profit per sale</span>
            <span className={profit > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}>
              {formatCurrency(profit)} ({margin.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
            Cancel
          </button>
          <button onClick={() => onSave({ materialCost: parseFloat(material) || 0, laborCost: parseFloat(labor) || 0, packagingCost: parseFloat(packaging) || 0, otherCost: parseFloat(other) || 0 })}
            className="flex-1 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors">
            Save costs
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [sortBy, setSortBy] = useState<"profit" | "margin" | "sales" | "price">("profit");

  const sorted = [...listings].sort((a, b) => {
    switch (sortBy) {
      case "profit": return getListingProfit(b) - getListingProfit(a);
      case "margin": return getListingMargin(b) - getListingMargin(a);
      case "sales": return b.sales - a.sales;
      case "price": return b.price - a.price;
    }
  });

  function handleSave(costs: Partial<Listing>) {
    if (!editing) return;
    setListings(prev => prev.map(l => l.id === editing.id ? { ...l, ...costs } : l));
    setEditing(null);
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>
            </div>
            <span className="text-lg font-semibold text-neutral-900 dark:text-white">ProfitLens</span>
          </div>
          <nav className="flex gap-6 text-sm">
            <Link href="/dashboard" className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors">Dashboard</Link>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Listings</span>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white">Listings</h1>
            <p className="text-sm text-neutral-400 mt-1">{listings.length} products · Click any row to edit costs</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-neutral-400">Sort by</span>
            {(["profit", "margin", "sales", "price"] as const).map((s) => (
              <button key={s} onClick={() => setSortBy(s)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${sortBy === s ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-medium" : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden">
          {/* Header row */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-neutral-100 dark:border-neutral-800 text-xs text-neutral-400 uppercase tracking-wider">
            <div className="col-span-4">Product</div>
            <div className="col-span-1 text-right">Price</div>
            <div className="col-span-1 text-right">Fees</div>
            <div className="col-span-2 text-right">Your costs</div>
            <div className="col-span-2 text-right">Profit</div>
            <div className="col-span-1 text-right">Margin</div>
            <div className="col-span-1 text-right">Sales</div>
          </div>

          {sorted.map((listing) => {
            const profit = getListingProfit(listing);
            const margin = getListingMargin(listing);
            const yourCosts = listing.materialCost + listing.laborCost + listing.packagingCost + listing.otherCost;
            const hasCosts = yourCosts > 0;

            return (
              <div key={listing.id} onClick={() => setEditing(listing)}
                className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-neutral-50 dark:border-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors items-center">
                <div className="col-span-4">
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">{listing.title}</p>
                </div>
                <div className="col-span-1 text-right text-sm text-neutral-600 dark:text-neutral-300">{formatCurrency(listing.price)}</div>
                <div className="col-span-1 text-right text-sm text-red-500">-{formatCurrency(listing.etsyFees)}</div>
                <div className="col-span-2 text-right">
                  {hasCosts ? (
                    <span className="text-sm text-red-500">-{formatCurrency(yourCosts)}</span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">Add costs</span>
                  )}
                </div>
                <div className="col-span-2 text-right">
                  <span className={`text-sm font-semibold ${profit > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                    {formatCurrency(profit)}
                  </span>
                </div>
                <div className="col-span-1 text-right">
                  <span className={`text-sm ${margin > 30 ? "text-emerald-600 dark:text-emerald-400" : margin > 15 ? "text-amber-500" : "text-red-500"}`}>
                    {margin.toFixed(0)}%
                  </span>
                </div>
                <div className="col-span-1 text-right text-sm text-neutral-500">{listing.sales}</div>
              </div>
            );
          })}
        </div>

        {/* Demo banner */}
        <div className="mt-8 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 text-center">
          <p className="text-sm text-amber-700 dark:text-amber-300">
            Demo data — costs you edit here are saved in-memory only. Connect your Etsy shop for persistent data.
          </p>
        </div>
      </main>

      {/* Cost editor modal */}
      {editing && <CostEditor listing={editing} onSave={handleSave} onCancel={() => setEditing(null)} />}
    </div>
  );
}
