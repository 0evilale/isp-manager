"use client";

import { useState } from "react";
import Link from "next/link";
import { isOverdue } from "@/lib/billing";
import { formatCurrency } from "@/lib/billing";
import CustomerStatusBadge from "./CustomerStatusBadge";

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
  assignedIP: string | null;
  payments: Payment[];
  _count: { equipment: number };
}

interface Props {
  customers: Customer[];
  onDelete?: (id: string) => void;
}

export default function CustomerTable({ customers, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const sectors = [...new Set(customers.map((c) => c.sector).filter(Boolean))] as string[];

  const filtered = customers.filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.sector ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (c.assignedIP ?? "").includes(search);
    const matchSector = !sectorFilter || c.sector === sectorFilter;
    const matchStatus = !statusFilter || c.status === statusFilter;
    return matchSearch && matchSector && matchStatus;
  });

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre, teléfono, IP..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-48 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los sectores</option>
          {sectors.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los estados</option>
          <option value="ACTIVE">Activos</option>
          <option value="SUSPENDED">Suspendidos</option>
          <option value="INACTIVE">Inactivos</option>
        </select>
      </div>

      <div className="text-xs text-gray-500 mb-2">{filtered.length} clientes</div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Sector</th>
              <th className="px-4 py-3 text-left">Plan</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Equipos</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((customer) => {
              const overdue = customer.status === "ACTIVE" && isOverdue(customer.billingDay, customer.payments);
              return (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{customer.name}</div>
                    <div className="text-gray-400 text-xs">{customer.phone}</div>
                    {customer.assignedIP && (
                      <div className="text-gray-400 text-xs font-mono">{customer.assignedIP}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{customer.sector ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="text-gray-700">{customer.planName}</div>
                    <div className="text-xs text-gray-400">{formatCurrency(customer.planPrice)}/mes</div>
                  </td>
                  <td className="px-4 py-3">
                    <CustomerStatusBadge status={customer.status} overdue={overdue} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{customer._count.equipment}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Ver
                      </Link>
                      <Link
                        href={`/admin/customers/${customer.id}/edit`}
                        className="text-gray-500 hover:text-gray-700 text-xs"
                      >
                        Editar
                      </Link>
                      {onDelete && (
                        <button
                          onClick={() => onDelete(customer.id)}
                          className="text-red-500 hover:text-red-700 text-xs"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  No se encontraron clientes
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
