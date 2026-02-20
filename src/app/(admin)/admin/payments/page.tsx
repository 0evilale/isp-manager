"use client";

import { useState, useEffect } from "react";
import TopNav from "@/components/layout/TopNav";
import PaymentTable from "@/components/payments/PaymentTable";

interface Payment {
  id: string;
  amount: number;
  billingMonth: number;
  billingYear: number;
  paidAt: string;
  notes: string | null;
  collectedBy: { name: string };
  customer: { name: string };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchPayments() {
    setLoading(true);
    const res = await fetch("/api/payments?limit=200");
    if (res.ok) setPayments(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    fetchPayments();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este cobro?")) return;
    await fetch(`/api/payments/${id}`, { method: "DELETE" });
    fetchPayments();
  }

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <TopNav title="Historial de cobros" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Todos los cobros</h2>
            <p className="text-sm text-gray-500">
              {payments.length} registros — Total:{" "}
              <span className="font-semibold text-green-700">
                {new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(total)}
              </span>
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Cargando...</div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200">
            <PaymentTable
              payments={payments}
              showCustomer
              showCollector
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>
    </div>
  );
}
