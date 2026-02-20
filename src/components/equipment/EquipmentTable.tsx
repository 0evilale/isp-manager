"use client";

import { useState } from "react";
import { formatDate } from "@/lib/utils";

interface Equipment {
  id: string;
  type: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  macAddress: string | null;
  notes: string | null;
  createdAt: string;
}

interface Props {
  equipment: Equipment[];
  onDelete?: (id: string) => void;
}

const typeLabels: Record<string, string> = {
  ROUTER: "Router",
  ANTENNA: "Antena",
  OTHER: "Otro",
};

export default function EquipmentTable({ equipment, onDelete }: Props) {
  if (equipment.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        No hay equipos registrados
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">Tipo</th>
            <th className="px-4 py-3 text-left">Marca / Modelo</th>
            <th className="px-4 py-3 text-left">Serial</th>
            <th className="px-4 py-3 text-left">MAC</th>
            <th className="px-4 py-3 text-left">Registrado</th>
            {onDelete && <th className="px-4 py-3 text-left">Acción</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {equipment.map((eq) => (
            <tr key={eq.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <span className="px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700">
                  {typeLabels[eq.type] ?? eq.type}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="text-gray-800">{eq.brand ?? "—"}</div>
                <div className="text-gray-400 text-xs">{eq.model ?? ""}</div>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-600">{eq.serialNumber ?? "—"}</td>
              <td className="px-4 py-3 font-mono text-xs text-gray-600">{eq.macAddress ?? "—"}</td>
              <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(eq.createdAt)}</td>
              {onDelete && (
                <td className="px-4 py-3">
                  <button
                    onClick={() => onDelete(eq.id)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    Eliminar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
