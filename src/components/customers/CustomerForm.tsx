"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const CustomerMap = dynamic(() => import("./CustomerMap"), { ssr: false });

interface CustomerFormData {
  name: string;
  address: string;
  phone: string;
  email: string;
  planName: string;
  planSpeed: string;
  planPrice: string;
  assignedIP: string;
  sector: string;
  billingDay: string;
  lat: string;
  lng: string;
  status: string;
  notes: string;
  portalPassword: string;
}

interface EquipmentItem {
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  macAddress: string;
  notes: string;
}

const emptyEquipment = (): EquipmentItem => ({
  type: "ROUTER", brand: "", model: "", serialNumber: "", macAddress: "", notes: "",
});

interface Props {
  initialData?: Partial<CustomerFormData & { id: string }>;
  mode: "create" | "edit";
}

const defaultData: CustomerFormData = {
  name: "", address: "", phone: "", email: "",
  planName: "", planSpeed: "", planPrice: "",
  assignedIP: "", sector: "", billingDay: "1",
  lat: "", lng: "", status: "ACTIVE", notes: "", portalPassword: "",
};

export default function CustomerForm({ initialData, mode }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<CustomerFormData>({
    ...defaultData,
    ...initialData,
    planPrice: initialData?.planPrice?.toString() ?? "",
    billingDay: initialData?.billingDay?.toString() ?? "1",
    lat: initialData?.lat?.toString() ?? "",
    lng: initialData?.lng?.toString() ?? "",
  });
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(field: keyof CustomerFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleMapClick(lat: number, lng: number) {
    setForm((prev) => ({ ...prev, lat: lat.toString(), lng: lng.toString() }));
  }

  function addEquipment() {
    setEquipment((prev) => [...prev, emptyEquipment()]);
  }

  function removeEquipment(index: number) {
    setEquipment((prev) => prev.filter((_, i) => i !== index));
  }

  function updateEquipment(index: number, field: keyof EquipmentItem, value: string) {
    setEquipment((prev) =>
      prev.map((eq, i) => (i === index ? { ...eq, [field]: value } : eq))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = mode === "create" ? "/api/customers" : `/api/customers/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al guardar");
      }

      // If creating, also save equipment
      if (mode === "create" && equipment.length > 0) {
        const customer = await res.json();
        await Promise.all(
          equipment
            .filter((eq) => eq.type) // only valid items
            .map((eq) =>
              fetch(`/api/customers/${customer.id}/equipment`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(eq),
              })
            )
        );
      }

      router.push(mode === "create" ? "/admin/customers" : `/admin/customers/${initialData?.id}`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const typeLabels: Record<string, string> = { ROUTER: "Router", ANTENNA: "Antena", OTHER: "Otro" };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Personal Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="font-semibold text-gray-800">Información personal</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Nombre completo *</label>
            <input type="text" required value={form.name} onChange={(e) => handleChange("name", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Teléfono *</label>
            <input type="text" required value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Correo electrónico</label>
            <input type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Dirección *</label>
            <input type="text" required value={form.address} onChange={(e) => handleChange("address", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Sector</label>
            <input type="text" value={form.sector} onChange={(e) => handleChange("sector", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Estado</label>
            <select value={form.status} onChange={(e) => handleChange("status", e.target.value)} className={inputClass}>
              <option value="ACTIVE">Activo</option>
              <option value="SUSPENDED">Suspendido</option>
              <option value="INACTIVE">Inactivo</option>
            </select>
          </div>
        </div>
      </div>

      {/* Plan */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="font-semibold text-gray-800">Plan de servicio</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Nombre del plan *</label>
            <input type="text" required value={form.planName} onChange={(e) => handleChange("planName", e.target.value)} className={inputClass} placeholder="Básico, Estándar..." />
          </div>
          <div>
            <label className={labelClass}>Velocidad *</label>
            <input type="text" required value={form.planSpeed} onChange={(e) => handleChange("planSpeed", e.target.value)} className={inputClass} placeholder="10 Mbps" />
          </div>
          <div>
            <label className={labelClass}>Precio mensual *</label>
            <input type="number" required min="0" step="0.01" value={form.planPrice} onChange={(e) => handleChange("planPrice", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>IP asignada</label>
            <input type="text" value={form.assignedIP} onChange={(e) => handleChange("assignedIP", e.target.value)} className={inputClass} placeholder="192.168.1.100" />
          </div>
          <div>
            <label className={labelClass}>Día de corte (1-31) *</label>
            <input type="number" required min="1" max="31" value={form.billingDay} onChange={(e) => handleChange("billingDay", e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Equipment — only shown when creating */}
      {mode === "create" && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">Equipos instalados</h3>
              <p className="text-xs text-gray-400 mt-0.5">Opcional — puedes agregarlos después desde el detalle del cliente</p>
            </div>
            <button
              type="button"
              onClick={addEquipment}
              className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              + Agregar equipo
            </button>
          </div>

          {equipment.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
              Sin equipos agregados
            </p>
          )}

          <div className="space-y-4">
            {equipment.map((eq, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative">
                <button
                  type="button"
                  onClick={() => removeEquipment(index)}
                  className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-lg leading-none"
                  title="Eliminar equipo"
                >
                  ×
                </button>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Equipo #{index + 1}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Tipo *</label>
                    <select
                      value={eq.type}
                      onChange={(e) => updateEquipment(index, "type", e.target.value)}
                      className={inputClass}
                    >
                      <option value="ROUTER">Router</option>
                      <option value="ANTENNA">Antena</option>
                      <option value="OTHER">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Marca</label>
                    <input
                      type="text"
                      value={eq.brand}
                      onChange={(e) => updateEquipment(index, "brand", e.target.value)}
                      className={inputClass}
                      placeholder="Mikrotik, Ubiquiti..."
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Modelo</label>
                    <input
                      type="text"
                      value={eq.model}
                      onChange={(e) => updateEquipment(index, "model", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>N° de serie</label>
                    <input
                      type="text"
                      value={eq.serialNumber}
                      onChange={(e) => updateEquipment(index, "serialNumber", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Dirección MAC</label>
                    <input
                      type="text"
                      value={eq.macAddress}
                      onChange={(e) => updateEquipment(index, "macAddress", e.target.value)}
                      className={inputClass}
                      placeholder="AA:BB:CC:DD:EE:FF"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Notas</label>
                    <input
                      type="text"
                      value={eq.notes}
                      onChange={(e) => updateEquipment(index, "notes", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GPS */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="font-semibold text-gray-800">Ubicación GPS (opcional)</h3>
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <label className={labelClass}>Latitud</label>
            <input type="number" step="any" value={form.lat} onChange={(e) => handleChange("lat", e.target.value)} className={inputClass} placeholder="20.1234" />
          </div>
          <div>
            <label className={labelClass}>Longitud</label>
            <input type="number" step="any" value={form.lng} onChange={(e) => handleChange("lng", e.target.value)} className={inputClass} placeholder="-87.1234" />
          </div>
        </div>
        <div className="h-64 rounded-lg overflow-hidden border border-gray-200">
          <CustomerMap
            lat={form.lat ? parseFloat(form.lat) : undefined}
            lng={form.lng ? parseFloat(form.lng) : undefined}
            onClick={handleMapClick}
            interactive
          />
        </div>
        <p className="text-xs text-gray-400">Haz clic en el mapa para seleccionar la ubicación</p>
      </div>

      {/* Portal Access */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="font-semibold text-gray-800">Acceso al portal</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              {mode === "create" ? "Contraseña portal" : "Nueva contraseña (dejar vacío = no cambiar)"}
            </label>
            <input type="password" value={form.portalPassword} onChange={(e) => handleChange("portalPassword", e.target.value)} className={inputClass} placeholder="••••••••" />
          </div>
          <div>
            <label className={labelClass}>Notas</label>
            <textarea value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} className={inputClass} rows={3} />
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Guardando..." : mode === "create" ? "Crear cliente" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
