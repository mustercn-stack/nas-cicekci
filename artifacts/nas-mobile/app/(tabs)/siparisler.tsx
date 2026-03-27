import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Pressable,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useGetSiparisler } from "@workspace/api-client-react";
import Colors from "@/constants/colors";

const C = Colors.light;

const DURUMLAR = [
  { key: "tumu", label: "Tümü" },
  { key: "onay", label: "Onay" },
  { key: "kapora", label: "Kapora" },
  { key: "hazir", label: "Hazır" },
  { key: "hazir-son", label: "Son" },
  { key: "teslim", label: "Teslim" },
  { key: "iptal", label: "İptal" },
];

const SIRALAMA_SECENEKLERI = [
  { key: "tarih_yeni", label: "Tarihe Göre · Yeni → Eski", icon: "calendar" },
  { key: "tarih_eski", label: "Tarihe Göre · Eski → Yeni", icon: "calendar" },
  { key: "fiyat_yuksek", label: "Fiyata Göre · Yüksek → Düşük", icon: "trending-down" },
  { key: "fiyat_dusuk", label: "Fiyata Göre · Düşük → Yüksek", icon: "trending-up" },
  { key: "isim_az", label: "İsme Göre · A → Z", icon: "type" },
  { key: "isim_za", label: "İsme Göre · Z → A", icon: "type" },
];

const durumRenk: Record<string, string> = {
  onay: "#6B7280",
  kapora: "#D97706",
  hazir: C.tint,
  "hazir-son": C.green,
  teslim: "#059669",
  iptal: "#DC2626",
};

const durumLabel: Record<string, string> = {
  onay: "Onay Bekliyor",
  kapora: "Kapora Alındı",
  hazir: "Hazırlanıyor",
  "hazir-son": "Hazır",
  teslim: "Teslim Edildi",
  iptal: "İptal",
};

