import { formatCurrency, getMonthName } from "@/lib/billing";
import { formatDateTime } from "@/lib/utils";

interface Payment {
  id: string;
  amount: number;
  billingMonth: number;
  billingYear: number;
  paidAt: string;
  notes: string | null;
  collectedBy?: { name: string };
  customer?: { name: string };
}

interface Props {
  payments: Payment[];
  showCustomer?: boolean;
  showCollector?: boolean;
  onDelete?: (id: string) => void;
}

export default function PaymentTable({ payments, showCustomer, showCollector, onDelete }: Props) {
  if (payments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        No hay cobros registrados
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
          <tr>
            {showCustomer && <th className="px-4 py-3 text-left">Cliente</th>}
            <th className="px-4 py-3 text-left">Período</th>
            <th className="px-4 py-3 text-left">Monto</th>
            <th className="px-4 py-3 text-left">Fecha de pago</th>
            {showCollector && <th className="px-4 py-3 text-left">Cobrado por</th>}
            <th className="px-4 py-3 text-left">Notas</th>
            {onDelete && <th className="px-4 py-3 text-left">Acción</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-gray-50">
              {showCustomer && (
                <td className="px-4 py-3 font-medium text-gray-800">
                  {payment.customer?.name ?? "—"}
                </td>
              )}
              <td className="px-4 py-3">
                <span className="font-medium text-gray-700">
                  {getMonthName(payment.billingMonth)} {payment.billingYear}
                </span>
              </td>
              <td className="px-4 py-3 font-semibold text-green-700">
                {formatCurrency(payment.amount)}
              </td>
              <td className="px-4 py-3 text-gray-500 text-xs">
                {formatDateTime(payment.paidAt)}
              </td>
              {showCollector && (
                <td className="px-4 py-3 text-gray-600">
                  {payment.collectedBy?.name ?? "—"}
                </td>
              )}
              <td className="px-4 py-3 text-gray-400 text-xs">
                {payment.notes ?? "—"}
              </td>
              {onDelete && (
                <td className="px-4 py-3">
                  <button
                    onClick={() => onDelete(payment.id)}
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
