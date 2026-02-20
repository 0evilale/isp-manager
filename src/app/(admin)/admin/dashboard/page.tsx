"use client";

import { useState, useEffect } from "react";
import TopNav from "@/components/layout/TopNav";
import StatsCard from "@/components/dashboard/StatsCard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import DebtTable from "@/components/dashboard/DebtTable";
import RecentPayments from "@/components/dashboard/RecentPayments";
import { DashboardStats } from "@/types";
import { formatCurrency } from "@/lib/billing";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div>
        <TopNav title="Dashboard" />
        <div className="p-6 text-center text-gray-400">Cargando estadísticas...</div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div>
      <TopNav title="Dashboard" />
      <div className="p-6 space-y-6">

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatsCard
            title="Ingresos este mes"
            value={formatCurrency(stats.revenueThisMonth)}
            trend={stats.revenueGrowth}
            icon="💵"
            variant="success"
          />
          <StatsCard
            title="Mes anterior"
            value={formatCurrency(stats.revenueLastMonth)}
            icon="📅"
          />
          <StatsCard
            title="Crecimiento"
            value={`${stats.revenueGrowth >= 0 ? "+" : ""}${stats.revenueGrowth.toFixed(1)}%`}
            icon={stats.revenueGrowth >= 0 ? "📈" : "📉"}
            variant={stats.revenueGrowth >= 0 ? "success" : "warning"}
          />
          <StatsCard
            title="Clientes activos"
            value={stats.activeCustomers}
            icon="👥"
          />
          <StatsCard
            title="En mora"
            value={stats.overdueCustomers}
            subtitle={`${stats.activeCustomers > 0 ? ((stats.overdueCustomers / stats.activeCustomers) * 100).toFixed(0) : 0}% del total`}
            icon="⚠️"
            variant={stats.overdueCustomers > 0 ? "danger" : "default"}
          />
        </div>

        {/* Chart + Recent Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RevenueChart data={stats.revenueByMonth} />
          </div>
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Cobros recientes</h3>
            </div>
            <RecentPayments payments={stats.recentPayments} />
          </div>
        </div>

        {/* Top Debtors */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Top 10 morosos</h3>
            <p className="text-xs text-gray-400 mt-0.5">Clientes con mayor tiempo sin pagar</p>
          </div>
          <DebtTable debtors={stats.topDebtors} />
        </div>

      </div>
    </div>
  );
}
