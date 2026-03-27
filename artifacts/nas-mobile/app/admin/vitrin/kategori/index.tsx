import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
  Image,
} from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

export default function KategoriListScreen() {
  const insets = useSafeAreaInsets();
  const { blok_tipi, baslik } = useLocalSearchParams<{ blok_tipi: string; baslik: string }>();
  const [vitrinItems, setVitrinItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toggling, setToggling] = useState<number | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`https://${DOMAIN}/api/vitrin?blok_tipi=${blok_tipi}`);
      const data = await res.json();
      setVitrinItems(Array.isArray(data) ? data : []);
    } catch {
      Alert.alert("Hata", "Öğeler yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  }, [blok_tipi]);

  useFocusEffect(useCallback(() => { fetchItems(); }, [fetchItems]));

  const items = (vitrinItems || []).sort((a: any, b: any) => (a.sira || 0) - (b.sira || 0));

  async function aktifToggle(item: any) {
    setToggling(item.id);
    try {
      await fetch(`https://${DOMAIN}/api/vitrin/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aktif: !item.aktif }),
      });
      refetch();
    } catch {
      Alert.alert("Hata", "Güncellenemedi.");
    } finally {
      setToggling(null);
    }
  }

  async function sil(id: number, baslikItem: string) {
    Alert.alert("Sil", `"${baslikItem}" öğesini silmek istiyor musunuz?`, [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil", style: "destructive", onPress: async () => {
          try {
            await fetch(`https://${DOMAIN}/api/vitrin/${id}`, { method: "DELETE" });
            refetch();
          } catch {
            Alert.alert("Hata", "Silinemedi.");
          }
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{baslik || "Kategori"}</Text>
        <TouchableOpacity
          style={styles.yeniBtn}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: "/admin/vitrin/kategori/yeni",
              params: { blok_tipi, baslik },
            })
          }
        >
          <Feather name="plus" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" color={C.tint} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {items.length === 0 && (
            <View style={styles.bos}>
              <Text style={styles.bosText}>Henüz öğe yok.</Text>
              <TouchableOpacity
                style={styles.yeniKartBtn}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/admin/vitrin/kategori/yeni",
                    params: { blok_tipi, baslik },
                  })
                }
              >
                <Text style={styles.yeniKartBtnText}>İlk Öğeyi Ekle</Text>
              </TouchableOpacity>
            </View>
          )}
          {items.map((item: any) => (
            <View key={item.id} style={styles.kart}>
              <View style={styles.kartIc}>
                {item.gorsel_url ? (
                  <Image source={{ uri: item.gorsel_url }} style={styles.gorselThumb} resizeMode="cover" />
                ) : item.renk_hex ? (
                  <View style={[styles.gorselThumb, { backgroundColor: item.renk_hex, alignItems: "center", justifyContent: "center" }]}>
                    <Text style={{ fontSize: 8, color: "#fff", fontFamily: "Inter_500Medium" }}>{item.renk_hex}</Text>
                  </View>
                ) : (
                  <View style={[styles.gorselThumb, { backgroundColor: C.borderLight, alignItems: "center", justifyContent: "center" }]}>
                    <Feather name="image" size={18} color={C.textTertiary} />
                  </View>
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.kartAd}>{item.baslik || "—"}</Text>
                  {item.fiyat_etiketi ? <Text style={styles.kartFiyat}>{item.fiyat_etiketi}</Text> : null}
                </View>
                <Switch
                  value={!!item.aktif}
                  onValueChange={() => aktifToggle(item)}
                  thumbColor={item.aktif ? C.tint : "#ccc"}
                  trackColor={{ true: C.tint + "60", false: "#ddd" }}
                  disabled={toggling === item.id}
                />
              </View>
              <View style={styles.kartAltBar}>
                <TouchableOpacity
                  style={styles.eylemBtn}
                  activeOpacity={0.7}
                  onPress={() =>
                    router.push({
                      pathname: `/admin/vitrin/kategori/${item.id}`,
                      params: { blok_tipi, baslik },
                    })
                  }
                >
                  <Feather name="edit-2" size={13} color={C.textSecondary} />
                  <Text style={styles.eylemBtnText}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.eylemBtn, styles.eylemBtnSil]}
                  activeOpacity={0.7}
                  onPress={() => sil(item.id, item.baslik)}
                >
                  <Feather name="trash-2" size={13} color="#DC2626" />
                  <Text style={[styles.eylemBtnText, { color: "#DC2626" }]}>Sil</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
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
  yeniBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: C.tint, alignItems: "center", justifyContent: "center",
  },
  bos: { alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 14 },
  bosText: { fontFamily: "Inter_500Medium", fontSize: 15, color: C.textSecondary },
  yeniKartBtn: { backgroundColor: C.tint, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  yeniKartBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#fff" },
  kart: {
    backgroundColor: C.surface, borderRadius: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.borderLight, overflow: "hidden",
  },
  kartIc: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  gorselThumb: { width: 52, height: 52, borderRadius: 10, overflow: "hidden", backgroundColor: C.borderLight },
  kartAd: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text },
  kartFiyat: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary },
  kartAltBar: { flexDirection: "row", borderTopWidth: 1, borderTopColor: C.borderLight },
  eylemBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 5, paddingVertical: 9, borderRightWidth: 1, borderRightColor: C.borderLight,
  },
  eylemBtnSil: { borderRightWidth: 0 },
  eylemBtnText: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary },
});