function kisaTarih(tarih?: string): string | null {
  if (!tarih) return null;
  const d = new Date(tarih);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

export default function SiparislerScreen() {
  const insets = useSafeAreaInsets();
  const [aktifDurum, setAktifDurum] = useState("tumu");
  const [arama, setArama] = useState("");
  const [aktifSiralama, setAktifSiralama] = useState<string | null>(null);
  const [sortModal, setSortModal] = useState(false);

  const { data: siparisler = [], isLoading, refetch } = useGetSiparisler(
    aktifDurum !== "tumu" ? { durum: aktifDurum as any } : {}
  );

  const filtrelenmis = siparisler.filter((s: any) =>
    arama === "" ||
    s.musteri_adi?.toLowerCase().includes(arama.toLowerCase()) ||
    s.musteri_tel?.includes(arama)
  );

  const sirali = useMemo(() => {
    if (!aktifSiralama) return filtrelenmis;
    const arr = [...filtrelenmis];
    switch (aktifSiralama) {
      case "tarih_yeni":
        return arr.sort((a: any, b: any) =>
          new Date(b.teslimat_tarihi || 0).getTime() - new Date(a.teslimat_tarihi || 0).getTime()
        );
      case "tarih_eski":
        return arr.sort((a: any, b: any) =>
          new Date(a.teslimat_tarihi || 0).getTime() - new Date(b.teslimat_tarihi || 0).getTime()
        );
      case "fiyat_yuksek":
        return arr.sort((a: any, b: any) => Number(b.toplam_fiyat || 0) - Number(a.toplam_fiyat || 0));
      case "fiyat_dusuk":
        return arr.sort((a: any, b: any) => Number(a.toplam_fiyat || 0) - Number(b.toplam_fiyat || 0));
      case "isim_az":
        return arr.sort((a: any, b: any) => (a.musteri_adi || "").localeCompare(b.musteri_adi || "", "tr"));
      case "isim_za":
        return arr.sort((a: any, b: any) => (b.musteri_adi || "").localeCompare(a.musteri_adi || "", "tr"));
      default:
        return arr;
    }
  }, [filtrelenmis, aktifSiralama]);

  function renderItem({ item }: { item: any }) {
    const renk = durumRenk[item.durum] || C.textSecondary;
    const kisaTar = kisaTarih(item.teslimat_tarihi);
    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => router.push({ pathname: "/admin/siparis/[id]", params: { id: item.id } })}
        activeOpacity={0.8}
      >
        <View style={[styles.avatar, { backgroundColor: renk + "20" }]}>
          <Text style={[styles.avatarText, { color: renk }]}>{item.musteri_adi?.[0] || "?"}</Text>
        </View>
        <View style={styles.orderInfo}>
          <View style={styles.orderRow}>
            <Text style={styles.orderName}>{item.musteri_adi}</Text>
            {item.toplam_fiyat ? (
              <Text style={styles.orderPrice}>₺{Number(item.toplam_fiyat).toLocaleString("tr-TR")}</Text>
            ) : null}
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderTel}>{item.musteri_tel}</Text>
            <View style={styles.rightCol}>
              {kisaTar ? (
                <Text style={styles.kisaTarih}>{kisaTar}</Text>
              ) : null}
              <View style={[styles.durumBadge, { backgroundColor: renk + "15" }]}>
                <View style={[styles.durumDot, { backgroundColor: renk }]} />
                <Text style={[styles.durumText, { color: renk }]}>
                  {durumLabel[item.durum] || item.durum}
                </Text>
              </View>
            </View>
          </View>
          {item.teslimat_tarihi && (
            <Text style={styles.orderDate}>
              <Feather name="calendar" size={11} color={C.textTertiary} />{" "}
              {new Date(item.teslimat_tarihi).toLocaleDateString("tr-TR")}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  const aktifSiralamaLabel = SIRALAMA_SECENEKLERI.find((s) => s.key === aktifSiralama)?.label;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Siparişler</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push("/siparis")}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Arama + Sırala */}
      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Feather name="search" size={16} color={C.textTertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="İsim veya telefon ara..."
            placeholderTextColor={C.textTertiary}
            value={arama}
            onChangeText={setArama}
          />
          {arama.length > 0 && (
            <TouchableOpacity onPress={() => setArama("")} activeOpacity={0.7}>
              <Feather name="x" size={16} color={C.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.sortBtn, aktifSiralama && styles.sortBtnActive]}
          onPress={() => setSortModal(true)}
          activeOpacity={0.8}
        >
          <Feather name="sliders" size={16} color={aktifSiralama ? "#fff" : C.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Aktif sıralama etiketi */}
      {aktifSiralama && (
        <View style={styles.sortActiveRow}>
          <Text style={styles.sortActiveText}>{aktifSiralamaLabel}</Text>
          <TouchableOpacity onPress={() => setAktifSiralama(null)} activeOpacity={0.7}>
            <Feather name="x" size={14} color={C.tint} />
          </TouchableOpacity>
        </View>
      )}

      {/* Filtreler */}
      <FlatList
        data={DURUMLAR}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, aktifDurum === item.key && styles.filterChipActive]}
            onPress={() => setAktifDurum(item.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterText, aktifDurum === item.key && styles.filterTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Liste */}
      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={C.tint} size="large" />
        </View>
      ) : (
        <FlatList
          data={sirali}
          keyExtractor={(item: any) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={sirali.length > 0}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Feather name="inbox" size={40} color={C.textTertiary} />
              <Text style={styles.emptyTitle}>Sipariş Bulunamadı</Text>
              <Text style={styles.emptySubtitle}>
                {arama ? "Arama kriterlerine uygun sipariş yok." : "Bu durumda sipariş bulunmuyor."}
              </Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        />
      )}

      {/* Sıralama Modal */}
      <Modal visible={sortModal} transparent animationType="fade" onRequestClose={() => setSortModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setSortModal(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Sıralama</Text>
            {SIRALAMA_SECENEKLERI.map((s) => (
              <TouchableOpacity
                key={s.key}
                style={[styles.sortOption, aktifSiralama === s.key && styles.sortOptionActive]}
                onPress={() => { setAktifSiralama(s.key); setSortModal(false); }}
                activeOpacity={0.8}
              >
                <Feather
                  name={s.icon as any}
                  size={16}
                  color={aktifSiralama === s.key ? C.tint : C.textSecondary}
                />
                <Text style={[styles.sortOptionText, aktifSiralama === s.key && styles.sortOptionTextActive]}>
                  {s.label}
                </Text>
                {aktifSiralama === s.key && (
                  <Feather name="check" size={16} color={C.tint} style={{ marginLeft: "auto" }} />
                )}
              </TouchableOpacity>
            ))}
            {aktifSiralama && (
              <TouchableOpacity
                style={styles.sortClearBtn}
                onPress={() => { setAktifSiralama(null); setSortModal(false); }}
                activeOpacity={0.8}
              >
                <Text style={styles.sortClearText}>Sıralamayı Temizle</Text>
              </TouchableOpacity>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, color: C.text, letterSpacing: -0.5 },
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: C.tint, alignItems: "center", justifyContent: "center",
  },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, marginBottom: 12 },
  searchWrap: {
    flex: 1, flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1, borderColor: C.borderLight,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 14, color: C.text, padding: 0 },
  sortBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: C.borderLight,
  },
  sortBtnActive: { backgroundColor: C.tint, borderColor: C.tint },
  sortActiveRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    marginHorizontal: 16, marginBottom: 8,
    paddingHorizontal: 10, paddingVertical: 6,
    backgroundColor: C.tint + "12", borderRadius: 8,
  },
  sortActiveText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 12, color: C.tintDark },
  filterList: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: "#fff", borderWidth: 1, borderColor: C.border,
  },
  filterChipActive: { backgroundColor: C.tint, borderColor: C.tint },
  filterText: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.textSecondary },
  filterTextActive: { color: "#fff" },
  orderCard: {
    flexDirection: "row", alignItems: "flex-start",
    backgroundColor: "#fff", borderRadius: 16, padding: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarText: { fontFamily: "Inter_700Bold", fontSize: 18 },
  orderInfo: { flex: 1 },
  orderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  orderName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: C.text, flex: 1, marginRight: 8 },
  orderPrice: { fontFamily: "Inter_700Bold", fontSize: 14, color: C.green },
  orderTel: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textSecondary, flex: 1 },
  rightCol: { alignItems: "flex-end", gap: 3 },
  kisaTarih: { fontFamily: "Inter_500Medium", fontSize: 11, color: C.textSecondary },
  orderDate: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textTertiary, marginTop: 4 },
  durumBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  durumDot: { width: 6, height: 6, borderRadius: 3 },
  durumText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: C.textSecondary },
  emptySubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.textTertiary, textAlign: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, paddingBottom: 36,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.borderLight, alignSelf: "center", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text, marginBottom: 12 },
  sortOption: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingVertical: 13, paddingHorizontal: 10, borderRadius: 10, marginBottom: 2,
  },
  sortOptionActive: { backgroundColor: C.tint + "10" },
  sortOptionText: { fontFamily: "Inter_500Medium", fontSize: 14, color: C.text, flex: 1 },
  sortOptionTextActive: { color: C.tintDark, fontFamily: "Inter_600SemiBold" },
  sortClearBtn: {
    marginTop: 8, paddingVertical: 12, borderRadius: 10, alignItems: "center",
    backgroundColor: C.danger + "10",
  },
  sortClearText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.danger },
});
