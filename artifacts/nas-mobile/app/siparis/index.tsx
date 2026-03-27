import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Dimensions, Image, ActivityIndicator, Alert, Modal, FlatList,
  KeyboardAvoidingView, Platform, Animated,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const W = Dimensions.get("window").width;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

/* ─── TİPLER ─── */
type Ekran = "anasayfa" | "kiz_isteme" | "tum_setler" | "kamp_detay" | "form" | "tamam";
type ProdTip = "komple" | "buket" | "sandik";

type Kampanya = {
  id: string; baslik: string; alt: string; fiyat: string; fiyatNum: number;
  gorselUrl: string; gorseller: string[]; kategori: string;
  icerik: { buket?: string[]; sandik?: string[]; hediye?: string[] };
  onSecimler: Record<string, unknown>; kilitli: string[]; prodType: ProdTip;
};
type TekliUrun = { id: string; baslik: string; aciklama: string; fiyatEtiketi: string; emoji: string; steps: string[] };
type CicekTur = { id: string; nm: string; emoji: string; aktif: boolean };
type BuketModel = { id: string; nm: string; gorselUrl: string; tur: string; tip: string };
type SandikModel = { id: string; nm: string; fiyatEtiketi: string; renkHex: string; gorselUrl: string };
type VitrinItem = { id: string; nm: string; gorselUrl: string; fiyatEtiketi?: string };
type KagitRenk = { id: string; nm: string; renkHex: string; aktif: boolean };
type YaziAlani = { id: string; nm: string; gorselUrl: string; fiyatEtiketi?: string };

type VitrinData = {
  kampanyalar: Kampanya[];
  kendinBaslik: string; kendinAlt: string; kendinFiyat: string; kendinGorsel: string;
  tekliUrunler: TekliUrun[];
  cicekTurleri: CicekTur[];
  buketModeller: BuketModel[];
  sandiklar: SandikModel[];
  ozelSandiklar: VitrinItem[];
  suslemeler: VitrinItem[];
  cikDesign: VitrinItem[];
  anneModeller: VitrinItem[];
  kahveModeller: VitrinItem[];
  kagit: KagitRenk[];
  yazialani: YaziAlani[];
  seritYazilari: string[];
};

type FormState = {
  gelin: string; damat: string; tel: string; programTarihi: string;
  aranjanTipi: "buket" | "kutu" | null;
  cicekTur: string | null; buketModeli: string | null;
  cicekAdet: number | null; kendinAdet: number; useKendin: boolean;
  kagitRenk: string | null; yazialani: string | null; seritYazisi: string | null;
  anneModel: string | null; anneAdet: number;
  kahveModel: string | null; kahveAdet: number;
  sandikModel: string | null; ozelSandikId: string | null; kendinSandik: boolean;
  susleme: "bize" | "sec"; suslemeSec: string | null;
  cikolataRenk: "gold" | "gumus" | null;
  cikolataDesign: "bize" | "sec"; cikolataDesignId: string | null; kendinCik: boolean;
  kendinCikGorsel: string | null;
  cikolataAdet: number; draje: boolean; teslimTarihi: string; kilitli: string[];
  musteriNotu: string;
};

const INIT_S: FormState = {
  gelin: "", damat: "", tel: "", programTarihi: "",
  aranjanTipi: null, cicekTur: null, buketModeli: null,
  cicekAdet: null, kendinAdet: 21, useKendin: false,
  kagitRenk: null, yazialani: null, seritYazisi: null,
  anneModel: null, anneAdet: 2,
  kahveModel: null, kahveAdet: 1,
  sandikModel: null, ozelSandikId: null, kendinSandik: false,
  susleme: "bize", suslemeSec: null,
  cikolataRenk: null, cikolataDesign: "bize", cikolataDesignId: null, kendinCik: false,
  kendinCikGorsel: null,
  cikolataAdet: 80, draje: true, teslimTarihi: "", kilitli: [],
  musteriNotu: "",
};

