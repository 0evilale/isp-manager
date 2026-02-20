import TopNav from "@/components/layout/TopNav";
import CustomerForm from "@/components/customers/CustomerForm";

export default function NewCustomerPage() {
  return (
    <div>
      <TopNav title="Nuevo cliente" />
      <div className="p-6 max-w-4xl">
        <CustomerForm mode="create" />
      </div>
    </div>
  );
}
