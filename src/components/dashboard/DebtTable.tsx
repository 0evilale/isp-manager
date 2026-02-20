import Link from "next/link";
import { formatCurrency } from "@/lib/billing";

interface Debtor {
  id: string;
  name: string;
  phone: string;
  sector: string | null;
  unpaidMonths: number;
  planPrice: number;
}

interface Props {
  debtors: Debtor[];
}

export default function DebtTable({ debtors }: Props) {
  if (debtors.length === 0) {
    return (
      <div className="text-center py-6 text-gray-400 text-sm">
        No hay clientes morosos
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">#</th>
            <th className="px-4 py-3 text-left">Cliente</th>
            <th className="px-4 py-3 text-left">Sector</th>
            <th className="px-4 py-3 text-left">Meses sin pagar</th>
            <th className="px-4 py-3 text-left">Deuda estimada</th>
            <th className="px-4 py-3 text-left">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {debtors.map((d, i) => (
            <tr key={d.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-400 font-medium">{i + 1}</td>
              <td className="px-4 py-3">
                <div className="font-medium text-gray-800">{d.name}</div>
                <div className="text-xs text-gray-400">{d.phone}</div>
              </td>
              <td className="px-4 py-3 text-gray-500">{d.sector ?? "—"}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  d.unpaidMonths >= 3 ? "bg-red-100 text-red-700" :
                  d.unpaidMonths === 2 ? "bg-orange-100 text-orange-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {d.unpaidMonths} {d.unpaidMonths === 1 ? "mes" : "meses"}
                </span>
              </td>
              <td className="px-4 py-3 font-semibold text-red-700">
                {formatCurrency(d.unpaidMonths * d.planPrice)}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/admin/customers/${d.id}`}
                  className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                >
                  Ver cliente
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
