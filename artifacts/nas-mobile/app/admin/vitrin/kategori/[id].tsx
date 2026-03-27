import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  ActivityIndicator,
  Image,
  ActionSheetIOS,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

const GORSEL_BLOKLAR = [
  "cicek_turleri","buket_modeli","sandik_modeller","sandik_ozel",
  "sandik_suslemeler","cik_tasarimlar","anne_modeli","kahve_modeli","kagit_rengi","yazialani",
];
const FIYAT_BLOKLAR = ["cicek_turleri","sandik_modeller","sandik_ozel","sandik_suslemeler","cik_tasarimlar"];
const RENK_BLOKLAR = ["sandik_modeller","kagit_rengi"];
const BUKET_TUR_SECENEKLERI = ["Gül","Şakayık","Kır Çiçeği","Karışık"];
const BUKET_TIP_SECENEKLERI = ["Buket","Kutu Çiçek","Aranjman"];

function bosForm() {
  return {
    baslik: "",
    aktif: true,
    sira: 0,
    gorsel_url: "",
    fiyat: "",
    fiyat_etiketi: "",
    renk_hex: "",
    detaylar: {} as { tur?: string; tip?: string },
  };
}

export default function KategoriItemEditScreen() {
  const insets = useSafeAreaInsets();
  const { id, blok_tipi, baslik: baslikParam } = useLocalSearchParams<{
    id: string; blok_tipi: string; baslik: string;
  }>();
  const isYeni = id === "yeni";

  const [form, setForm] = useState(bosForm());
  const [loading, setLoading] = useState(!isYeni);
  const [saving, setSaving] = useState(false);
  const [gorselYukleniyor, setGorselYukleniyor] = useState(false);

  const gosGorsel = GORSEL_BLOKLAR.includes(blok_tipi);
  const gosFiyat = FIYAT_BLOKLAR.includes(blok_tipi);
  const gosRenk = RENK_BLOKLAR.includes(blok_tipi);
  const gosBuketDetay = blok_tipi === "buket_modeli";

  useEffect(() => {
    if (isYeni) return;
    (async () => {
      try {
        const res = await fetch(`https://${DOMAIN}/api/vitrin/${id}`);
        const data = await res.json();
        if (data) {
          setForm({
            baslik: data.baslik || "",
            aktif: !!data.aktif,
            sira: data.sira || 0,
            gorsel_url: data.gorsel_url || "",
            fiyat: data.fiyat ? String(data.fiyat) : "",
            fiyat_etiketi: data.fiyat_etiketi || "",
            renk_hex: data.renk_hex || "",
            detaylar: data.detaylar || {},
          });
        }
      } catch {
        Alert.alert("Hata", "Öğe yüklenemedi.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  async function gorselSec(kaynakFn: () => Promise<ImagePicker.ImagePickerResult>) {
    setGorselYukleniyor(true);
    try {
      const result = await kaynakFn();
      if (result.canceled || !result.assets?.[0]) return;
      const uri = result.assets[0].uri;
      const optimized = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      const base64 = optimized.base64;
      if (!base64) throw new Error("base64 alınamadı");
      const uploadRes = await fetch(`https://${DOMAIN}/api/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, mimetype: "image/jpeg" }),
      });
      if (!uploadRes.ok) throw new Error("Upload başarısız");
      const { url } = await uploadRes.json();
      setForm((f) => ({ ...f, gorsel_url: url }));
    } catch {
      Alert.alert("Hata", "Görsel yüklenemedi.");
    } finally {
      setGorselYukleniyor(false);
    }
  }

  function gorselEkleBasin() {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ["İptal", "Kamera", "Galeriden Seç"], cancelButtonIndex: 0 },
        (idx) => {
          if (idx === 1) gorselSec(() => ImagePicker.launchCameraAsync({ quality: 1 }));
          if (idx === 2) gorselSec(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaType.images, quality: 1 }));
        }
      );
    } else {
      Alert.alert("Görsel Seç", "", [
        { text: "İptal", style: "cancel" },
        { text: "Kamera", onPress: () => gorselSec(() => ImagePicker.launchCameraAsync({ quality: 1 })) },
        { text: "Galeriden Seç", onPress: () => gorselSec(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaType.images, quality: 1 })) },
      ]);
    }
  }

  async function kaydet() {
    if (!form.baslik.trim()) {
      Alert.alert("Uyarı", "Başlık gerekli.");
      return;
    }
    setSaving(true);
    try {
      type KategoriPayload = {
        blok_tipi: string;
        baslik: string;
        aktif: boolean;
        sira: number;
        gorsel_url?: string;
        fiyat_etiketi?: string;
        fiyat?: number;
        renk_hex?: string;
        detaylar?: { tur?: string; tip?: string };
      };
      const payload: KategoriPayload = {
        blok_tipi,
        baslik: form.baslik.trim(),
        aktif: form.aktif,
        sira: form.sira,
        ...(gosGorsel ? { gorsel_url: form.gorsel_url } : {}),
        ...(gosFiyat ? {
          fiyat_etiketi: form.fiyat_etiketi,
          fiyat: form.fiyat ? parseFloat(form.fiyat) : undefined,
        } : {}),
        ...(gosRenk ? { renk_hex: form.renk_hex } : {}),
        ...(gosBuketDetay ? { detaylar: { ...form.detaylar } } : {}),
      };

      if (isYeni) {
        await fetch(`https://${DOMAIN}/api/vitrin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch(`https://${DOMAIN}/api/vitrin/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      router.back();
    } catch {
      Alert.alert("Hata", "Kaydedilemedi.");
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          {isYeni ? `Yeni — ${baslikParam}` : `Düzenle — ${baslikParam}`}
        </Text>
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
        <View style={styles.kart}>

          {/* Aktif */}
          <View style={styles.satirAktif}>
            <Text style={styles.satirLabel}>Aktif (formda görünsün)</Text>
            <Switch
              value={form.aktif}
              onValueChange={(v) => setForm((f) => ({ ...f, aktif: v }))}
              thumbColor={form.aktif ? C.tint : "#ccc"}
              trackColor={{ true: C.tint + "60", false: "#ddd" }}
            />
          </View>

          {/* Başlık */}
          <Text style={styles.inputLabel}>Başlık *</Text>
          <TextInput
            style={styles.input}
            value={form.baslik}
            onChangeText={(v) => setForm((f) => ({ ...f, baslik: v }))}
            placeholder="Öğe adı"
            placeholderTextColor={C.textTertiary}
          />

          {/* Sıra */}
          <Text style={styles.inputLabel}>Sıra</Text>
          <TextInput
            style={styles.input}
            value={String(form.sira)}
            onChangeText={(v) => setForm((f) => ({ ...f, sira: parseInt(v) || 0 }))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={C.textTertiary}
          />

          {/* Fiyat */}
          {gosFiyat && (
            <>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Fiyat (₺)</Text>
                  <TextInput
                    style={styles.input}
                    value={form.fiyat}
                    onChangeText={(v) => setForm((f) => ({ ...f, fiyat: v }))}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={C.textTertiary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Fiyat Etiketi</Text>
                  <TextInput
                    style={styles.input}
                    value={form.fiyat_etiketi}
                    onChangeText={(v) => setForm((f) => ({ ...f, fiyat_etiketi: v }))}
                    placeholder="+₺250 veya Ücretsiz"
                    placeholderTextColor={C.textTertiary}
                  />
                </View>
              </View>
            </>
          )}

          {/* Renk Hex */}
          {gosRenk && (
            <>
              <Text style={styles.inputLabel}>Renk Kodu (HEX)</Text>
              <View style={styles.renkWrap}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={form.renk_hex}
                  onChangeText={(v) => setForm((f) => ({ ...f, renk_hex: v }))}
                  placeholder="#FFFFFF"
                  placeholderTextColor={C.textTertiary}
                  autoCapitalize="characters"
                />
                {!!form.renk_hex && (
                  <View style={[styles.renkOnizleme, { backgroundColor: form.renk_hex }]} />
                )}
              </View>
              <View style={{ height: 12 }} />
            </>
          )}

          {/* Buket Detayları */}
          {gosBuketDetay && (
            <>
              <Text style={styles.inputLabel}>Çiçek Türü</Text>
              <View style={styles.cipRow}>
                {BUKET_TUR_SECENEKLERI.map((tur) => (
                  <TouchableOpacity
                    key={tur}
                    style={[styles.cip, form.detaylar.tur === tur && styles.cipAktif]}
                    onPress={() => setForm((f) => ({ ...f, detaylar: { ...f.detaylar, tur } }))}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cipText, form.detaylar.tur === tur && styles.cipTextAktif]}>{tur}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Buket Tipi</Text>
              <View style={styles.cipRow}>
                {BUKET_TIP_SECENEKLERI.map((tip) => (
                  <TouchableOpacity
                    key={tip}
                    style={[styles.cip, form.detaylar.tip === tip && styles.cipAktif]}
                    onPress={() => setForm((f) => ({ ...f, detaylar: { ...f.detaylar, tip } }))}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cipText, form.detaylar.tip === tip && styles.cipTextAktif]}>{tip}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ height: 4 }} />
            </>
          )}
        </View>

        {/* Görsel */}
        {gosGorsel && (
          <View style={styles.kart}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
              <Text style={[styles.kartBaslik, { marginBottom: 0, flex: 1 }]}>Görsel</Text>
              <TouchableOpacity style={styles.gorselEkleBtn} onPress={gorselEkleBasin} disabled={gorselYukleniyor} activeOpacity={0.8}>
                {gorselYukleniyor
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <><Feather name={form.gorsel_url ? "refresh-cw" : "camera"} size={12} color="#fff" /><Text style={styles.gorselEkleBtnText}>{form.gorsel_url ? "Değiştir" : "Ekle"}</Text></>
                }
              </TouchableOpacity>
            </View>
            {form.gorsel_url ? (
              <View style={styles.gorselWrap}>
                <Image source={{ uri: form.gorsel_url }} style={styles.gorselOnizleme} resizeMode="cover" />
                <TouchableOpacity
                  style={styles.gorselSilBtn}
                  onPress={() => setForm((f) => ({ ...f, gorsel_url: "" }))}
                  activeOpacity={0.8}
                >
                  <Feather name="x" size={12} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.gorselBos} onPress={gorselEkleBasin} activeOpacity={0.7}>
                <Feather name="image" size={28} color={C.textTertiary} />
                <Text style={styles.gorselBosText}>Görsel eklemek için dokunun</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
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
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.text, flex: 1, textAlign: "center", marginHorizontal: 8 },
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
  satirAktif: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  satirLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: C.text },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: C.background, borderRadius: 10, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14,
    fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
  },
  renkWrap: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 0 },
  renkOnizleme: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: C.border },
  cipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  cip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    backgroundColor: C.background, borderWidth: 1, borderColor: C.border,
  },
  cipAktif: { backgroundColor: C.tint + "15", borderColor: C.tint },
  cipText: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary },
  cipTextAktif: { color: C.tint },
  gorselEkleBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: C.tint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  gorselEkleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: "#fff" },
  gorselWrap: { position: "relative", alignSelf: "flex-start" },
  gorselOnizleme: { width: 160, height: 160, borderRadius: 12 },
  gorselSilBtn: {
    position: "absolute", top: 6, right: 6,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.65)", alignItems: "center", justifyContent: "center",
  },
  gorselBos: {
    alignItems: "center", justifyContent: "center", paddingVertical: 32,
    borderRadius: 12, borderWidth: 1, borderStyle: "dashed", borderColor: C.border, gap: 8,
  },
  gorselBosText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary },
});
