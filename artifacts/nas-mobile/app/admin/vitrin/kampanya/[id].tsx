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

const KATEGORILER_OPTS = ["Kız İsteme", "Nişan", "Düğün", "Sünnet", "Doğum Günü", "Sevgililer Günü", "Anneler Günü", "Diğer"];
const PROD_TYPE_OPTS = ["buket", "sandik", "sunum", "aranjman", "karma"];
const ON_SECIM_ALANLARI = [
  { key: "cicekTur", label: "Çiçek Türü" },
  { key: "cicekAdet", label: "Çiçek Adedi" },
  { key: "aranjanTipi", label: "Aranjan Tipi" },
  { key: "sandikModel", label: "Sandık Modeli" },
  { key: "cikolataAdet", label: "Çikolata Adedi" },
];
const ICERIK_ALANLARI = ["buket", "sandik", "hediye"] as const;
const MAX_GORSEL = 6;

type IcerikKey = typeof ICERIK_ALANLARI[number];

function bos() {
  return {
    baslik: "",
    aciklama: "",
    fiyat: "",
    fiyat_etiketi: "",
    aktif: true,
    sira: 0,
    detaylar: {
      kategori: "",
      prodType: "",
      gorseller: [] as string[],
      icerik: { buket: [] as string[], sandik: [] as string[], hediye: [] as string[] },
      on_secimler: { cicekTur: "", cicekAdet: "", aranjanTipi: "", sandikModel: "", cikolataAdet: "" },
      kilitli: [] as string[],
    },
  };
}

