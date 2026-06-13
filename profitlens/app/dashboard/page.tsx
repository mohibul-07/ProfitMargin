"use client";

import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie,
} from "recharts";
import { getDashboardStats, getListingProfit, getListingMargin, mockMonthlyData, mockListings } from "@/lib/mock-data";
import Link from "next/link";

function formatCurrency(n: number) {
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatCompact(n: number) {
  if (n >= 1000) return "$" + (n / 1000).toFixed(1) + "k";
  return "$" + n.toFixed(0);
}

// --- Stat Card ---
function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">{label}</p>
      <p className={`mt-2 text-2xl font-bold tracking-tight ${accent || "text-neutral-900 dark:text-white"}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-neutral-400">{sub}</p>}
    </div>
  );
}

// --- Custom Tooltip ---
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-lg dark:border-neutral-700 dark:bg-neutral-800">
      <p className="text-xs font-medium text-neutral-500 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-sm" style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

// --- Revenue vs Profit Area Chart ---
function RevenueChart({ data }: { data: typeof mockMonthlyData }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Revenue vs profit</h3>
        <div className="flex gap-3 text-xs text-neutral-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Revenue</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-teal-400 inline-block" /> Profit</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <defs>
            <linearGradient id="gRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" strokeOpacity={0.4} vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={formatCompact} width={45} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2} fill="url(#gRevenue)" />
          <Area type="monotone" dataKey="profit" name="Profit" stroke="#2dd4bf" strokeWidth={2} fill="url(#gProfit)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Per-Listing Profit Bar Chart ---
function ListingProfitChart() {
  const data = mockListings
    .map((l) => ({
      name: l.title.length > 20 ? l.title.slice(0, 18) + "…" : l.title,
      profit: getListingProfit(l),
      margin: getListingMargin(l),
    }))
    .sort((a, b) => b.profit - a.profit);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-4">Profit per product</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" strokeOpacity={0.3} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => "$" + v} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#a3a3a3" }} axisLine={false} tickLine={false} width={130} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="profit" name="Profit" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.profit > 0 ? "#10b981" : "#ef4444"} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Cost Breakdown Donut ---
function CostBreakdownChart() {
  const totals = mockListings.reduce(
    (acc, l) => ({
      materials: acc.materials + l.materialCost,
      labor: acc.labor + l.laborCost,
      packaging: acc.packaging + l.packagingCost,
      fees: acc.fees + l.etsyFees,
      other: acc.other + l.otherCost,
    }),
    { materials: 0, labor: 0, packaging: 0, fees: 0, other: 0 }
  );

  const data = [
    { name: "Materials", value: totals.materials, color: "#10b981" },
    { name: "Labor", value: totals.labor, color: "#2dd4bf" },
    { name: "Etsy fees", value: totals.fees, color: "#f59e0b" },
    { name: "Packaging", value: totals.packaging, color: "#6366f1" },
    { name: "Other", value: totals.other, color: "#a3a3a3" },
  ].filter((d) => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-4">Cost breakdown</h3>
      <div className="flex items-center gap-6">
        <div className="w-32 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} strokeWidth={0}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-2">
          {data.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-neutral-600 dark:text-neutral-300">{d.name}</span>
              </span>
              <span className="text-neutral-800 dark:text-neutral-200 font-medium">
                {formatCurrency(d.value)} <span className="text-neutral-400 font-normal text-xs">({((d.value / total) * 100).toFixed(0)}%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Orders Table ---
function RecentOrders() {
  const stats = getDashboardStats();
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Top performers</h3>
        <Link href="/listings" className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline">View all →</Link>
      </div>
      {stats.topListings.map((l, i) => {
        const profit = getListingProfit(l);
        const margin = getListingMargin(l);
        return (
          <div key={l.id} className="flex items-center justify-between py-3 border-b border-neutral-100 dark:border-neutral-800 last:border-0">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-neutral-200 dark:text-neutral-700 w-6">{i + 1}</span>
              <div>
                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate max-w-[240px]">{l.title}</p>
                <p className="text-xs text-neutral-400">{l.sales} sales</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(profit)}</p>
              <p className="text-xs text-neutral-400">{margin.toFixed(0)}% margin</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- Main Dashboard ---
export default function DashboardPage() {
  const stats = getDashboardStats();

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
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Dashboard</span>
            <Link href="/listings" className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors">Listings</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Shop name */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white">The Crafty Studio</h1>
          <p className="text-sm text-neutral-400 mt-1">Here&apos;s how your shop is performing</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Revenue" value={formatCurrency(stats.totalRevenue)} sub={`${formatCurrency(stats.currentMonth.revenue)} this month`} />
          <StatCard label="Profit" value={formatCurrency(stats.totalProfit)} accent="text-emerald-600 dark:text-emerald-400" sub={`${formatCurrency(stats.currentMonth.profit)} this month`} />
          <StatCard label="Margin" value={`${stats.overallMargin.toFixed(1)}%`} sub="across all products" />
          <StatCard label="Orders" value={stats.totalOrders.toString()} sub={`${stats.currentMonth.orders} this month`} />
        </div>

        {/* Row 1: Revenue chart */}
        <div className="mb-6">
          <RevenueChart data={stats.monthlyData} />
        </div>

        {/* Row 2: Profit bar + Cost donut */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <ListingProfitChart />
          <CostBreakdownChart />
        </div>

        {/* Row 3: Top performers */}
        <RecentOrders />

        {/* Demo banner */}
        <div className="mt-6 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 text-center">
          <p className="text-sm text-amber-700 dark:text-amber-300">
            You&apos;re viewing demo data. Connect your Etsy shop to see real numbers.
          </p>
        </div>
      </main>
    </div>
  );
}
