import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
  Image,
  Modal,
  Dimensions,
  ActionSheetIOS,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";

const { width: W } = Dimensions.get("window");
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetSiparis, useUpdateSiparisDurum, useUpdateSiparis } from "@workspace/api-client-react";
import Colors from "@/constants/colors";

const C = Colors.light;

const DURUM_AKISI = ["onay", "kapora", "hazir", "hazir-son", "teslim"];
const durumLabel: Record<string, string> = {
  onay: "Onay Bekliyor",
  kapora: "Kapora Alındı",
  hazir: "Hazırlanıyor",
  "hazir-son": "Hazır",
  teslim: "Teslim Edildi",
  iptal: "İptal",
};
const durumRenk: Record<string, string> = {
  onay: "#6B7280",
  kapora: "#D97706",
  hazir: C.tint,
  "hazir-son": C.green,
  teslim: "#059669",
  iptal: "#DC2626",
};

const PLEKSI_TEL = "905551234567";
const MAX_FOTO = 5;

export default function SiparisDetayScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: siparis, isLoading, refetch } = useGetSiparis(Number(id));
  const { mutateAsync: durumGuncelle } = useUpdateSiparisDurum();
  const { mutateAsync: siparisGuncelle } = useUpdateSiparis();
  const [previewGorsel, setPreviewGorsel] = useState<string | null>(null);
  const [fotoYukleniyor, setFotoYukleniyor] = useState(false);
  const [fotoGaleriIndex, setFotoGaleriIndex] = useState<number | null>(null);
  const galeriRef = useRef<FlatList>(null);

  async function gorselSec(kaynakFn: () => Promise<ImagePicker.ImagePickerResult>) {
    const fotograflar = (siparis?.fotograflar as string[] | null) || [];
    if (fotograflar.length >= MAX_FOTO) {
      Alert.alert("Limit", `En fazla ${MAX_FOTO} fotoğraf eklenebilir.`);
      return;
    }
    setFotoYukleniyor(true);
    try {
      const result = await kaynakFn();
      if (result.canceled || !result.assets?.[0]) return;
      const uri = result.assets[0].uri;
      const optimized = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      const base64 = optimized.base64;
      if (!base64) throw new Error("base64 alınamadı");
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const uploadRes = await fetch(`https://${domain}/api/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, mimetype: "image/jpeg" }),
      });
      if (!uploadRes.ok) throw new Error("Upload başarısız");
      const { url } = await uploadRes.json();
      await fetch(`https://${domain}/api/siparisler/${id}/fotograflar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fotograf: url }),
      });
      refetch();
    } catch {
      Alert.alert("Hata", "Fotoğraf yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setFotoYukleniyor(false);
    }
  }

  function fotoEkleBasin() {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ["İptal", "Kamera", "Galeriden Seç"], cancelButtonIndex: 0 },
        (idx) => {
          if (idx === 1) gorselSec(() => ImagePicker.launchCameraAsync({ quality: 1 }));
          if (idx === 2) gorselSec(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaType.images, quality: 1 }));
        }
      );
    } else {
      Alert.alert("Fotoğraf Ekle", "", [
        { text: "İptal", style: "cancel" },
        { text: "Kamera", onPress: () => gorselSec(() => ImagePicker.launchCameraAsync({ quality: 1 })) },
        { text: "Galeriden Seç", onPress: () => gorselSec(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaType.images, quality: 1 })) },
      ]);
    }
  }

  async function fotoDel(index: number) {
    Alert.alert("Sil", "Bu fotoğrafı silmek istiyor musunuz?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            const domain = process.env.EXPO_PUBLIC_DOMAIN;
            await fetch(`https://${domain}/api/siparisler/${id}/fotograflar/${index}`, { method: "DELETE" });
            refetch();
          } catch {
            Alert.alert("Hata", "Fotoğraf silinemedi.");
          }
        },
      },
    ]);
  }

  async function durumDegistir(yeniDurum: string) {
    try {
      await durumGuncelle({ id: Number(id), data: { durum: yeniDurum as any } });
      refetch();
    } catch {
      Alert.alert("Hata", "Durum güncellenemedi.");
    }
  }

  async function pleksiGuncelle(durum: "bekle" | "verildi" | "geldi") {
    try {
      await siparisGuncelle({ id: Number(id), data: { pleksi_durum: durum } });
      refetch();
    } catch {
      Alert.alert("Hata", "Pleksi durumu güncellenemedi.");
    }
  }

  function waLink(tel: string, mesaj: string) {
    const temizTel = tel.replace(/\D/g, "");
    const url = `https://wa.me/${temizTel.startsWith("0") ? "9" + temizTel : temizTel}?text=${encodeURIComponent(mesaj)}`;
    Linking.openURL(url);
  }

  function waAc(tel: string) {
    const temizTel = tel.replace(/\D/g, "");
    const url = `https://wa.me/${temizTel.startsWith("0") ? "9" + temizTel : temizTel}`;
    Linking.openURL(url);
  }

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingWrap, { paddingTop: insets.top }]}>
        <ActivityIndicator color={C.tint} size="large" />
      </View>
    );
  }

  if (!siparis) {
    return (
      <View style={[styles.container, styles.loadingWrap, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Sipariş bulunamadı</Text>
      </View>
    );
  }

  const mevcut = DURUM_AKISI.indexOf(siparis.durum || "");
  const renk = durumRenk[siparis.durum || "onay"] || C.textSecondary;
  const detaylar = siparis.detaylar as Record<string, any> || {};

  const gelinDamat = detaylar.gelinDamat || siparis.musteri_adi || "";
  const programTarihi = detaylar.programTarihi || "";

  function pleksiGonder() {
    const hasBuket = !!(detaylar.buketGorselUrl && detaylar.buketGorselUrl !== "");
    const hasSandik = !!(detaylar.sandikGorselUrl && detaylar.sandikGorselUrl !== "");
    const takimAdet = hasBuket && hasSandik ? 2 : 1;
    const mesaj = `Merhaba, ${takimAdet} takım, ${gelinDamat} ${programTarihi} siparişi vermek istiyorum, kolay gelsin.`;
    waLink(PLEKSI_TEL, mesaj);
    pleksiGuncelle("verildi");
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Sipariş #{id}</Text>
        <TouchableOpacity
          onPress={() => waLink(siparis.musteri_tel || "", `Merhaba ${siparis.musteri_adi}, siparişiniz hakkında bilgi vermek istedik.`)}
          activeOpacity={0.8}
          style={styles.waBtn}
        >
          <Feather name="message-circle" size={18} color="#25D366" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Müşteri Bilgisi */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{siparis.musteri_adi?.[0] || "?"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.musteriAdi}>{siparis.musteri_adi}</Text>
              <Text style={styles.musteriTel}>{siparis.musteri_tel}</Text>
            </View>
            <View style={[styles.durumBadge, { backgroundColor: renk + "15" }]}>
              <Text style={[styles.durumText, { color: renk }]}>{durumLabel[siparis.durum || "onay"]}</Text>
            </View>
          </View>
          {siparis.musteri_adres ? (
            <View style={styles.infoRow}>
              <Feather name="map-pin" size={13} color={C.textTertiary} />
              <Text style={styles.infoText}>{siparis.musteri_adres}</Text>
            </View>
          ) : null}
          {siparis.teslimat_tarihi ? (
            <View style={styles.infoRow}>
              <Feather name="calendar" size={13} color={C.textTertiary} />
              <Text style={styles.infoText}>{siparis.teslimat_tarihi}</Text>
            </View>
          ) : null}
          {siparis.toplam_fiyat ? (
            <View style={styles.infoRow}>
              <Feather name="tag" size={13} color={C.green} />
              <Text style={[styles.infoText, { color: C.green, fontFamily: "Inter_700Bold" }]}>
                ₺{Number(siparis.toplam_fiyat).toLocaleString("tr-TR")}
              </Text>
            </View>
          ) : null}
          {gelinDamat && gelinDamat !== siparis.musteri_adi ? (
            <View style={styles.infoRow}>
              <Feather name="heart" size={13} color={C.textTertiary} />
              <Text style={styles.infoText}>{gelinDamat}</Text>
            </View>
          ) : null}
          {programTarihi ? (
            <View style={styles.infoRow}>
              <Feather name="star" size={13} color={C.textTertiary} />
              <Text style={styles.infoText}>Program: {programTarihi}</Text>
            </View>
          ) : null}
        </View>

        {/* Süreç Bar */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Durum Akışı</Text>
          <View style={styles.surecWrap}>
            {DURUM_AKISI.map((d, i) => {
              const aktif = i <= mevcut;
              const guncelD = durumRenk[d];
              return (
                <React.Fragment key={d}>
                  <TouchableOpacity
                    style={[styles.surecAdim, aktif && { backgroundColor: guncelD + "15", borderColor: guncelD }]}
                    onPress={() => durumDegistir(d)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.surecDot, { backgroundColor: aktif ? guncelD : C.borderLight }]} />
                    <Text style={[styles.surecText, aktif && { color: guncelD }]}>{durumLabel[d]}</Text>
                  </TouchableOpacity>
                  {i < DURUM_AKISI.length - 1 && (
                    <View style={[styles.surecCizgi, aktif && i < mevcut && { backgroundColor: guncelD }]} />
                  )}
                </React.Fragment>
              );
            })}
          </View>
          <TouchableOpacity
            style={styles.iptalBtn}
            onPress={() => {
              Alert.alert("İptal", "Siparişi iptal etmek istiyor musunuz?", [
                { text: "Hayır", style: "cancel" },
                { text: "İptal Et", style: "destructive", onPress: () => durumDegistir("iptal") },
              ]);
            }}
            activeOpacity={0.8}
          >
            <Feather name="x-circle" size={14} color={C.danger} />
            <Text style={styles.iptalText}>Siparişi İptal Et</Text>
          </TouchableOpacity>
        </View>

        {/* Sipariş Detayı — Görsel Grid */}
        {Object.keys(detaylar).length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sipariş Detayı</Text>

            {/* Görsel Galerisi */}
            {(() => {
              const galeriGorseller = [
                detaylar.buketGorselUrl && { url: detaylar.buketGorselUrl, lbl: "Buket" },
                detaylar.sandikGorselUrl && { url: detaylar.sandikGorselUrl, lbl: "Sandık" },
                detaylar.cikDesignGorselUrl && { url: detaylar.cikDesignGorselUrl, lbl: "Çik. Tasarımı" },
              ].filter(Boolean) as { url: string; lbl: string }[];
              if (galeriGorseller.length === 0) return null;
              return (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: "row", gap: 10, paddingVertical: 2 }}>
                    {galeriGorseller.map((g, i) => (
                      <TouchableOpacity key={i} style={{ alignItems: "center" }} onPress={() => setPreviewGorsel(g.url)} activeOpacity={0.85}>
                        <View style={styles.galThumb}>
                          <Image source={{ uri: g.url }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                        </View>
                        <Text style={styles.galThumbLbl}>{g.lbl}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              );
            })()}

            {/* Müşteri Notu */}
            {detaylar.musteriNotu ? (
              <View style={styles.musteriNotuBox}>
                <Feather name="message-square" size={13} color={C.tintDark} />
                <Text style={styles.musteriNotuText}>{detaylar.musteriNotu}</Text>
              </View>
            ) : null}

            {/* Gelin & Damat + Program */}
            {(detaylar.gelinDamat || detaylar.programTarihi) && (
              <View style={styles.infoBox}>
                {detaylar.gelinDamat ? <InfoRow label="Gelin & Damat" value={detaylar.gelinDamat} /> : null}
                {detaylar.programTarihi ? <InfoRow label="Program Tarihi" value={detaylar.programTarihi} /> : null}
              </View>
            )}

            {/* Grid Satırları */}
            <DetayGridSatir
              left={{
                label: "Çiçek",
                gorsel: null,
                adi: `${detaylar.cicekTur || ""} · ${detaylar.cicekAdet || ""}${detaylar.aranjanTipi ? " · " + (detaylar.aranjanTipi === "buket" ? "Buket" : "Kutu") : ""}`,
                emoji: "🌸",
                onPress: () => {},
              }}
              right={{
                label: "Yazı Alanı",
                gorsel: detaylar.yazialaniGorselUrl || null,
                adi: detaylar.yazialani || "—",
                altBilgi: detaylar.seritYazisi || "",
                emoji: "✍️",
                onPress: detaylar.yazialaniGorselUrl ? () => setPreviewGorsel(detaylar.yazialaniGorselUrl) : () => {},
              }}
            />

            {(detaylar.anneModel || detaylar.kahveModel) ? (
              <DetayGridSatir
                left={{
                  label: "Anne Gülü",
                  gorsel: detaylar.anneModelGorselUrl || null,
                  adi: detaylar.anneModel || "—",
                  altBilgi: detaylar.anneAdet ? `${detaylar.anneAdet} adet` : "",
                  emoji: "💐",
                  onPress: detaylar.anneModelGorselUrl ? () => setPreviewGorsel(detaylar.anneModelGorselUrl) : () => {},
                }}
                right={{
                  label: "Kahve Yanı",
                  gorsel: detaylar.kahveModelGorselUrl || null,
                  adi: detaylar.kahveModel || "—",
                  altBilgi: detaylar.kahveAdet ? `${detaylar.kahveAdet} adet` : "",
                  emoji: "☕",
                  onPress: detaylar.kahveModelGorselUrl ? () => setPreviewGorsel(detaylar.kahveModelGorselUrl) : () => {},
                }}
              />
            ) : null}

            {(detaylar.sandik || detaylar.buketModeli) ? (
              <DetayGridSatir
                left={{
                  label: "Sandık",
                  gorsel: detaylar.sandikGorselUrl || null,
                  adi: detaylar.sandik || "—",
                  emoji: "🎁",
                  onPress: detaylar.sandikGorselUrl ? () => setPreviewGorsel(detaylar.sandikGorselUrl) : () => {},
                }}
                right={{
                  label: "Süsleme",
                  gorsel: detaylar.suslemeGorselUrl || null,
                  adi: detaylar.susleme || "—",
                  emoji: "🎀",
                  bize: detaylar.susleme === "Bize bırakıldı",
                  onPress: detaylar.suslemeGorselUrl ? () => setPreviewGorsel(detaylar.suslemeGorselUrl) : () => {},
                }}
              />
            ) : null}

            {detaylar.cikolataAdet ? (
              <DetayGridSatir
                left={{
                  label: "Çikolata",
                  gorsel: null,
                  adi: `${detaylar.cikolataRenk === "gold" ? "Gold" : "Gümüş"} · ${detaylar.cikolataAdet} adet`,
                  altBilgi: detaylar.draje ? "Drajeli" : "+16 Çikolata",
                  emoji: "🍫",
                  onPress: () => {},
                }}
                right={{
                  label: "Çik. Tasarımı",
                  gorsel: detaylar.cikDesignGorselUrl || null,
                  adi: detaylar.cikolataDesign || "—",
                  emoji: "🎨",
                  bize: detaylar.cikolataDesign === "Bize bırakıldı",
                  kendinCik: detaylar.kendinCik,
                  onPress: detaylar.cikDesignGorselUrl ? () => setPreviewGorsel(detaylar.cikDesignGorselUrl) : () => {},
                }}
              />
            ) : null}

            {detaylar.buketModeli ? (
              <View style={styles.buketRow}>
                <DetayKart
                  label="Buket Modeli"
                  gorsel={detaylar.buketGorselUrl || null}
                  adi={detaylar.buketModeli}
                  emoji="💐"
                  wide
                  onPress={detaylar.buketGorselUrl ? () => setPreviewGorsel(detaylar.buketGorselUrl) : () => {}}
                />
              </View>
            ) : null}

            {detaylar.kagitRenk ? (
              <View style={styles.infoBox}>
                <InfoRow label="Kağıt Rengi" value={detaylar.kagitRenk} />
              </View>
            ) : null}
          </View>
        )}

        {/* Tam Ekran Görsel Modal */}
        <Modal visible={!!previewGorsel} transparent animationType="fade" onRequestClose={() => setPreviewGorsel(null)}>
          <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.93)", justifyContent: "center", alignItems: "center" }}>
            <TouchableOpacity
              style={{ position: "absolute", top: insets.top + 12, right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", zIndex: 10 }}
              onPress={() => setPreviewGorsel(null)}
            >
              <Feather name="x" size={20} color="#fff" />
            </TouchableOpacity>
            {previewGorsel && (
              <Image source={{ uri: previewGorsel }} style={{ width: W, height: W * 1.2 }} resizeMode="contain" />
            )}
          </View>
        </Modal>

        {/* Pleksi Modülü */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pleksi</Text>
          <View style={styles.pleksiRow}>
            {(["bekle", "verildi", "geldi"] as const).map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.pleksiChip, (siparis.pleksi_durum || "bekle") === d && styles.pleksiChipActive]}
                onPress={() => pleksiGuncelle(d)}
                activeOpacity={0.8}
              >
                <Text style={[styles.pleksiText, (siparis.pleksi_durum || "bekle") === d && styles.pleksiTextActive]}>
                  {d === "bekle" ? "Bekliyor" : d === "verildi" ? "Verildi" : "Teslim Alındı"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.pleksiActions}>
            <TouchableOpacity style={styles.pleksiGonderBtn} onPress={pleksiGonder} activeOpacity={0.8}>
              <Feather name="send" size={14} color="#fff" />
              <Text style={styles.pleksiGonderText}>Gönder</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pleksiKontrolBtn} onPress={() => waAc(PLEKSI_TEL)} activeOpacity={0.8}>
              <Feather name="phone" size={14} color="#25D366" />
              <Text style={styles.pleksiKontrolText}>Kontrol Et</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pleksiYenileBtn} onPress={() => refetch()} activeOpacity={0.8}>
              <Feather name="refresh-cw" size={14} color={C.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Ürün Fotoğrafları */}
        {(() => {
          const fotograflar = (siparis.fotograflar as string[] | null) || [];
          return (
            <View style={styles.card}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <Text style={[styles.cardTitle, { marginBottom: 0, flex: 1 }]}>Ürün Fotoğrafları</Text>
                {fotograflar.length < MAX_FOTO && (
                  <TouchableOpacity
                    style={styles.fotoEkleBtn}
                    onPress={fotoEkleBasin}
                    disabled={fotoYukleniyor}
                    activeOpacity={0.8}
                  >
                    {fotoYukleniyor
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <><Feather name="camera" size={13} color="#fff" /><Text style={styles.fotoEkleBtnText}>Ekle</Text></>
                    }
                  </TouchableOpacity>
                )}
              </View>
              {fotograflar.length === 0 ? (
                <TouchableOpacity style={styles.fotoBosSec} onPress={fotoEkleBasin} activeOpacity={0.7}>
                  <Feather name="image" size={28} color={C.textTertiary} />
                  <Text style={styles.fotoBosText}>Ürün fotoğrafı eklemek için dokunun</Text>
                </TouchableOpacity>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    {fotograflar.map((url: string, i: number) => (
                      <View key={i} style={styles.fotoThumbWrap}>
                        <TouchableOpacity
                          onPress={() => {
                            setFotoGaleriIndex(i);
                            setTimeout(() => {
                              galeriRef.current?.scrollToIndex({ index: i, animated: false });
                            }, 50);
                          }}
                          activeOpacity={0.85}
                          style={styles.fotoThumb}
                        >
                          <Image source={{ uri: url }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.fotoDelBtn}
                          onPress={() => fotoDel(i)}
                          activeOpacity={0.8}
                        >
                          <Feather name="x" size={10} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}
            </View>
          );
        })()}

        {/* Fotoğraf Tam Ekran Galeri Modal */}
        {(() => {
          const fotograflar = (siparis.fotograflar as string[] | null) || [];
          return (
            <Modal visible={fotoGaleriIndex !== null} transparent animationType="fade" onRequestClose={() => setFotoGaleriIndex(null)}>
              <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)" }}>
                <TouchableOpacity
                  style={{ position: "absolute", top: insets.top + 12, right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", zIndex: 10 }}
                  onPress={() => setFotoGaleriIndex(null)}
                >
                  <Feather name="x" size={20} color="#fff" />
                </TouchableOpacity>
                {fotograflar.length > 0 && fotoGaleriIndex !== null && (
                  <>
                    <FlatList
                      ref={galeriRef}
                      data={fotograflar}
                      horizontal
                      pagingEnabled
                      showsHorizontalScrollIndicator={false}
                      keyExtractor={(_, i) => String(i)}
                      initialScrollIndex={fotoGaleriIndex}
                      getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
                      onMomentumScrollEnd={(e) => {
                        const newIndex = Math.round(e.nativeEvent.contentOffset.x / W);
                        setFotoGaleriIndex(newIndex);
                      }}
                      renderItem={({ item }) => (
                        <View style={{ width: W, flex: 1, justifyContent: "center", alignItems: "center" }}>
                          <Image source={{ uri: item }} style={{ width: W, height: W * 1.3 }} resizeMode="contain" />
                        </View>
                      )}
                      style={{ flex: 1 }}
                    />
                    {fotograflar.length > 1 && (
                      <View style={{ position: "absolute", bottom: insets.bottom + 20, left: 0, right: 0, flexDirection: "row", justifyContent: "center", gap: 6 }}>
                        {fotograflar.map((_, i) => (
                          <View key={i} style={{ width: i === fotoGaleriIndex ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === fotoGaleriIndex ? "#fff" : "rgba(255,255,255,0.4)" }} />
                        ))}
                      </View>
                    )}
                  </>
                )}
              </View>
            </Modal>
          );
        })()}

        {/* WhatsApp Şablonları */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>WhatsApp Şablonları</Text>
          <View style={styles.waBtns}>
            <TouchableOpacity
              style={styles.waMesajBtn}
              onPress={() => waLink(siparis.musteri_tel || "", `Merhaba ${siparis.musteri_adi}! Siparişiniz onaylandı. Kapora ödemesi için: ${siparis.musteri_tel} numarasına iletişim.`)}
              activeOpacity={0.8}
            >
              <Feather name="dollar-sign" size={14} color={C.warning} />
              <Text style={styles.waMesajText}>Kapora Hatırlatma</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.waMesajBtn}
              onPress={() => waLink(siparis.musteri_tel || "", `Merhaba ${siparis.musteri_adi}! Çiçek aranjmanınız hazır. Sizi bilgilendirmek istedik. 🌸`)}
              activeOpacity={0.8}
            >
              <Feather name="check" size={14} color={C.green} />
              <Text style={styles.waMesajText}>Hazır Bildirimi</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.waMesajBtn}
              onPress={async () => {
                const fotograflar = (siparis.fotograflar as string[] | null) || [];
                const mesaj = `Merhaba ${siparis.musteri_adi}! Siparişiniz teslim edildi. Güzel bir deneyim yaşattığımızı umuyoruz. 💐`;
                if (fotograflar.length > 0) {
                  try {
                    const isAvailable = await Sharing.isAvailableAsync();
                    if (isAvailable) {
                      for (const url of fotograflar) {
                        const filename = url.split("/").pop() || `foto_${Date.now()}.jpg`;
                        const localUri = FileSystem.cacheDirectory + filename;
                        const { uri: downloadedUri } = await FileSystem.downloadAsync(url, localUri);
                        await Sharing.shareAsync(downloadedUri, { mimeType: "image/jpeg", dialogTitle: "Ürün Fotoğrafını Paylaş" });
                      }
                    }
                  } catch {
                    Alert.alert("Hata", "Fotoğraflar paylaşılamadı.");
                  }
                }
                waLink(siparis.musteri_tel || "", mesaj);
              }}
              activeOpacity={0.8}
            >
              <Feather name="truck" size={14} color={C.tint} />
              <Text style={styles.waMesajText}>Teslim Mesajı</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

type DetayKartProps = {
  label: string;
  gorsel: string | null;
  adi: string;
  altBilgi?: string;
  emoji?: string;
  bize?: boolean;
  kendinCik?: boolean;
  wide?: boolean;
  onPress: () => void;
};

function DetayKart({ label, gorsel, adi, altBilgi, emoji, bize, kendinCik, wide, onPress }: DetayKartProps) {
  const C = Colors.light;
  return (
    <TouchableOpacity
      style={[styles.detayKart, wide && styles.detayKartWide]}
      onPress={onPress}
      activeOpacity={gorsel ? 0.8 : 1}
    >
      <View style={styles.detayKartImg}>
        {gorsel ? (
          <Image source={{ uri: gorsel }} style={StyleSheet.absoluteFillObject as any} resizeMode="cover" />
        ) : (
          <View style={styles.detayKartPlaceholder}>
            <Text style={{ fontSize: 24 }}>{emoji || "📦"}</Text>
          </View>
        )}
        {bize && (
          <View style={styles.bizeOverlay}>
            <Text style={styles.bizeText}>Bize bırakıldı</Text>
          </View>
        )}
        {kendinCik && (
          <View style={styles.bizeOverlay}>
            <Text style={styles.bizeText}>Kendi görseli</Text>
          </View>
        )}
        <View style={styles.labelBadge}>
          <Text style={styles.labelBadgeText}>{label}</Text>
        </View>
      </View>
      <Text style={styles.detayKartAdi} numberOfLines={2}>{adi}</Text>
      {altBilgi ? <Text style={styles.detayKartAlt} numberOfLines={1}>{altBilgi}</Text> : null}
    </TouchableOpacity>
  );
}

type GridSatirProps = {
  left: DetayKartProps;
  right: DetayKartProps;
};

function DetayGridSatir({ left, right }: GridSatirProps) {
  return (
    <View style={styles.gridSatir}>
      <DetayKart {...left} />
      <DetayKart {...right} />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detayRow}>
      <Text style={styles.detayLabel}>{label}</Text>
      <Text style={styles.detayValue}>{value}</Text>
    </View>
  );
}

const KART_W = (W - 32 - 32 - 8) / 2;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  loadingWrap: { alignItems: "center", justifyContent: "center" },
  errorText: { fontFamily: "Inter_500Medium", fontSize: 15, color: C.textSecondary },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topTitle: { flex: 1, fontFamily: "Inter_700Bold", fontSize: 18, color: C.text },
  waBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#25D36615", alignItems: "center", justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff", borderRadius: 16,
    marginHorizontal: 16, marginBottom: 12, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  cardTitle: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.text, marginBottom: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.champagne, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 18, color: C.tintDark },
  musteriAdi: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.text },
  musteriTel: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textSecondary },
  durumBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  durumText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  infoText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textSecondary },
  surecWrap: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 4, marginBottom: 12 },
  surecAdim: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
    borderWidth: 1, borderColor: C.borderLight, flexDirection: "row", alignItems: "center", gap: 5,
  },
  surecDot: { width: 7, height: 7, borderRadius: 4 },
  surecText: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textTertiary },
  surecCizgi: { width: 12, height: 2, backgroundColor: C.borderLight, borderRadius: 1 },
  iptalBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingVertical: 10, justifyContent: "center", borderRadius: 10, backgroundColor: C.danger + "08",
  },
  iptalText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.danger },
  musteriNotuBox: {
    flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: C.tint + "10",
    borderRadius: 10, padding: 10, marginBottom: 12,
  },
  musteriNotuText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.tintDark, flex: 1 },
  infoBox: { marginBottom: 12, borderRadius: 10, backgroundColor: C.background, padding: 8 },
  detayRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  detayLabel: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textSecondary },
  detayValue: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.text },
  gridSatir: { flexDirection: "row", gap: 8, marginBottom: 8 },
  buketRow: { marginBottom: 8 },
  detayKart: { width: KART_W, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: C.borderLight },
  detayKartWide: { width: "100%" },
  detayKartImg: { width: "100%", height: KART_W * 0.9, backgroundColor: "#f5f5f5", position: "relative" },
  detayKartPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  bizeOverlay: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "rgba(0,0,0,0.5)", paddingVertical: 4, alignItems: "center",
  },
  bizeText: { fontFamily: "Inter_500Medium", fontSize: 10, color: "#fff" },
  labelBadge: {
    position: "absolute", top: 6, left: 6,
    backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  labelBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: "#fff" },
  detayKartAdi: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: C.text, padding: 8, paddingBottom: 2 },
  detayKartAlt: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textSecondary, paddingHorizontal: 8, paddingBottom: 8 },
  galThumb: { width: 90, height: 90, borderRadius: 12, overflow: "hidden", backgroundColor: C.backgroundSecondary },
  galThumbLbl: { fontFamily: "Inter_500Medium", fontSize: 10, color: C.textTertiary, marginTop: 4, textAlign: "center" },
  pleksiRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  pleksiChip: {
    flex: 1, paddingVertical: 9, borderRadius: 10,
    borderWidth: 1, borderColor: C.border, alignItems: "center",
  },
  pleksiChipActive: { borderColor: C.tint, backgroundColor: C.tint + "10" },
  pleksiText: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textSecondary },
  pleksiTextActive: { color: C.tintDark },
  pleksiActions: { flexDirection: "row", gap: 8 },
  pleksiGonderBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingVertical: 10, borderRadius: 10, backgroundColor: "#25D366",
  },
  pleksiGonderText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: "#fff" },
  pleksiKontrolBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingVertical: 10, borderRadius: 10, backgroundColor: "#25D36612",
    borderWidth: 1, borderColor: "#25D36630",
  },
  pleksiKontrolText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: "#25D366" },
  pleksiYenileBtn: {
    width: 42, alignItems: "center", justifyContent: "center",
    borderRadius: 10, borderWidth: 1, borderColor: C.borderLight, backgroundColor: C.background,
  },
  waBtns: { gap: 8 },
  waMesajBtn: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12,
    backgroundColor: C.background, borderWidth: 1, borderColor: C.borderLight,
  },
  waMesajText: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.text },
  fotoEkleBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: C.tint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  fotoEkleBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 12, color: "#fff" },
  fotoBosSec: {
    alignItems: "center", justifyContent: "center", gap: 8,
    paddingVertical: 28, borderRadius: 12, borderWidth: 1, borderStyle: "dashed", borderColor: C.border,
  },
  fotoBosText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary },
  fotoThumbWrap: { position: "relative", width: 80, height: 80 },
  fotoThumb: { width: 80, height: 80, borderRadius: 10, overflow: "hidden", backgroundColor: "#f0f0f0" },
  fotoDelBtn: {
    position: "absolute", top: 3, right: 3,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: "rgba(0,0,0,0.65)", alignItems: "center", justifyContent: "center",
  },
});
