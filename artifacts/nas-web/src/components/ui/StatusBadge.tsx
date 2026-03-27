import { cn } from "@/lib/utils";
import { SiparisDurum } from "@workspace/api-client-react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case SiparisDurum.onay:
        return { label: "Yeni/Onay Bekliyor", classes: "bg-amber-100 text-amber-800 border-amber-200" };
      case SiparisDurum.kapora:
        return { label: "Kapora Alındı", classes: "bg-blue-100 text-blue-800 border-blue-200" };
      case SiparisDurum.hazir:
        return { label: "Hazırlanıyor", classes: "bg-indigo-100 text-indigo-800 border-indigo-200" };
      case SiparisDurum["hazir-son"]:
        return { label: "Hazır (Son Aşama)", classes: "bg-purple-100 text-purple-800 border-purple-200" };
      case SiparisDurum.teslim:
        return { label: "Teslim Edildi", classes: "bg-emerald-100 text-emerald-800 border-emerald-200" };
      case SiparisDurum.iptal:
        return { label: "İptal Edildi", classes: "bg-red-100 text-red-800 border-red-200" };
      default:
        return { label: status, classes: "bg-gray-100 text-gray-800 border-gray-200" };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={cn("px-3 py-1 rounded-full text-xs font-semibold border", config.classes, className)}>
      {config.label}
    </span>
  );
}
