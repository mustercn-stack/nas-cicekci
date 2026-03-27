import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;

const KATEGORILER = [
  { label: "Çiçek Türleri", ikon: "🌸", blok_tipi: "cicek_turleri" },
  { label: "Buket Modelleri", ikon: "💐", blok_tipi: "buket_modeli" },
  { label: "Standart Sandıklar", ikon: "📦", blok_tipi: "sandik_modeller" },
  { label: "Özel Sandıklar", ikon: "🎁", blok_tipi: "sandik_ozel" },
  { label: "Sandık Süslemeleri", ikon: "✨", blok_tipi: "sandik_suslemeler" },
  { label: "Çikolata Tasarımları", ikon: "🍫", blok_tipi: "cik_tasarimlar" },
  { label: "Anne Çiçeği", ikon: "🌷", blok_tipi: "anne_modeli" },
  { label: "Kahve Yanı", ikon: "☕", blok_tipi: "kahve_modeli" },
  { label: "Kağıt Renkleri", ikon: "🎨", blok_tipi: "kagit_rengi" },
  { label: "Yazı Alanları", ikon: "✍️", blok_tipi: "yazialani" },
  { label: "Şerit Yazıları", ikon: "🎀", blok_tipi: "serit_yazilari" },
];

export default function VitrinYonetimiScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Feather name="chevron-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ürün Yönetimi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

        {/* Kampanyalar */}
        <TouchableOpacity
          style={styles.kampanyaKart}
          activeOpacity={0.85}
          onPress={() => router.push("/admin/vitrin/kampanya")}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.kampanyaBaslik}>🎉 Kampanyalar</Text>
            <Text style={styles.kampanyaAciklama}>Ana sayfa kampanya kartları — görsel, içerik, fiyat, kilitli alanlar</Text>
          </View>
          <Feather name="chevron-right" size={20} color={C.tint} />
        </TouchableOpacity>

        <Text style={styles.bolumBaslik}>Sipariş Formu Seçenekleri</Text>

        <View style={styles.grid}>
          {KATEGORILER.map((kat) => (
            <TouchableOpacity
              key={kat.blok_tipi}
              style={styles.gridKart}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/admin/vitrin/kategori",
                  params: { blok_tipi: kat.blok_tipi, baslik: kat.label },
                })
              }
            >
              <Text style={styles.gridIkon}>{kat.ikon}</Text>
              <Text style={styles.gridLabel}>{kat.label}</Text>
              <Feather name="chevron-right" size={14} color={C.textTertiary} style={{ marginTop: 2 }} />
            </TouchableOpacity>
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
    backgroundColor: C.surface,
    borderBottomWidth: 1, borderBottomColor: C.borderLight,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 17, color: C.text },
  kampanyaKart: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: C.tint + "12", borderWidth: 1.5, borderColor: C.tint + "40",
    borderRadius: 14, padding: 16, marginBottom: 20,
  },
  kampanyaBaslik: { fontFamily: "Inter_700Bold", fontSize: 15, color: C.tint, marginBottom: 4 },
  kampanyaAciklama: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.textSecondary, lineHeight: 17 },
  bolumBaslik: {
    fontFamily: "Inter_700Bold", fontSize: 13, color: C.textTertiary,
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  gridKart: {
    width: "47.5%", backgroundColor: C.surface,
    borderRadius: 12, padding: 14, gap: 4,
    borderWidth: 1, borderColor: C.borderLight,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
  },
  gridIkon: { fontSize: 22, marginBottom: 2 },
  gridLabel: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.text },
});
