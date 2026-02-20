"use client";

import { useState, useEffect } from "react";
import { getUnpaidPeriods } from "@/lib/billing";

interface Props {
  customerId: string;
  customerName: string;
  planPrice: number;
  billingDay: number;
  joinedAt: string;
  existingPayments: { billingMonth: number; billingYear: number }[];
  onSuccess?: () => void;
  onClose: () => void;
}

export default function PaymentModal({
  customerId,
  customerName,
  planPrice,
  billingDay,
  joinedAt,
  existingPayments,
  onSuccess,
  onClose,
}: Props) {
  const unpaidPeriods = getUnpaidPeriods(billingDay, existingPayments, new Date(joinedAt));

  const [selectedPeriods, setSelectedPeriods] = useState<{ month: number; year: number }[]>(
    unpaidPeriods.slice(0, 1)
  );
  const [amount, setAmount] = useState(planPrice.toString());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function togglePeriod(month: number, year: number) {
    setSelectedPeriods((prev) => {
      const exists = prev.some((p) => p.month === month && p.year === year);
      if (exists) return prev.filter((p) => !(p.month === month && p.year === year));
      return [...prev, { month, year }];
    });
  }

  // Update amount when periods change
  useEffect(() => {
    setAmount((planPrice * selectedPeriods.length).toString());
  }, [selectedPeriods, planPrice]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedPeriods.length === 0) {
      setError("Selecciona al menos un período");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // Register one payment per selected period
      for (const period of selectedPeriods) {
        const res = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerId,
            billingMonth: period.month,
            billingYear: period.year,
            amount: parseFloat(amount) / selectedPeriods.length,
            notes,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error ?? "Error al registrar pago");
        }
      }

      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Registrar pago</h2>
            <p className="text-sm text-gray-500">{customerName}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Unpaid periods */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Períodos a pagar
            </label>
            {unpaidPeriods.length === 0 ? (
              <p className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                Este cliente está al corriente
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {unpaidPeriods.map((period) => {
                  const selected = selectedPeriods.some(
                    (p) => p.month === period.month && p.year === period.year
                  );
                  return (
                    <label key={`${period.year}-${period.month}`} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => togglePeriod(period.month, period.year)}
                        className="rounded"
                      />
                      <span className={`text-sm ${selected ? "font-medium text-blue-700" : "text-gray-600"}`}>
                        {period.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monto total</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas (opcional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Referencia, efectivo, etc."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || selectedPeriods.length === 0}
              className="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Registrando..." : "Registrar pago"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
