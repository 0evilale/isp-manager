import { cn } from "@/lib/utils";

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  icon?: string;
  variant?: "default" | "success" | "warning" | "danger";
}

export default function StatsCard({ title, value, subtitle, trend, icon, variant = "default" }: Props) {
  const variantClasses = {
    default: "bg-white border-gray-200",
    success: "bg-green-50 border-green-200",
    warning: "bg-yellow-50 border-yellow-200",
    danger: "bg-red-50 border-red-200",
  };

  return (
    <div className={cn("rounded-xl border p-5 space-y-1", variantClasses[variant])}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        {icon && <span className="text-xl">{icon}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {(subtitle || trend !== undefined) && (
        <div className="flex items-center gap-2">
          {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
          {trend !== undefined && (
            <span className={cn("text-xs font-medium", trend >= 0 ? "text-green-600" : "text-red-600")}>
              {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
