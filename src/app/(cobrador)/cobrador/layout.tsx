import CobradorSidebar from "@/components/layout/CobradorSidebar";

export default function CobradorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <CobradorSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
