"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TopNav from "@/components/layout/TopNav";
import { isOverdue, formatCurrency } from "@/lib/billing";
import PaymentModal from "@/components/payments/PaymentModal";

interface Customer {
  id: string;
  name: string;
  phone: string;
  sector: string | null;
  planPrice: number;
  billingDay: number;
  joinedAt: string;
  status: string;
  payments: { billingMonth: number; billingYear: number }[];
}

export default function NewPaymentPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Customer | null>(null);

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data) => { setCustomers(data); setLoading(false); });
  }, []);

  const filtered = customers
    .filter((c) => c.status === "ACTIVE")
    .filter((c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
    )
    .sort((a, b) => {
      const ao = isOverdue(a.billingDay, a.payments) ? 1 : 0;
      const bo = isOverdue(b.billingDay, b.payments) ? 1 : 0;
      return bo - ao;
    });

  return (
    <div>
      <TopNav title="Registrar cobro" />
      <div className="p-6 max-w-2xl">
        <p className="text-sm text-gray-500 mb-4">Selecciona el cliente al que deseas registrar un pago</p>

        <input
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {loading ? (
          <div className="text-center py-8 text-gray-400">Cargando...</div>
        ) : (
          <div className="space-y-2">
            {filtered.map((c) => {
              const overdue = isOverdue(c.billingDay, c.payments);
              return (
                <button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className={`w-full text-left bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow ${
                    overdue ? "border-red-200" : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.phone} · {formatCurrency(c.planPrice)}/mes</p>
                    </div>
                    {overdue && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        VENCIDO
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <PaymentModal
          customerId={selected.id}
          customerName={selected.name}
          planPrice={selected.planPrice}
          billingDay={selected.billingDay}
          joinedAt={selected.joinedAt}
          existingPayments={selected.payments}
          onSuccess={() => router.push("/cobrador/dashboard")}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
