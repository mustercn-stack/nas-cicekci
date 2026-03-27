import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useGetMuhasebeOzet } from "@workspace/api-client-react";
import Colors from "@/constants/colors";
import { API_BASE } from "@/constants/api";

const C = Colors.light;
const ADMIN_TOKEN_KEY = "nas_admin_token";

function PinInput({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [hata, setHata] = useState(false);

  async function handleGiris() {
    setLoading(true);
    setHata(false);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        await AsyncStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        onSuccess();
      } else {
        setHata(true);
        setPin("");
      }
    } catch {
      setHata(true);
    }
    setLoading(false);
  }

  return (
    <View style={styles.pinWrap}>
      <View style={styles.pinIconWrap}>
        <Feather name="lock" size={28} color={C.tint} />
      </View>
      <Text style={styles.pinTitle}>Yönetim Girişi</Text>
      <Text style={styles.pinSubtitle}>PIN kodunuzu girin</Text>
      <TextInput
        style={[styles.pinInput, hata && styles.pinInputHata]}
        value={pin}
        onChangeText={(t) => { setPin(t); setHata(false); }}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
        placeholder="••••"
        placeholderTextColor={C.textTertiary}
        textAlign="center"
      />
      {hata && <Text style={styles.pinHataText}>Hatalı PIN kodu</Text>}
      <TouchableOpacity
        style={[styles.pinBtn, (loading || pin.length < 4) && styles.pinBtnDisabled]}
        onPress={handleGiris}
        disabled={loading || pin.length < 4}
        activeOpacity={0.8}
      >
        <Text style={styles.pinBtnText}>Giriş Yap</Text>
      </TouchableOpacity>
    </View>
  );
}

function AdminDashboard({ onCikis }: { onCikis: () => void }) {
  const { data: ozet } = useGetMuhasebeOzet();

  const menuItems = [
    { icon: "list", label: "Tüm Siparişler", color: C.tint, onPress: () => router.push("/(tabs)/siparisler") },
    { icon: "plus-circle", label: "Yeni Sipariş", color: C.green, onPress: () => router.push("/siparis") },
    { icon: "bar-chart-2", label: "Muhasebe", color: C.warning, onPress: () => router.push("/admin/muhasebe") },
    { icon: "package", label: "Ürün Yönetimi", color: "#8B5CF6", onPress: () => router.push("/admin/vitrin") },
    { icon: "users", label: "CRM - Müşteriler", color: "#EC4899", onPress: () => router.push("/admin/musteriler") },
    { icon: "settings", label: "Ayarlar", color: C.textSecondary, onPress: () => router.push("/admin/ayarlar") },
  ];

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Özet Kartlar */}
      {ozet && (
        <View style={styles.ozetRow}>
          <View style={[styles.ozetCard, { borderTopColor: C.green }]}>
            <Text style={styles.ozetValue}>₺{Number(ozet.toplam_gelir || 0).toLocaleString("tr-TR")}</Text>
            <Text style={styles.ozetLabel}>Toplam Gelir</Text>
          </View>
          <View style={[styles.ozetCard, { borderTopColor: C.tint }]}>
            <Text style={styles.ozetValue}>{ozet.toplam_siparis || 0}</Text>
            <Text style={styles.ozetLabel}>Toplam Sipariş</Text>
          </View>
          <View style={[styles.ozetCard, { borderTopColor: "#059669" }]}>
            <Text style={styles.ozetValue}>{ozet.teslim_edilen || 0}</Text>
            <Text style={styles.ozetLabel}>Teslim Edildi</Text>
          </View>
        </View>
      )}

      {/* Menü */}
      <View style={styles.menuGrid}>
        {menuItems.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={styles.menuCard}
            onPress={item.onPress}
            activeOpacity={0.8}
          >
            <View style={[styles.menuIcon, { backgroundColor: item.color + "15" }]}>
              <Feather name={item.icon as any} size={22} color={item.color} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Çıkış */}
      <TouchableOpacity style={styles.cikisBtn} onPress={onCikis} activeOpacity={0.8}>
        <Feather name="log-out" size={16} color={C.danger} />
        <Text style={styles.cikisBtnText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [kontrol, setKontrol] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(ADMIN_TOKEN_KEY).then((token) => {
      if (token) setGirisYapildi(true);
      setKontrol(false);
    });
  }, []);

  async function handleCikis() {
    await AsyncStorage.removeItem(ADMIN_TOKEN_KEY);
    setGirisYapildi(false);
  }

  if (kontrol) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin</Text>
        {girisYapildi && (
          <TouchableOpacity onPress={handleCikis} activeOpacity={0.7}>
            <Feather name="log-out" size={20} color={C.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {!girisYapildi ? (
        <PinInput onSuccess={() => setGirisYapildi(true)} />
      ) : (
        <AdminDashboard onCikis={handleCikis} />
      )}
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
    paddingBottom: 16,
  },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, color: C.text, letterSpacing: -0.5 },
  pinWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  pinIconWrap: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: C.tint + "15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  pinTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: C.text },
  pinSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.textSecondary, marginBottom: 8 },
  pinInput: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    fontFamily: "Inter_600SemiBold",
    fontSize: 28,
    color: C.text,
    paddingHorizontal: 20,
    paddingVertical: 16,
    letterSpacing: 8,
  },
  pinInputHata: { borderColor: C.danger },
  pinHataText: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.danger },
  pinBtn: {
    width: "100%",
    backgroundColor: C.tint,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  pinBtnDisabled: { opacity: 0.5 },
  pinBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  ozetRow: { flexDirection: "row", paddingHorizontal: 16, gap: 10, marginBottom: 20 },
  ozetCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderTopWidth: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  ozetValue: { fontFamily: "Inter_700Bold", fontSize: 18, color: C.text, marginBottom: 2 },
  ozetLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: C.textSecondary, textAlign: "center" },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  menuCard: {
    width: "47%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  menuIcon: { width: 50, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  menuLabel: { fontFamily: "Inter_500Medium", fontSize: 13, color: C.text, textAlign: "center" },
  cikisBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: C.danger + "10",
    borderWidth: 1,
    borderColor: C.danger + "30",
  },
  cikisBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: C.danger },
});
