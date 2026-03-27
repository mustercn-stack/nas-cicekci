import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ActivityIndicator, Alert,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

type Urun = {
  id: number;
  kategori: string;
  tip: string;
  baslik: string;
  alt_baslik?: string;
  fiyat?: string;
  gorseller?: string[];
  etiketler?: string[];
  aktif: boolean;
  sira: number;
};

const kategoriLabel: Record<string, string> = {
  kiz_isteme: "Kız İsteme",
  bebek: "Bebek",
  diger: "Diğer",
};
const tipLabel: Record<string, string> = {
  set: "Set",
  tekli: "Tekli",
  diy: "Kendin Oluştur",
};

export default function UrunlerAdminScreen() {
  const insets = useSafeAreaInsets();
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  const yukle = useCallback(async () => {
    setYukleniyor(true);
    try {
      const res = await fetch(`https://${DOMAIN}/api/urunler/admin/hepsi`);
      const data = await res.json();
      setUrunler(data);
    } catch {
      Alert.alert("Hata", "Ürünler yüklenemedi.");
    }
    setYukleniyor(false);
  }, []);

  useFocusEffect(useCallback(() => { yukle(); }, [yukle]));

  async function aktifDegistir(id: number, aktif: boolean) {
    try {
      await fetch(`https://${DOMAIN}/api/urunler/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aktif: !aktif }),
      });
      setUrunler((prev) => prev.map((u) => u.id === id ? { ...u, aktif: !aktif } : u));
    } catch {
      Alert.alert("Hata", "Durum değiştirilemedi.");
    }
  }

  async function sil(id: number, baslik: string) {
    Alert.alert("Ürünü Sil", `"${baslik}" ürününü silmek istiyor musunuz?`, [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            await fetch(`https://${DOMAIN}/api/urunler/${id}`, { method: "DELETE" });
            setUrunler((prev) => prev.filter((u) => u.id !== id));
          } catch {
            Alert.alert("Hata", "Ürün silinemedi.");
          }
        }
      },
    ]);
  }

  function renderItem({ item }: { item: Urun }) {
    return (
      <View style={s.kart}>
        {item.gorseller?.[0] ? (
          <Image source={{ uri: item.gorseller[0] }} style={s.kartImg} resizeMode="cover" />
        ) : (
          <View style={[s.kartImg, s.kartImgPlaceholder]}>
            <Feather name="image" size={22} color={C.textTertiary} />
          </View>
        )}
        <View style={s.kartBody}>
          <View style={s.kartBadgeRow}>
            <View style={s.badge}>
              <Text style={s.badgeText}>{kategoriLabel[item.kategori] || item.kategori}</Text>
            </View>
            <View style={[s.badge, { backgroundColor: C.green + "15" }]}>
              <Text style={[s.badgeText, { color: C.green }]}>{tipLabel[item.tip] || item.tip}</Text>
            </View>
            {!item.aktif && (
              <View style={[s.badge, { backgroundColor: C.danger + "15" }]}>
                <Text style={[s.badgeText, { color: C.danger }]}>Pasif</Text>
              </View>
            )}
          </View>
          <Text style={s.kartNm} numberOfLines={1}>{item.baslik}</Text>
          {item.alt_baslik && <Text style={s.kartAlt} numberOfLines={1}>{item.alt_baslik}</Text>}
          {item.fiyat && (
            <Text style={s.kartFiy}>{Number(item.fiyat).toLocaleString("tr-TR")} ₺</Text>
          )}
        </View>
        <View style={s.kartAksiyonlar}>
          <TouchableOpacity
            style={s.aksiyonBtn}
            onPress={() => router.push({ pathname: "/admin/urun/[id]", params: { id: String(item.id) } })}
            activeOpacity={0.7}
          >
            <Feather name="edit-2" size={16} color={C.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.aksiyonBtn, { backgroundColor: item.aktif ? C.success + "15" : C.danger + "15" }]}
            onPress={() => aktifDegistir(item.id, item.aktif)}
            activeOpacity={0.7}
          >
            <Feather name={item.aktif ? "eye" : "eye-off"} size={16} color={item.aktif ? C.success : C.danger} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.aksiyonBtn, { backgroundColor: C.danger + "15" }]}
            onPress={() => sil(item.id, item.baslik)}
            activeOpacity={0.7}
          >
            <Feather name="trash-2" size={16} color={C.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={s.topBarBack} activeOpacity={0.7}>
          <Feather name="arrow-left" size={20} color={C.text} />
        </TouchableOpacity>
        <Text style={s.topBarTitle}>Ürün Yönetimi</Text>
        <TouchableOpacity
          style={s.ekleBtn}
          onPress={() => router.push({ pathname: "/admin/urun/[id]", params: { id: "yeni" } })}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {yukleniyor ? (
        <View style={s.loadingWrap}><ActivityIndicator color={C.tint} size="large" /></View>
      ) : (
        <FlatList
          data={urunler}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={urunler.length > 0}
          onRefresh={yukle}
          refreshing={yukleniyor}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          ListEmptyComponent={
            <View style={s.emptyWrap}>
              <Feather name="package" size={40} color={C.textTertiary} />
              <Text style={s.emptyTitle}>Henüz ürün eklenmemiş</Text>
              <TouchableOpacity
                style={s.emptyBtn}
                onPress={() => router.push({ pathname: "/admin/urun/[id]", params: { id: "yeni" } })}
                activeOpacity={0.8}
              >
                <Text style={s.emptyBtnText}>İlk Ürünü Ekle</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: C.background } });
const s = StyleSheet.create({
  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: C.borderLight,
  },
  topBarBack: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topBarTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text, letterSpacing: -0.3 },
  ekleBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.tint,
    alignItems: "center", justifyContent: "center",
  },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  kart: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#fff", borderRadius: 16, padding: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  kartImg: { width: 64, height: 64, borderRadius: 10, flexShrink: 0 },
  kartImgPlaceholder: { backgroundColor: C.champagne, alignItems: "center", justifyContent: "center" },
  kartBody: { flex: 1 },
  kartBadgeRow: { flexDirection: "row", gap: 5, marginBottom: 5 },
  badge: { backgroundColor: C.tint + "15", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontFamily: "Inter_600SemiBold", fontSize: 9, color: C.tint, textTransform: "uppercase", letterSpacing: 0.3 },
  kartNm: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text, marginBottom: 2 },
  kartAlt: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textSecondary, marginBottom: 3 },
  kartFiy: { fontFamily: "Inter_700Bold", fontSize: 13, color: "#CFAE70" },
  kartAksiyonlar: { flexDirection: "column", gap: 6, alignItems: "center" },
  aksiyonBtn: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: C.background,
    alignItems: "center", justifyContent: "center",
  },
  emptyWrap: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyTitle: { fontFamily: "Inter_500Medium", fontSize: 15, color: C.textSecondary },
  emptyBtn: { backgroundColor: C.tint, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 8 },
  emptyBtnText: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#fff" },
});
