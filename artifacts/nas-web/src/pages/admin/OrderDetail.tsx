import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetSiparis, useUpdateSiparisDurum, SiparisDurum } from "@workspace/api-client-react";
import { ArrowLeft, MessageSquare, CheckCircle, Clock, Package, AlertCircle } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

const DURUM_SIRASI = [
  SiparisDurum.onay,
  SiparisDurum.kapora,
  SiparisDurum.hazir,
  SiparisDurum["hazir-son"],
  SiparisDurum.teslim
];

export function OrderDetail() {
  const [, params] = useRoute("/admin/siparis/:id");
  const id = Number(params?.id);
  
  const { data: siparis, isLoading, refetch } = useGetSiparis(id);
  const { mutateAsync: updateDurum, isPending } = useUpdateSiparisDurum();

  const handleDurumChange = async (yeniDurum: any) => {
    try {
      await updateDurum({ id, data: { durum: yeniDurum } });
      refetch();
    } catch (e) {
      alert("Durum güncellenemedi");
    }
  };

  const getWhatsappLink = () => {
    if (!siparis) return "#";
    // Sadece numaraları bırak
    const cleanTel = siparis.musteri_tel.replace(/\D/g, '');
    let msg = `Merhaba ${siparis.musteri_adi}, NAS Çiçekçi'den yazıyoruz. Siparişinizle ilgili bilgilendirme:`;
    return `https://wa.me/90${cleanTel.startsWith('0') ? cleanTel.substring(1) : cleanTel}?text=${encodeURIComponent(msg)}`;
  };

  if (isLoading) return <div className="p-10 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!siparis) return <div className="p-10">Sipariş bulunamadı.</div>;

  const currentStepIndex = DURUM_SIRASI.indexOf(siparis.durum as any);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-border hover:bg-secondary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold">Sipariş #{siparis.id}</h1>
            <p className="text-muted-foreground text-sm">Oluşturulma: {siparis.created_at ? formatDate(siparis.created_at) : "-"}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <a 
            href={getWhatsappLink()}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg font-medium hover:bg-green-100 transition-colors"
          >
            <MessageSquare className="w-4 h-4" /> WhatsApp
          </a>
        </div>
      </div>

      {/* Progress Timeline */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-border">
        <h3 className="text-lg font-bold mb-6">Süreç</h3>
        <div className="relative flex justify-between">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-secondary -translate-y-1/2 z-0 rounded-full" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500 rounded-full" 
            style={{ width: `${currentStepIndex >= 0 ? (currentStepIndex / (DURUM_SIRASI.length - 1)) * 100 : 0}%` }}
          />
          
          {DURUM_SIRASI.map((d, i) => {
            const isCompleted = i <= currentStepIndex;
            const isCurrent = i === currentStepIndex;
            return (
              <div key={d} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-colors ${
                  isCurrent ? "bg-white border-primary text-primary shadow-lg shadow-primary/20 scale-110" :
                  isCompleted ? "bg-primary border-primary text-white" : "bg-white border-secondary text-muted-foreground"
                }`}>
                  {isCompleted && !isCurrent ? <CheckCircle className="w-5 h-5" /> : <span className="font-bold text-sm">{i+1}</span>}
                </div>
                <span className={`text-xs font-medium uppercase tracking-wider ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                  {d.replace("-", " ")}
                </span>
              </div>
            );
          })}
        </div>

        {siparis.durum !== SiparisDurum.iptal && currentStepIndex < DURUM_SIRASI.length - 1 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => handleDurumChange(DURUM_SIRASI[currentStepIndex + 1])}
              disabled={isPending}
              className="px-8 py-3 bg-foreground text-white rounded-xl font-medium hover:bg-foreground/90 transition-all disabled:opacity-50"
            >
              Sonraki Aşamaya Geç: {DURUM_SIRASI[currentStepIndex + 1].replace("-", " ")}
            </button>
          </div>
        )}
        {siparis.durum !== SiparisDurum.iptal && siparis.durum !== SiparisDurum.teslim && (
           <div className="mt-4 flex justify-center">
             <button onClick={() => handleDurumChange(SiparisDurum.iptal)} className="text-red-500 text-sm hover:underline">Siparişi İptal Et</button>
           </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
            <div className="p-6 border-b border-border flex items-center gap-3">
              <Package className="text-primary w-5 h-5" />
              <h3 className="text-lg font-bold">Sipariş Detayları</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Müşteri Adı</p>
                <p className="font-semibold text-foreground text-lg">{siparis.musteri_adi}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Telefon</p>
                <p className="font-semibold text-foreground text-lg">{siparis.musteri_tel}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Etkinlik</p>
                <p className="font-medium capitalize">{siparis.etkinlik_turu?.replace("_", " ")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Teslimat Tarihi</p>
                <p className="font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  {siparis.teslimat_tarihi ? formatDate(siparis.teslimat_tarihi) : "Belirtilmedi"}
                </p>
              </div>
              
              <div className="md:col-span-2 bg-secondary/30 p-4 rounded-xl">
                <p className="text-sm text-muted-foreground mb-2">Ürün Seçimleri</p>
                <div className="space-y-2">
                  {siparis.detaylar && Object.entries(siparis.detaylar as any).map(([k, v]) => (
                    v && <div key={k} className="flex justify-between items-center text-sm border-b border-border/50 pb-2 last:border-0 last:pb-0">
                      <span className="capitalize">{k.replace("_", " ")}</span>
                      <span className="font-semibold">{v === true ? "Evet" : String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {siparis.notlar && (
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">Müşteri Notu</p>
                  <p className="p-4 bg-amber-50 text-amber-900 rounded-xl text-sm italic border border-amber-100">"{siparis.notlar}"</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Finance & Modules */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
            <h3 className="text-lg font-bold mb-4">Finansal Özet</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Toplam Tutar</span>
                <span className="font-semibold">{formatCurrency(siparis.toplam_fiyat || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-green-600">
                <span>Alınan Kapora</span>
                <span className="font-semibold">{formatCurrency(siparis.kapora || 0)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-border font-bold text-lg">
                <span>Kalan Bakiye</span>
                <span className="text-primary">{formatCurrency((siparis.toplam_fiyat || 0) - (siparis.kapora || 0))}</span>
              </div>
            </div>
            
            {/* Kapora entry mock - in real app would trigger an update mutation */}
            <div className="pt-4 border-t border-border">
              <button className="w-full py-2 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors text-sm">
                Kapora Düzenle / Ekle
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" /> Pleksi Modülü
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Durum</span>
                <StatusBadge status={siparis.pleksi_durum || 'bekle'} className="uppercase text-[10px]" />
              </div>
              <button className="w-full py-2 border-2 border-primary text-primary rounded-lg font-medium hover:bg-primary/5 transition-colors text-sm">
                Pleksiciye Sipariş Geç (WA)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
