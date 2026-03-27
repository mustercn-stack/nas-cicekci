import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { useCreateSiparis, useGetVitrinBloklar, SiparisCreateEtkinlikTuru } from "@workspace/api-client-react";
import { cn, formatCurrency } from "@/lib/utils";

const STEPS = [
  "Kişisel Bilgiler",
  "Çiçek Seçimi",
  "Ambalaj & Kutu",
  "Anne & Kahve Çiçeği",
  "Çikolata & Sandık",
  "Tarih & Not",
  "Özet & Onay"
];

export function OrderForm() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const { mutateAsync: createOrder, isPending } = useCreateSiparis();
  const { data: vitrinItems } = useGetVitrinBloklar({  });

  const [formData, setFormData] = useState({
    musteri_adi: "",
    musteri_tel: "",
    etkinlik_turu: "kiz_isteme" as SiparisCreateEtkinlikTuru,
    cicek_secimi: null as any,
    ambalaj_secimi: null as any,
    anne_cicegi: false,
    kahve_cicegi: false,
    cikolata_sandik: null as any,
    teslimat_tarihi: "",
    notlar: "",
  });

  const [success, setSuccess] = useState(false);

  const calculateTotal = () => {
    let total = 0;
    if (formData.cicek_secimi?.fiyat) total += formData.cicek_secimi.fiyat;
    if (formData.ambalaj_secimi?.fiyat) total += formData.ambalaj_secimi.fiyat;
    if (formData.anne_cicegi) total += 500; // Mock setting
    if (formData.kahve_cicegi) total += 300; // Mock setting
    if (formData.cikolata_sandik?.fiyat) total += formData.cikolata_sandik.fiyat;
    return total;
  };

  const nextStep = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
  };
  const prevStep = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const submitOrder = async () => {
    try {
      await createOrder({
        data: {
          musteri_adi: formData.musteri_adi,
          musteri_tel: formData.musteri_tel,
          etkinlik_turu: formData.etkinlik_turu,
          toplam_fiyat: calculateTotal(),
          teslimat_tarihi: formData.teslimat_tarihi ? new Date(formData.teslimat_tarihi).toISOString() : undefined,
          notlar: formData.notlar,
          detaylar: {
            cicek: formData.cicek_secimi?.baslik,
            ambalaj: formData.ambalaj_secimi?.baslik,
            anne_cicegi: formData.anne_cicegi,
            kahve_cicegi: formData.kahve_cicegi,
            cikolata: formData.cikolata_sandik?.baslik,
          }
        }
      });
      setSuccess(true);
    } catch (e) {
      alert("Bir hata oluştu, lütfen tekrar deneyin.");
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white rounded-3xl p-10 text-center shadow-2xl shadow-primary/10 border border-border"
        >
          <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-4">Siparişiniz Alındı!</h2>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            Teşekkür ederiz. Siparişiniz başarıyla oluşturuldu. En kısa sürede sizinle iletişime geçeceğiz.
          </p>
          <button
            onClick={() => setLocation("/")}
            className="w-full py-4 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
          >
            Ana Sayfaya Dön
          </button>
        </motion.div>
      </div>
    );
  }

  const getVitrinItems = (tip: string) => {
    return vitrinItems?.filter(v => v.blok_tipi === tip && v.aktif) || [];
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Form Header */}
      <header className="bg-white border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground">
            İptal
          </button>
          <div className="text-xl font-display font-bold italic text-primary">NAS</div>
          <div className="text-sm font-medium text-primary">{formatCurrency(calculateTotal())}</div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-secondary h-1.5">
          <motion.div 
            className="bg-primary h-full"
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-10">
        <div className="mb-10 text-center">
          <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">
            ADIM {step + 1} / {STEPS.length}
          </h2>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
            {STEPS[step]}
          </h1>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-10 shadow-xl shadow-black/5 border border-border/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Bilgiler */}
              {step === 0 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Ad Soyad</label>
                      <input 
                        type="text"
                        value={formData.musteri_adi}
                        onChange={e => setFormData({...formData, musteri_adi: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                        placeholder="Örn: Ayşe Yılmaz"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Telefon Numarası</label>
                      <input 
                        type="tel"
                        value={formData.musteri_tel}
                        onChange={e => setFormData({...formData, musteri_tel: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                        placeholder="05XX XXX XX XX"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-medium text-foreground">Etkinlik Türü</label>
                    <div className="grid grid-cols-2 gap-4">
                      {["kiz_isteme", "bebek"].map((t) => (
                        <button
                          key={t}
                          onClick={() => setFormData({...formData, etkinlik_turu: t as any})}
                          className={cn(
                            "px-4 py-4 rounded-xl border-2 font-medium transition-all",
                            formData.etkinlik_turu === t 
                              ? "border-primary bg-primary/5 text-primary" 
                              : "border-border bg-white text-muted-foreground hover:border-primary/30"
                          )}
                        >
                          {t === "kiz_isteme" ? "Kız İsteme / Söz" : "Bebek Hediyesi"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Çiçek Seçimi */}
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {getVitrinItems("buket").map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => setFormData({...formData, cicek_secimi: item})}
                      className={cn(
                        "cursor-pointer rounded-2xl overflow-hidden border-2 transition-all group",
                        formData.cicek_secimi?.id === item.id
                          ? "border-primary shadow-lg shadow-primary/20"
                          : "border-transparent bg-white shadow-sm hover:shadow-md"
                      )}
                    >
                      <div className="aspect-[4/3] bg-muted relative">
                        {item.gorsel_url ? (
                          <img src={item.gorsel_url} alt={item.baslik} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">Görsel Yok</div>
                        )}
                        {formData.cicek_secimi?.id === item.id && (
                          <div className="absolute top-3 right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-lg">
                            <Check className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-lg">{item.baslik}</h3>
                        <p className="text-primary font-semibold mt-1">{item.fiyat ? formatCurrency(item.fiyat) : "Fiyat Sorunuz"}</p>
                      </div>
                    </div>
                  ))}
                  {getVitrinItems("buket").length === 0 && (
                    <div className="col-span-2 text-center py-12 text-muted-foreground bg-secondary/30 rounded-2xl">
                      Şu an listelenecek çiçek bulunmuyor. Lütfen devam ediniz.
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Ambalaj */}
              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   {getVitrinItems("diger").map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => setFormData({...formData, ambalaj_secimi: item})}
                      className={cn(
                        "cursor-pointer rounded-2xl p-6 border-2 transition-all text-center",
                        formData.ambalaj_secimi?.id === item.id
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border bg-white text-muted-foreground hover:border-primary/30"
                      )}
                    >
                      <h3 className="font-bold text-lg mb-2">{item.baslik}</h3>
                      <p className="font-semibold">{item.fiyat ? formatCurrency(item.fiyat) : ""}</p>
                    </div>
                  ))}
                  {getVitrinItems("diger").length === 0 && (
                    <div className="col-span-2 text-center py-12 text-muted-foreground">
                      Ambalaj seçeneği bulunmuyor.
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Ekstralar */}
              {step === 3 && (
                <div className="space-y-4">
                  <label className="flex items-center gap-4 p-5 rounded-2xl border-2 border-border cursor-pointer hover:bg-secondary/20 transition-colors">
                    <input 
                      type="checkbox" 
                      className="w-6 h-6 rounded text-primary focus:ring-primary"
                      checked={formData.anne_cicegi}
                      onChange={e => setFormData({...formData, anne_cicegi: e.target.checked})}
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-foreground">Anne Çiçeği İstiyorum</h3>
                      <p className="text-muted-foreground text-sm">+500 ₺ (Örnek)</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-4 p-5 rounded-2xl border-2 border-border cursor-pointer hover:bg-secondary/20 transition-colors">
                    <input 
                      type="checkbox" 
                      className="w-6 h-6 rounded text-primary focus:ring-primary"
                      checked={formData.kahve_cicegi}
                      onChange={e => setFormData({...formData, kahve_cicegi: e.target.checked})}
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-foreground">Damat Kahvesi Çiçeği İstiyorum</h3>
                      <p className="text-muted-foreground text-sm">+300 ₺ (Örnek)</p>
                    </div>
                  </label>
                </div>
              )}

              {/* Step 5: Çikolata/Sandık */}
              {step === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   {getVitrinItems("sandik").concat(getVitrinItems("cikolata")).map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => setFormData({...formData, cikolata_sandik: item})}
                      className={cn(
                        "cursor-pointer rounded-2xl overflow-hidden border-2 transition-all group",
                        formData.cikolata_sandik?.id === item.id
                          ? "border-primary shadow-lg shadow-primary/20"
                          : "border-transparent bg-white shadow-sm hover:shadow-md"
                      )}
                    >
                      <div className="aspect-[4/3] bg-muted relative">
                        {item.gorsel_url && <img src={item.gorsel_url} alt={item.baslik} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
                      </div>
                      <div className="p-5">
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider">{item.blok_tipi}</span>
                        <h3 className="font-bold text-lg mt-1">{item.baslik}</h3>
                        <p className="text-primary font-semibold mt-1">{item.fiyat ? formatCurrency(item.fiyat) : "Fiyat Sorunuz"}</p>
                      </div>
                    </div>
                  ))}
                  {getVitrinItems("sandik").length === 0 && getVitrinItems("cikolata").length === 0 && (
                    <div className="col-span-2 text-center py-12 text-muted-foreground">
                      Sandık/Çikolata seçeneği bulunmuyor.
                    </div>
                  )}
                </div>
              )}

              {/* Step 6: Tarih ve Not */}
              {step === 5 && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Teslimat Tarihi ve Saati</label>
                    <input 
                      type="datetime-local"
                      value={formData.teslimat_tarihi}
                      onChange={e => setFormData({...formData, teslimat_tarihi: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Sipariş Notunuz</label>
                    <textarea 
                      value={formData.notlar}
                      onChange={e => setFormData({...formData, notlar: e.target.value})}
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none resize-none"
                      placeholder="Eklemek istediğiniz özel bir detay var mı?"
                    />
                  </div>
                </div>
              )}

              {/* Step 7: Özet */}
              {step === 6 && (
                <div className="space-y-6">
                  <div className="bg-secondary/30 rounded-2xl p-6 border border-border/50 space-y-4">
                    <h3 className="font-display text-xl font-bold border-b border-border pb-4 mb-4">Sipariş Özeti</h3>
                    
                    <div className="flex justify-between py-2 border-b border-border/50">
                      <span className="text-muted-foreground">Müşteri</span>
                      <span className="font-medium text-right">{formData.musteri_adi}<br/><span className="text-sm text-muted-foreground">{formData.musteri_tel}</span></span>
                    </div>
                    
                    {formData.cicek_secimi && (
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground">Çiçek</span>
                        <span className="font-medium text-right">{formData.cicek_secimi.baslik} <br/><span className="text-primary">{formatCurrency(formData.cicek_secimi.fiyat || 0)}</span></span>
                      </div>
                    )}

                    {formData.ambalaj_secimi && (
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground">Ambalaj</span>
                        <span className="font-medium text-right">{formData.ambalaj_secimi.baslik} <br/><span className="text-primary">{formatCurrency(formData.ambalaj_secimi.fiyat || 0)}</span></span>
                      </div>
                    )}

                    {(formData.anne_cicegi || formData.kahve_cicegi) && (
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground">Ekstralar</span>
                        <span className="font-medium text-right">
                          {formData.anne_cicegi && <div>Anne Çiçeği</div>}
                          {formData.kahve_cicegi && <div>Damat Kahvesi</div>}
                        </span>
                      </div>
                    )}

                    {formData.cikolata_sandik && (
                      <div className="flex justify-between py-2 border-b border-border/50">
                        <span className="text-muted-foreground">Sandık/Çiko.</span>
                        <span className="font-medium text-right">{formData.cikolata_sandik.baslik} <br/><span className="text-primary">{formatCurrency(formData.cikolata_sandik.fiyat || 0)}</span></span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-4 mt-2">
                      <span className="text-lg font-bold">Toplam Tutar</span>
                      <span className="text-2xl font-bold text-primary">{formatCurrency(calculateTotal())}</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-10 pt-6 border-t border-border/50">
            <button
              onClick={prevStep}
              disabled={step === 0}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors",
                step === 0 ? "opacity-0 pointer-events-none" : "hover:bg-secondary text-foreground"
              )}
            >
              <ArrowLeft className="w-5 h-5" /> Geri
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={nextStep}
                disabled={step === 0 && (!formData.musteri_adi || !formData.musteri_tel)}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-medium bg-foreground text-white hover:bg-foreground/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-black/10"
              >
                Devam Et <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={submitOrder}
                disabled={isPending}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-primary text-white hover:bg-primary/90 transition-all shadow-xl shadow-primary/30 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isPending ? "Onaylanıyor..." : "Siparişi Onayla"} <Check className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
