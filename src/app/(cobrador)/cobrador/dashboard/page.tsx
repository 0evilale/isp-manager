"use client";

import { useState, useEffect } from "react";
import TopNav from "@/components/layout/TopNav";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import PaymentModal from "@/components/payments/PaymentModal";
import { isOverdue, formatCurrency } from "@/lib/billing";

interface Payment {
  billingMonth: number;
  billingYear: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  sector: string | null;
  planName: string;
  planPrice: number;
  status: string;
  billingDay: number;
  joinedAt: string;
  payments: Payment[];
}

export default function CobradorDashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  async function fetchCustomers() {
    setLoading(true);
    const res = await fetch("/api/customers");
    if (res.ok) setCustomers(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchCustomers(); }, []);

  const filtered = customers
    .filter((c) => c.status === "ACTIVE")
    .filter((c) => {
      if (!search) return true;
      return (
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        (c.sector ?? "").toLowerCase().includes(search.toLowerCase())
      );
    });

  // Sort: overdue first
  const sorted = [...filtered].sort((a, b) => {
    const aOverdue = isOverdue(a.billingDay, a.payments) ? 1 : 0;
    const bOverdue = isOverdue(b.billingDay, b.payments) ? 1 : 0;
    return bOverdue - aOverdue;
  });

  const overdueCount = filtered.filter((c) => isOverdue(c.billingDay, c.payments)).length;

  return (
    <div>
      <TopNav title="Clientes" />
      <div className="p-6">

        {/* Summary */}
        <div className="flex gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex-1">
            <p className="text-sm text-gray-500">Clientes activos</p>
            <p className="text-2xl font-bold text-gray-800">{filtered.length}</p>
          </div>
          <div className="bg-red-50 rounded-xl border border-red-200 px-5 py-4 flex-1">
            <p className="text-sm text-red-600">En mora</p>
            <p className="text-2xl font-bold text-red-700">{overdueCount}</p>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Buscar por nombre, teléfono o sector..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Customer List */}
        {loading ? (
          <div className="text-center py-8 text-gray-400">Cargando...</div>
        ) : (
          <div className="space-y-2">
            {sorted.map((customer) => {
              const overdue = isOverdue(customer.billingDay, customer.payments);
              return (
                <div
                  key={customer.id}
                  className={`bg-white rounded-xl border p-4 flex items-center justify-between ${
                    overdue ? "border-red-200 bg-red-50/30" : "border-gray-200"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-800 truncate">{customer.name}</p>
                      <CustomerStatusBadge status={customer.status} overdue={overdue} />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {customer.phone} · {customer.sector ?? "Sin sector"} · {formatCurrency(customer.planPrice)}/mes
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCustomer(customer)}
                    className={`ml-3 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      overdue
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    Cobrar
                  </button>
                </div>
              );
            })}
            {sorted.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                No se encontraron clientes
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {selectedCustomer && (
        <PaymentModal
          customerId={selectedCustomer.id}
          customerName={selectedCustomer.name}
          planPrice={selectedCustomer.planPrice}
          billingDay={selectedCustomer.billingDay}
          joinedAt={selectedCustomer.joinedAt}
          existingPayments={selectedCustomer.payments}
          onSuccess={fetchCustomers}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
}
