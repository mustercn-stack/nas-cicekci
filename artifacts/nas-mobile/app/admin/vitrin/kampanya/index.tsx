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
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetVitrinBloklar } from "@workspace/api-client-react";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

export default function KampanyaListScreen() {
  const insets = useSafeAreaInsets();
  const { data: vitrinItems, isLoading, refetch } = useGetVitrinBloklar();
  const [toggling, setToggling] = useState<number | null>(null);
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  const kampanyalar = (vitrinItems || []).filter((v: any) => v.blok_tipi === "kampanya");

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

  async function sil(id: number, baslik: string) {
    Alert.alert("Sil", `"${baslik}" kampanyasını silmek istiyor musunuz?`, [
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

  async function kopyala(item: any) {
    try {
      await fetch(`https://${DOMAIN}/api/vitrin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...item,
          id: undefined,
          baslik: `${item.baslik} (Kopya)`,
          aktif: false,
          sira: (item.sira || 0) + 1,
        }),
      });
      refetch();
    } catch {
      Alert.alert("Hata", "Kopyalanamadı.");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kampanyalar</Text>
        <TouchableOpacity
          style={styles.yeniBtn}
          activeOpacity={0.8}
          onPress={() => router.push("/admin/vitrin/kampanya/yeni")}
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
          {kampanyalar.length === 0 && (
            <View style={styles.bos}>
              <Text style={styles.bosIkon}>🎉</Text>
              <Text style={styles.bosText}>Henüz kampanya yok.</Text>
              <TouchableOpacity
                style={styles.yeniKampanyaBtn}
                activeOpacity={0.8}
                onPress={() => router.push("/admin/vitrin/kampanya/yeni")}
              >
                <Text style={styles.yeniKampanyaBtnText}>İlk Kampanyayı Ekle</Text>
              </TouchableOpacity>
            </View>
          )}

          {kampanyalar
            .sort((a: any, b: any) => (a.sira || 0) - (b.sira || 0))
            .map((item: any) => (
              <View key={item.id} style={styles.kart}>
                <View style={styles.kartUst}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kartBaslik}>{item.baslik || "—"}</Text>
                    <Text style={styles.kartAlt}>
                      {item.detaylar?.kategori || ""}{item.detaylar?.prodType ? ` · ${item.detaylar.prodType}` : ""}
                    </Text>
                  </View>
                  <Switch
                    value={!!item.aktif}
                    onValueChange={() => aktifToggle(item)}
                    thumbColor={item.aktif ? C.tint : "#ccc"}
                    trackColor={{ true: C.tint + "60", false: "#ddd" }}
                    disabled={toggling === item.id}
                  />
                </View>
                <View style={styles.kartAlt2}>
                  <TouchableOpacity
                    style={styles.eylemBtn}
                    activeOpacity={0.7}
                    onPress={() => router.push(`/admin/vitrin/kampanya/${item.id}`)}
                  >
                    <Feather name="edit-2" size={14} color={C.textSecondary} />
                    <Text style={styles.eylemBtnText}>Düzenle</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.eylemBtn} activeOpacity={0.7} onPress={() => kopyala(item)}>
                    <Feather name="copy" size={14} color={C.textSecondary} />
                    <Text style={styles.eylemBtnText}>Kopyala</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.eylemBtn, styles.eylemBtnSil]} activeOpacity={0.7} onPress={() => sil(item.id, item.baslik)}>
                    <Feather name="trash-2" size={14} color="#DC2626" />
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
  bos: { alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  bosIkon: { fontSize: 48 },
  bosText: { fontFamily: "Inter_500Medium", fontSize: 15, color: C.textSecondary },
  yeniKampanyaBtn: {
    backgroundColor: C.tint, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10,
  },
  yeniKampanyaBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#fff" },
  kart: {
    backgroundColor: C.surface, borderRadius: 14, marginBottom: 12,
    borderWidth: 1, borderColor: C.borderLight, overflow: "hidden",
  },
  kartUst: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10 },
  kartBaslik: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: C.text, marginBottom: 2 },
  kartAlt: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary },
  kartAlt2: {
    flexDirection: "row", borderTopWidth: 1, borderTopColor: C.borderLight,
  },
  eylemBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 5, paddingVertical: 10, borderRightWidth: 1, borderRightColor: C.borderLight,
  },
  eylemBtnSil: { borderRightWidth: 0 },
  eylemBtnText: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.textSecondary },
});
