import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

type Ortak = { ad: string; oran: number };

function InputKart({
  baslik,
  children,
}: {
  baslik: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.kart}>
      <Text style={styles.kartBaslik}>{baslik}</Text>
      {children}
    </View>
  );
}

export default function AyarlarScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    iban: "",
    iban2: "",
    kapora_orani: "30",
    anne_fiyat: "0",
    kahve_fiyat: "0",
    pleksici_tel: "",
    whatsapp_tel: "",
    admin_pin: "",
    yeni_pin: "",
    yeni_pin2: "",
  });
  const [ortaklar, setOrtaklar] = useState<Ortak[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`https://${DOMAIN}/api/ayarlar`);
        const data = await res.json();
        setForm({
          iban: data.iban || "",
          iban2: data.iban2 || "",
          kapora_orani: data.kapora_orani || "30",
          anne_fiyat: data.anne_fiyat || "0",
          kahve_fiyat: data.kahve_fiyat || "0",
          pleksici_tel: data.pleksici_tel || "",
          whatsapp_tel: data.whatsapp_tel || "",
          admin_pin: "",
          yeni_pin: "",
          yeni_pin2: "",
        });
        if (data.ortaklar) {
          try {
            setOrtaklar(JSON.parse(data.ortaklar));
          } catch {
            setOrtaklar([]);
          }
        }
      } catch {
        Alert.alert("Hata", "Ayarlar yüklenemedi.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function ortakEkle() {
    if (ortaklar.length >= 5) return;
    setOrtaklar((prev) => [...prev, { ad: "", oran: 0 }]);
  }

  function ortakGuncelle(i: number, key: keyof Ortak, val: string) {
    setOrtaklar((prev) => {
      const arr = [...prev];
      arr[i] = { ...arr[i], [key]: key === "oran" ? parseFloat(val) || 0 : val };
      return arr;
    });
  }

  function ortakSil(i: number) {
    setOrtaklar((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function kaydet() {
    const toplamOran = ortaklar.reduce((sum, o) => sum + (o.oran || 0), 0);
    if (ortaklar.length > 0 && Math.abs(toplamOran - 100) > 0.1) {
      Alert.alert("Uyarı", `Ortak oranları toplamı 100 olmalı. Şu an: ${toplamOran}`);
      return;
    }
    if (form.yeni_pin && form.yeni_pin !== form.yeni_pin2) {
      Alert.alert("Uyarı", "Yeni PIN'ler eşleşmiyor.");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        iban: form.iban,
        iban2: form.iban2,
        kapora_orani: form.kapora_orani,
        anne_fiyat: form.anne_fiyat,
        kahve_fiyat: form.kahve_fiyat,
        pleksici_tel: form.pleksici_tel,
        whatsapp_tel: form.whatsapp_tel,
        ortaklar: ortaklar,
      };
      if (form.yeni_pin) {
        payload.admin_pin = form.yeni_pin;
      }
      const res = await fetch(`https://${DOMAIN}/api/ayarlar`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Kayıt başarısız");
      Alert.alert("Başarılı", "Ayarlar kaydedildi.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Hata", "Ayarlar kaydedilemedi.");
    } finally {
      setSaving(false);
    }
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
        <Text style={styles.headerTitle}>Ayarlar</Text>
        <TouchableOpacity
          style={[styles.kaydetBtn, saving && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={kaydet}
          disabled={saving}
        >
          {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.kaydetBtnText}>Kaydet</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">

        {/* İletişim Bilgileri */}
        <InputKart baslik="📱 İletişim & Telefon">
          <Text style={styles.label}>İşletme WhatsApp Numarası</Text>
          <TextInput
            style={styles.input}
            value={form.whatsapp_tel}
            onChangeText={(v) => setForm((f) => ({ ...f, whatsapp_tel: v }))}
            placeholder="905XXXXXXXXX"
            placeholderTextColor={C.textTertiary}
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Pleksi Ustası Telefonu</Text>
          <TextInput
            style={styles.input}
            value={form.pleksici_tel}
            onChangeText={(v) => setForm((f) => ({ ...f, pleksici_tel: v }))}
            placeholder="905XXXXXXXXX"
            placeholderTextColor={C.textTertiary}
            keyboardType="phone-pad"
          />
        </InputKart>

        {/* Ödeme */}
        <InputKart baslik="💳 IBAN Bilgileri">
          <Text style={styles.label}>IBAN 1</Text>
          <TextInput
            style={styles.input}
            value={form.iban}
            onChangeText={(v) => setForm((f) => ({ ...f, iban: v }))}
            placeholder="TR00 0000 0000 0000 0000 0000 00"
            placeholderTextColor={C.textTertiary}
            autoCapitalize="characters"
          />
          <Text style={styles.label}>IBAN 2 (Opsiyonel)</Text>
          <TextInput
            style={styles.input}
            value={form.iban2}
            onChangeText={(v) => setForm((f) => ({ ...f, iban2: v }))}
            placeholder="TR00 0000 0000 0000 0000 0000 00"
            placeholderTextColor={C.textTertiary}
            autoCapitalize="characters"
          />
        </InputKart>

        {/* Fiyat Ayarları */}
        <InputKart baslik="💰 Fiyat & Kapora Ayarları">
          <Text style={styles.label}>Kapora Oranı (%)</Text>
          <TextInput
            style={styles.input}
            value={form.kapora_orani}
            onChangeText={(v) => setForm((f) => ({ ...f, kapora_orani: v }))}
            keyboardType="decimal-pad"
            placeholder="30"
            placeholderTextColor={C.textTertiary}
          />
          <Text style={styles.label}>Anne Çiçeği Sabit Fiyatı (₺)</Text>
          <TextInput
            style={styles.input}
            value={form.anne_fiyat}
            onChangeText={(v) => setForm((f) => ({ ...f, anne_fiyat: v }))}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={C.textTertiary}
          />
          <Text style={styles.label}>Kahve Yanı Sabit Fiyatı (₺)</Text>
          <TextInput
            style={styles.input}
            value={form.kahve_fiyat}
            onChangeText={(v) => setForm((f) => ({ ...f, kahve_fiyat: v }))}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={C.textTertiary}
          />
        </InputKart>

        {/* Ortaklar */}
        <View style={styles.kart}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <Text style={[styles.kartBaslik, { marginBottom: 0, flex: 1 }]}>🤝 Kar Payı Ortaklar</Text>
            {ortaklar.length < 5 && (
              <TouchableOpacity style={styles.ortakEkleBtn} onPress={ortakEkle} activeOpacity={0.7}>
                <Feather name="plus" size={14} color={C.tint} />
                <Text style={styles.ortakEkleBtnText}>Ekle</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.ortakAciklama}>Toplam oran 100 olmalı. Muhasebe ekranında her ortak için kar payı gösterilir.</Text>
          {ortaklar.length === 0 && (
            <Text style={styles.bosText}>Henüz ortak yok. + ile ekleyin.</Text>
          )}
          {ortaklar.map((ortak, i) => (
            <View key={i} style={styles.ortakSatir}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={ortak.ad}
                onChangeText={(v) => ortakGuncelle(i, "ad", v)}
                placeholder="Ortak adı"
                placeholderTextColor={C.textTertiary}
              />
              <TextInput
                style={[styles.input, { width: 70, marginBottom: 0, textAlign: "center" }]}
                value={String(ortak.oran)}
                onChangeText={(v) => ortakGuncelle(i, "oran", v)}
                keyboardType="decimal-pad"
                placeholder="%"
                placeholderTextColor={C.textTertiary}
              />
              <Text style={styles.ortakYuzde}>%</Text>
              <TouchableOpacity style={styles.ortakDelBtn} onPress={() => ortakSil(i)} activeOpacity={0.7}>
                <Feather name="x" size={14} color="#DC2626" />
              </TouchableOpacity>
            </View>
          ))}
          {ortaklar.length > 0 && (
            <View style={styles.ortakToplamRow}>
              <Text style={styles.ortakToplamLabel}>Toplam:</Text>
              <Text style={[
                styles.ortakToplamDeger,
                { color: Math.abs(ortaklar.reduce((s, o) => s + o.oran, 0) - 100) < 0.1 ? C.green : "#DC2626" }
              ]}>
                %{ortaklar.reduce((s, o) => s + (o.oran || 0), 0).toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        {/* Admin PIN */}
        <InputKart baslik="🔐 Admin PIN">
          <Text style={styles.label}>Yeni PIN</Text>
          <TextInput
            style={styles.input}
            value={form.yeni_pin}
            onChangeText={(v) => setForm((f) => ({ ...f, yeni_pin: v }))}
            placeholder="4 haneli PIN"
            placeholderTextColor={C.textTertiary}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
          />
          <Text style={styles.label}>Yeni PIN (Tekrar)</Text>
          <TextInput
            style={styles.input}
            value={form.yeni_pin2}
            onChangeText={(v) => setForm((f) => ({ ...f, yeni_pin2: v }))}
            placeholder="PIN doğrulama"
            placeholderTextColor={C.textTertiary}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
          />
          <Text style={styles.pinNot}>Boş bırakılırsa mevcut PIN değişmez.</Text>
        </InputKart>
      </ScrollView>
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
  kaydetBtn: {
    backgroundColor: C.tint, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10,
    minWidth: 70, alignItems: "center",
  },
  kaydetBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#fff" },
  kart: {
    backgroundColor: C.surface, borderRadius: 14, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: C.borderLight,
  },
  kartBaslik: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.text, marginBottom: 14 },
  label: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: C.background, borderRadius: 10, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14,
    fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
  },
  ortakAciklama: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, marginBottom: 14, marginTop: -6 },
  ortakEkleBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
    borderWidth: 1, borderColor: C.tint,
  },
  ortakEkleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: C.tint },
  bosText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary, fontStyle: "italic" },
  ortakSatir: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  ortakYuzde: { fontFamily: "Inter_500Medium", fontSize: 14, color: C.textSecondary },
  ortakDelBtn: { width: 32, height: 44, alignItems: "center", justifyContent: "center" },
  ortakToplamRow: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8, marginTop: 4 },
  ortakToplamLabel: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary },
  ortakToplamDeger: { fontFamily: "Inter_700Bold", fontSize: 15 },
  pinNot: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, marginTop: -8 },
});
