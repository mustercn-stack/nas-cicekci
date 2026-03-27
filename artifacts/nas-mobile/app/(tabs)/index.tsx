import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetSiparisler } from "@workspace/api-client-react";
import Colors from "@/constants/colors";

const C = Colors.light;

function StatCard({ label, value, color, icon }: { label: string; value: string | number; color: string; icon: string }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Feather name={icon as any} size={18} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { data: siparisler = [] } = useGetSiparisler();

  const onay = siparisler.filter((s: any) => s.durum === "onay").length;
  const hazir = siparisler.filter((s: any) => s.durum === "hazir" || s.durum === "hazir-son").length;
  const teslim = siparisler.filter((s: any) => s.durum === "teslim").length;
  const toplam = siparisler.length;

  const sonSiparisler = [...siparisler].slice(0, 5);

  const durumRenk: Record<string, string> = {
    onay: C.textSecondary,
    kapora: C.warning,
    hazir: C.tint,
    "hazir-son": C.green,
    teslim: C.success,
    iptal: C.danger,
  };

  const durumLabel: Record<string, string> = {
    onay: "Onay Bekliyor",
    kapora: "Kapora Alındı",
    hazir: "Hazırlanıyor",
    "hazir-son": "Hazır",
    teslim: "Teslim Edildi",
    iptal: "İptal",
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba 🌹</Text>
            <Text style={styles.brandName}>NAS Çiçekçi</Text>
          </View>
          <TouchableOpacity
            style={styles.newOrderBtn}
            onPress={() => router.push("/siparis")}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={20} color="#fff" />
            <Text style={styles.newOrderText}>Sipariş Al</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard label="Bekleyen" value={onay} color={C.textSecondary} icon="clock" />
          <StatCard label="Hazır" value={hazir} color={C.tint} icon="package" />
          <StatCard label="Teslim" value={teslim} color={C.success} icon="check-circle" />
          <StatCard label="Toplam" value={toplam} color={C.green} icon="bar-chart-2" />
        </View>

        {/* Son Siparişler */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Son Siparişler</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/siparisler")} activeOpacity={0.7}>
              <Text style={styles.sectionMore}>Tümünü Gör</Text>
            </TouchableOpacity>
          </View>

          {sonSiparisler.length === 0 ? (
            <View style={styles.emptyCard}>
              <Feather name="inbox" size={32} color={C.textTertiary} />
              <Text style={styles.emptyText}>Henüz sipariş yok</Text>
              <Text style={styles.emptySubText}>İlk siparişi almak için "Sipariş Al" düğmesine basın</Text>
            </View>
          ) : (
            sonSiparisler.map((s: any) => {
              const kisaTar = s.teslimat_tarihi
                ? new Date(s.teslimat_tarihi).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })
                : null;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={styles.orderCard}
                  onPress={() => router.push({ pathname: "/admin/siparis/[id]", params: { id: s.id } })}
                  activeOpacity={0.8}
                >
                  <View style={styles.orderAvatar}>
                    <Text style={styles.orderAvatarText}>{s.musteri_adi?.[0] || "?"}</Text>
                  </View>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderName}>{s.musteri_adi}</Text>
                    <Text style={styles.orderSub}>
                      {s.etkinlik_turu === "kiz_isteme" ? "Kız İsteme" : "Bebek"}
                    </Text>
                  </View>
                  <View style={styles.orderRight}>
                    {kisaTar ? <Text style={styles.orderTarih}>{kisaTar}</Text> : null}
                    <View style={[styles.durumBadge, { backgroundColor: durumRenk[s.durum] + "20" }]}>
                      <Text style={[styles.durumText, { color: durumRenk[s.durum] }]}>
                        {durumLabel[s.durum] || s.durum}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Hızlı Erişim */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
          <View style={styles.quickRow}>
            <TouchableOpacity style={styles.quickCard} onPress={() => router.push("/(tabs)/admin")} activeOpacity={0.8}>
              <View style={[styles.quickIcon, { backgroundColor: C.tint + "15" }]}>
                <Feather name="grid" size={22} color={C.tint} />
              </View>
              <Text style={styles.quickLabel}>Admin Panel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard} onPress={() => router.push("/(tabs)/siparisler")} activeOpacity={0.8}>
              <View style={[styles.quickIcon, { backgroundColor: C.green + "15" }]}>
                <Feather name="list" size={22} color={C.green} />
              </View>
              <Text style={styles.quickLabel}>Tüm Siparişler</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard} onPress={() => router.push("/siparis")} activeOpacity={0.8}>
              <View style={[styles.quickIcon, { backgroundColor: C.warning + "15" }]}>
                <Feather name="plus-circle" size={22} color={C.warning} />
              </View>
              <Text style={styles.quickLabel}>Yeni Sipariş</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  scroll: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  greeting: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.textSecondary },
  brandName: { fontFamily: "Inter_700Bold", fontSize: 26, color: C.tintDark, letterSpacing: -0.5 },
  newOrderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.tint,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  newOrderText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#fff" },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
    borderLeftWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 20, color: C.text },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 10, color: C.textSecondary, textAlign: "center" },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.text },
  sectionMore: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.tint },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  emptyText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: C.textSecondary },
  emptySubText: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary, textAlign: "center" },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  orderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.champagne,
    alignItems: "center",
    justifyContent: "center",
  },
  orderAvatarText: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.tintDark },
  orderInfo: { flex: 1 },
  orderName: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.text, marginBottom: 2 },
  orderSub: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary },
  orderRight: { alignItems: "flex-end", gap: 4 },
  orderTarih: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textSecondary },
  durumBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  durumText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  quickRow: { flexDirection: "row", gap: 12 },
  quickCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  quickIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontFamily: "Inter_500Medium", fontSize: 12, color: C.text, textAlign: "center" },
});
