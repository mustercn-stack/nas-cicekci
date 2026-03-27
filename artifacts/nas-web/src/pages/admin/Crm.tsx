import { useGetMusteriler } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Star, Phone, Search } from "lucide-react";

export function Crm() {
  const { data: musteriler, isLoading } = useGetMusteriler({});

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Müşteriler (CRM)</h1>
          <p className="text-muted-foreground mt-1">Geçmiş siparişleri olan müşterilerin listesi.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-border flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input 
            type="text" 
            placeholder="İsim veya telefon ile ara..."
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary/50 text-muted-foreground text-sm border-b border-border">
                <th className="px-6 py-4 font-medium">Müşteri</th>
                <th className="px-6 py-4 font-medium">İletişim</th>
                <th className="px-6 py-4 font-medium">Sipariş Sayısı</th>
                <th className="px-6 py-4 font-medium">Toplam Harcama</th>
                <th className="px-6 py-4 font-medium">Son Sipariş</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {musteriler?.map(m => (
                <tr key={m.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-foreground">{m.ad}</div>
                      {m.vip && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Phone className="w-3 h-3" /> {m.tel}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 bg-primary/10 text-primary rounded-md font-bold text-sm">
                      {m.siparis_sayisi}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    {formatCurrency(m.toplam_harcama || 0)}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {m.son_siparis ? formatDate(m.son_siparis) : "-"}
                  </td>
                </tr>
              ))}
              {musteriler?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Henüz müşteri kaydı bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
