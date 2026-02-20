import { cn } from "@/lib/utils";

interface Props {
  status: string;
  overdue?: boolean;
}

export default function CustomerStatusBadge({ status, overdue }: Props) {
  const statusConfig: Record<string, { label: string; className: string }> = {
    ACTIVE: { label: "Activo", className: "bg-green-100 text-green-800" },
    SUSPENDED: { label: "Suspendido", className: "bg-yellow-100 text-yellow-800" },
    INACTIVE: { label: "Inactivo", className: "bg-gray-100 text-gray-600" },
  };

  const config = statusConfig[status] ?? { label: status, className: "bg-gray-100 text-gray-600" };

  return (
    <span className="inline-flex items-center gap-1">
      <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", config.className)}>
        {config.label}
      </span>
      {overdue && (
        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
          VENCIDO
        </span>
      )}
    </span>
  );
}
