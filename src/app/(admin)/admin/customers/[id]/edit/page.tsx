import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TopNav from "@/components/layout/TopNav";
import CustomerForm from "@/components/customers/CustomerForm";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  return (
    <div>
      <TopNav title={`Editar: ${customer.name}`} />
      <div className="p-6 max-w-4xl">
        <CustomerForm
          mode="edit"
          initialData={{
            id: customer.id,
            name: customer.name,
            address: customer.address,
            phone: customer.phone,
            email: customer.email ?? "",
            planName: customer.planName,
            planSpeed: customer.planSpeed,
            planPrice: customer.planPrice.toString(),
            assignedIP: customer.assignedIP ?? "",
            sector: customer.sector ?? "",
            billingDay: customer.billingDay.toString(),
            lat: customer.lat?.toString() ?? "",
            lng: customer.lng?.toString() ?? "",
            status: customer.status,
            notes: customer.notes ?? "",
            portalPassword: "",
          }}
        />
      </div>
    </div>
  );
}
