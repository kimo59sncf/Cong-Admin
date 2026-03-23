import { cn } from "@/lib/utils";
import { Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";

interface LeaveBadgeProps {
  status: string;
  className?: string;
}

export function LeaveBadge({ status, className }: LeaveBadgeProps) {
  const config = {
    pending: {
      style: "bg-orange-50 text-orange-700 border-orange-200",
      label: "En attente",
      icon: <Clock className="w-3.5 h-3.5 mr-1" />
    },
    approved: {
      style: "bg-emerald-50 text-emerald-700 border-emerald-200",
      label: "Accepté",
      icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
    },
    rejected: {
      style: "bg-red-50 text-red-700 border-red-200",
      label: "Refusé",
      icon: <XCircle className="w-3.5 h-3.5 mr-1" />
    },
    proposed: {
      style: "bg-indigo-50 text-indigo-700 border-indigo-200",
      label: "Alternative",
      icon: <RefreshCw className="w-3.5 h-3.5 mr-1" />
    },
  }[status] || {
    style: "bg-slate-50 text-slate-700 border-slate-200",
    label: status,
    icon: null
  };

  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shadow-sm", config.style, className)}>
      {config.icon}
      {config.label}
    </span>
  );
}
