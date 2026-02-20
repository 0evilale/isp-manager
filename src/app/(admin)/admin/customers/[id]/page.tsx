"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import TopNav from "@/components/layout/TopNav";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import EquipmentTable from "@/components/equipment/EquipmentTable";
import EquipmentForm from "@/components/equipment/EquipmentForm";
import PaymentTable from "@/components/payments/PaymentTable";
import PaymentModal from "@/components/payments/PaymentModal";
import { isOverdue, formatCurrency } from "@/lib/billing";
import { formatDate } from "@/lib/utils";

const CustomerMap = dynamic(() => import("@/components/customers/CustomerMap"), { ssr: false });

type Tab = "info" | "equipos" | "pagos";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [tab, setTab] = useState<Tab>("info");
  const [showEquipmentForm, setShowEquipmentForm] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(true);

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

  interface PaymentWithCollector {
    id: string;
    amount: number;
    billingMonth: number;
    billingYear: number;
    paidAt: string;
    notes: string | null;
    collectedBy: { name: string };
  }

  interface CustomerDetail {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    address: string;
    sector: string | null;
    planName: string;
    planSpeed: string;
    planPrice: number;
    assignedIP: string | null;
    billingDay: number;
    lat: number | null;
    lng: number | null;
    status: string;
    notes: string | null;
    joinedAt: string;
    equipment: Equipment[];
    payments: PaymentWithCollector[];
  }

  const fetchCustomer = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/customers/${id}`);
    if (res.ok) {
      setCustomer(await res.json());
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  async function deleteEquipment(equipmentId: string) {
    if (!confirm("¿Eliminar este equipo?")) return;
    await fetch(`/api/customers/${id}/equipment?equipmentId=${equipmentId}`, { method: "DELETE" });
    fetchCustomer();
  }

  async function deletePayment(paymentId: string) {
    if (!confirm("¿Eliminar este cobro?")) return;
    await fetch(`/api/payments/${paymentId}`, { method: "DELETE" });
    fetchCustomer();
  }

  async function deleteCustomer() {
    if (!confirm(`¿Eliminar permanentemente a ${customer?.name}?`)) return;
    await fetch(`/api/customers/${id}`, { method: "DELETE" });
    router.push("/admin/customers");
  }

  if (loading) return <div className="p-6 text-gray-400">Cargando...</div>;
  if (!customer) return <div className="p-6 text-gray-400">Cliente no encontrado</div>;

  const overdue = customer.status === "ACTIVE" && isOverdue(customer.billingDay, customer.payments);

  return (
    <div>
      <TopNav title="Detalle de cliente" />
      <div className="p-6 max-w-5xl">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{customer.name}</h2>
            <div className="flex items-center gap-3 mt-1">
              <CustomerStatusBadge status={customer.status} overdue={overdue} />
              <span className="text-sm text-gray-400">{customer.phone}</span>
              {customer.email && <span className="text-sm text-gray-400">{customer.email}</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowPaymentModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
            >
              + Registrar pago
            </button>
            <Link
              href={`/admin/customers/${id}/edit`}
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
            >
              Editar
            </Link>
            <button
              onClick={deleteCustomer}
              className="border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50"
            >
              Eliminar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {(["info", "equipos", "pagos"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
                tab === t
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t === "info" ? "Información" : t === "equipos" ? "Equipos" : "Historial de pagos"}
            </button>
          ))}
        </div>

        {/* Info Tab */}
        {tab === "info" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h3 className="font-semibold text-gray-800">Información del cliente</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <dt className="text-gray-500">Dirección</dt>
                <dd className="text-gray-800">{customer.address}</dd>
                <dt className="text-gray-500">Sector</dt>
                <dd className="text-gray-800">{customer.sector ?? "—"}</dd>
                <dt className="text-gray-500">IP asignada</dt>
                <dd className="font-mono text-gray-800">{customer.assignedIP ?? "—"}</dd>
                <dt className="text-gray-500">Día de corte</dt>
                <dd className="text-gray-800">Día {customer.billingDay}</dd>
                <dt className="text-gray-500">Plan</dt>
                <dd className="text-gray-800">{customer.planName} ({customer.planSpeed})</dd>
                <dt className="text-gray-500">Precio</dt>
                <dd className="font-semibold text-gray-800">{formatCurrency(customer.planPrice)}/mes</dd>
                <dt className="text-gray-500">Cliente desde</dt>
                <dd className="text-gray-800">{formatDate(customer.joinedAt)}</dd>
              </dl>
              {customer.notes && (
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Notas</p>
                  <p className="text-sm text-gray-700">{customer.notes}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="h-64">
                <CustomerMap lat={customer.lat ?? undefined} lng={customer.lng ?? undefined} />
              </div>
              {!customer.lat && (
                <p className="text-xs text-gray-400 text-center py-2">Sin coordenadas GPS</p>
              )}
            </div>
          </div>
        )}

        {/* Equipos Tab */}
        {tab === "equipos" && (
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Equipos instalados</h3>
              <button
                onClick={() => setShowEquipmentForm(!showEquipmentForm)}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700"
              >
                + Agregar equipo
              </button>
            </div>
            {showEquipmentForm && (
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <EquipmentForm
                  customerId={id}
                  onSuccess={() => { setShowEquipmentForm(false); fetchCustomer(); }}
                  onCancel={() => setShowEquipmentForm(false)}
                />
              </div>
            )}
            <EquipmentTable equipment={customer.equipment} onDelete={deleteEquipment} />
          </div>
        )}

        {/* Pagos Tab */}
        {tab === "pagos" && (
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Historial de cobros</h3>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700"
              >
                + Registrar pago
              </button>
            </div>
            <PaymentTable
              payments={customer.payments}
              showCollector
              onDelete={deletePayment}
            />
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          customerId={customer.id}
          customerName={customer.name}
          planPrice={customer.planPrice}
          billingDay={customer.billingDay}
          joinedAt={customer.joinedAt}
          existingPayments={customer.payments}
          onSuccess={fetchCustomer}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
