import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
  Switch,
} from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

type Siparis = {
  id: number;
  durum: string;
  toplam_fiyat: string;
  created_at: string;
  teslim_tarihi?: string;
  teslimat_adresi?: string;
  notlar?: string;
};

type Musteri = {
  id: string;
  ad: string;
  tel: string;
  adres?: string;
  vip: boolean;
  notlar: string;
  etiket: string;
  siparis_sayisi: number;
  toplam_harcama: number;
  son_siparis: string;
  ilk_siparis: string;
};

const DURUM_RENK: Record<string, { bg: string; text: string }> = {
  beklemede: { bg: "#FEF3C7", text: "#92400E" },
  hazirlaniyor: { bg: "#DBEAFE", text: "#1E40AF" },
  hazir: { bg: "#D1FAE5", text: "#065F46" },
  teslim_edildi: { bg: "#F0FDF4", text: "#166534" },
  iptal: { bg: "#FEE2E2", text: "#991B1B" },
};

const DURUM_LABEL: Record<string, string> = {
  beklemede: "Beklemede",
  hazirlaniyor: "Hazırlanıyor",
  hazir: "Hazır",
  teslim_edildi: "Teslim Edildi",
  iptal: "İptal",
};

function formatTarih(t?: string) {
  if (!t) return "-";
  return new Date(t).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MusteriDetayScreen() {
  const insets = useSafeAreaInsets();
  const { tel } = useLocalSearchParams<{ tel: string }>();
  const decodedTel = decodeURIComponent(tel || "");

  const [musteri, setMusteri] = useState<Musteri | null>(null);
  const [siparisler, setSiparisler] = useState<Siparis[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [not, setNot] = useState("");
  const [etiket, setEtiket] = useState("");
  const [vip, setVip] = useState(false);
  const [kaydeiliyor, setKaydediliyor] = useState(false);
  const [notDuzenleme, setNotDuzenleme] = useState(false);

  async function fetchMusteri() {
    setYukleniyor(true);
    try {
      const res = await fetch(`https://${DOMAIN}/api/musteriler/${encodeURIComponent(decodedTel)}`);
      if (!res.ok) throw new Error("Müşteri bulunamadı");
      const data = await res.json();
      setMusteri(data.musteri);
      setSiparisler(data.siparisler || []);
      setNot(data.musteri.notlar || "");
      setEtiket(data.musteri.etiket || "");
      setVip(data.musteri.vip || false);
    } catch {
      Alert.alert("Hata", "Müşteri yüklenemedi");
    }
    setYukleniyor(false);
  }

  useFocusEffect(
    useCallback(() => {
      fetchMusteri();
    }, [decodedTel])
  );

  async function kaydet() {
    setKaydediliyor(true);
    try {
      await fetch(`https://${DOMAIN}/api/musteriler/${encodeURIComponent(decodedTel)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vip, notlar: not, etiket }),
      });
      setNotDuzenleme(false);
      Alert.alert("Kaydedildi", "Müşteri profili güncellendi.");
    } catch {
      Alert.alert("Hata", "Kaydedilemedi.");
    }
    setKaydediliyor(false);
  }

  async function whatsapp() {
    const temizTel = decodedTel.replace(/\D/g, "");
    const waUrl = `https://wa.me/90${temizTel}`;
    Linking.openURL(waUrl).catch(() => Alert.alert("Hata", "WhatsApp açılamadı"));
  }

  async function ara() {
    Linking.openURL(`tel:${decodedTel}`);
  }

  if (yukleniyor) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.centerWrap]}>
        <ActivityIndicator color={C.tint} size="large" />
      </View>
    );
  }

  if (!musteri) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.centerWrap]}>
        <Text style={{ color: C.textSecondary }}>Müşteri bulunamadı</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: C.tint }}>Geri Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const durumRenk = (d: string) => DURUM_RENK[d] || { bg: "#F3F4F6", text: "#374151" };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {musteri.ad}
        </Text>
        <TouchableOpacity onPress={whatsapp} style={styles.waBtn}>
          <Feather name="message-circle" size={20} color="#25D366" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 60, gap: 14 }}
      >
        {/* Profil Kartı */}
        <View style={styles.profilKart}>
          <View style={styles.profilUst}>
            <View style={styles.avatarBuyuk}>
              <Text style={styles.avatarBuyukHarf}>
                {musteri.ad?.charAt(0)?.toUpperCase() || "?"}
              </Text>
            </View>
            <View style={styles.profilBilgi}>
              <View style={styles.profilAdRow}>
                <Text style={styles.profilAd}>{musteri.ad}</Text>
                {vip && (
                  <View style={styles.vipBadgeBuyuk}>
                    <Feather name="star" size={11} color="#92400E" />
                    <Text style={styles.vipBuyukText}>VIP</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity onPress={ara} style={styles.telRow}>
                <Feather name="phone" size={13} color={C.tint} />
                <Text style={styles.profilTel}>{musteri.tel}</Text>
              </TouchableOpacity>
              {musteri.adres ? (
                <View style={styles.adresRow}>
                  <Feather name="map-pin" size={12} color={C.textTertiary} />
                  <Text style={styles.profilAdres} numberOfLines={2}>{musteri.adres}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.istatistikler}>
            <View style={styles.istatKart}>
              <Text style={styles.istatDeger}>{musteri.siparis_sayisi}</Text>
              <Text style={styles.istatEtiket}>Sipariş</Text>
            </View>
            <View style={styles.istatKart}>
              <Text style={[styles.istatDeger, { color: C.green }]}>
                ₺{musteri.toplam_harcama.toLocaleString("tr-TR")}
              </Text>
              <Text style={styles.istatEtiket}>Harcama</Text>
            </View>
            <View style={styles.istatKart}>
              <Text style={styles.istatDeger}>{formatTarih(musteri.son_siparis)}</Text>
              <Text style={styles.istatEtiket}>Son Sipariş</Text>
            </View>
          </View>

          <View style={styles.hizliButonlar}>
            <TouchableOpacity style={styles.hizliBtn} onPress={ara} activeOpacity={0.8}>
              <Feather name="phone" size={16} color={C.tint} />
              <Text style={[styles.hizliBtnText, { color: C.tint }]}>Ara</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.hizliBtn, styles.waHizliBtn]} onPress={whatsapp} activeOpacity={0.8}>
              <Feather name="message-circle" size={16} color="#25D366" />
              <Text style={[styles.hizliBtnText, { color: "#25D366" }]}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* VIP & Etiket */}
        <View style={styles.bolum}>
          <Text style={styles.bolumBaslik}>Müşteri Ayarları</Text>
          <View style={styles.vipSatir}>
            <View>
              <Text style={styles.vipLabel}>VIP Müşteri</Text>
              <Text style={styles.vipAlt}>Özel ilgi ve indirim hakkı</Text>
            </View>
            <Switch
              value={vip}
              onValueChange={(v) => setVip(v)}
              trackColor={{ false: C.border, true: "#FEF3C7" }}
              thumbColor={vip ? "#F59E0B" : "#9CA3AF"}
            />
          </View>
          <View style={styles.etiketRow}>
            <Text style={styles.fieldLabel}>Etiket</Text>
            <TextInput
              style={styles.etiketInput}
              value={etiket}
              onChangeText={setEtiket}
              placeholder="Düzenli müşteri, Gelin vb."
              placeholderTextColor={C.textTertiary}
            />
          </View>
        </View>

        {/* Notlar */}
        <View style={styles.bolum}>
          <View style={styles.bolumBaslikRow}>
            <Text style={styles.bolumBaslik}>Notlar</Text>
            {!notDuzenleme && (
              <TouchableOpacity onPress={() => setNotDuzenleme(true)}>
                <Feather name="edit-2" size={15} color={C.tint} />
              </TouchableOpacity>
            )}
          </View>
          {notDuzenleme ? (
            <TextInput
              style={styles.notInput}
              value={not}
              onChangeText={setNot}
              multiline
              numberOfLines={4}
              placeholder="Müşteri ile ilgili özel notlar..."
              placeholderTextColor={C.textTertiary}
              autoFocus
            />
          ) : (
            <TouchableOpacity onPress={() => setNotDuzenleme(true)}>
              <Text style={not ? styles.notMetin : styles.notYok}>
                {not || "Not eklemek için dokunun..."}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.kaydetBtn, kaydeiliyor && styles.kaydetBtnDisabled]}
            onPress={kaydet}
            disabled={kaydeiliyor}
            activeOpacity={0.8}
          >
            <Feather name="save" size={15} color="#fff" />
            <Text style={styles.kaydetBtnText}>
              {kaydeiliyor ? "Kaydediliyor..." : "Kaydet"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sipariş Geçmişi */}
        <View style={styles.bolum}>
          <Text style={styles.bolumBaslik}>
            Sipariş Geçmişi ({siparisler.length})
          </Text>
          {siparisler.length === 0 ? (
            <Text style={styles.bosText}>Henüz sipariş yok</Text>
          ) : (
            siparisler.map((s) => {
              const renk = durumRenk(s.durum);
              return (
                <TouchableOpacity
                  key={s.id}
                  style={styles.siparisKart}
                  onPress={() => router.push(`/admin/siparis/${s.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.siparisSol}>
                    <Text style={styles.siparisNo}>#{s.id}</Text>
                    <Text style={styles.siparisTarih}>{formatTarih(s.created_at)}</Text>
                  </View>
                  <View style={styles.siparisSag}>
                    <Text style={styles.siparisFiyat}>
                      ₺{Number(s.toplam_fiyat || 0).toLocaleString("tr-TR")}
                    </Text>
                    <View style={[styles.durumBadge, { backgroundColor: renk.bg }]}>
                      <Text style={[styles.durumText, { color: renk.text }]}>
                        {DURUM_LABEL[s.durum] || s.durum}
                      </Text>
                    </View>
                  </View>
                  <Feather name="chevron-right" size={16} color={C.textTertiary} />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  centerWrap: { alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.backgroundSecondary,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 17, fontWeight: "700", color: C.text, flex: 1, textAlign: "center" },
  waBtn: { padding: 4 },
  profilKart: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    gap: 14,
  },
  profilUst: { flexDirection: "row", gap: 14 },
  avatarBuyuk: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.tint + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarBuyukHarf: { fontSize: 24, fontWeight: "700", color: C.tint },
  profilBilgi: { flex: 1, gap: 4 },
  profilAdRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  profilAd: { fontSize: 18, fontWeight: "700", color: C.text },
  vipBadgeBuyuk: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  vipBuyukText: { fontSize: 11, fontWeight: "700", color: "#92400E" },
  telRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  profilTel: { fontSize: 14, color: C.tint, fontWeight: "500" },
  adresRow: { flexDirection: "row", alignItems: "flex-start", gap: 5, marginTop: 2 },
  profilAdres: { fontSize: 12, color: C.textSecondary, flex: 1 },
  istatistikler: { flexDirection: "row", gap: 8 },
  istatKart: {
    flex: 1,
    backgroundColor: C.background,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.borderLight,
  },
  istatDeger: { fontSize: 14, fontWeight: "700", color: C.tint, textAlign: "center" },
  istatEtiket: { fontSize: 10, color: C.textTertiary, marginTop: 2 },
  hizliButonlar: { flexDirection: "row", gap: 10 },
  hizliBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: C.tint + "10",
    borderRadius: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.tint + "30",
  },
  waHizliBtn: {
    backgroundColor: "#25D36610",
    borderColor: "#25D36630",
  },
  hizliBtnText: { fontSize: 14, fontWeight: "600" },
  bolum: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    gap: 12,
  },
  bolumBaslikRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bolumBaslik: { fontSize: 15, fontWeight: "700", color: C.text },
  vipSatir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  vipLabel: { fontSize: 14, fontWeight: "600", color: C.text },
  vipAlt: { fontSize: 12, color: C.textTertiary, marginTop: 1 },
  fieldLabel: { fontSize: 12, fontWeight: "600", color: C.textSecondary, marginBottom: 4 },
  etiketRow: {},
  etiketInput: {
    backgroundColor: C.background,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: C.text,
  },
  notInput: {
    backgroundColor: C.background,
    borderWidth: 1,
    borderColor: C.tint + "40",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: C.text,
    minHeight: 90,
    textAlignVertical: "top",
  },
  notMetin: { fontSize: 14, color: C.text, lineHeight: 20 },
  notYok: { fontSize: 14, color: C.textTertiary, fontStyle: "italic" },
  kaydetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: C.tint,
    borderRadius: 12,
    paddingVertical: 12,
  },
  kaydetBtnDisabled: { opacity: 0.6 },
  kaydetBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  bosText: { fontSize: 14, color: C.textTertiary, fontStyle: "italic" },
  siparisKart: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: C.borderLight,
  },
  siparisSol: { flex: 1 },
  siparisNo: { fontSize: 14, fontWeight: "700", color: C.text },
  siparisTarih: { fontSize: 12, color: C.textTertiary, marginTop: 2 },
  siparisSag: { alignItems: "flex-end", gap: 4 },
  siparisFiyat: { fontSize: 14, fontWeight: "700", color: C.green },
  durumBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  durumText: { fontSize: 11, fontWeight: "600" },
});
