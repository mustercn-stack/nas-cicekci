import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

const GIDER_KATEGORILER = ["Hammadde", "Kira", "Personel", "Kargo", "Pleksi", "Reklam", "Diğer"];

type Gider = {
  id: number;
  tarih: string;
  aciklama: string;
  tutar: string;
  kategori: string;
  notlar?: string;
};

type Ozet = {
  toplam_gelir: number;
  toplam_siparis: number;
  teslim_edilen: number;
  bekleyen: number;
  iptal_edilen: number;
  ortalama_siparis: number;
  aylik_ozet: { ay: string; gelir: number; siparis_sayisi: number }[];
};

type Ortak = { ad: string; oran: number };

function para(n: number) {
  return `₺${n.toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function ayFormat(ay: string) {
  const [yil, ay_] = ay.split("-");
  const aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  return `${aylar[parseInt(ay_) - 1]} ${yil}`;
}

export default function MuhasebeScreen() {
  const insets = useSafeAreaInsets();
  const [ozet, setOzet] = useState<Ozet | null>(null);
  const [giderler, setGiderler] = useState<Gider[]>([]);
  const [ortaklar, setOrtaklar] = useState<Ortak[]>([]);
  const [loading, setLoading] = useState(true);
  const [giderModal, setGiderModal] = useState(false);
  const [giderEkleniyor, setGiderEkleniyor] = useState(false);
  const [yeniGider, setYeniGider] = useState({
    tarih: new Date().toISOString().split("T")[0],
    aciklama: "",
    tutar: "",
    kategori: "Genel",
    notlar: "",
  });

  const fetch_ = useCallback(async () => {
    try {
      setLoading(true);
      const [ozetRes, giderRes, ayarRes] = await Promise.all([
        fetch(`https://${DOMAIN}/api/muhasebe/ozet`),
        fetch(`https://${DOMAIN}/api/giderler`),
        fetch(`https://${DOMAIN}/api/ayarlar`),
      ]);
      const [ozetData, giderData, ayarData] = await Promise.all([
        ozetRes.json(),
        giderRes.json(),
        ayarRes.json(),
      ]);
      setOzet(ozetData);
      setGiderler(Array.isArray(giderData) ? giderData : []);
      if (ayarData.ortaklar) {
        try {
          setOrtaklar(JSON.parse(ayarData.ortaklar));
        } catch {
          setOrtaklar([]);
        }
      }
    } catch {
      Alert.alert("Hata", "Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetch_(); }, [fetch_]));

  const toplamGider = giderler.reduce((s, g) => s + Number(g.tutar || 0), 0);
  const toplamGelir = ozet?.toplam_gelir || 0;
  const netKar = toplamGelir - toplamGider;

  async function giderEkle() {
    if (!yeniGider.aciklama.trim() || !yeniGider.tutar) {
      Alert.alert("Uyarı", "Açıklama ve tutar gerekli.");
      return;
    }
    setGiderEkleniyor(true);
    try {
      await fetch(`https://${DOMAIN}/api/giderler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(yeniGider),
      });
      setGiderModal(false);
      setYeniGider({ tarih: new Date().toISOString().split("T")[0], aciklama: "", tutar: "", kategori: "Genel", notlar: "" });
      fetch_();
    } catch {
      Alert.alert("Hata", "Gider eklenemedi.");
    } finally {
      setGiderEkleniyor(false);
    }
  }

  async function giderSil(id: number, aciklama: string) {
    Alert.alert("Sil", `"${aciklama}" kaydını silmek istiyor musunuz?`, [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            await fetch(`https://${DOMAIN}/api/giderler/${id}`, { method: "DELETE" });
            fetch_();
          } catch {
            Alert.alert("Hata", "Silinemedi.");
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.background }}>
        <ActivityIndicator size="large" color={C.tint} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Muhasebe</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>

        {/* Özet Kartlar */}
        <View style={styles.ozetGrid}>
          <View style={[styles.ozetKart, { borderTopColor: "#059669" }]}>
            <Text style={styles.ozetDeger}>{para(toplamGelir)}</Text>
            <Text style={styles.ozetEtiket}>Toplam Gelir</Text>
          </View>
          <View style={[styles.ozetKart, { borderTopColor: "#DC2626" }]}>
            <Text style={styles.ozetDeger}>{para(toplamGider)}</Text>
            <Text style={styles.ozetEtiket}>Toplam Gider</Text>
          </View>
          <View style={[styles.ozetKart, { borderTopColor: netKar >= 0 ? "#059669" : "#DC2626" }]}>
            <Text style={[styles.ozetDeger, { color: netKar >= 0 ? "#059669" : "#DC2626" }]}>{para(netKar)}</Text>
            <Text style={styles.ozetEtiket}>Net Kâr</Text>
          </View>
          <View style={[styles.ozetKart, { borderTopColor: C.tint }]}>
            <Text style={styles.ozetDeger}>{ozet?.teslim_edilen || 0}</Text>
            <Text style={styles.ozetEtiket}>Teslim</Text>
          </View>
        </View>

        {/* Sipariş Durumu */}
        <View style={styles.kart}>
          <Text style={styles.kartBaslik}>📊 Sipariş Durumu</Text>
          <View style={styles.durumRow}>
            {[
              { label: "Toplam", deger: ozet?.toplam_siparis || 0, renk: C.text },
              { label: "Teslim", deger: ozet?.teslim_edilen || 0, renk: "#059669" },
              { label: "Bekleyen", deger: ozet?.bekleyen || 0, renk: C.warning },
              { label: "İptal", deger: ozet?.iptal_edilen || 0, renk: "#DC2626" },
            ].map((item) => (
              <View key={item.label} style={styles.durumItem}>
                <Text style={[styles.durumDeger, { color: item.renk }]}>{item.deger}</Text>
                <Text style={styles.durumEtiket}>{item.label}</Text>
              </View>
            ))}
          </View>
          {ozet && ozet.ortalama_siparis > 0 && (
            <View style={styles.ortalamaRow}>
              <Text style={styles.ortalamaLabel}>Ortalama Sipariş:</Text>
              <Text style={styles.ortalamaDeger}>{para(ozet.ortalama_siparis)}</Text>
            </View>
          )}
        </View>

        {/* Ortak Kar Payı */}
        {ortaklar.length > 0 && netKar > 0 && (
          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>🤝 Ortak Kâr Payı</Text>
            {ortaklar.map((ortak, i) => {
              const pay = (netKar * ortak.oran) / 100;
              return (
                <View key={i} style={styles.ortakRow}>
                  <View style={styles.ortakSolCol}>
                    <Text style={styles.ortakAd}>{ortak.ad || `Ortak ${i + 1}`}</Text>
                    <Text style={styles.ortakOran}>%{ortak.oran}</Text>
                  </View>
                  <Text style={styles.ortakPay}>{para(pay)}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Aylık Özet */}
        {ozet?.aylik_ozet && ozet.aylik_ozet.length > 0 && (
          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>📅 Aylık Özet</Text>
            {[...ozet.aylik_ozet].reverse().slice(0, 6).map((ay) => (
              <View key={ay.ay} style={styles.ayRow}>
                <Text style={styles.ayAd}>{ayFormat(ay.ay)}</Text>
                <View style={styles.ayBarWrap}>
                  <View
                    style={[
                      styles.ayBar,
                      {
                        width: `${Math.min(100, (ay.gelir / (Math.max(...ozet.aylik_ozet.map(a => a.gelir)) || 1)) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.ayGelir}>{para(ay.gelir)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Giderler */}
        <View style={styles.kart}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
            <Text style={[styles.kartBaslik, { marginBottom: 0, flex: 1 }]}>📋 Giderler ({giderler.length})</Text>
            <TouchableOpacity
              style={styles.giderEkleBtn}
              activeOpacity={0.8}
              onPress={() => setGiderModal(true)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.giderEkleBtnText}>Ekle</Text>
            </TouchableOpacity>
          </View>

          {giderler.length === 0 ? (
            <View style={styles.bosGider}>
              <Feather name="file-text" size={28} color={C.textTertiary} />
              <Text style={styles.bosGiderText}>Henüz gider kaydı yok.</Text>
            </View>
          ) : (
            giderler.slice(0, 20).map((g) => (
              <View key={g.id} style={styles.giderRow}>
                <View style={styles.giderSolCol}>
                  <Text style={styles.giderAciklama} numberOfLines={1}>{g.aciklama}</Text>
                  <Text style={styles.giderMeta}>{g.tarih} · {g.kategori}</Text>
                </View>
                <Text style={styles.giderTutar}>-{para(Number(g.tutar))}</Text>
                <TouchableOpacity style={styles.giderDelBtn} onPress={() => giderSil(g.id, g.aciklama)} activeOpacity={0.7}>
                  <Feather name="x" size={14} color="#DC2626" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Gider Ekleme Modal */}
      <Modal visible={giderModal} transparent animationType="slide" onRequestClose={() => setGiderModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalKart, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalBaslik}>Gider Ekle</Text>
              <TouchableOpacity onPress={() => setGiderModal(false)} activeOpacity={0.7}>
                <Feather name="x" size={22} color={C.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Tarih</Text>
            <TextInput
              style={styles.input}
              value={yeniGider.tarih}
              onChangeText={(v) => setYeniGider((f) => ({ ...f, tarih: v }))}
              placeholder="YYYY-AA-GG"
              placeholderTextColor={C.textTertiary}
            />

            <Text style={styles.label}>Açıklama *</Text>
            <TextInput
              style={styles.input}
              value={yeniGider.aciklama}
              onChangeText={(v) => setYeniGider((f) => ({ ...f, aciklama: v }))}
              placeholder="Gider açıklaması"
              placeholderTextColor={C.textTertiary}
            />

            <Text style={styles.label}>Tutar (₺) *</Text>
            <TextInput
              style={styles.input}
              value={yeniGider.tutar}
              onChangeText={(v) => setYeniGider((f) => ({ ...f, tutar: v }))}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={C.textTertiary}
            />

            <Text style={styles.label}>Kategori</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {GIDER_KATEGORILER.map((k) => (
                  <TouchableOpacity
                    key={k}
                    style={[styles.cip, yeniGider.kategori === k && styles.cipAktif]}
                    onPress={() => setYeniGider((f) => ({ ...f, kategori: k }))}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cipText, yeniGider.kategori === k && styles.cipTextAktif]}>{k}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.giderKaydetBtn, giderEkleniyor && { opacity: 0.6 }]}
              onPress={giderEkle}
              disabled={giderEkleniyor}
              activeOpacity={0.8}
            >
              {giderEkleniyor
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={styles.giderKaydetBtnText}>Kaydet</Text>
              }
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.borderLight,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text },
  ozetGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  ozetKart: {
    width: "47.5%", backgroundColor: C.surface, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: C.borderLight, borderTopWidth: 3,
    alignItems: "center",
  },
  ozetDeger: { fontFamily: "Inter_700Bold", fontSize: 18, color: C.text, marginBottom: 4 },
  ozetEtiket: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary },
  kart: {
    backgroundColor: C.surface, borderRadius: 14, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: C.borderLight,
  },
  kartBaslik: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.text, marginBottom: 14 },
  durumRow: { flexDirection: "row", justifyContent: "space-around" },
  durumItem: { alignItems: "center", gap: 4 },
  durumDeger: { fontFamily: "Inter_700Bold", fontSize: 22, color: C.text },
  durumEtiket: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textSecondary },
  ortalamaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderLight },
  ortalamaLabel: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary },
  ortalamaDeger: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.text },
  ortakRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.borderLight,
  },
  ortakSolCol: { gap: 2 },
  ortakAd: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text },
  ortakOran: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary },
  ortakPay: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#059669" },
  ayRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  ayAd: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary, width: 52 },
  ayBarWrap: { flex: 1, height: 8, backgroundColor: C.borderLight, borderRadius: 4, overflow: "hidden" },
  ayBar: { height: "100%", backgroundColor: C.tint + "80", borderRadius: 4 },
  ayGelir: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: C.text, width: 80, textAlign: "right" },
  giderEkleBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: C.tint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  giderEkleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: "#fff" },
  bosGider: { alignItems: "center", gap: 8, paddingVertical: 20 },
  bosGiderText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary },
  giderRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.borderLight,
  },
  giderSolCol: { flex: 1, gap: 2 },
  giderAciklama: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.text },
  giderMeta: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary },
  giderTutar: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: "#DC2626" },
  giderDelBtn: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalKart: {
    backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalBaslik: { fontFamily: "Inter_700Bold", fontSize: 18, color: C.text },
  label: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: C.background, borderRadius: 10, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14,
    fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
  },
  cip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    backgroundColor: C.background, borderWidth: 1, borderColor: C.border,
  },
  cipAktif: { backgroundColor: C.tint + "15", borderColor: C.tint },
  cipText: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary },
  cipTextAktif: { color: C.tint },
  giderKaydetBtn: {
    backgroundColor: C.tint, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 4,
  },
  giderKaydetBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },
});