export default function KampanyaEditScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isYeni = id === "yeni";

  const [form, setForm] = useState(bos());
  const [loading, setLoading] = useState(!isYeni);
  const [saving, setSaving] = useState(false);
  const [gorselYukleniyor, setGorselYukleniyor] = useState(false);

  useEffect(() => {
    if (isYeni) return;
    (async () => {
      try {
        const res = await fetch(`https://${DOMAIN}/api/vitrin/${id}`);
        const data = await res.json();
        if (data) {
          const d = data.detaylar || {};
          setForm({
            baslik: data.baslik || "",
            aciklama: data.aciklama || "",
            fiyat: data.fiyat ? String(data.fiyat) : "",
            fiyat_etiketi: data.fiyat_etiketi || "",
            aktif: !!data.aktif,
            sira: data.sira || 0,
            detaylar: {
              kategori: d.kategori || "",
              prodType: d.prodType || "",
              gorseller: d.gorseller || [],
              icerik: {
                buket: d.icerik?.buket || [],
                sandik: d.icerik?.sandik || [],
                hediye: d.icerik?.hediye || [],
              },
              on_secimler: {
                cicekTur: d.on_secimler?.cicekTur || "",
                cicekAdet: d.on_secimler?.cicekAdet || "",
                aranjanTipi: d.on_secimler?.aranjanTipi || "",
                sandikModel: d.on_secimler?.sandikModel || "",
                cikolataAdet: d.on_secimler?.cikolataAdet || "",
              },
              kilitli: d.kilitli || [],
            },
          });
        }
      } catch {
        Alert.alert("Hata", "Kampanya yüklenemedi.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function setDetaylar(key: string, val: any) {
    setForm((f) => ({ ...f, detaylar: { ...f.detaylar, [key]: val } }));
  }
  function setOnSecim(key: string, val: string) {
    setForm((f) => ({ ...f, detaylar: { ...f.detaylar, on_secimler: { ...f.detaylar.on_secimler, [key]: val } } }));
  }
  function setIcerikSatir(grup: IcerikKey, idx: number, val: string) {
    setForm((f) => {
      const arr = [...(f.detaylar.icerik[grup] || [])];
      arr[idx] = val;
      return { ...f, detaylar: { ...f.detaylar, icerik: { ...f.detaylar.icerik, [grup]: arr } } };
    });
  }
  function icerikEkle(grup: IcerikKey) {
    setForm((f) => ({
      ...f,
      detaylar: { ...f.detaylar, icerik: { ...f.detaylar.icerik, [grup]: [...(f.detaylar.icerik[grup] || []), ""] } },
    }));
  }
  function icerikSil(grup: IcerikKey, idx: number) {
    setForm((f) => {
      const arr = [...(f.detaylar.icerik[grup] || [])].filter((_, i) => i !== idx);
      return { ...f, detaylar: { ...f.detaylar, icerik: { ...f.detaylar.icerik, [grup]: arr } } };
    });
  }

  function kilitliToggle(key: string) {
    setForm((f) => {
      const k = f.detaylar.kilitli.includes(key)
        ? f.detaylar.kilitli.filter((x) => x !== key)
        : [...f.detaylar.kilitli, key];
      return { ...f, detaylar: { ...f.detaylar, kilitli: k } };
    });
  }

  async function gorselSec(kaynakFn: () => Promise<ImagePicker.ImagePickerResult>) {
    if (form.detaylar.gorseller.length >= MAX_GORSEL) {
      Alert.alert("Limit", `En fazla ${MAX_GORSEL} görsel eklenebilir.`);
      return;
    }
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
      setDetaylar("gorseller", [...form.detaylar.gorseller, url]);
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
      Alert.alert("Görsel Ekle", "", [
        { text: "İptal", style: "cancel" },
        { text: "Kamera", onPress: () => gorselSec(() => ImagePicker.launchCameraAsync({ quality: 1 })) },
        { text: "Galeriden Seç", onPress: () => gorselSec(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaType.images, quality: 1 })) },
      ]);
    }
  }

  function gorselSilLocal(idx: number) {
    setDetaylar("gorseller", form.detaylar.gorseller.filter((_: any, i: number) => i !== idx));
  }

  async function kaydet() {
    if (!form.baslik.trim()) {
      Alert.alert("Uyarı", "Kampanya başlığı gerekli.");
      return;
    }
    setSaving(true);
    try {
      type KampanyaPayload = {
        blok_tipi: string;
        baslik: string;
        aciklama?: string;
        fiyat?: number;
        fiyat_etiketi?: string;
        aktif: boolean;
        sira: number;
        detaylar: typeof form.detaylar;
      };
      const payload: KampanyaPayload = {
        blok_tipi: "kampanya",
        baslik: form.baslik.trim(),
        aciklama: form.aciklama.trim() || undefined,
        fiyat: form.fiyat ? parseFloat(form.fiyat) : undefined,
        fiyat_etiketi: form.fiyat_etiketi.trim() || undefined,
        aktif: form.aktif,
        sira: form.sira,
        detaylar: form.detaylar,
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
        <Text style={styles.headerTitle}>{isYeni ? "Yeni Kampanya" : "Kampanya Düzenle"}</Text>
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

        {/* Temel Bilgiler */}
        <View style={styles.kart}>
          <Text style={styles.kartBaslik}>Temel Bilgiler</Text>

          <View style={styles.satirAktif}>
            <Text style={styles.satirLabel}>Aktif</Text>
            <Switch
              value={form.aktif}
              onValueChange={(v) => setForm((f) => ({ ...f, aktif: v }))}
              thumbColor={form.aktif ? C.tint : "#ccc"}
              trackColor={{ true: C.tint + "60", false: "#ddd" }}
            />
          </View>

          <Text style={styles.inputLabel}>Kampanya Başlığı *</Text>
          <TextInput
            style={styles.input}
            value={form.baslik}
            onChangeText={(v) => setForm((f) => ({ ...f, baslik: v }))}
            placeholder="Kız İsteme Organizasyonu"
            placeholderTextColor={C.textTertiary}
          />

          <Text style={styles.inputLabel}>Açıklama</Text>
          <TextInput
            style={[styles.input, { minHeight: 70, textAlignVertical: "top" }]}
            value={form.aciklama}
            onChangeText={(v) => setForm((f) => ({ ...f, aciklama: v }))}
            placeholder="Kısa kampanya açıklaması"
            placeholderTextColor={C.textTertiary}
            multiline
          />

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
                placeholder="Örn: 5.950₺'den"
                placeholderTextColor={C.textTertiary}
              />
            </View>
          </View>

          <Text style={styles.inputLabel}>Sıra</Text>
          <TextInput
            style={styles.input}
            value={String(form.sira)}
            onChangeText={(v) => setForm((f) => ({ ...f, sira: parseInt(v) || 0 }))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={C.textTertiary}
          />

          <Text style={styles.inputLabel}>Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {KATEGORILER_OPTS.map((k) => (
                <TouchableOpacity
                  key={k}
                  style={[styles.cip, form.detaylar.kategori === k && styles.cipAktif]}
                  onPress={() => setDetaylar("kategori", k)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.cipText, form.detaylar.kategori === k && styles.cipTextAktif]}>{k}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.inputLabel}>Ürün Tipi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {PROD_TYPE_OPTS.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.cip, form.detaylar.prodType === p && styles.cipAktif]}
                  onPress={() => setDetaylar("prodType", p)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.cipText, form.detaylar.prodType === p && styles.cipTextAktif]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Görseller */}
        <View style={styles.kart}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <Text style={[styles.kartBaslik, { marginBottom: 0, flex: 1 }]}>Görseller ({form.detaylar.gorseller.length}/{MAX_GORSEL})</Text>
            {form.detaylar.gorseller.length < MAX_GORSEL && (
              <TouchableOpacity style={styles.gorselEkleBtn} onPress={gorselEkleBasin} disabled={gorselYukleniyor} activeOpacity={0.8}>
                {gorselYukleniyor
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <><Feather name="image" size={13} color="#fff" /><Text style={styles.gorselEkleBtnText}>Ekle</Text></>
                }
              </TouchableOpacity>
            )}
          </View>
          {form.detaylar.gorseller.length === 0 ? (
            <TouchableOpacity style={styles.gorselBos} onPress={gorselEkleBasin} activeOpacity={0.7}>
              <Feather name="image" size={28} color={C.textTertiary} />
              <Text style={{ fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary, marginTop: 6 }}>Görsel eklemek için dokunun</Text>
            </TouchableOpacity>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {form.detaylar.gorseller.map((url: string, i: number) => (
                  <View key={i} style={{ position: "relative", width: 90, height: 90 }}>
                    <Image source={{ uri: url }} style={{ width: 90, height: 90, borderRadius: 10 }} resizeMode="cover" />
                    <TouchableOpacity
                      style={styles.gorselDelBtn}
                      onPress={() => gorselSilLocal(i)}
                      activeOpacity={0.8}
                    >
                      <Feather name="x" size={11} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>

        {/* İçerik Listesi */}
        <View style={styles.kart}>
          <Text style={styles.kartBaslik}>İçerik Listesi</Text>
          {ICERIK_ALANLARI.map((grup) => (
            <View key={grup} style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                <Text style={styles.inputLabel}>{grup === "buket" ? "Buket" : grup === "sandik" ? "Sandık" : "Hediye"} İçerikleri</Text>
                <TouchableOpacity style={styles.satırEkleBtn} onPress={() => icerikEkle(grup)} activeOpacity={0.7}>
                  <Feather name="plus" size={12} color={C.tint} />
                </TouchableOpacity>
              </View>
              {(form.detaylar.icerik[grup] || []).map((satir: string, i: number) => (
                <View key={i} style={styles.icerikSatirWrap}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    value={satir}
                    onChangeText={(v) => setIcerikSatir(grup, i, v)}
                    placeholder="Örn: 51 Gül Buketi"
                    placeholderTextColor={C.textTertiary}
                  />
                  <TouchableOpacity
                    style={styles.icerikDelBtn}
                    onPress={() => icerikSil(grup, i)}
                    activeOpacity={0.7}
                  >
                    <Feather name="x" size={14} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              ))}
              {(form.detaylar.icerik[grup] || []).length === 0 && (
                <Text style={styles.bosIcerikText}>Henüz satır yok. + ile ekleyin.</Text>
              )}
            </View>
          ))}
        </View>

        {/* Ön Seçimler & Kilitli Alanlar */}
        <View style={styles.kart}>
          <Text style={styles.kartBaslik}>Ön Seçimler</Text>
          <Text style={styles.kartAciklama}>Bu kampanya seçildiğinde otomatik doldurulacak değerler. Kilitli işaretlenenler müşteri tarafından değiştirilemez.</Text>
          {ON_SECIM_ALANLARI.map((alan) => (
            <View key={alan.key} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                <Text style={[styles.inputLabel, { marginBottom: 0, flex: 1 }]}>{alan.label}</Text>
                <TouchableOpacity
                  style={[styles.kilitBtn, form.detaylar.kilitli.includes(alan.key) && styles.kilitBtnAktif]}
                  onPress={() => kilitliToggle(alan.key)}
                  activeOpacity={0.7}
                >
                  <Feather
                    name={form.detaylar.kilitli.includes(alan.key) ? "lock" : "unlock"}
                    size={12}
                    color={form.detaylar.kilitli.includes(alan.key) ? C.tint : C.textTertiary}
                  />
                  <Text style={[styles.kilitBtnText, form.detaylar.kilitli.includes(alan.key) && { color: C.tint }]}>
                    {form.detaylar.kilitli.includes(alan.key) ? "Kilitli" : "Kilitsiz"}
                  </Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                value={(form.detaylar.on_secimler as any)[alan.key]}
                onChangeText={(v) => setOnSecim(alan.key, v)}
                placeholder={`${alan.label} değeri`}
                placeholderTextColor={C.textTertiary}
                keyboardType={alan.key.includes("Adet") ? "number-pad" : "default"}
              />
            </View>
          ))}
        </View>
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
  kartAciklama: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary, lineHeight: 17, marginBottom: 14, marginTop: -8 },
  satirAktif: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  satirLabel: { fontFamily: "Inter_500Medium", fontSize: 14, color: C.text },
  inputLabel: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: C.background, borderRadius: 10, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12,
    fontFamily: "Inter_400Regular", fontSize: 14, color: C.text,
  },
  cip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    backgroundColor: C.background, borderWidth: 1, borderColor: C.border,
    marginBottom: 12,
  },
  cipAktif: { backgroundColor: C.tint + "15", borderColor: C.tint },
  cipText: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary },
  cipTextAktif: { color: C.tint },
  gorselEkleBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: C.tint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  gorselEkleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: "#fff" },
  gorselBos: {
    alignItems: "center", justifyContent: "center", paddingVertical: 24,
    borderRadius: 12, borderWidth: 1, borderStyle: "dashed", borderColor: C.border,
  },
  gorselDelBtn: {
    position: "absolute", top: 3, right: 3,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.65)", alignItems: "center", justifyContent: "center",
  },
  satırEkleBtn: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: C.tint,
    alignItems: "center", justifyContent: "center", marginLeft: 8,
  },
  icerikSatirWrap: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  icerikDelBtn: {
    width: 32, height: 42, alignItems: "center", justifyContent: "center",
  },
  bosIcerikText: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, fontStyle: "italic" },
  kilitBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
    backgroundColor: C.background, borderWidth: 1, borderColor: C.border,
  },
  kilitBtnAktif: { borderColor: C.tint, backgroundColor: C.tint + "10" },
  kilitBtnText: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textTertiary },
});
