import { useState } from "react";
import {
  useGetMuhasebeOzet,
  useGetMuhasebeSiparislerMaliyet,
  useGetMaliyetler,
  useUpdateMaliyetler,
  useGetOrtakOdemeler,
  useCreateOrtakOdeme,
  useGetAyarlar,
  getGetMaliyetlerQueryKey,
  getGetOrtakOdemelerQueryKey,
  getGetMuhasebeSiparislerMaliyetQueryKey,
  getGetMuhasebeOzetQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  PackageCheck,
  PackageX,
  DollarSign,
  PiggyBank,
  Users,
  Edit3,
  Save,
  X,
  Plus,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

type Tab = "raporlar" | "maliyetler" | "ortaklar";

const DURUM_LABEL: Record<string, string> = {
  teslim: "Teslim",
  onay: "Onay Bekliyor",
  kapora: "Kapora Alındı",
  hazir: "Hazır",
  "hazir-son": "Son Rötuş",
  iptal: "İptal",
};

const DURUM_COLOR: Record<string, string> = {
  teslim: "bg-green-100 text-green-700",
  onay: "bg-yellow-100 text-yellow-700",
  kapora: "bg-blue-100 text-blue-700",
  hazir: "bg-purple-100 text-purple-700",
  "hazir-son": "bg-indigo-100 text-indigo-700",
  iptal: "bg-red-100 text-red-700",
};

function KpiCard({
  icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-muted-foreground text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-foreground mt-1">{value}</h3>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

type GrafikDonemi = "haftalik" | "aylik" | "yillik";

function OneriBilgisi({ ozet }: { ozet: ReturnType<typeof useGetMuhasebeOzet>["data"] }) {
  if (!ozet) return null;
  const aylikOzet = ozet.aylik_ozet;
  const onerileri: Array<{ icon: React.ReactNode; text: string; color: string }> = [];

  if (aylikOzet.length >= 2) {
    const son = aylikOzet[aylikOzet.length - 1];
    const onceki = aylikOzet[aylikOzet.length - 2];
    if (son && onceki && onceki.gelir > 0) {
      const fark = ((son.gelir - onceki.gelir) / onceki.gelir) * 100;
      const artti = fark >= 0;
      onerileri.push({
        icon: artti ? <TrendingUp className="w-4 h-4 shrink-0" /> : <TrendingDown className="w-4 h-4 shrink-0" />,
        text: `Geçen aya göre gelir ${artti ? "%" + fark.toFixed(1) + " arttı" : "%" + Math.abs(fark).toFixed(1) + " azaldı"} (${artti ? "+" : ""}${formatCurrency(son.gelir - onceki.gelir)})`,
        color: artti ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800",
      });
    }
  }

  if (aylikOzet.length > 0) {
    const enYuksek = [...aylikOzet].sort((a, b) => b.gelir - a.gelir)[0];
    if (enYuksek) {
      onerileri.push({
        icon: <TrendingUp className="w-4 h-4 shrink-0" />,
        text: `En yüksek gelirli ay: ${enYuksek.ay} — ${formatCurrency(enYuksek.gelir)}`,
        color: "bg-blue-50 border-blue-200 text-blue-800",
      });
    }
  }

  if (ozet.ortalama_siparis > 0) {
    onerileri.push({
      icon: <ShoppingBag className="w-4 h-4 shrink-0" />,
      text: `Sipariş başına ortalama gelir: ${formatCurrency(ozet.ortalama_siparis)}`,
      color: "bg-purple-50 border-purple-200 text-purple-800",
    });
  }

  if (ozet.yillik_ozet && ozet.yillik_ozet.length >= 2) {
    const sonYil = ozet.yillik_ozet[ozet.yillik_ozet.length - 1];
    const oncekiYil = ozet.yillik_ozet[ozet.yillik_ozet.length - 2];
    if (sonYil && oncekiYil && oncekiYil.gelir > 0) {
      const yillikFark = ((sonYil.gelir - oncekiYil.gelir) / oncekiYil.gelir) * 100;
      const artti = yillikFark >= 0;
      onerileri.push({
        icon: artti ? <TrendingUp className="w-4 h-4 shrink-0" /> : <TrendingDown className="w-4 h-4 shrink-0" />,
        text: `Geçen yıla göre gelir ${artti ? "%" + yillikFark.toFixed(1) + " arttı" : "%" + Math.abs(yillikFark).toFixed(1) + " azaldı"}`,
        color: artti ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-orange-50 border-orange-200 text-orange-800",
      });
    }
  }

  if (onerileri.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
      {onerileri.map((o, i) => (
        <div key={i} className={`flex items-start gap-2.5 p-3 rounded-xl border ${o.color}`}>
          {o.icon}
          <p className="text-sm">{o.text}</p>
        </div>
      ))}
    </div>
  );
}

function RaporlarSekmesi() {
  const { data: ozet, isLoading } = useGetMuhasebeOzet({});
  const [donemi, setDonemi] = useState<GrafikDonemi>("aylik");

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;
  if (!ozet) return null;

  const aylikFormatli = ozet.aylik_ozet.map(a => ({
    ...a,
    label: a.ay.replace(/^(\d{4})-(\d{2})$/, (_, y, m) => {
      const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
      return `${months[parseInt(m) - 1]} ${y.slice(2)}`;
    }),
  }));

  const haftalikFormatli = (ozet.haftalik_ozet ?? []).map(h => ({
    ...h,
    label: h.hafta,
  }));

  const yillikFormatli = (ozet.yillik_ozet ?? []).map(y => ({
    ...y,
    label: y.yil,
  }));

  const chartData = donemi === "aylik" ? aylikFormatli : donemi === "haftalik" ? haftalikFormatli : yillikFormatli;
  const xKey = "label";

  const toplamMaliyet = ozet.toplam_maliyet ?? 0;
  const toplamKar = ozet.toplam_kar ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Toplam Gelir"
          value={formatCurrency(ozet.toplam_gelir)}
          color="bg-green-100 text-green-600"
        />
        <KpiCard
          icon={<DollarSign className="w-6 h-6" />}
          label="Toplam Maliyet"
          value={formatCurrency(toplamMaliyet)}
          color="bg-orange-100 text-orange-600"
        />
        <KpiCard
          icon={<PiggyBank className="w-6 h-6" />}
          label="Net Kâr"
          value={formatCurrency(toplamKar)}
          color="bg-emerald-100 text-emerald-600"
        />
        <KpiCard
          icon={<ShoppingBag className="w-6 h-6" />}
          label="Sipariş Başı Gelir"
          value={formatCurrency(ozet.ortalama_siparis)}
          color="bg-blue-100 text-blue-600"
          sub={`${ozet.teslim_edilen} teslim · ${ozet.iptal_edilen} iptal`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Toplam Sipariş</p>
            <p className="text-xl font-bold">{ozet.toplam_siparis}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Teslim Edilen</p>
            <p className="text-xl font-bold">{ozet.teslim_edilen}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center shrink-0">
            <PackageX className="w-5 h-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs">İptal / Bekleyen</p>
            <p className="text-xl font-bold">{ozet.iptal_edilen} / {ozet.bekleyen}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-bold">Gelir & Maliyet Karşılaştırması</h3>
          <div className="flex gap-1 p-1 bg-muted/40 rounded-xl w-fit">
            {(["haftalik", "aylik", "yillik"] as GrafikDonemi[]).map(d => (
              <button
                key={d}
                onClick={() => setDonemi(d)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${donemi === d ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                {d === "haftalik" ? "Haftalık" : d === "aylik" ? "Aylık" : "Yıllık"}
              </button>
            ))}
          </div>
        </div>
        <OneriBilgisi ozet={ozet} />
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fill: "#6B7280", fontSize: 11 }} dy={8} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 11 }}
                tickFormatter={(val) => `₺${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === "gelir" ? "Gelir" : name === "maliyet" ? "Maliyet" : "Kâr",
                ]}
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
              />
              <Legend formatter={(val) => val === "gelir" ? "Gelir" : val === "maliyet" ? "Maliyet" : "Kâr"} />
              <Bar dataKey="gelir" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              {donemi !== "haftalik" && (
                <Bar dataKey="maliyet" fill="#FB923C" radius={[6, 6, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
        <h3 className="text-lg font-bold mb-6">Aylık Gelir Trendi</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={aylikFormatli}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#6B7280", fontSize: 11 }} dy={8} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 11 }}
                tickFormatter={(val) => `₺${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
              />
              <Line
                type="monotone"
                dataKey="gelir"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ r: 5, fill: "white", stroke: "hsl(var(--primary))", strokeWidth: 2 }}
                activeDot={{ r: 7, fill: "hsl(var(--primary))", stroke: "white", strokeWidth: 2 }}
                name="Gelir"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MaliyetlerSekmesi() {
  const { data: maliyetler, isLoading } = useGetMaliyetler();
  const { data: siparisMaliyetler, isLoading: isLoadingSM } = useGetMuhasebeSiparislerMaliyet();
  const updateMaliyetler = useUpdateMaliyetler();
  const queryClient = useQueryClient();

  const [editMode, setEditMode] = useState(false);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleEdit = () => {
    const vals: Record<string, string> = {};
    maliyetler?.forEach(m => {
      vals[m.bilesen_key] = String(m.birim_fiyat);
    });
    setEditValues(vals);
    setEditMode(true);
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(editValues).map(([bilesen_key, birim_fiyat]) => ({
        bilesen_key,
        birim_fiyat: parseFloat(birim_fiyat) || 0,
      }));
      await updateMaliyetler.mutateAsync({ data: updates });
      await queryClient.invalidateQueries({ queryKey: getGetMaliyetlerQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetMuhasebeSiparislerMaliyetQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetMuhasebeOzetQueryKey() });
      setEditMode(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold">Bileşen Birim Maliyetleri</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Sipariş maliyet hesabında kullanılan birim fiyatlar</p>
          </div>
          <div className="flex gap-2">
            {saveSuccess && (
              <div className="flex items-center gap-1.5 text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                <CheckCircle className="w-4 h-4" />
                Kaydedildi
              </div>
            )}
            {editMode ? (
              <>
                <button
                  onClick={() => setEditMode(false)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-muted-foreground hover:bg-muted/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                  İptal
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Kaydediliyor..." : "Kaydet"}
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                Düzenle
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {maliyetler?.map(m => (
            <div key={m.bilesen_key} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50">
              <span className="text-sm font-medium text-foreground">{m.bilesen_adi}</span>
              {editMode ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground text-sm">₺</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editValues[m.bilesen_key] ?? "0"}
                    onChange={e => setEditValues(prev => ({ ...prev, [m.bilesen_key]: e.target.value }))}
                    className="w-24 text-right border border-border rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              ) : (
                <span className="font-semibold text-foreground">{formatCurrency(m.birim_fiyat)}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-bold">Sipariş Bazlı Maliyet — Kâr Analizi</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Her siparişin satış fiyatı, tahmini maliyeti ve kâr marjı</p>
        </div>
        {isLoadingSM ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left px-6 py-3">Müşteri</th>
                  <th className="text-left px-6 py-3">Durum</th>
                  <th className="text-left px-6 py-3">Tarih</th>
                  <th className="text-right px-6 py-3">Satış Fiyatı</th>
                  <th className="text-right px-6 py-3">Maliyet</th>
                  <th className="text-right px-6 py-3">Kâr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {siparisMaliyetler?.map(s => (
                  <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 font-medium">{s.musteri_adi}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${DURUM_COLOR[s.durum] || "bg-gray-100 text-gray-700"}`}>
                        {DURUM_LABEL[s.durum] || s.durum}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {s.created_at ? new Date(s.created_at).toLocaleDateString("tr-TR") : "-"}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">{formatCurrency(s.satis_fiyati)}</td>
                    <td className="px-6 py-4 text-right text-orange-600">{formatCurrency(s.maliyet)}</td>
                    <td className={`px-6 py-4 text-right font-semibold ${s.kar >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {formatCurrency(s.kar)}
                    </td>
                  </tr>
                ))}
                {!siparisMaliyetler?.length && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">Sipariş bulunamadı</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function OrtaklarSekmesi() {
  const { data: ozet } = useGetMuhasebeOzet({});
  const { data: odemeler, isLoading: isLoadingOd } = useGetOrtakOdemeler();
  const { data: ayarlar } = useGetAyarlar();
  const createOdeme = useCreateOrtakOdeme();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ tutar: "", aciklama: "", tarih: new Date().toISOString().split("T")[0] });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const toplamKar = ozet?.toplam_kar ?? 0;
  const ortak1Pay = ozet?.ortak1_pay ?? 0;
  const ortak2Pay = ozet?.ortak2_pay ?? 0;
  const ortak2Odenen = ozet?.ortak2_odenen ?? 0;
  const ortak2Kalan = ozet?.ortak2_kalan ?? 0;
  const toplamMaliyet = ozet?.toplam_maliyet ?? 0;
  const ortak1Toplam = toplamMaliyet + ortak1Pay;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.tutar || parseFloat(form.tutar) <= 0) {
      setFormError("Geçerli bir tutar girin");
      return;
    }
    if (!form.tarih) {
      setFormError("Tarih zorunlu");
      return;
    }
    setSaving(true);
    try {
      await createOdeme.mutateAsync({
        data: {
          ortak_no: 2,
          tutar: parseFloat(form.tutar),
          aciklama: form.aciklama || undefined,
          tarih: form.tarih,
        },
      });
      await queryClient.invalidateQueries({ queryKey: getGetOrtakOdemelerQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getGetMuhasebeOzetQueryKey() });
      setForm({ tutar: "", aciklama: "", tarih: new Date().toISOString().split("T")[0] });
      setShowForm(false);
    } catch {
      setFormError("Ödeme eklenirken hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const ortaklar = ayarlar?.ortaklar ? (() => {
    try { return JSON.parse(ayarlar.ortaklar); } catch { return null; }
  })() : null;
  const ortak1Adi = ortaklar?.[0]?.ad || "Ortak 1";
  const ortak2Adi = ortaklar?.[1]?.ad || "Ortak 2";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          icon={<PiggyBank className="w-6 h-6" />}
          label="Toplam Net Kâr"
          value={formatCurrency(toplamKar)}
          color="bg-emerald-100 text-emerald-600"
        />
        <KpiCard
          icon={<Users className="w-6 h-6" />}
          label={`${ortak1Adi} Payı (50%)`}
          value={formatCurrency(ortak1Pay)}
          color="bg-blue-100 text-blue-600"
          sub={`Toplam alacak: ${formatCurrency(ortak1Toplam)}`}
        />
        <KpiCard
          icon={<Users className="w-6 h-6" />}
          label={`${ortak2Adi} Payı (50%)`}
          value={formatCurrency(ortak2Pay)}
          color="bg-purple-100 text-purple-600"
        />
        <KpiCard
          icon={<DollarSign className="w-6 h-6" />}
          label={`${ortak2Adi} Kalan Borç`}
          value={formatCurrency(Math.max(0, ortak2Kalan))}
          color={ortak2Kalan <= 0 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}
          sub={`Ödenen: ${formatCurrency(ortak2Odenen)}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm space-y-4">
          <h3 className="text-lg font-bold">{ortak1Adi} — Maliyet Karşılayan Ortak</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-border">
              <span className="text-muted-foreground">Toplam Maliyet (Karşılar)</span>
              <span className="font-semibold text-orange-600">{formatCurrency(toplamMaliyet)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-border">
              <span className="text-muted-foreground">Kâr Payı (50%)</span>
              <span className="font-semibold text-green-600">+{formatCurrency(ortak1Pay)}</span>
            </div>
            <div className="flex justify-between items-center py-3 bg-muted/30 px-4 rounded-xl">
              <span className="font-semibold">Toplam Alacak</span>
              <span className="font-bold text-lg">{formatCurrency(ortak1Toplam)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm space-y-4">
          <h3 className="text-lg font-bold">{ortak2Adi} — Kâr Payı Alan Ortak</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-border">
              <span className="text-muted-foreground">Kâr Payı (50%)</span>
              <span className="font-semibold text-green-600">{formatCurrency(ortak2Pay)}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-border">
              <span className="text-muted-foreground">Ödenen</span>
              <span className="font-semibold text-blue-600">-{formatCurrency(ortak2Odenen)}</span>
            </div>
            <div className={`flex justify-between items-center py-3 px-4 rounded-xl ${ortak2Kalan <= 0 ? "bg-green-50" : "bg-red-50"}`}>
              <span className="font-semibold">Kalan Borç</span>
              <span className={`font-bold text-lg ${ortak2Kalan <= 0 ? "text-green-600" : "text-red-600"}`}>
                {ortak2Kalan <= 0 ? "Ödendi ✓" : formatCurrency(ortak2Kalan)}
              </span>
            </div>
          </div>
          {ayarlar?.iban2 && (
            <div className="mt-3 p-3 bg-muted/30 rounded-xl">
              <p className="text-xs text-muted-foreground">IBAN</p>
              <p className="text-sm font-mono font-medium mt-0.5">{ayarlar.iban2}</p>
            </div>
          )}
          <button
            onClick={() => setShowForm(!showForm)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Ödeme Ekle
          </button>
          {showForm && (
            <form onSubmit={handleSubmit} className="space-y-3 border border-border rounded-xl p-4">
              <h4 className="text-sm font-semibold">{ortak2Adi} — Yeni Ödeme</h4>
              {formError && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {formError}
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tutar (₺) *</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.tutar}
                  onChange={e => setForm(p => ({ ...p, tutar: e.target.value }))}
                  className="mt-1 w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tarih *</label>
                <input
                  type="date"
                  value={form.tarih}
                  onChange={e => setForm(p => ({ ...p, tarih: e.target.value }))}
                  className="mt-1 w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Açıklama</label>
                <input
                  type="text"
                  value={form.aciklama}
                  onChange={e => setForm(p => ({ ...p, aciklama: e.target.value }))}
                  className="mt-1 w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Ödeme açıklaması..."
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setFormError(""); }}
                  className="flex-1 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {saving ? "Ekleniyor..." : "Ekle"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-bold">Ödeme Geçmişi</h3>
        </div>
        {isLoadingOd ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : !odemeler?.length ? (
          <div className="py-12 text-center text-muted-foreground text-sm">Henüz ödeme kaydı yok</div>
        ) : (
          <div className="divide-y divide-border">
            {odemeler.map(o => (
              <div key={o.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-sm">{o.aciklama || "Kâr payı ödemesi"}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {o.tarih ? new Date(o.tarih).toLocaleDateString("tr-TR") : "-"}
                  </p>
                </div>
                <span className="font-semibold text-green-600">{formatCurrency(Number(o.tutar))}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function Muhasebe() {
  const [aktifSekme, setAktifSekme] = useState<Tab>("raporlar");

  const sekmeler: { key: Tab; label: string }[] = [
    { key: "raporlar", label: "Satış Raporları" },
    { key: "maliyetler", label: "Maliyet Yönetimi" },
    { key: "ortaklar", label: "Ortak Kâr Dağılımı" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Muhasebe & İstatistikler</h1>
        <p className="text-muted-foreground mt-1">Satış raporları, maliyet yönetimi ve ortak kâr dağılımı.</p>
      </div>

      <div className="flex gap-1 p-1 bg-muted/50 rounded-2xl w-fit">
        {sekmeler.map(s => (
          <button
            key={s.key}
            onClick={() => setAktifSekme(s.key)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              aktifSekme === s.key
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {aktifSekme === "raporlar" && <RaporlarSekmesi />}
      {aktifSekme === "maliyetler" && <MaliyetlerSekmesi />}
      {aktifSekme === "ortaklar" && <OrtaklarSekmesi />}
    </div>
  );
}
