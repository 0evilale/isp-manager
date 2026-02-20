"use client";

import { useState } from "react";

interface Props {
  customerId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function EquipmentForm({ customerId, onSuccess, onCancel }: Props) {
  const [form, setForm] = useState({
    type: "ROUTER",
    brand: "",
    model: "",
    serialNumber: "",
    macAddress: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/customers/${customerId}/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al guardar equipo");
      }

      onSuccess?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
          <select value={form.type} onChange={(e) => handleChange("type", e.target.value)} className={inputClass}>
            <option value="ROUTER">Router</option>
            <option value="ANTENNA">Antena</option>
            <option value="OTHER">Otro</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Marca</label>
          <input type="text" value={form.brand} onChange={(e) => handleChange("brand", e.target.value)} className={inputClass} placeholder="Mikrotik, Ubiquiti..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Modelo</label>
          <input type="text" value={form.model} onChange={(e) => handleChange("model", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número de serie</label>
          <input type="text" value={form.serialNumber} onChange={(e) => handleChange("serialNumber", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección MAC</label>
          <input type="text" value={form.macAddress} onChange={(e) => handleChange("macAddress", e.target.value)} className={inputClass} placeholder="AA:BB:CC:DD:EE:FF" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
          <input type="text" value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
          Cancelar
        </button>
        <button type="submit" disabled={loading} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Guardando..." : "Agregar equipo"}
        </button>
      </div>
    </form>
  );
}
