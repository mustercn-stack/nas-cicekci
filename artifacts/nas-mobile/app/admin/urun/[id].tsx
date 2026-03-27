import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Switch,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

const initialForm = {
  baslik: "",
  alt_baslik: "",
  fiyat: "",
  kategori: "kiz_isteme",
  tip: "set",
  gorsel1: "",
  gorsel2: "",
  gorsel3: "",
  buket: "",
  sandik: "",
  hediye: "",
  etiketler: "",
  aktif: true,
  sira: "0",
};

type FormKey = keyof typeof initialForm;

export default function UrunDuzenleScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const yeni = id === "yeni";

  const [form, setForm] = useState(initialForm);
  const [yukleniyor, setYukleniyor] = useState(!yeni);
  const [kayitYukleniyor, setKayitYukleniyor] = useState(false);

  useEffect(() => {
    if (!yeni) {
      (async () => {
        try {
          const res = await fetch(`https://${DOMAIN}/api/urunler/${id}`);
          const u = await res.json();
          const gorseller = u.gorseller || [];
          const icerik = u.icerik || {};
          setForm({
            baslik: u.baslik || "",
            alt_baslik: u.alt_baslik || "",
            fiyat: u.fiyat ? String(Number(u.fiyat)) : "",
            kategori: u.kategori || "kiz_isteme",
            tip: u.tip || "set",
            gorsel1: gorseller[0] || "",
            gorsel2: gorseller[1] || "",
            gorsel3: gorseller[2] || "",
            buket: (icerik.buket || []).join("\n"),
            sandik: (icerik.sandik || []).join("\n"),
            hediye: (icerik.hediye || []).join("\n"),
            etiketler: (u.etiketler || []).join(", "),
            aktif: u.aktif !== false,
            sira: String(u.sira || 0),
          });
        } catch {
          Alert.alert("Hata", "Ürün yüklenemedi.");
        }
        setYukleniyor(false);
      })();
    }
  }, [id, yeni]);

  function guncelle(k: FormKey, v: any) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function satirlariDiziye(s: string): string[] {
    return s.split("\n").map((x) => x.trim()).filter(Boolean);
  }
  function virguluDiziye(s: string): string[] {
    return s.split(",").map((x) => x.trim()).filter(Boolean);
  }

  async function kaydet() {
    if (!form.baslik.trim()) {
      Alert.alert("Eksik Bilgi", "Lütfen ürün başlığını girin.");
      return;
    }
    setKayitYukleniyor(true);
    try {
      const gorseller = [form.gorsel1, form.gorsel2, form.gorsel3].filter(Boolean);
      const payload = {
        baslik: form.baslik.trim(),
        alt_baslik: form.alt_baslik.trim() || null,
        fiyat: form.fiyat ? Number(form.fiyat) : null,
        kategori: form.kategori,
        tip: form.tip,
        gorseller,
        icerik: {
          buket: satirlariDiziye(form.buket),
          sandik: satirlariDiziye(form.sandik),
          hediye: satirlariDiziye(form.hediye),
        },
        etiketler: virguluDiziye(form.etiketler),
        aktif: form.aktif,
        sira: parseInt(form.sira) || 0,
      };

      const url = yeni
        ? `https://${DOMAIN}/api/urunler`
        : `https://${DOMAIN}/api/urunler/${id}`;
      const method = yeni ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        Alert.alert("Başarılı", yeni ? "Ürün eklendi." : "Ürün güncellendi.", [
          { text: "Tamam", onPress: () => router.back() },
        ]);
      } else {
        Alert.alert("Hata", "Kayıt başarısız.");
      }
    } catch {
      Alert.alert("Hata", "Bağlantı hatası.");
    }
    setKayitYukleniyor(false);
  }

  if (yukleniyor) {
    return (
      <View style={[s.container, s.loadingWrap, { paddingTop: insets.top }]}>
        <ActivityIndicator color={C.tint} size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[s.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Top Bar */}
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={s.topBarBack} activeOpacity={0.7}>
          <Feather name="arrow-left" size={20} color={C.text} />
        </TouchableOpacity>
        <Text style={s.topBarTitle}>{yeni ? "Yeni Ürün" : "Ürünü Düzenle"}</Text>
        <TouchableOpacity onPress={kaydet} disabled={kayitYukleniyor} activeOpacity={0.8}>
          {kayitYukleniyor
            ? <ActivityIndicator color={C.tint} size="small" />
            : <Text style={s.kaydetText}>Kaydet</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Temel Bilgiler */}
        <Text style={s.bolumBaslik}>Temel Bilgiler</Text>
        <View style={s.kart}>
          <FormRow label="Ürün Adı *" value={form.baslik} onChange={(v) => guncelle("baslik", v)} placeholder="Şakayık Premium Set" />
          <FormRow label="Alt Başlık" value={form.alt_baslik} onChange={(v) => guncelle("alt_baslik", v)} placeholder="61 adet + sandık" />
          <FormRow label="Fiyat (₺)" value={form.fiyat} onChange={(v) => guncelle("fiyat", v)} placeholder="6000" keyboardType="numeric" last />
        </View>

        {/* Kategori & Tip */}
        <Text style={s.bolumBaslik}>Kategori & Tip</Text>
        <View style={s.kart}>
          <Text style={s.inlineLabel}>Kategori</Text>
          <View style={s.chipRow}>
            {[
              { v: "kiz_isteme", l: "Kız İsteme" },
              { v: "bebek", l: "Bebek" },
              { v: "diger", l: "Diğer" },
            ].map((o) => (
              <TouchableOpacity
                key={o.v}
                style={[s.chip, form.kategori === o.v && s.chipActive]}
                onPress={() => guncelle("kategori", o.v)}
                activeOpacity={0.8}
              >
                <Text style={[s.chipText, form.kategori === o.v && s.chipTextActive]}>{o.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.separator} />
          <Text style={s.inlineLabel}>Ürün Tipi</Text>
          <View style={s.chipRow}>
            {[
              { v: "set", l: "Set" },
              { v: "tekli", l: "Tekli" },
              { v: "diy", l: "Kendin Oluştur" },
            ].map((o) => (
              <TouchableOpacity
                key={o.v}
                style={[s.chip, form.tip === o.v && s.chipActive]}
                onPress={() => guncelle("tip", o.v)}
                activeOpacity={0.8}
              >
                <Text style={[s.chipText, form.tip === o.v && s.chipTextActive]}>{o.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.separator} />
          <View style={s.switchRow}>
            <Text style={s.switchLabel}>Aktif (Müşterilere Görünsün)</Text>
            <Switch
              value={form.aktif}
              onValueChange={(v) => guncelle("aktif", v)}
              trackColor={{ false: C.borderLight, true: C.tint }}
              thumbColor="#fff"
            />
          </View>
          <View style={s.separator} />
          <FormRow label="Sıra" value={form.sira} onChange={(v) => guncelle("sira", v)} placeholder="0" keyboardType="numeric" last />
        </View>

        {/* Görseller */}
        <Text style={s.bolumBaslik}>Görseller (URL)</Text>
        <View style={s.kart}>
          <FormRow label="Görsel 1" value={form.gorsel1} onChange={(v) => guncelle("gorsel1", v)} placeholder="https://..." keyboardType="url" />
          <FormRow label="Görsel 2" value={form.gorsel2} onChange={(v) => guncelle("gorsel2", v)} placeholder="https://..." keyboardType="url" />
          <FormRow label="Görsel 3" value={form.gorsel3} onChange={(v) => guncelle("gorsel3", v)} placeholder="https://..." keyboardType="url" last />
        </View>
        <View style={s.infoBanner}>
          <Feather name="info" size={13} color="#0057b8" />
          <Text style={s.infoText}>Unsplash, Google Drive veya herhangi bir görsel URL'si kullanabilirsiniz.</Text>
        </View>

        {/* Etiketler */}
        <Text style={s.bolumBaslik}>Etiketler</Text>
        <View style={s.kart}>
          <FormRow
            label="Etiketler"
            value={form.etiketler}
            onChange={(v) => guncelle("etiketler", v)}
            placeholder="61 adet Şakayık, Gold Sandık, 80 Çikolata"
            last
          />
        </View>
        <Text style={s.aciklama}>Virgülle ayırın. Ürün kartında küçük etiket olarak gösterilir.</Text>

        {/* İçerik */}
        <Text style={s.bolumBaslik}>İçerik Detayları</Text>
        <View style={s.kart}>
          <Text style={s.icerikBaslik}>🌸 Buket İçeriği</Text>
          <TextInput
            style={s.textarea}
            value={form.buket}
            onChangeText={(v) => guncelle("buket", v)}
            placeholder={"1. Sınıf Şakayık Çiçek · 61 adet\nKonsepte Uygun Kağıt\nBuket Üzeri Pleksi"}
            placeholderTextColor={C.textTertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
        <Text style={s.aciklama}>Her satır bir madde olarak gösterilir.</Text>

        <View style={[s.kart, { marginTop: 10 }]}>
          <Text style={s.icerikBaslik}>🎁 Sandık İçeriği</Text>
          <TextInput
            style={s.textarea}
            value={form.sandik}
            onChangeText={(v) => guncelle("sandik", v)}
            placeholder={"Premium Madlen Çikolata · 80 adet\nGold Cam Sandık\nSandık Üzeri Pleksi"}
            placeholderTextColor={C.textTertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={[s.kart, { marginTop: 10 }]}>
          <Text style={s.icerikBaslik}>🎀 Hediyeler</Text>
          <TextInput
            style={s.textarea}
            value={form.hediye}
            onChangeText={(v) => guncelle("hediye", v)}
            placeholder={"Anne Gülü · Ücretsiz\nKahve Yanı Çiçeği · Ücretsiz"}
            placeholderTextColor={C.textTertiary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Kaydet Butonu */}
        <TouchableOpacity
          style={[s.kaydetBtn, kayitYukleniyor && s.kaydetBtnDisabled]}
          onPress={kaydet}
          disabled={kayitYukleniyor}
          activeOpacity={0.85}
        >
          {kayitYukleniyor
            ? <ActivityIndicator color="#fff" size="small" />
            : <><Feather name="check" size={18} color="#fff" /><Text style={s.kaydetBtnText}>{yeni ? "Ürünü Ekle" : "Değişiklikleri Kaydet"}</Text></>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormRow({ label, value, onChange, placeholder, last, keyboardType, multiline }: any) {
  return (
    <View style={[s.formRow, last && { borderBottomWidth: 0 }]}>
      <Text style={s.formLbl}>{label}</Text>
      <TextInput
        style={[s.formInp, multiline && s.formInpMulti]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.textTertiary}
        keyboardType={keyboardType || "default"}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  loadingWrap: { alignItems: "center", justifyContent: "center" },
  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: C.borderLight,
    backgroundColor: C.background,
  },
  topBarBack: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topBarTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text, letterSpacing: -0.3 },
  kaydetText: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.tint },
  bolumBaslik: {
    fontFamily: "Inter_700Bold", fontSize: 11, color: C.textTertiary,
    textTransform: "uppercase", letterSpacing: 0.7, marginTop: 20, marginBottom: 8, marginLeft: 4,
  },
  kart: {
    backgroundColor: "#fff", borderRadius: 16, overflow: "hidden",
    borderWidth: 1, borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  formRow: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13,
    borderBottomWidth: 0.5, borderBottomColor: "rgba(0,0,0,0.06)", gap: 8,
  },
  formLbl: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary, minWidth: 90, flexShrink: 0 },
  formInp: {
    flex: 1, fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
    textAlign: "right", padding: 0,
  },
  formInpMulti: { textAlign: "left" },
  inlineLabel: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.textSecondary, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 14, paddingBottom: 12 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.background,
  },
  chipActive: { borderColor: C.tint, backgroundColor: C.tint + "12" },
  chipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary },
  chipTextActive: { color: C.tintDark, fontFamily: "Inter_700Bold" },
  separator: { height: 0.5, backgroundColor: "rgba(0,0,0,0.06)", marginHorizontal: 14 },
  switchRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 14, paddingVertical: 12,
  },
  switchLabel: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary },
  infoBanner: {
    flexDirection: "row", gap: 8, alignItems: "flex-start",
    backgroundColor: "rgba(0,122,255,0.05)", borderRadius: 10,
    borderWidth: 1, borderColor: "rgba(0,122,255,0.15)", padding: 10, marginTop: 8,
  },
  infoText: { fontFamily: "Inter_400Regular", fontSize: 11, color: "#0057b8", lineHeight: 16, flex: 1 },
  aciklama: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textTertiary, marginTop: 5, marginLeft: 4, marginBottom: 2 },
  icerikBaslik: { fontFamily: "Inter_700Bold", fontSize: 12, color: C.textSecondary, padding: 14, paddingBottom: 8 },
  textarea: {
    fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
    paddingHorizontal: 14, paddingBottom: 14, minHeight: 90,
    textAlignVertical: "top",
  },
  kaydetBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    backgroundColor: "#111", borderRadius: 16, paddingVertical: 16, marginTop: 24,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 3,
  },
  kaydetBtnDisabled: { opacity: 0.5 },
  kaydetBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },
});
