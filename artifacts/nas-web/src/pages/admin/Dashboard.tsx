import { useState } from "react";
import { Link } from "wouter";
import { useGetSiparisler, SiparisDurum } from "@workspace/api-client-react";
import { Search, Filter, Plus, Calendar, ChevronRight } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function Dashboard() {
  const [filterDurum, setFilterDurum] = useState<string>("");
  const [search, setSearch] = useState("");
  
  const { data: siparisler, isLoading } = useGetSiparisler({ 
    durum: filterDurum as any || undefined,
    arama: search || undefined
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Siparişler</h1>
          <p className="text-muted-foreground mt-1">Tüm siparişleri ve durumlarını buradan yönetebilirsiniz.</p>
        </div>
        <Link 
          href="/admin/yeni-siparis"
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          <Plus className="w-5 h-5" /> Yeni Sipariş Ekle
        </Link>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-border flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input 
            type="text" 
            placeholder="Müşteri adı veya telefon ara..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          <button 
            onClick={() => setFilterDurum("")}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${!filterDurum ? "bg-foreground text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}
          >
            Tümü
          </button>
          {Object.values(SiparisDurum).map(d => (
            <button 
              key={d}
              onClick={() => setFilterDurum(d)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors capitalize ${filterDurum === d ? "bg-foreground text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}
            >
              {d.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : siparisler?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-border">
          <div className="w-16 h-16 bg-secondary text-muted-foreground rounded-full flex items-center justify-center mx-auto mb-4">
            <Filter className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">Sipariş Bulunamadı</h3>
          <p className="text-muted-foreground">Filtrelere uygun sipariş kaydı yok.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/50 text-muted-foreground text-sm border-b border-border">
                  <th className="px-6 py-4 font-medium">Müşteri</th>
                  <th className="px-6 py-4 font-medium">Tarih</th>
                  <th className="px-6 py-4 font-medium">Tutar</th>
                  <th className="px-6 py-4 font-medium">Durum</th>
                  <th className="px-6 py-4 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {siparisler?.map(siparis => (
                  <tr key={siparis.id} className="hover:bg-secondary/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{siparis.musteri_adi}</div>
                      <div className="text-sm text-muted-foreground">{siparis.musteri_tel}</div>
                      <div className="text-xs text-primary mt-1 capitalize">{siparis.etkinlik_turu?.replace("_", " ")}</div>
                    </td>
                    <td className="px-6 py-4">
                      {siparis.teslimat_tarihi ? (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {formatDate(siparis.teslimat_tarihi)}
                        </div>
                      ) : <span className="text-muted-foreground text-sm">-</span>}
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">
                      {formatCurrency(siparis.toplam_fiyat || 0)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={siparis.durum} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/admin/siparis/${siparis.id}`}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-secondary text-foreground group-hover:bg-primary group-hover:text-white transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
