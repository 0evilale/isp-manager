import { formatCurrency, getMonthName } from "@/lib/billing";
import { formatDateTime } from "@/lib/utils";

interface RecentPayment {
  id: string;
  customerName: string;
  amount: number;
  billingMonth: number;
  billingYear: number;
  paidAt: string;
  collectedByName: string;
}

interface Props {
  payments: RecentPayment[];
}

export default function RecentPayments({ payments }: Props) {
  if (payments.length === 0) {
    return <div className="text-center py-6 text-gray-400 text-sm">Sin cobros recientes</div>;
  }

  return (
    <div className="divide-y divide-gray-100">
      {payments.map((p) => (
        <div key={p.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
          <div>
            <p className="text-sm font-medium text-gray-800">{p.customerName}</p>
            <p className="text-xs text-gray-400">
              {getMonthName(p.billingMonth)} {p.billingYear} · {p.collectedByName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-green-700">{formatCurrency(p.amount)}</p>
            <p className="text-xs text-gray-400">{formatDateTime(p.paidAt)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
