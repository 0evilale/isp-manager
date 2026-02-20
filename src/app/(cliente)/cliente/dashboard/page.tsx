"use client";

import { useState, useEffect } from "react";
import { isOverdue, getCurrentBillingPeriod, formatCurrency, getMonthName } from "@/lib/billing";
import { formatDate, formatDateTime } from "@/lib/utils";

interface Equipment {
  id: string;
  type: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  macAddress: string | null;
}

interface Payment {
  id: string;
  billingMonth: number;
  billingYear: number;
  amount: number;
  paidAt: string;
}

interface CustomerData {
  id: string;
  name: string;
  email: string | null;
  address: string;
  phone: string;
  planName: string;
  planSpeed: string;
  planPrice: number;
  assignedIP: string | null;
  billingDay: number;
  status: string;
  joinedAt: string;
  equipment: Equipment[];
  payments: Payment[];
}

const typeLabels: Record<string, string> = {
  ROUTER: "Router",
  ANTENNA: "Antena",
  OTHER: "Otro",
};

export default function ClienteDashboardPage() {
  const [data, setData] = useState<CustomerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cliente/me")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-400">Cargando...</div>;
  if (!data) return <div className="text-center py-8 text-gray-400">Error al cargar datos</div>;

  const period = getCurrentBillingPeriod(data.billingDay);
  const overdue = data.status === "ACTIVE" && isOverdue(data.billingDay, data.payments);
  const currentPaid = data.payments.some(
    (p) => p.billingMonth === period.month && p.billingYear === period.year
  );

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Hola, {data.name}</h2>
        <p className="text-sm text-gray-500">Bienvenido a tu portal de cliente</p>
      </div>

      {/* Current Period Status */}
      <div className={`rounded-xl border-2 p-6 ${
        currentPaid
          ? "bg-green-50 border-green-200"
          : "bg-red-50 border-red-200"
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">
              Período actual: {getMonthName(period.month)} {period.year}
            </p>
            <p className={`text-3xl font-bold mt-1 ${currentPaid ? "text-green-700" : "text-red-700"}`}>
              {currentPaid ? "✓ PAGADO" : "⚠ PENDIENTE"}
            </p>
            {!currentPaid && (
              <p className="text-sm text-red-600 mt-1">
                Tu pago de {formatCurrency(data.planPrice)} está pendiente
              </p>
            )}
          </div>
          <div className={`text-5xl ${currentPaid ? "opacity-70" : "opacity-80"}`}>
            {currentPaid ? "💚" : "🔴"}
          </div>
        </div>
      </div>

      {/* Plan Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Tu plan de servicio</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Plan</p>
            <p className="font-medium text-gray-800">{data.planName}</p>
          </div>
          <div>
            <p className="text-gray-500">Velocidad</p>
            <p className="font-medium text-gray-800">{data.planSpeed}</p>
          </div>
          <div>
            <p className="text-gray-500">Precio mensual</p>
            <p className="font-semibold text-gray-800">{formatCurrency(data.planPrice)}</p>
          </div>
          <div>
            <p className="text-gray-500">Día de corte</p>
            <p className="font-medium text-gray-800">Día {data.billingDay} de cada mes</p>
          </div>
          {data.assignedIP && (
            <>
              <div>
                <p className="text-gray-500">IP asignada</p>
                <p className="font-mono text-gray-800">{data.assignedIP}</p>
              </div>
            </>
          )}
          <div>
            <p className="text-gray-500">Cliente desde</p>
            <p className="font-medium text-gray-800">{formatDate(data.joinedAt)}</p>
          </div>
        </div>
      </div>

      {/* Equipment */}
      {data.equipment.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Equipos instalados</h3>
          <div className="space-y-3">
            {data.equipment.map((eq) => (
              <div key={eq.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="text-xl">
                  {eq.type === "ROUTER" ? "🔌" : eq.type === "ANTENNA" ? "📡" : "📦"}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {typeLabels[eq.type] ?? eq.type}
                    {eq.brand && ` · ${eq.brand}`}
                    {eq.model && ` ${eq.model}`}
                  </p>
                  {eq.serialNumber && (
                    <p className="text-xs text-gray-400 font-mono">S/N: {eq.serialNumber}</p>
                  )}
                  {eq.macAddress && (
                    <p className="text-xs text-gray-400 font-mono">MAC: {eq.macAddress}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment History */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Historial de pagos</h3>
        {data.payments.length === 0 ? (
          <p className="text-sm text-gray-400">Sin pagos registrados</p>
        ) : (
          <div className="space-y-2">
            {data.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {getMonthName(p.billingMonth)} {p.billingYear}
                  </p>
                  <p className="text-xs text-gray-400">{formatDateTime(p.paidAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-green-700">{formatCurrency(p.amount)}</p>
                  <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Pagado</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