const ADET_BUKET = [
  { adet: 21, desc: "Küçük", url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70" },
  { adet: 41, desc: "Klasik", url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=200&q=70" },
  { adet: 61, desc: "Orta", url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=200&q=70" },
  { adet: 101, desc: "Büyük", url: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=200&q=70" },
];
const ADET_KUTU = [
  { adet: 20, desc: "Mini", url: "https://images.unsplash.com/photo-1487530811015-780780169993?w=200&q=70" },
  { adet: 35, desc: "Orta", url: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=200&q=70" },
  { adet: 50, desc: "Büyük", url: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=200&q=70" },
];

function mapVitrin(bloklar: Record<string, unknown>[]): VitrinData {
  const by = (tip: string) => bloklar.filter((b: any) => b.blok_tipi === tip);
  const kampanyalar: Kampanya[] = by("kampanya").map((k: any) => ({
    id: k.ad || String(k.id), baslik: k.baslik || k.ad || "", alt: k.aciklama || "",
    fiyat: k.fiyat_etiketi || String(k.fiyat || 0), fiyatNum: Number(k.fiyat || 0),
    gorselUrl: k.gorsel_url || "",
    gorseller: (k.detaylar?.gorseller as string[]) || (k.gorsel_url ? [k.gorsel_url] : []),
    kategori: (k.detaylar?.kategori as string) || "diger",
    icerik: (k.detaylar?.icerik as any) || { buket: [], sandik: [], hediye: [] },
    onSecimler: (k.detaylar?.on_secimler as any) || {},
    kilitli: (k.detaylar?.kilitli as any) || [],
    prodType: ((k.detaylar?.prodType as any) || "komple") as ProdTip,
  }));
  const kk = by("kendin_karti")[0] as any;
  const tekliUrunler: TekliUrun[] = by("tekli_urunler").map((u: any) => ({
    id: u.ad || String(u.id), baslik: u.baslik || u.aciklama || u.ad || "",
    aciklama: (u.detaylar?.desc as string) || u.aciklama || "",
    fiyatEtiketi: u.fiyat_etiketi || "", emoji: (u.detaylar?.emoji as string) || "💐",
    steps: (u.detaylar?.steps as string[]) || ["Müşteri", "Tarih", "Özet"],
  }));
  return {
    kampanyalar,
    kendinBaslik: kk?.baslik || "Siparişini Kendin Oluştur!",
    kendinAlt: kk?.aciklama || "Komple set",
    kendinFiyat: kk?.fiyat_etiketi || "2.500'den başlar",
    kendinGorsel: kk?.gorsel_url || "",
    tekliUrunler,
    cicekTurleri: by("cicek_turleri").map((t: any) => ({ id: t.ad || String(t.id), nm: t.baslik || t.aciklama || "", emoji: t.fiyat_etiketi || "🌸", aktif: t.aktif !== false })),
    buketModeller: by("buket_modeli").map((m: any) => ({ id: m.ad || String(m.id), nm: m.baslik || m.aciklama || "", gorselUrl: m.gorsel_url || "", tur: (m.detaylar?.tur as string) || "sakayik", tip: (m.detaylar?.tip as string) || "buket" })),
    sandiklar: by("sandik_modeller").map((s: any) => ({ id: s.ad || String(s.id), nm: s.baslik || s.aciklama || "", fiyatEtiketi: s.fiyat_etiketi || "", renkHex: s.renk_hex || "#999", gorselUrl: s.gorsel_url || "" })),
    ozelSandiklar: by("sandik_ozel").map((s: any) => ({ id: s.ad || String(s.id), nm: s.baslik || s.aciklama || "", gorselUrl: s.gorsel_url || "", fiyatEtiketi: s.fiyat_etiketi || "" })),
    suslemeler: by("sandik_suslemeler").map((s: any) => ({ id: s.ad || String(s.id), nm: s.baslik || s.aciklama || "", gorselUrl: s.gorsel_url || "", fiyatEtiketi: s.fiyat_etiketi || "" })),
    cikDesign: by("cik_tasarimlar").map((d: any) => ({ id: d.ad || String(d.id), nm: d.baslik || d.aciklama || "", gorselUrl: d.gorsel_url || "", fiyatEtiketi: d.fiyat_etiketi || "" })),
    anneModeller: by("anne_modeli").map((m: any) => ({ id: m.ad || String(m.id), nm: m.baslik || m.aciklama || "", gorselUrl: m.gorsel_url || "" })),
    kahveModeller: by("kahve_modeli").map((m: any) => ({ id: m.ad || String(m.id), nm: m.baslik || m.aciklama || "", gorselUrl: m.gorsel_url || "" })),
    kagit: by("kagit_rengi").map((k: any) => ({ id: k.ad || String(k.id), nm: k.baslik || k.aciklama || "", renkHex: k.renk_hex || "#ccc", aktif: k.aktif !== false })),
    yazialani: by("yazialani").map((y: any) => ({ id: y.ad || String(y.id), nm: y.baslik || y.aciklama || "", gorselUrl: y.gorsel_url || "", fiyatEtiketi: y.fiyat_etiketi || "" })),
    seritYazilari: by("serit_yazilari").map((s: any) => s.ad || s.baslik || ""),
  };
}

function adimListesi(prodTip: ProdTip, customSteps?: string[]): string[] {
  if (customSteps?.length) return customSteps;
  if (prodTip === "komple") return ["Müşteri", "Çiçeğini Oluştur", "Ambalajını Seç", "Anne & Kahve", "Sandık & Çikolata", "Tarih", "Özet"];
  if (prodTip === "buket") return ["Müşteri", "Çiçeğini Oluştur", "Ambalajını Seç", "Tarih", "Özet"];
  if (prodTip === "sandik") return ["Müşteri", "Sandık ve Çikolata", "Tarih", "Özet"];
  return ["Müşteri", "Tarih", "Özet"];
}

function fmtDate(d: string) { if (!d) return "—"; const p = d.split("-"); return `${p[2]}.${p[1]}.${p[0]}`; }

/* ════════════════════════════════════════════
   ANA BİLEŞEN
════════════════════════════════════════════ */
export default function SiparisEkrani() {
  const insets = useSafeAreaInsets();
  const [ekran, setEkran] = useState<Ekran>("anasayfa");
  const [vitrin, setVitrin] = useState<VitrinData | null>(null);
  const [vitrinYukleniyor, setVitrinYukleniyor] = useState(true);
  const [kampAktif, setKampAktif] = useState<Kampanya | null>(null);
  const [prevEkran, setPrevEkran] = useState<Ekran>("kiz_isteme");
  const [tumKategori, setTumKategori] = useState<string>("sakayik");
  const [galeriIdx, setGaleriIdx] = useState(0);
  const [galeriAcik, setGaleriAcik] = useState(false);
  const [prodTip, setProdTip] = useState<ProdTip>("komple");
  const [adimlar, setAdimlar] = useState<string[]>([]);
  const [adimIdx, setAdimIdx] = useState(0);
  const [S, setS] = useState<FormState>({ ...INIT_S });
  const [yukleniyor, setYukleniyor] = useState(false);
  const [sipNo, setSipNo] = useState("");
  const [popup, setPopup] = useState<{ title: string; items: VitrinItem[]; onSec: (id: string) => void } | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const popupScaleVals = useRef<Record<string, Animated.Value>>({});

  useEffect(() => {
    fetch(`https://${DOMAIN}/api/vitrin`)
      .then((r) => r.json())
      .then((data) => { setVitrin(mapVitrin(data)); setVitrinYukleniyor(false); })
      .catch(() => setVitrinYukleniyor(false));
  }, []);

  const upd = (patch: Partial<FormState>) => setS((prev) => ({ ...prev, ...patch }));

  function baslatFlow(tip: ProdTip, customSteps?: string[], kamp?: Kampanya) {
    const s = { ...INIT_S };
    let aktifKamp = kamp || null;
    if (aktifKamp) {
      s.kilitli = aktifKamp.kilitli;
      Object.assign(s, aktifKamp.onSecimler);
    }
    setKampAktif(aktifKamp);
    setProdTip(tip);
    const adm = adimListesi(tip, customSteps);
    setAdimlar(adm);
    setAdimIdx(0);
    setS(s);
    setEkran("form");
    setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: false }), 50);
  }

  function ileri() {
    if (adimIdx < adimlar.length - 1) {
      setAdimIdx((i) => i + 1);
      setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: true }), 50);
    }
  }
  function geri() {
    if (ekran === "form" && adimIdx > 0) { setAdimIdx((i) => i - 1); setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: true }), 50); return; }
    if (ekran === "form") { setEkran("kiz_isteme"); return; }
    if (ekran === "kamp_detay") { setGaleriIdx(0); setGaleriAcik(false); setEkran(prevEkran); return; }
    if (ekran === "tum_setler") { setEkran("kiz_isteme"); return; }
    if (ekran === "kiz_isteme") { setEkran("anasayfa"); return; }
    router.back();
  }

  async function gonder() {
    setYukleniyor(true);
    const no = "NAS-" + Date.now().toString(36).toUpperCase().slice(-6);
    const det: Record<string, unknown> = {
      gelinDamat: `${S.gelin} & ${S.damat}`, programTarihi: S.programTarihi,
      cicekTur: vitrin?.cicekTurleri.find((t) => t.id === S.cicekTur)?.nm || S.cicekTur,
      cicekAdet: S.useKendin ? S.kendinAdet : S.cicekAdet,
      aranjanTipi: S.aranjanTipi,
      buketModeli: vitrin?.buketModeller.find((b) => b.id === S.buketModeli)?.nm || "",
      kagitRenk: S.kagitRenk,
      yazialani: vitrin?.yazialani.find((y) => y.id === S.yazialani)?.nm || "",
      seritYazisi: S.seritYazisi || "",
      anneModel: vitrin?.anneModeller.find((a) => a.id === S.anneModel)?.nm || "",
      anneAdet: S.anneAdet,
      kahveModel: vitrin?.kahveModeller.find((k) => k.id === S.kahveModel)?.nm || "",
      kahveAdet: S.kahveAdet,
      sandik: vitrin?.ozelSandiklar.find((o) => o.id === S.ozelSandikId)?.nm || vitrin?.sandiklar.find((s) => s.id === S.sandikModel)?.nm || "",
      susleme: S.susleme === "bize" ? "Bize bırakıldı" : vitrin?.suslemeler.find((s) => s.id === S.suslemeSec)?.nm || "",
      cikolataRenk: S.cikolataRenk, cikolataAdet: S.cikolataAdet,
      cikolataDesign: S.cikolataDesign === "bize" ? "Bize bırakıldı" : vitrin?.cikDesign.find((d) => d.id === S.cikolataDesignId)?.nm || "",
      kendinCik: S.kendinCik, draje: S.draje,
      kampanyaId: kampAktif?.id || null,
      musteriNotu: S.musteriNotu || "",
      buketGorselUrl: vitrin?.buketModeller.find((b) => b.id === S.buketModeli)?.gorselUrl || "",
      sandikGorselUrl: vitrin?.ozelSandiklar.find((o) => o.id === S.ozelSandikId)?.gorselUrl || vitrin?.sandiklar.find((s) => s.id === S.sandikModel)?.gorselUrl || "",
      cikDesignGorselUrl: vitrin?.cikDesign.find((d) => d.id === S.cikolataDesignId)?.gorselUrl || "",
      yazialaniGorselUrl: vitrin?.yazialani.find((y) => y.id === S.yazialani)?.gorselUrl || "",
      anneModelGorselUrl: vitrin?.anneModeller.find((a) => a.id === S.anneModel)?.gorselUrl || "",
      kahveModelGorselUrl: vitrin?.kahveModeller.find((k) => k.id === S.kahveModel)?.gorselUrl || "",
      suslemeGorselUrl: S.susleme === "bize" ? "" : vitrin?.suslemeler.find((s) => s.id === S.suslemeSec)?.gorselUrl || "",
    };
    try {
      const res = await fetch(`https://${DOMAIN}/api/siparisler`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          musteri_adi: `${S.gelin} & ${S.damat}`, musteri_tel: S.tel,
          etkinlik_turu: "kiz", durum: "onay",
          teslimat_tarihi: S.teslimTarihi || null,
          toplam_fiyat: kampAktif?.fiyatNum || null,
          detaylar: det, adimlar: {},
        }),
      });
      if (!res.ok) throw new Error("Kayıt hatası");
      setSipNo(no);
      setEkran("tamam");
    } catch (e) {
      Alert.alert("Hata", "Sipariş kaydedilemedi. Lütfen tekrar deneyin.");
    } finally {
      setYukleniyor(false);
    }
  }

  /* ─── TOPBAR ─── */
  const topbarTitle = () => {
    if (ekran === "anasayfa") return "NAS Çiçekçi";
    if (ekran === "kiz_isteme") return "Söz · Nişan · Kız İsteme";
    if (ekran === "tum_setler") return tumKategori === "sakayik" ? "Tüm Şakayık Setleri" : "Tüm Gül Setleri";
    if (ekran === "kamp_detay") return kampAktif?.baslik || "Kampanya";
    if (ekran === "form") return adimlar[adimIdx] || "Sipariş";
    return "NAS Çiçekçi";
  };
  const showBack = ekran !== "anasayfa" && ekran !== "tamam";

  /* ─── PROGRESS ─── */
  function ProgresBar() {
    if (ekran !== "form") return null;
    return (
      <View style={s.progWrap}>
        <View style={s.progDots}>
          {adimlar.map((_, i) => {
            const done = i < adimIdx; const active = i === adimIdx;
            return (
              <React.Fragment key={i}>
                {i > 0 && <View style={[s.pLine, done && s.pLineDone]} />}
                <View style={[s.pdot, done ? s.pdotDone : active ? s.pdotActive : s.pdotPend]}>
                  {done ? <Feather name="check" size={11} color="#fff" /> : <Text style={[s.pdotTxt, active && { color: "#fff" }]}>{i + 1}</Text>}
                </View>
              </React.Fragment>
            );
          })}
        </View>
        <Text style={s.progLbl}>Adım {adimIdx + 1}/{adimlar.length} — {adimlar[adimIdx]}</Text>
      </View>
    );
  }

  /* ─── GALERİ POPUP MODAL ─── */
  function PopupModal() {
    if (!popup) return null;
    const CARD_W = (W - 48) / 2;
    const CARD_H = CARD_W * 1.2;
    const [previewItem, setPreviewItem] = useState<{ id: string; nm: string; gorselUrl: string; fiyatEtiketi?: string } | null>(null);

    function getScale(id: string) {
      if (!popupScaleVals.current[id]) {
        popupScaleVals.current[id] = new Animated.Value(1);
      }
      return popupScaleVals.current[id];
    }

    function secKart(id: string) {
      const scale = getScale(id);
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.93, duration: 80, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start(() => {
        popup?.onSec(id);
        setPopup(null);
      });
    }

    return (
      <Modal transparent={false} animationType="slide" onRequestClose={() => setPopup(null)} statusBarTranslucent>
        <View style={[s.galModal, { paddingTop: insets.top }]}>
          <View style={s.galHdr}>
            <View style={{ width: 38 }} />
            <Text style={s.galHdrTitle}>{popup.title}</Text>
            <TouchableOpacity style={s.galHdrX} onPress={() => setPopup(null)}>
              <Feather name="x" size={18} color={C.text} />
            </TouchableOpacity>
          </View>
          <Text style={s.galHdrAlt}>{popup.items.length} seçenek</Text>
          <FlatList
            data={popup.items}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ gap: 12, paddingHorizontal: 16, marginBottom: 12 }}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 32 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const scale = getScale(item.id);
              return (
                <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
                  <TouchableOpacity
                    style={[s.galKart, { width: CARD_W, height: CARD_H }]}
                    onPress={() => setPreviewItem(item)}
                    activeOpacity={0.9}
                  >
                    {item.gorselUrl
                      ? <Image source={{ uri: item.gorselUrl }} style={[StyleSheet.absoluteFillObject, { borderRadius: 18 }]} resizeMode="cover" />
                      : <View style={[StyleSheet.absoluteFillObject, { borderRadius: 18, backgroundColor: C.backgroundSecondary }]} />
                    }
                    <View style={s.galKartBody}>
                      {item.fiyatEtiketi ? (
                        <View style={s.galFiyBadge}>
                          <Text style={s.galFiyTxt}>{item.fiyatEtiketi}</Text>
                        </View>
                      ) : null}
                      <Text style={s.galKartNm} numberOfLines={2}>{item.nm}</Text>
                      <TouchableOpacity style={s.galSecBtn} onPress={() => secKart(item.id)} activeOpacity={0.85}>
                        <Feather name="check" size={11} color="#fff" />
                        <Text style={s.galSecBtnTxt}>Seç</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            }}
          />
        </View>

        {/* TAM EKRAN ÖNIZLEME */}
        <Modal visible={!!previewItem} transparent animationType="fade" onRequestClose={() => setPreviewItem(null)} statusBarTranslucent>
          <View style={s.prevModal}>
            <TouchableOpacity style={[s.prevKapat, { top: insets.top + 12 }]} onPress={() => setPreviewItem(null)}>
              <Feather name="x" size={20} color="#fff" />
            </TouchableOpacity>
            {previewItem?.gorselUrl
              ? <Image source={{ uri: previewItem.gorselUrl }} style={s.prevImg} resizeMode="contain" />
              : <View style={s.prevImg} />
            }
            <View style={s.prevAlt}>
              {previewItem?.fiyatEtiketi ? (
                <View style={[s.galFiyBadge, { alignSelf: "center" }]}>
                  <Text style={s.galFiyTxt}>{previewItem.fiyatEtiketi}</Text>
                </View>
              ) : null}
              <Text style={s.prevNm}>{previewItem?.nm}</Text>
              <TouchableOpacity style={s.prevSecBtn} onPress={() => { if (previewItem) { setPreviewItem(null); secKart(previewItem.id); } }} activeOpacity={0.85}>
                <Feather name="check" size={16} color="#fff" />
                <Text style={s.prevSecBtnTxt}>Seç</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Modal>
    );
  }

  /* ════ SCREENS ════ */

  /* ANA SAYFA */
  function AnaSayfa() {
    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={s.anaHero}>
          <Text style={s.anaUst}>SİPARİŞ OLUŞTURMA</Text>
          <Text style={s.anaBaslik}>{"Özel günler için\nözel tasarımlar."}</Text>
          <Text style={s.anaAlt}>Tamamen kişiye özel, premium çiçek ve çikolata setleri.</Text>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          <Text style={s.secLbl}>KATEGORİ SEÇİN</Text>
          <TouchableOpacity style={[s.katKart, { minHeight: 180 }]} onPress={() => setEkran("kiz_isteme")} activeOpacity={0.88}>
            <Image source={{ uri: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600&q=75" }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
            <View style={s.katOverlay} />
            <View style={s.katArrow}><Feather name="arrow-right" size={14} color="rgba(255,255,255,0.7)" /></View>
            <View style={s.katIcerik}>
              <Text style={s.katNum}>01</Text>
              <Text style={s.katBaslik}>{"Söz · Nişan\nKız İsteme"}</Text>
              <View style={s.katSep} />
              <Text style={s.katAlt}>Premium set, buket, sandık ve tekli aranjmanlar</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[s.katKart, { minHeight: 180 }]} onPress={() => Alert.alert("Yakında", "Bebek Çikolatası bölümü yakında aktif olacak!")} activeOpacity={0.88}>
            <View style={[StyleSheet.absoluteFillObject, { backgroundColor: "#FF8FAB" }]} />
            <View style={s.katOverlay} />
            <View style={s.katArrow}><Feather name="arrow-right" size={14} color="rgba(255,255,255,0.7)" /></View>
            <View style={s.katIcerik}>
              <Text style={[s.katNum, { color: "rgba(40,20,60,0.3)" }]}>02</Text>
              <Text style={[s.katBaslik, { color: "#2A1A35" }]}>{"Bebek\nÇikolatası"}</Text>
              <View style={[s.katSep, { backgroundColor: "rgba(40,20,60,0.1)" }]} />
              <Text style={[s.katAlt, { color: "rgba(40,20,60,0.4)" }]}>İsme özel tasarım ve lüks kutu seçimi</Text>
            </View>
          </TouchableOpacity>
        </View>
        <Text style={s.anaAlt2}>Siparişiniz onaylandıktan sonra kapora bilgisi iletilir.</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    );
  }

  /* KIZ İSTEME */
  function KizIstemeEkrani() {
    if (vitrinYukleniyor) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator color={C.tint} /></View>;
    if (!vitrin) return null;

    const sakayiklar = vitrin.kampanyalar.filter((k) => k.kategori === "sakayik");
    const guller = vitrin.kampanyalar.filter((k) => k.kategori === "gul");

    function KampKartiKucuk({ k }: { k: Kampanya }) {
      return (
        <TouchableOpacity
          style={s.hKart}
          onPress={() => { setGaleriIdx(0); setKampAktif(k); setPrevEkran("kiz_isteme"); setEkran("kamp_detay"); }}
          activeOpacity={0.88}
        >
          <Image source={{ uri: k.gorselUrl }} style={[StyleSheet.absoluteFillObject, { borderRadius: 16 }]} resizeMode="cover" />
          <View style={s.hKartOverlay} />
          <View style={s.hKartBody}>
            <Text style={s.hKartNm} numberOfLines={2}>{k.baslik}</Text>
            <Text style={s.hKartAlt} numberOfLines={1}>{k.alt}</Text>
            <View style={s.hKartFiyRow}>
              <Text style={s.hKartFiy}>{k.fiyat} ₺</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    function TumunuGorKarti({ kategori, renk }: { kategori: string; renk: string }) {
      const label = kategori === "sakayik" ? "Tüm Şakayık\nSetlerini Gör" : "Tüm Gül\nSetlerini Gör";
      return (
        <TouchableOpacity
          style={[s.hKartTum, { backgroundColor: renk }]}
          onPress={() => { setTumKategori(kategori); setEkran("tum_setler"); }}
          activeOpacity={0.88}
        >
          <View style={s.hKartTumIc}>
            <Text style={s.hKartTumLbl}>{label}</Text>
            <View style={s.hKartTumBtn}>
              <Feather name="arrow-right" size={18} color="#fff" />
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    function KategoriSeksiyonu({ baslik, emoji, kampanyalar, kategori, renk }: { baslik: string; emoji: string; kampanyalar: Kampanya[]; kategori: string; renk: string }) {
      return (
        <View style={{ marginBottom: 28 }}>
          <View style={s.secHdrRow}>
            <View style={s.secHdrSol}>
              <Text style={s.secHdrEmoji}>{emoji}</Text>
              <Text style={s.secHdrNm}>{baslik}</Text>
            </View>
            <TouchableOpacity onPress={() => { setTumKategori(kategori); setEkran("tum_setler"); }} style={s.secHdrLink}>
              <Text style={s.secHdrLinkTxt}>Tümünü Gör</Text>
              <Feather name="chevron-right" size={14} color={C.tint} />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 16, paddingRight: 8, gap: 12 }}>
            {kampanyalar.slice(0, 2).map((k) => (
              <KampKartiKucuk key={k.id} k={k} />
            ))}
            <TumunuGorKarti kategori={kategori} renk={renk} />
          </ScrollView>
        </View>
      );
    }

    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 20, paddingBottom: 32 }}>
        <Text style={[s.stitle, { paddingHorizontal: 16 }]}>Kız İsteme Setleri</Text>
        <Text style={[s.ssub, { paddingHorizontal: 16, marginBottom: 24 }]}>Özel gününüz için hazırlanan premium setler</Text>

        <KategoriSeksiyonu baslik="Şakayık Setleri" emoji="🌸" kampanyalar={sakayiklar} kategori="sakayik" renk="#8B3A52" />
        <KategoriSeksiyonu baslik="Gül Setleri" emoji="🌹" kampanyalar={guller} kategori="gul" renk="#7B1A2A" />

        <View style={{ paddingHorizontal: 16 }}>
          <Text style={[s.secLbl, { marginBottom: 12 }]}>Kendiniz Oluşturun</Text>
          <TouchableOpacity style={s.kendinKart} onPress={() => baslatFlow("komple")} activeOpacity={0.88}>
            <Image source={{ uri: vitrin.kendinGorsel }} style={[StyleSheet.absoluteFillObject, { opacity: 0.4 }]} resizeMode="cover" />
            <View style={s.kendinOverlay} />
            <View style={s.kendinIc}>
              <View style={s.kendinBadge}><Text style={s.kendinBadgeTxt}>🌿 Komple Set</Text></View>
              <Text style={s.kendinTitle}>{vitrin.kendinBaslik}</Text>
              <Text style={s.kendinSub}>{vitrin.kendinAlt}</Text>
            </View>
            <View style={s.kendinFooter}>
              <Text style={s.kendinFiy}>{vitrin.kendinFiyat}</Text>
              <View style={s.kendinCta}><Text style={s.kendinCtaTxt}>Başla →</Text></View>
            </View>
          </TouchableOpacity>

          <Text style={[s.secLbl, { marginTop: 24, marginBottom: 12 }]}>Tekli Ürünler</Text>
          {vitrin.tekliUrunler.map((u) => (
            <TouchableOpacity key={u.id} style={s.tekliKart} onPress={() => { const tip = u.id as ProdTip; baslatFlow(tip, u.steps); }} activeOpacity={0.88}>
              <View style={s.tekliEmoji}><Text style={{ fontSize: 26 }}>{u.emoji}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.tekliNm}>{u.baslik}</Text>
                <Text style={s.tekliDesc}>{u.aciklama}</Text>
                <Text style={s.tekliFiy}>{u.fiyatEtiketi}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={C.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  /* KAMPANYA DETAY */
  function KampDetayEkrani() {
    const k = kampAktif;
    if (!k) return null;
    const gorseller = k.gorseller.length > 0 ? k.gorseller : [k.gorselUrl];
    const bolumler = [
      { key: "buket" as const, ic: "🌹", nm: "Buket İçeriği" },
      { key: "sandik" as const, ic: "🎁", nm: "Sandık İçeriği" },
      { key: "hediye" as const, ic: "🎀", nm: "Hediyeler" },
    ];

    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* GALERİ */}
        <View style={{ height: 300, backgroundColor: "#111" }}>
          <FlatList
            data={gorseller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => String(i)}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / W);
              setGaleriIdx(idx);
            }}
            renderItem={({ item }) => (
              <TouchableOpacity activeOpacity={0.92} onPress={() => setGaleriAcik(true)} style={{ width: W, height: 300 }}>
                <Image source={{ uri: item }} style={{ width: W, height: 300 }} resizeMode="cover" />
              </TouchableOpacity>
            )}
          />
          {/* Dots */}
          {gorseller.length > 1 && (
            <View style={s.galeriDots}>
              {gorseller.map((_, i) => (
                <View key={i} style={[s.galeriDot, i === galeriIdx && s.galeriDotAktif]} />
              ))}
            </View>
          )}
          {/* Büyüt butonu */}
          <TouchableOpacity style={s.galeriBuyut} onPress={() => setGaleriAcik(true)}>
            <Feather name="maximize" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={s.kdHdr}>
          <View style={s.kdBadge}><Text style={s.kdBadgeTxt}>🎀 Kız İsteme Seti</Text></View>
          <Text style={s.kdTitle}>{k.baslik}</Text>
          <Text style={s.kdAlt}>{k.alt}</Text>
          <Text style={s.kdFiy}>{k.fiyat} ₺</Text>
          <Text style={s.kdFiyLbl}>Sabit fiyat · KDV dahil</Text>
        </View>
        {bolumler.map((b) => {
          const maddeler = k.icerik[b.key];
          if (!maddeler?.length) return null;
          return (
            <View key={b.key} style={s.kdBolum}>
              <View style={s.kdBolumTitle}>
                <View style={s.kdBolumIc}><Text style={{ fontSize: 12 }}>{b.ic}</Text></View>
                <Text style={{ fontFamily: "Inter_700Bold", fontSize: 13, color: C.text }}>{b.nm}</Text>
              </View>
              {maddeler.map((m, i) => {
                const pts = m.split("·");
                return (
                  <View key={i} style={s.kdMadde}>
                    <View style={s.kdMaddeNo}><Text style={{ fontSize: 9, fontFamily: "Inter_700Bold", color: C.textTertiary }}>{i + 1}</Text></View>
                    <Text style={s.kdMaddeTxt}>
                      {pts[0]}<Text style={{ color: C.textTertiary }}>{pts.slice(1).map(p => " · " + p).join("")}</Text>
                    </Text>
                  </View>
                );
              })}
            </View>
          );
        })}
        <View style={s.notB}><Text style={s.notBTxt}>ℹ️ Görseller isteğe göre hazırlanmıştır. Seçtiğiniz ürün görselden farklılık gösterebilir.</Text></View>
        <View style={[s.ctaBar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={s.ctaFiy}>
            <Text style={s.ctaFiyVal}>{k.fiyat} ₺</Text>
            <Text style={s.ctaFiyLbl}>sabit fiyat</Text>
          </View>
          <TouchableOpacity style={s.ctaBtn} onPress={() => baslatFlow(k.prodType, undefined, k)} activeOpacity={0.88}>
            <Text style={s.ctaBtnTxt}>Sipariş Oluştur →</Text>
          </TouchableOpacity>
        </View>

        {/* TAM EKRAN GALERİ MODAL */}
        <Modal visible={galeriAcik} transparent animationType="fade" onRequestClose={() => setGaleriAcik(false)}>
          <View style={s.galeriModal}>
            <TouchableOpacity style={s.galeriKapat} onPress={() => setGaleriAcik(false)}>
              <Feather name="x" size={22} color="#fff" />
            </TouchableOpacity>
            <FlatList
              data={gorseller}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={galeriIdx}
              getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
              keyExtractor={(_, i) => String(i)}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / W);
                setGaleriIdx(idx);
              }}
              renderItem={({ item }) => (
                <View style={{ width: W, height: "100%", justifyContent: "center" }}>
                  <Image source={{ uri: item }} style={{ width: W, height: 420 }} resizeMode="contain" />
                </View>
              )}
            />
            <View style={[s.galeriDots, { bottom: 60 }]}>
              {gorseller.map((_, i) => (
                <View key={i} style={[s.galeriDot, i === galeriIdx && s.galeriDotAktif]} />
              ))}
            </View>
            <Text style={s.galeriSayac}>{galeriIdx + 1} / {gorseller.length}</Text>
          </View>
        </Modal>
      </ScrollView>
    );
  }

  /* TÜM SETLER */
  function TumSetlerEkrani() {
    if (!vitrin) return null;
    const liste = vitrin.kampanyalar.filter((k) => k.kategori === tumKategori);
    const CARD_W = (W - 16 * 2 - 10) / 2;

    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={s.ssub}>
          {tumKategori === "sakayik" ? "🌸 Tüm şakayık setlerimiz" : "🌹 Tüm gül setlerimiz"}
        </Text>
        <View style={s.gridWrap}>
          {liste.map((k) => (
            <TouchableOpacity
              key={k.id}
              style={[s.gridKart, { width: CARD_W }]}
              onPress={() => { setGaleriIdx(0); setKampAktif(k); setPrevEkran("tum_setler"); setEkran("kamp_detay"); }}
              activeOpacity={0.88}
            >
              <View style={[s.gridImg, { width: CARD_W, height: CARD_W * 1.1 }]}>
                <Image source={{ uri: k.gorselUrl }} style={[StyleSheet.absoluteFillObject, { borderRadius: 14 }]} resizeMode="cover" />
                <View style={s.gridOverlay} />
                <View style={s.gridGorselSayac}>
                  <Feather name="image" size={10} color="rgba(255,255,255,0.8)" />
                  <Text style={s.gridGorselSayacTxt}>{k.gorseller.length}</Text>
                </View>
              </View>
              <View style={{ padding: 8 }}>
                <Text style={s.gridNm} numberOfLines={2}>{k.baslik}</Text>
                <Text style={s.gridAlt} numberOfLines={1}>{k.alt}</Text>
                <Text style={s.gridFiy}>{k.fiyat} ₺</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  /* ─ FORM ADIM: MÜŞTERİ ─ */
  function MusteriFormu() {
    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Temel Bilgiler</Text>
        <Text style={s.ssub}>Tüm alanlar zorunludur</Text>
        <View style={s.kart}>
          <View style={s.fRow}><Text style={s.fLbl}>Gelin adı</Text><TextInput style={s.fInp} value={S.gelin} onChangeText={(v) => upd({ gelin: v })} placeholder="Ad Soyad" placeholderTextColor={C.textTertiary} /></View>
          <View style={s.fRow}><Text style={s.fLbl}>Damat adı</Text><TextInput style={s.fInp} value={S.damat} onChangeText={(v) => upd({ damat: v })} placeholder="Ad Soyad" placeholderTextColor={C.textTertiary} /></View>
          <View style={s.fRow}><Text style={s.fLbl}>Program tarihi</Text><TextInput style={s.fInp} value={S.programTarihi} onChangeText={(v) => upd({ programTarihi: v })} placeholder="GG.AA.YYYY" placeholderTextColor={C.textTertiary} keyboardType="numbers-and-punctuation" /></View>
          <View style={[s.fRow, { borderBottomWidth: 0 }]}><Text style={s.fLbl}>Telefon No</Text><TextInput style={s.fInp} value={S.tel} onChangeText={(v) => upd({ tel: v.replace(/[^0-9]/g, "").slice(0, 11) })} placeholder="05XX XXX XX XX" placeholderTextColor={C.textTertiary} keyboardType="phone-pad" maxLength={11} /></View>
        </View>
        <BtnRow onGeri={geri} onIleri={() => {
          if (!S.gelin.trim()) { Alert.alert("Eksik", "Gelin adını girin"); return; }
          if (!S.damat.trim()) { Alert.alert("Eksik", "Damat adını girin"); return; }
          if (!S.programTarihi) { Alert.alert("Eksik", "Program tarihini girin"); return; }
          if (S.tel.length !== 11) { Alert.alert("Eksik", "Telefon 11 hane olmalıdır"); return; }
          ileri();
        }} />
      </View>
    );
  }

  /* ─ FORM ADIM: ÇİÇEK ─ */
  function CicekFormu() {
    const locked = (alan: string) => S.kilitli.includes(alan);
    const adetOpts = S.aranjanTipi === "kutu" ? ADET_KUTU : ADET_BUKET;
    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Çiçeğini Oluştur!</Text>
        <Text style={s.ssub}>Aranjman tipini, çiçek türünü ve adedini seçin</Text>
        <Text style={s.secLbl}>Aranjman Tipi</Text>
        <View style={s.grid2}>
          {[{ id: "buket" as const, imgSrc: require("../../assets/images/icon-buket.png"), nm: "El Buketi", desc: "Klasik sargı", bg: "#FFF0F5" }, { id: "kutu" as const, imgSrc: require("../../assets/images/icon-kutu.png"), nm: "Kutu Aranjman", desc: "Özel kutu içinde", bg: "#F0F5FF" }].map((a) => {
            const sel = S.aranjanTipi === a.id; const lock = locked("aranjanTipi");
            return (
              <TouchableOpacity key={a.id} style={[s.gCard, sel && s.gCardOn, { flex: 1, opacity: lock ? 0.6 : 1 }]} onPress={() => { if (!lock) upd({ aranjanTipi: a.id, cicekAdet: null, useKendin: false, buketModeli: null, cicekTur: null }); }} activeOpacity={0.8}>
                <View style={[s.gCardImg, { backgroundColor: a.bg }]}><Image source={a.imgSrc} style={{ width: 52, height: 52 }} resizeMode="contain" /></View>
                <View style={{ padding: 10 }}><Text style={s.gCardNm}>{a.nm}</Text><Text style={s.gCardSub}>{a.desc}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
        {S.aranjanTipi && (
          <>
            <Text style={s.secLbl}>Çiçek Adedi</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: "row", gap: 10, paddingBottom: 4 }}>
                {adetOpts.map((a) => {
                  const sel = !S.useKendin && S.cicekAdet === a.adet; const lock = locked("cicekAdet");
                  return (
                    <TouchableOpacity key={a.adet} style={[s.adetCard, sel && s.adetCardOn, lock && { opacity: 0.5 }]} onPress={() => { if (!lock) upd({ cicekAdet: a.adet, useKendin: false }); }} activeOpacity={0.8}>
                      <View style={s.adetImg}>
                        <Image source={{ uri: a.url }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                        {sel && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}
                      </View>
                      <View style={{ padding: 8 }}><Text style={[s.adetNum, sel && { color: C.tint }]}>{a.adet} adet</Text><Text style={s.adetSub}>{a.desc}</Text></View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
            {!locked("cicekAdet") && (
              <TouchableOpacity style={[s.kendinBar, S.useKendin && s.kendinBarOn]} onPress={() => upd({ useKendin: !S.useKendin, cicekAdet: S.useKendin ? null : null })} activeOpacity={0.8}>
                <View style={{ flex: 1 }}><Text style={s.kendinBarTxt}>Farklı adet girmek istiyorum</Text><Text style={s.kendinBarSub}>Kendin belirle</Text></View>
                <Feather name={S.useKendin ? "chevron-up" : "chevron-down"} size={16} color={S.useKendin ? C.tint : C.textTertiary} />
              </TouchableOpacity>
            )}
            {S.useKendin && (
              <View style={s.kendinCtrl}>
                <TouchableOpacity style={s.ctrlBtn} onPress={() => upd({ kendinAdet: Math.max(21, S.kendinAdet - 1) })}><Text style={s.ctrlBtnTxt}>−</Text></TouchableOpacity>
                <Text style={s.ctrlVal}>{S.kendinAdet}</Text>
                <TouchableOpacity style={s.ctrlBtn} onPress={() => upd({ kendinAdet: S.kendinAdet + 1 })}><Text style={s.ctrlBtnTxt}>+</Text></TouchableOpacity>
              </View>
            )}
            <Text style={[s.secLbl, { marginTop: 10 }]}>Çiçek Türü</Text>
            <View style={s.turGrid}>
              {vitrin?.cicekTurleri.map((t) => {
                const sel = S.cicekTur === t.id; const lock = locked("cicekTur") || !t.aktif;
                return (
                  <TouchableOpacity key={t.id} style={[s.turBtn, sel && s.turBtnOn, lock && { opacity: 0.4 }]} onPress={() => {
                    if (lock) return;
                    upd({ cicekTur: t.id });
                    const modeller = (vitrin?.buketModeller || []).filter((b) => b.tur === t.id && (!S.aranjanTipi || b.tip === S.aranjanTipi));
                    setPopup({ title: "Buketinizi Seçin", items: modeller.map(m => ({ id: m.id, nm: m.nm, gorselUrl: m.gorselUrl })), onSec: (id) => upd({ buketModeli: id }) });
                  }} activeOpacity={0.8}>
                    <Text style={{ fontSize: 28, marginBottom: 6 }}>{t.emoji}</Text>
                    <Text style={s.turNm}>{t.nm}</Text>
                    {!t.aktif && <Text style={s.turSev}>Yakında</Text>}
                    {sel && S.buketModeli && <Text style={s.turSev2}>{vitrin?.buketModeller.find(b => b.id === S.buketModeli)?.nm || ""}</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
        <BtnRow onGeri={geri} onIleri={() => {
          if (!S.aranjanTipi) { Alert.alert("Eksik", "Aranjman tipini seçin"); return; }
          if (!S.useKendin && !S.cicekAdet) { Alert.alert("Eksik", "Çiçek adedini seçin"); return; }
          if (!S.cicekTur) { Alert.alert("Eksik", "Çiçek türünü seçin"); return; }
          ileri();
        }} />
      </View>
    );
  }

  /* ─ FORM ADIM: AMBALAJ ─ */
  function AmbalajFormu() {
    const bm = vitrin?.buketModeller.find((b) => b.id === S.buketModeli);
    return (
      <View style={s.formWrap}>
        {bm && (
          <View style={{ height: 160, backgroundColor: "#111", marginBottom: 16, marginHorizontal: -16, borderRadius: 0, overflow: "hidden" }}>
            <Image source={{ uri: bm.gorselUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFillObject, { backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end", padding: 14 }]}>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_600SemiBold" }}>Seçilen Buket</Text>
              <Text style={{ fontSize: 16, color: "#fff", fontFamily: "Inter_700Bold" }}>{bm.nm}</Text>
            </View>
          </View>
        )}
        <Text style={s.stitle}>Çiçek Üzeri Yazıları Belirle!</Text>
        <Text style={s.secLbl}>Çiçek Yazı Alanı</Text>
        <View style={s.grid3}>
          {vitrin?.yazialani.map((y) => {
            const sel = S.yazialani === y.id;
            return (
              <TouchableOpacity key={y.id} style={[s.yaziCard, sel && s.yaziCardOn, { flex: 1 }]} onPress={() => { upd({ yazialani: y.id, seritYazisi: y.id !== "kagit_pleksi_serit" ? null : S.seritYazisi }); }} activeOpacity={0.8}>
                <View style={s.yaziImg}>
                  {y.gorselUrl ? <Image source={{ uri: y.gorselUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" /> : null}
                  {sel && <View style={s.yaziChk}><Feather name="check" size={9} color="#fff" /></View>}
                </View>
                <Text style={s.yaziNm}>{y.nm}</Text>
                {y.fiyatEtiketi ? <Text style={s.yaziFiy}>{y.fiyatEtiketi}</Text> : null}
              </TouchableOpacity>
            );
          })}
        </View>
        {S.yazialani === "kagit_pleksi_serit" && (
          <>
            <Text style={s.secLbl}>Şerit Yazısını Seçin</Text>
            {vitrin?.seritYazilari.map((y) => (
              <TouchableOpacity key={y} style={[s.seritOpt, S.seritYazisi === y && s.seritOptOn]} onPress={() => upd({ seritYazisi: y })} activeOpacity={0.8}>
                <Text style={[s.seritTxt, S.seritYazisi === y && { color: C.tint }]}>{y}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}
        <BtnRow onGeri={geri} onIleri={() => {
          if (!S.yazialani) { Alert.alert("Eksik", "Yazı alanını seçin"); return; }
          if (S.yazialani === "kagit_pleksi_serit" && !S.seritYazisi) { Alert.alert("Eksik", "Şerit yazısını seçin"); return; }
          ileri();
        }} />
      </View>
    );
  }

  /* ─ FORM ADIM: ANNE & KAHVE ─ */
  function AnneKahveFormu() {
    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Anne Gülleri ve Kahve Yanını Seç!</Text>
        <Text style={s.ssub}>İlk 2 anne gülü ve 1 kahve yanı ücretsizdir</Text>
        <Text style={s.secLbl}>Anne Gülü Modeli</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
          <View style={{ flexDirection: "row", gap: 10, paddingBottom: 4 }}>
            {vitrin?.anneModeller.map((m) => {
              const sel = S.anneModel === m.id;
              return (
                <TouchableOpacity key={m.id} style={[s.extraCard, sel && s.extraCardOn]} onPress={() => upd({ anneModel: m.id })} activeOpacity={0.8}>
                  <View style={s.extraImg}>
                    <Image source={{ uri: m.gorselUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                    {sel && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}
                  </View>
                  <View style={{ padding: 7 }}><Text style={s.extraNm}>{m.nm}</Text></View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
        <View style={s.kart}>
          <View style={[s.fRow, { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter_500Medium", fontSize: 14, color: C.text }}>Anne Gülü Adedi</Text>
              {S.anneAdet > 2 && <Text style={{ fontSize: 12, color: C.tint, fontFamily: "Inter_500Medium", marginTop: 2 }}>{S.anneAdet - 2} ekstra · ek ücret</Text>}
            </View>
            <View style={s.sayac}>
              <TouchableOpacity style={s.sayacBtn} onPress={() => upd({ anneAdet: Math.max(0, S.anneAdet - 1) })}><Text style={s.sayacBtnTxt}>−</Text></TouchableOpacity>
              <Text style={s.sayacVal}>{S.anneAdet}</Text>
              <TouchableOpacity style={s.sayacBtn} onPress={() => upd({ anneAdet: S.anneAdet + 1 })}><Text style={s.sayacBtnTxt}>+</Text></TouchableOpacity>
            </View>
          </View>
        </View>
        <Text style={s.secLbl}>Kahve Yanı Modeli</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
          <View style={{ flexDirection: "row", gap: 10, paddingBottom: 4 }}>
            {vitrin?.kahveModeller.map((m) => {
              const sel = S.kahveModel === m.id;
              return (
                <TouchableOpacity key={m.id} style={[s.extraCard, sel && s.extraCardOn]} onPress={() => upd({ kahveModel: m.id })} activeOpacity={0.8}>
                  <View style={s.extraImg}>
                    <Image source={{ uri: m.gorselUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                    {sel && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}
                  </View>
                  <View style={{ padding: 7 }}><Text style={s.extraNm}>{m.nm}</Text></View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
        <View style={s.kart}>
          <View style={[s.fRow, { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter_500Medium", fontSize: 14, color: C.text }}>Kahve Yanı Adedi</Text>
              {S.kahveAdet > 1 && <Text style={{ fontSize: 12, color: C.tint, fontFamily: "Inter_500Medium", marginTop: 2 }}>{S.kahveAdet - 1} ekstra · ek ücret</Text>}
            </View>
            <View style={s.sayac}>
              <TouchableOpacity style={s.sayacBtn} onPress={() => upd({ kahveAdet: Math.max(0, S.kahveAdet - 1) })}><Text style={s.sayacBtnTxt}>−</Text></TouchableOpacity>
              <Text style={s.sayacVal}>{S.kahveAdet}</Text>
              <TouchableOpacity style={s.sayacBtn} onPress={() => upd({ kahveAdet: S.kahveAdet + 1 })}><Text style={s.sayacBtnTxt}>+</Text></TouchableOpacity>
            </View>
          </View>
        </View>
        <BtnRow onGeri={geri} onIleri={() => {
          if (!S.anneModel) { Alert.alert("Eksik", "Anne gülü modeli seçin"); return; }
          if (!S.kahveModel) { Alert.alert("Eksik", "Kahve yanı modeli seçin"); return; }
          ileri();
        }} />
      </View>
    );
  }

  /* ─ FORM ADIM: SANDIK & ÇİKOLATA ─ */
  function SandikCikFormu() {
    const locked = (alan: string) => S.kilitli.includes(alan);
    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Sandık ve Çikolatanı Seç!</Text>
        <Text style={s.ssub}>Sandık, süsleme ve çikolata tercihlerinizi yapın</Text>
        <Text style={s.secLbl}>Sandık Modeli</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
          <View style={{ flexDirection: "row", gap: 10, paddingBottom: 4 }}>
            {vitrin?.sandiklar.map((sd) => {
              const sel = S.sandikModel === sd.id; const lock = locked("sandikModel");
              return (
                <TouchableOpacity key={sd.id} style={[s.sandikCard, sel && s.sandikCardOn, { opacity: lock ? 0.5 : 1 }]} onPress={() => { if (!lock) { const otoRenk: "gold" | "gumus" | null = sd.id === "gold" ? "gold" : sd.id === "gumus" ? "gumus" : null; upd({ sandikModel: sd.id, ozelSandikId: null, ...(otoRenk ? { cikolataRenk: otoRenk } : {}) }); } }} activeOpacity={0.8}>
                  <View style={[s.sandikImg, { backgroundColor: sd.renkHex + "22" }]}>
                    <Image source={{ uri: sd.gorselUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                    {sel && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}
                  </View>
                  <Text style={s.sandikNm}>{sd.nm}</Text>
                  <Text style={s.sandikFiy}>{sd.fiyatEtiketi}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={[s.sandikCard, S.ozelSandikId && s.sandikCardOn]} onPress={() => setPopup({ title: "Özel Sandık Seçin", items: vitrin?.ozelSandiklar || [], onSec: (id) => upd({ sandikModel: null, ozelSandikId: id }) })} activeOpacity={0.8}>
              <View style={[s.sandikImg, { backgroundColor: "#F5F5F7", alignItems: "center", justifyContent: "center" }]}>
                <Text style={{ fontSize: 22 }}>◇</Text>
                {S.ozelSandikId && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}
              </View>
              <Text style={s.sandikNm}>Özel Sandıklar</Text>
              <Text style={s.sandikFiy}>Tıkla</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        <Text style={s.secLbl}>Sandık Süslemesi</Text>
        <View style={s.grid2}>
          {[{ id: "bize", ic: "✨", nm: "Bize Bırak!", sub: "Buketine uygun süsleme", bg: "#F0FFF5" }, { id: "sec", ic: "🎁", nm: "Model Seç", sub: S.suslemeSec ? (vitrin?.suslemeler.find(su => su.id === S.suslemeSec)?.nm || "Seçildi") : "Fotoğraflı modeller", bg: "#F5F0FF" }].map((opt) => {
            const sel = S.susleme === opt.id;
            return (
              <TouchableOpacity key={opt.id} style={[s.gCard, sel && s.gCardOn, { flex: 1 }]} onPress={() => { if (opt.id === "bize") { upd({ susleme: "bize", suslemeSec: null }); } else { upd({ susleme: "sec" }); setPopup({ title: "Süsleme Seçin", items: vitrin?.suslemeler || [], onSec: (id) => upd({ suslemeSec: id }) }); } }} activeOpacity={0.8}>
                <View style={[s.gCardImg, { backgroundColor: opt.bg }]}><Text style={{ fontSize: 28 }}>{opt.ic}</Text></View>
                <View style={{ padding: 10 }}><Text style={s.gCardNm}>{opt.nm}</Text><Text style={s.gCardSub}>{opt.sub}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={s.notB}><Text style={s.notBTxt}>📌 Drajeler stok durumuna göre değişebilir.</Text></View>
        <Text style={s.secLbl}>Çikolata Rengi</Text>
        <View style={s.grid2}>
          {[{ id: "gold" as const, nm: "Gold Çikolata", ic: "✦", bg: ["#C9A84C", "#E8D090"] }, { id: "gumus" as const, nm: "Gümüş Çikolata", ic: "◆", bg: ["#9E9E9E", "#D4D4D4"] }].map((cr) => {
            const sel = S.cikolataRenk === cr.id;
            return (
              <TouchableOpacity key={cr.id} style={[s.gCard, sel && s.gCardOn, { flex: 1 }]} onPress={() => {
                if (!S.ozelSandikId && S.sandikModel) {
                  const sandikRenk = S.sandikModel === "gold" ? "gold" : S.sandikModel === "gumus" ? "gumus" : null;
                  if (sandikRenk && sandikRenk !== cr.id) {
                    Alert.alert("Uyumsuz Seçim", "Sandık rengiyle uyumsuz seçim yaptınız");
                    return;
                  }
                }
                upd({ cikolataRenk: cr.id });
              }} activeOpacity={0.8}>
                <View style={[s.gCardImg, { backgroundColor: cr.bg[0] }]}><Text style={{ fontSize: 28, color: "#fff" }}>{cr.ic}</Text>{sel && <View style={s.chkBadge}><Feather name="check" size={10} color="#fff" /></View>}</View>
                <View style={{ padding: 10 }}><Text style={s.gCardNm}>{cr.nm}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={s.secLbl}>Çikolata Tasarımı</Text>
        <View style={s.grid2}>
          {[{ id: "bize", ic: "✨", nm: "Bize Bırakın", sub: "Konsepte uygun tasarlayalım", bg: "#FFF8F0" }, { id: "sec", ic: "🎨", nm: "Model Seç", sub: S.cikolataDesignId ? (vitrin?.cikDesign.find(d => d.id === S.cikolataDesignId)?.nm || "Seçildi") : "Tasarım seçenekleri", bg: "#F5F0FF" }].map((opt) => {
            const sel = S.cikolataDesign === opt.id;
            return (
              <TouchableOpacity key={opt.id} style={[s.gCard, sel && s.gCardOn, { flex: 1 }]} onPress={() => { if (opt.id === "bize") { upd({ cikolataDesign: "bize", cikolataDesignId: null }); } else { upd({ cikolataDesign: "sec" }); setPopup({ title: "Çikolata Tasarımı Seçin", items: vitrin?.cikDesign || [], onSec: (id) => upd({ cikolataDesignId: id }) }); } }} activeOpacity={0.8}>
                <View style={[s.gCardImg, { backgroundColor: opt.bg }]}><Text style={{ fontSize: 28 }}>{opt.ic}</Text></View>
                <View style={{ padding: 10 }}><Text style={s.gCardNm}>{opt.nm}</Text><Text style={s.gCardSub}>{opt.sub}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={[s.toggleBar, S.kendinCik && s.toggleBarOn]} onPress={() => upd({ kendinCik: !S.kendinCik })} activeOpacity={0.8}>
          <View style={{ flex: 1 }}><Text style={s.toggleTxt}>Kendi görselimi göndereceğim</Text></View>
          <Feather name={S.kendinCik ? "check-circle" : "circle"} size={18} color={S.kendinCik ? C.tint : C.textTertiary} />
        </TouchableOpacity>
        {S.kendinCik && (
          <View style={[s.kart, { marginTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopWidth: 0, padding: 14, gap: 12 }]}>
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#F5F5F7", borderRadius: 12, padding: 14 }}
              onPress={async () => {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (status !== "granted") { Alert.alert("İzin Gerekli", "Fotoğraf seçmek için galeri iznine ihtiyaç var."); return; }
                const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
                if (!res.canceled && res.assets[0]) { upd({ kendinCikGorsel: res.assets[0].uri }); }
              }}
              activeOpacity={0.8}
            >
              {S.kendinCikGorsel ? (
                <Image source={{ uri: S.kendinCikGorsel }} style={{ width: 56, height: 56, borderRadius: 10 }} resizeMode="cover" />
              ) : (
                <View style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: "#E0E0E0", alignItems: "center", justifyContent: "center" }}>
                  <Feather name="camera" size={24} color={C.textTertiary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text }}>{S.kendinCikGorsel ? "Fotoğraf Seçildi" : "Fotoğraf Seç"}</Text>
                <Text style={{ fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, marginTop: 2 }}>{S.kendinCikGorsel ? "Değiştirmek için dokunun" : "Galeriden görsel seçin"}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={C.textTertiary} />
            </TouchableOpacity>
            <TextInput
              style={[s.fInp, { textAlign: "left", fontSize: 13, borderWidth: 1, borderColor: "#E0E0E0", borderRadius: 10, padding: 12, minHeight: 64 }]}
              value={S.musteriNotu}
              onChangeText={(v) => upd({ musteriNotu: v })}
              placeholder="Görsel hakkında açıklama ekleyin... (isteğe bağlı)"
              placeholderTextColor={C.textTertiary}
              multiline
              numberOfLines={2}
            />
          </View>
        )}
        <Text style={s.secLbl}>Çikolata Adedi</Text>
        <View style={[s.kart, { paddingVertical: 8 }]}>
          <View style={{ alignItems: "center", paddingVertical: 12 }}>
            <Text style={{ fontFamily: "Inter_700Bold", fontSize: 42, color: C.tint, letterSpacing: -1 }}>{S.cikolataAdet}</Text>
            <Text style={{ fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, marginTop: 2 }}>adet (16'nın katları)</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingBottom: 14 }}>
            <TouchableOpacity style={[s.sayacBtn, { flex: 1, borderRadius: 14, height: 48, backgroundColor: "#f5f5f7" }]} onPress={() => upd({ cikolataAdet: Math.max(80, S.cikolataAdet - 16) })}><Text style={[s.sayacBtnTxt, { fontSize: 20 }]}>−</Text></TouchableOpacity>
            <TouchableOpacity style={[s.sayacBtn, { flex: 1, borderRadius: 14, height: 48, backgroundColor: C.tint + "14" }]} onPress={() => upd({ cikolataAdet: Math.min(160, S.cikolataAdet + 16) })}><Text style={[s.sayacBtnTxt, { fontSize: 20, color: C.tint }]}>+</Text></TouchableOpacity>
          </View>
        </View>
        <Text style={s.secLbl}>Draje</Text>
        <Text style={{ fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary, marginTop: -6, marginBottom: 8 }}>Draje sandık ve buketinize özel seçilecektir.</Text>
        <View style={s.grid2}>
          {[{ v: true, ic: "🍬", nm: "Draje istiyorum" }, { v: false, ic: "➕", nm: "+16 çikolata istiyorum" }].map((d) => {
            const sel = S.draje === d.v;
            return (
              <TouchableOpacity key={String(d.v)} style={[s.gCard, sel && s.gCardOn, { flex: 1 }]} onPress={() => upd({ draje: d.v })} activeOpacity={0.8}>
                <View style={[s.gCardImg, { backgroundColor: "#F5F5F7" }]}><Text style={{ fontSize: 28 }}>{d.ic}</Text></View>
                <View style={{ padding: 10 }}><Text style={s.gCardNm}>{d.nm}</Text></View>
              </TouchableOpacity>
            );
          })}
        </View>
        <BtnRow onGeri={geri} onIleri={() => {
          if (!S.sandikModel && !S.ozelSandikId) { Alert.alert("Eksik", "Sandık seçin"); return; }
          if (!S.cikolataRenk) { Alert.alert("Eksik", "Çikolata rengini seçin"); return; }
          ileri();
        }} />
      </View>
    );
  }

  /* ─ FORM ADIM: TARİH ─ */
  function TarihFormu() {
    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Tarih Bilgileri</Text>
        <Text style={s.ssub}>Teslim tarihi program tarihinden 1-2 gün önce olmalıdır</Text>
        <View style={s.kart}>
          <View style={s.fRow}><Text style={s.fLbl}>Program Tarihi</Text><TextInput style={s.fInp} value={S.programTarihi} onChangeText={(v) => upd({ programTarihi: v })} placeholder="GG.AA.YYYY" placeholderTextColor={C.textTertiary} keyboardType="numbers-and-punctuation" /></View>
          <View style={[s.fRow, { borderBottomWidth: 0 }]}><Text style={s.fLbl}>Teslim Tarihi</Text><TextInput style={s.fInp} value={S.teslimTarihi} onChangeText={(v) => upd({ teslimTarihi: v })} placeholder="GG.AA.YYYY" placeholderTextColor={C.textTertiary} keyboardType="numbers-and-punctuation" /></View>
        </View>
        <View style={s.infoB}><Feather name="info" size={14} color="#0057b8" /><Text style={s.infoBTxt}>Siparişin zamanında hazırlanabilmesi için teslim tarihini en az 3 gün öncesinden belirlemenizi öneririz.</Text></View>
        <BtnRow onGeri={geri} onIleri={() => { if (!S.teslimTarihi) { Alert.alert("Eksik", "Teslim tarihini girin"); return; } ileri(); }} />
      </View>
    );
  }

  /* ─ FORM ADIM: ÖZET ─ */
  function OzetFormu() {
    const bm = vitrin?.buketModeller.find((b) => b.id === S.buketModeli);
    const ya = vitrin?.yazialani.find((y) => y.id === S.yazialani);
    const am = vitrin?.anneModeller.find((a) => a.id === S.anneModel);
    const km = vitrin?.kahveModeller.find((k) => k.id === S.kahveModel);
    const su = vitrin?.suslemeler.find((s) => s.id === S.suslemeSec);
    const sd = vitrin?.sandiklar.find((s) => s.id === S.sandikModel);
    const os = vitrin?.ozelSandiklar.find((s) => s.id === S.ozelSandikId);
    const cd = vitrin?.cikDesign.find((d) => d.id === S.cikolataDesignId);
    const ct = vitrin?.cicekTurleri.find((t) => t.id === S.cicekTur);
    const gorselRef = (sd || os) ? (sd?.gorselUrl || os?.gorselUrl) : null;
    const gorseller = [bm && { url: bm.gorselUrl, lbl: "Buket" }, gorselRef && { url: gorselRef, lbl: "Sandık" }, cd && { url: cd.gorselUrl, lbl: "Çikolata Tasarımı" }].filter(Boolean) as { url: string; lbl: string }[];

    const rows: { k: string; v: string }[] = [
      { k: "Müşteri", v: `${S.gelin} & ${S.damat}` },
      { k: "Telefon", v: S.tel },
      S.programTarihi ? { k: "Program", v: fmtDate(S.programTarihi) } : null,
      { k: "Teslim", v: fmtDate(S.teslimTarihi) },
      ct && (S.cicekAdet || S.useKendin) ? { k: "Çiçek", v: `${ct.nm} · ${S.useKendin ? S.kendinAdet : S.cicekAdet} adet · ${S.aranjanTipi === "buket" ? "El Buketi" : "Kutu"}` } : null,
      bm ? { k: "Buket Modeli", v: bm.nm } : null,
      ya ? { k: "Yazı Alanı", v: ya.nm + (ya.fiyatEtiketi ? ` (${ya.fiyatEtiketi})` : "") } : null,
      S.seritYazisi ? { k: "Şerit Yazısı", v: S.seritYazisi } : null,
      am ? { k: "Anne Gülü", v: `${am.nm} · ${S.anneAdet} adet` } : null,
      km ? { k: "Kahve Yanı", v: `${km.nm} · ${S.kahveAdet} adet` } : null,
      { k: "Sandık", v: os?.nm || sd?.nm || "—" },
      su ? { k: "Süsleme", v: su.nm } : S.susleme === "bize" ? { k: "Süsleme", v: "Bize bırakıldı" } : null,
      S.cikolataRenk ? { k: "Çikolata", v: `${S.cikolataRenk === "gold" ? "Gold" : "Gümüş"} · ${S.cikolataAdet} adet` } : null,
      cd ? { k: "Tasarım", v: cd.nm } : S.cikolataDesign === "bize" ? { k: "Tasarım", v: "Bize bırakıldı" } : null,
      S.cikolataAdet ? { k: "Draje", v: S.draje ? "Evet" : "Hayır" } : null,
    ].filter(Boolean) as { k: string; v: string }[];

    return (
      <View style={s.formWrap}>
        <Text style={s.stitle}>Sipariş Özeti</Text>
        <Text style={s.ssub}>Bilgilerinizi kontrol edin</Text>
        {gorseller.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {gorseller.map((g, i) => (
                <View key={i} style={{ alignItems: "center" }}>
                  <View style={{ width: 68, height: 68, borderRadius: 12, backgroundColor: C.backgroundSecondary, overflow: "hidden" }}>
                    {g.url ? <Image source={{ uri: g.url }} style={StyleSheet.absoluteFillObject} resizeMode="cover" /> : null}
                  </View>
                  <Text style={{ fontSize: 9, color: C.textTertiary, marginTop: 3 }}>{g.lbl}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
        <View style={s.kart}>
          {rows.map((r, i) => (
            <View key={i} style={[s.sumRow, i === rows.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={s.sumK}>{r.k}</Text>
              <Text style={s.sumV}>{r.v}</Text>
            </View>
          ))}
        </View>
        {kampAktif && (
          <View style={s.goldBox}>
            <Text style={s.goldBoxLbl}>Set Fiyatı</Text>
            <Text style={s.goldBoxVal}>{kampAktif.fiyat} ₺</Text>
          </View>
        )}
        <View style={s.kart}>
          <View style={[s.sumRow, { borderBottomWidth: 0 }]}>
            <Text style={s.sumK}>Opsiyonlar</Text>
            <Text style={s.sumV}>—</Text>
          </View>
        </View>
        <View style={s.goldBox}>
          <Text style={s.goldBoxLbl}>Toplam Ücret</Text>
          <Text style={s.goldBoxVal}>—</Text>
        </View>
        <Text style={s.secLbl}>Müşteri Notu</Text>
        <View style={s.kart}>
          <TextInput style={[s.fInp, { textAlign: "left", padding: 14, fontSize: 13 }]} value={S.musteriNotu} onChangeText={(v) => upd({ musteriNotu: v })} placeholder="Varsa belirtmek istediğiniz detayları yazınız." placeholderTextColor={C.textTertiary} multiline numberOfLines={3} />
        </View>
        <View style={s.btnRow}>
          <TouchableOpacity style={s.btnGeri} onPress={geri} activeOpacity={0.8}><Text style={s.btnGeriTxt}>← Geri</Text></TouchableOpacity>
          <TouchableOpacity style={[s.btnIleri, { backgroundColor: "#6B0013", flex: 2 }]} onPress={gonder} disabled={yukleniyor} activeOpacity={0.8}>
            {yukleniyor ? <ActivityIndicator color="#fff" /> : <Text style={s.btnIleriTxt}>✓ Siparişi Onayla</Text>}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  /* TAMAM EKRANI */
  function TamamEkrani() {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 30 }}>
        <Text style={{ fontSize: 64, marginBottom: 16 }}>🎉</Text>
        <Text style={{ fontFamily: "Inter_700Bold", fontSize: 24, color: C.text, letterSpacing: -0.6, textAlign: "center", marginBottom: 8 }}>Siparişiniz Alındı!</Text>
        <Text style={{ fontFamily: "Inter_400Regular", fontSize: 14, color: C.textSecondary, textAlign: "center", lineHeight: 22, marginBottom: 24 }}>Siparişiniz başarıyla oluşturulmuştur.</Text>
        <View style={s.goldBox}>
          <Text style={s.goldBoxLbl}>Sipariş Numaranız</Text>
          <Text style={[s.goldBoxVal, { fontSize: 22 }]}>{sipNo}</Text>
        </View>
        <View style={s.infoB}><Text style={s.infoBTxt}>Sipariş durumunuz ile ilgili sizinle iletişime geçilecektir.</Text></View>
        <TouchableOpacity style={[s.btnIleri, { marginTop: 16, paddingHorizontal: 32 }]} onPress={() => { setS({ ...INIT_S }); setKampAktif(null); setEkran("anasayfa"); }} activeOpacity={0.8}>
          <Text style={s.btnIleriTxt}>Yeni Sipariş Ver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ADIM RENDERERI */
  function FormAdim() {
    const adim = adimlar[adimIdx];
    if (adim === "Müşteri") return <MusteriFormu />;
    if (adim === "Çiçeğini Oluştur") return <CicekFormu />;
    if (adim === "Ambalajını Seç") return <AmbalajFormu />;
    if (adim === "Anne & Kahve") return <AnneKahveFormu />;
    if (adim === "Sandık ve Çikolata" || adim === "Sandık & Çikolata") return <SandikCikFormu />;
    if (adim === "Tarih") return <TarihFormu />;
    if (adim === "Özet") return <OzetFormu />;
    return null;
  }

  const paddingBottom = insets.bottom + 12;

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      {/* TOPBAR */}
      {ekran !== "tamam" && (
        <View style={s.topbar}>
          {showBack ? (
            <TouchableOpacity style={s.topbarBtn} onPress={geri}><Feather name="x" size={18} color={C.textSecondary} /></TouchableOpacity>
          ) : (
            <TouchableOpacity style={s.topbarBtn} onPress={() => router.back()}><Feather name="x" size={18} color={C.textSecondary} /></TouchableOpacity>
          )}
          <Text style={s.topbarTitle}>{topbarTitle()}</Text>
          <View style={{ width: 34 }} />
        </View>
      )}

      <ProgresBar />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={scrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom }}>
          {ekran === "anasayfa" && <AnaSayfa />}
          {ekran === "kiz_isteme" && <KizIstemeEkrani />}
          {ekran === "tum_setler" && <TumSetlerEkrani />}
          {ekran === "kamp_detay" && <KampDetayEkrani />}
          {ekran === "form" && <FormAdim />}
          {ekran === "tamam" && <TamamEkrani />}
        </ScrollView>
      </KeyboardAvoidingView>

      <PopupModal />
    </View>
  );
}

/* ─ YARDIMCI BİLEŞEN: GERİ / İLERİ BUTONLARI ─ */
function BtnRow({ onGeri, onIleri }: { onGeri: () => void; onIleri: () => void }) {
  return (
    <View style={s.btnRow}>
      <TouchableOpacity style={s.btnGeri} onPress={onGeri} activeOpacity={0.8}><Text style={s.btnGeriTxt}>← Geri</Text></TouchableOpacity>
      <TouchableOpacity style={s.btnIleri} onPress={onIleri} activeOpacity={0.8}><Text style={s.btnIleriTxt}>Devam Et →</Text></TouchableOpacity>
    </View>
  );
}

/* ══════════ STİLLER ══════════ */
const BORDO = "#6B0013";

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF5F0" },
  topbar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "rgba(250,245,240,0.95)", borderBottomWidth: 0.5, borderBottomColor: C.borderLight },
  topbarBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.backgroundSecondary, alignItems: "center", justifyContent: "center" },
  topbarTitle: { flex: 1, textAlign: "center", fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.text, letterSpacing: -0.3 },
  progWrap: { backgroundColor: "rgba(250,245,240,0.95)", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4, borderBottomWidth: 0.5, borderBottomColor: C.borderLight },
  progDots: { flexDirection: "row", alignItems: "center" },
  pLine: { flex: 1, height: 1.5, backgroundColor: C.border },
  pLineDone: { backgroundColor: BORDO },
  pdot: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  pdotDone: { backgroundColor: BORDO },
  pdotActive: { backgroundColor: "#111", shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  pdotPend: { backgroundColor: C.backgroundSecondary, borderWidth: 1.5, borderColor: C.border },
  pdotTxt: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: C.textTertiary },
  progLbl: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: C.textTertiary, textAlign: "center", paddingTop: 3, paddingBottom: 6, letterSpacing: 0.3 },

  anaHero: { padding: 28, paddingBottom: 8 },
  anaUst: { fontFamily: "Inter_700Bold", fontSize: 10, color: C.textTertiary, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 8 },
  anaBaslik: { fontFamily: "Inter_700Bold", fontSize: 32, color: C.text, letterSpacing: -0.8, lineHeight: 38, marginBottom: 8 },
  anaAlt: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.textSecondary, lineHeight: 20 },
  anaAlt2: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, textAlign: "center", padding: 20, lineHeight: 17 },
  katKart: { borderRadius: 22, overflow: "hidden", position: "relative" },
  katOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.35)" },
  katArrow: { position: "absolute", top: 18, right: 16, width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  katIcerik: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 22, paddingBottom: 18 },
  katNum: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.2)", marginBottom: 10 },
  katBaslik: { fontFamily: "Inter_700Bold", fontSize: 26, color: "#fff", letterSpacing: -0.6, lineHeight: 30, marginBottom: 8 },
  katSep: { width: "100%", height: 1, backgroundColor: "rgba(255,255,255,0.1)", marginBottom: 7 },
  katAlt: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 18 },

  kampKart: { borderRadius: 18, overflow: "hidden", height: 155, position: "relative", marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 4 },
  kampOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" },
  kampOk: { position: "absolute", top: 12, right: 12, width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  kampBody: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 13 },
  kampNm: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff", letterSpacing: -0.3, marginBottom: 2 },
  kampAlt: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 5 },
  kampFiy: { fontFamily: "Inter_700Bold", fontSize: 20, color: "#E8D9B0", letterSpacing: -0.5 },

  kendinKart: { borderRadius: 16, overflow: "hidden", backgroundColor: "#1C1C1E", marginBottom: 10 },
  kendinOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(13,13,13,0.75)" },
  kendinIc: { position: "relative", padding: 16 },
  kendinBadge: { flexDirection: "row", alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 100, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  kendinBadgeTxt: { fontFamily: "Inter_700Bold", fontSize: 10, color: "rgba(200,230,200,0.9)" },
  kendinTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff", marginBottom: 2 },
  kendinSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.5)" },
  kendinFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, paddingVertical: 11, backgroundColor: "rgba(0,0,0,0.2)" },
  kendinFiy: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#E8D9B0" },
  kendinCta: { backgroundColor: "#2d7a4f", borderRadius: 100, paddingHorizontal: 14, paddingVertical: 7 },
  kendinCtaTxt: { fontFamily: "Inter_700Bold", fontSize: 12, color: "#c8f0d8" },

  tekliKart: { backgroundColor: C.backgroundSecondary, borderWidth: 1, borderColor: C.border, borderRadius: 16, flexDirection: "row", alignItems: "center", padding: 12, gap: 12, marginBottom: 8 },
  tekliEmoji: { width: 52, height: 52, borderRadius: 13, backgroundColor: "#FAF5F0", alignItems: "center", justifyContent: "center" },
  tekliNm: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text },
  tekliDesc: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary, marginTop: 2 },
  tekliFiy: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: BORDO, marginTop: 4 },

  kdHdr: { backgroundColor: "#fff", borderRadius: 22, marginTop: -18, padding: 18 },
  kdBadge: { flexDirection: "row", alignSelf: "flex-start", backgroundColor: "#FFF0F2", borderRadius: 100, paddingHorizontal: 11, paddingVertical: 3, marginBottom: 8 },
  kdBadgeTxt: { fontFamily: "Inter_700Bold", fontSize: 11, color: BORDO },
  kdTitle: { fontFamily: "Inter_700Bold", fontSize: 21, color: C.text, letterSpacing: -0.5, lineHeight: 26, marginBottom: 5 },
  kdAlt: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textSecondary, lineHeight: 20, marginBottom: 12 },
  kdFiy: { fontFamily: "Inter_700Bold", fontSize: 26, color: BORDO, letterSpacing: -0.5 },
  kdFiyLbl: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 1 },
  kdBolum: { backgroundColor: "#fff", borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 14, marginHorizontal: 16, marginBottom: 10 },
  kdBolumTitle: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  kdBolumIc: { width: 22, height: 22, borderRadius: 6, backgroundColor: "#FFF0F2", alignItems: "center", justifyContent: "center" },
  kdMadde: { flexDirection: "row", alignItems: "flex-start", gap: 9, paddingVertical: 7, borderBottomWidth: 0.5, borderBottomColor: "#FAF5F0" },
  kdMaddeNo: { width: 18, height: 18, borderRadius: 9, backgroundColor: "#FAF5F0", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 },
  kdMaddeTxt: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.text, lineHeight: 20, flex: 1 },

  ctaBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingTop: 11, backgroundColor: "rgba(255,255,255,0.95)", borderTopWidth: 0.5, borderTopColor: C.borderLight },
  ctaFiy: { flex: 1 },
  ctaFiyVal: { fontFamily: "Inter_700Bold", fontSize: 20, color: BORDO, letterSpacing: -0.5 },
  ctaFiyLbl: { fontFamily: "Inter_400Regular", fontSize: 10, color: C.textTertiary, marginTop: 1 },
  ctaBtn: { flex: 2, backgroundColor: BORDO, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingVertical: 13 },
  ctaBtnTxt: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff" },

  formWrap: { padding: 16, paddingBottom: 40 },
  stitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: C.text, letterSpacing: -0.5, marginBottom: 4 },
  ssub: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.textSecondary, marginBottom: 18, lineHeight: 20 },
  secLbl: { fontFamily: "Inter_700Bold", fontSize: 10, color: C.textTertiary, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8, marginTop: 4 },
  kart: { backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: "hidden", marginBottom: 12 },
  fRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: C.borderLight, gap: 12 },
  fLbl: { fontFamily: "Inter_500Medium", fontSize: 14, color: C.textSecondary, minWidth: 110, flexShrink: 0 },
  fInp: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 15, color: C.text, textAlign: "right" },

  grid2: { flexDirection: "row", gap: 10, marginBottom: 12 },
  grid3: { flexDirection: "row", gap: 8, marginBottom: 12 },
  gCard: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 2, borderColor: "transparent", overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  gCardOn: { borderColor: BORDO, shadowColor: BORDO, shadowOpacity: 0.15, shadowRadius: 8 },
  gCardImg: { height: 90, alignItems: "center", justifyContent: "center" },
  gCardNm: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.text },
  gCardSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 2 },

  adetCard: { width: 100, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  adetCardOn: { borderColor: BORDO },
  adetImg: { width: "100%", height: 78, backgroundColor: C.backgroundSecondary, position: "relative" },
  adetNum: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.text },
  adetSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 1 },

  turGrid: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 12 },
  turBtn: { flex: 1, minWidth: 95, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 8, alignItems: "center", backgroundColor: "#fff", borderWidth: 2, borderColor: "transparent", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  turBtnOn: { borderColor: BORDO, shadowColor: BORDO, shadowOpacity: 0.15, shadowRadius: 8 },
  turNm: { fontFamily: "Inter_700Bold", fontSize: 11, color: C.text, textAlign: "center", lineHeight: 15 },
  turSev: { fontFamily: "Inter_400Regular", fontSize: 9, color: C.textTertiary, marginTop: 3 },
  turSev2: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: BORDO, marginTop: 3 },

  kendinBar: { backgroundColor: C.backgroundSecondary, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", marginTop: 8, borderWidth: 2, borderColor: "transparent", gap: 10 },
  kendinBarOn: { borderColor: BORDO, backgroundColor: "#FFF0F2" },
  kendinBarTxt: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.text },
  kendinBarSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 1 },
  kendinCtrl: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: "#fff", borderRadius: 12, marginTop: 6, borderWidth: 1, borderColor: C.border },
  ctrlBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.backgroundSecondary, alignItems: "center", justifyContent: "center" },
  ctrlBtnTxt: { fontSize: 20, color: C.text },
  ctrlVal: { fontFamily: "Inter_700Bold", fontSize: 22, color: BORDO, minWidth: 48, textAlign: "center", letterSpacing: -0.5 },

  kagitCard: { width: 56, height: 46, borderRadius: 8, borderWidth: 2, borderColor: "transparent" },
  kagitCardOn: { borderColor: BORDO },
  kagitNm: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: C.text, textAlign: "center", marginTop: 2 },

  yaziCard: { alignItems: "center", borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  yaziCardOn: { borderColor: BORDO },
  yaziImg: { width: "100%", height: 72, backgroundColor: C.backgroundSecondary, position: "relative" },
  yaziChk: { position: "absolute", top: 4, right: 4, width: 16, height: 16, borderRadius: 8, backgroundColor: BORDO, alignItems: "center", justifyContent: "center" },
  yaziNm: { fontFamily: "Inter_700Bold", fontSize: 9, color: C.text, textAlign: "center", padding: 4, lineHeight: 13 },
  yaziFiy: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: BORDO, paddingBottom: 4 },

  seritOpt: { padding: 11, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, backgroundColor: "#fff", marginBottom: 6 },
  seritOptOn: { borderColor: BORDO, backgroundColor: "#FFF0F2" },
  seritTxt: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.text },

  extraCard: { width: 88, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  extraCardOn: { borderColor: BORDO },
  extraImg: { width: 88, height: 70, backgroundColor: C.backgroundSecondary, position: "relative" },
  extraNm: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: C.text },

  sayac: { flexDirection: "row", alignItems: "center", gap: 12 },
  sayacBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.backgroundSecondary, alignItems: "center", justifyContent: "center" },
  sayacBtnTxt: { fontSize: 17, color: C.text },
  sayacVal: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.text, minWidth: 30, textAlign: "center" },

  sandikCard: { width: 96, borderRadius: 12, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: "#fff", alignItems: "center", paddingBottom: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  sandikCardOn: { borderColor: BORDO },
  sandikImg: { width: "100%", height: 76, position: "relative" },
  sandikNm: { fontFamily: "Inter_700Bold", fontSize: 11, color: C.text, textAlign: "center", marginTop: 6, marginHorizontal: 6, lineHeight: 15 },
  sandikFiy: { fontFamily: "Inter_600SemiBold", fontSize: 10, color: BORDO },

  toggleBar: { backgroundColor: C.backgroundSecondary, borderRadius: 12, padding: 11, flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6, borderWidth: 2, borderColor: "transparent" },
  toggleBarOn: { borderColor: BORDO, backgroundColor: "#FFF0F2" },
  toggleTxt: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.text },
  toggleSub: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 1 },

  chkBadge: { position: "absolute", top: 5, right: 5, width: 18, height: 18, borderRadius: 9, backgroundColor: BORDO, alignItems: "center", justifyContent: "center" },

  sumRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: C.borderLight, gap: 10 },
  sumK: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary, flexShrink: 0 },
  sumV: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.text, textAlign: "right", flex: 1 },

  goldBox: { backgroundColor: "#fff", borderWidth: 1, borderColor: "rgba(201,168,76,0.3)", borderRadius: 16, padding: 18, marginVertical: 12, position: "relative", overflow: "hidden" },
  goldBoxLbl: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: C.textTertiary, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 5, textAlign: "center" },
  goldBoxVal: { fontFamily: "Inter_700Bold", fontSize: 28, color: "#B45309", letterSpacing: -0.5, textAlign: "center" },

  infoB: { flexDirection: "row", gap: 8, backgroundColor: "rgba(0,122,255,0.05)", borderWidth: 1, borderColor: "rgba(0,122,255,0.15)", borderRadius: 12, padding: 12, marginBottom: 12, alignItems: "flex-start" },
  infoBTxt: { fontFamily: "Inter_400Regular", fontSize: 12, color: "#0057b8", lineHeight: 18, flex: 1 },
  notB: { backgroundColor: "#FFF8F0", borderRadius: 12, padding: 11, marginBottom: 12 },
  notBTxt: { fontFamily: "Inter_400Regular", fontSize: 12, color: "#B07030", lineHeight: 18 },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 20 },
  btnGeri: { flex: 1, paddingVertical: 14, backgroundColor: C.backgroundSecondary, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  btnGeriTxt: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.textSecondary },
  btnIleri: { flex: 2, paddingVertical: 14, backgroundColor: "#111", borderRadius: 16, alignItems: "center", justifyContent: "center" },
  btnIleriTxt: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },

  popupBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  popupBox: { backgroundColor: "#fff", borderRadius: 24, maxHeight: "82%", overflow: "hidden" },
  popupHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: "center", marginTop: 10, marginBottom: 2 },
  popupHdr: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: C.borderLight },
  popupTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text },
  popCard: { backgroundColor: C.backgroundSecondary, borderRadius: 12, overflow: "hidden" },
  popCardImg: { width: "100%", height: 90, backgroundColor: C.backgroundSecondary, position: "relative" },
  popCardNm: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.text },
  popCardFiy: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: BORDO, marginTop: 2 },

  // ─── GALERİ POPUP ───
  galModal: { flex: 1, backgroundColor: "#FAFAF8" },
  galHdr: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  galHdrTitle: { flex: 1, textAlign: "center", fontFamily: "Inter_700Bold", fontSize: 19, color: C.text, letterSpacing: -0.4 },
  galHdrX: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.backgroundSecondary, alignItems: "center", justifyContent: "center" },
  galHdrAlt: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, textAlign: "center", marginBottom: 14, marginTop: -6 },
  galKart: { borderRadius: 18, overflow: "hidden", position: "relative", backgroundColor: "#e0e0e0" },
  galKartBody: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 12, paddingTop: 48, backgroundColor: "rgba(0,0,0,0.52)" },
  galKartNm: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff", letterSpacing: -0.2, lineHeight: 18 },
  galFiyBadge: { alignSelf: "flex-start", backgroundColor: BORDO, borderRadius: 100, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 5 },
  galFiyTxt: { fontFamily: "Inter_700Bold", fontSize: 10, color: "#fff", letterSpacing: 0.2 },
  galKartTapHint: { position: "absolute", top: 10, right: 10 },
  galSecBtn: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: BORDO, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start", marginTop: 6 },
  galSecBtnTxt: { fontFamily: "Inter_700Bold", fontSize: 10, color: "#fff" },
  prevModal: { flex: 1, backgroundColor: "rgba(0,0,0,0.93)", justifyContent: "center" },
  prevKapat: { position: "absolute", right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", zIndex: 10 },
  prevImg: { width: "100%", aspectRatio: 0.85, maxHeight: "60%" as any },
  prevAlt: { padding: 24, gap: 8, alignItems: "center" },
  prevNm: { fontFamily: "Inter_700Bold", fontSize: 20, color: "#fff", letterSpacing: -0.4, textAlign: "center" },
  prevSecBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: BORDO, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, marginTop: 8 },
  prevSecBtnTxt: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },

  // ─── KIZ İSTEME — SEKSİYON BAŞLIKLARI ───
  secHdrRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 12 },
  secHdrSol: { flexDirection: "row", alignItems: "center", gap: 7 },
  secHdrEmoji: { fontSize: 18 },
  secHdrNm: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text, letterSpacing: -0.3 },
  secHdrLink: { flexDirection: "row", alignItems: "center", gap: 2 },
  secHdrLinkTxt: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.tint },

  // ─── YATAY KAYDIRMA KARTI ───
  hKart: { width: 168, height: 220, borderRadius: 16, overflow: "hidden", position: "relative", backgroundColor: "#111", marginRight: 4 },
  hKartOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.42)" },
  hKartBody: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 12 },
  hKartNm: { fontFamily: "Inter_700Bold", fontSize: 13, color: "#fff", lineHeight: 17, marginBottom: 3 },
  hKartAlt: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.6)", marginBottom: 5 },
  hKartFiyRow: { flexDirection: "row", alignItems: "center" },
  hKartFiy: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#E8D9B0" },

  // ─── TÜMÜNÜ GÖR KARTI ───
  hKartTum: { width: 132, height: 220, borderRadius: 16, overflow: "hidden", justifyContent: "center", alignItems: "center", marginRight: 4 },
  hKartTumIc: { padding: 16, alignItems: "center", gap: 16 },
  hKartTumLbl: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff", textAlign: "center", lineHeight: 20 },
  hKartTumBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.4)" },

  // ─── GALERİ ───
  galeriDots: { position: "absolute", bottom: 12, left: 0, right: 0, flexDirection: "row", justifyContent: "center", gap: 6 },
  galeriDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "rgba(255,255,255,0.4)" },
  galeriDotAktif: { backgroundColor: "#fff", width: 20 },
  galeriBuyut: { position: "absolute", top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.4)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  galeriModal: { flex: 1, backgroundColor: "#000", justifyContent: "center" },
  galeriKapat: { position: "absolute", top: 54, right: 20, zIndex: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  galeriSayac: { position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: "Inter_600SemiBold", fontSize: 13, color: "rgba(255,255,255,0.7)" },

  // ─── TÜM SETLER — GRID ───
  gridWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  gridKart: { backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  gridImg: { position: "relative", overflow: "hidden" },
  gridOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.18)", borderRadius: 14 },
  gridGorselSayac: { position: "absolute", top: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(0,0,0,0.45)", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 3 },
  gridGorselSayacTxt: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: "rgba(255,255,255,0.85)" },
  gridNm: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.text, letterSpacing: -0.2, lineHeight: 18 },
  gridAlt: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 2 },
  gridFiy: { fontFamily: "Inter_700Bold", fontSize: 15, color: BORDO, marginTop: 5 },
});
