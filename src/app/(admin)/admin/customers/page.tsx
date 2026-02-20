import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import TopNav from "@/components/layout/TopNav";
import CustomerTable from "@/components/customers/CustomerTable";

export default async function CustomersPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const customers = await prisma.customer.findMany({
    include: {
      payments: {
        select: { billingMonth: true, billingYear: true },
        orderBy: [{ billingYear: "desc" }, { billingMonth: "desc" }],
      },
      _count: { select: { equipment: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <TopNav title="Clientes" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Gestión de clientes</h2>
            <p className="text-sm text-gray-500">{customers.length} clientes registrados</p>
          </div>
          <Link
            href="/admin/customers/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + Nuevo cliente
          </Link>
        </div>

        <CustomerTable customers={customers as Parameters<typeof CustomerTable>[0]["customers"]} />
      </div>
    </div>
  );
}
