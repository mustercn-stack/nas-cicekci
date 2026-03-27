import { useEffect, useState } from "react";
import { useGetAyarlar, useUpdateAyarlar } from "@workspace/api-client-react";
import type { Ayarlar as AyarlarType } from "@workspace/api-client-react";
import { Save } from "lucide-react";

export function Ayarlar() {
  const { data: ayarlar, isLoading } = useGetAyarlar();
  const { mutateAsync: save, isPending } = useUpdateAyarlar();
  
  const [formData, setFormData] = useState<AyarlarType>({});

  useEffect(() => {
    if (ayarlar) {
      setFormData(ayarlar);
    }
  }, [ayarlar]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save({ data: formData });
      alert("Ayarlar başarıyla kaydedildi!");
    } catch (err) {
      alert("Kaydedilirken hata oluştu.");
    }
  };

  const field = <K extends keyof AyarlarType>(key: K, value: AyarlarType[K]) =>
    setFormData((prev: AyarlarType) => ({ ...prev, [key]: value }));

  if (isLoading) return <div className="p-10 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="max-w-3xl space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Uygulama Ayarları</h1>
        <p className="text-muted-foreground mt-1">Sistem geneli ayarları yapılandırın.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-border p-8 space-y-8">

        <div className="space-y-4">
          <h2 className="text-xl font-bold border-b border-border pb-2">İşletme Bilgileri</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">İşletme Adı</label>
              <input
                type="text" value={formData.isletme_adi || ""} onChange={e => field("isletme_adi", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="NAS Çiçekçi"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Kısa Açıklama <span className="text-muted-foreground font-normal">(WhatsApp mesajlarında kullanılır)</span></label>
              <input
                type="text" value={formData.isletme_aciklama || ""} onChange={e => field("isletme_aciklama", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="Çiçek siparişleriniz için..."
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold border-b border-border pb-2">Banka Bilgileri</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">IBAN 1</label>
              <input
                type="text" value={formData.iban || ""} onChange={e => field("iban", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="TRXX XXXX..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">IBAN 2</label>
              <input
                type="text" value={formData.iban2 || ""} onChange={e => field("iban2", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="TRXX XXXX..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">IBAN Sahibi Adı</label>
              <input
                type="text" value={formData.iban_sahibi || ""} onChange={e => field("iban_sahibi", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="Ad Soyad"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold border-b border-border pb-2">Ücretlendirme</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Kapora Oranı (%)</label>
              <input
                type="number" value={formData.kapora_orani ?? ""} onChange={e => field("kapora_orani", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Minimum Sipariş Tutarı (₺)</label>
              <input
                type="number" value={formData.min_siparis_tutari ?? ""} onChange={e => field("min_siparis_tutari", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Anne Çiçeği Fiyatı (₺)</label>
              <input
                type="number" value={formData.anne_fiyat ?? ""} onChange={e => field("anne_fiyat", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Kahve Çiçeği Fiyatı (₺)</label>
              <input
                type="number" value={formData.kahve_fiyat ?? ""} onChange={e => field("kahve_fiyat", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Pleksi Birim Fiyatı (₺)</label>
              <input
                type="number" value={formData.pleksi_fiyat ?? ""} onChange={e => field("pleksi_fiyat", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Çikolata Birim Fiyatı (₺)</label>
              <input
                type="number" value={formData.cikolata_fiyat ?? ""} onChange={e => field("cikolata_fiyat", Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold border-b border-border pb-2">İletişim & Güvenlik</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">WhatsApp Numarası</label>
              <input
                type="text" value={formData.whatsapp_tel || ""} onChange={e => field("whatsapp_tel", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                placeholder="905XXXXXXXXX"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Pleksici Numarası</label>
              <input
                type="text" value={formData.pleksici_tel || ""} onChange={e => field("pleksici_tel", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Admin PIN Kodu</label>
              <input
                type="password" value={formData.admin_pin || ""} onChange={e => field("admin_pin", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit" disabled={isPending}
            className="flex items-center gap-2 px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            <Save className="w-5 h-5" /> {isPending ? "Kaydediliyor..." : "Ayarları Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
}
