import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

const C = Colors.light;
const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

type Musteri = {
  id: string;
  ad: string;
  tel: string;
  adres?: string;
  vip: boolean;
  notlar: string;
  etiket: string;
  siparis_sayisi: number;
  toplam_harcama: number;
  son_siparis: string;
};

export default function MusterilerScreen() {
  const insets = useSafeAreaInsets();
  const [musteriler, setMusteriler] = useState<Musteri[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [arama, setArama] = useState("");
  const [aramaGecikme, setAramaGecikme] = useState<ReturnType<typeof setTimeout> | null>(null);

  async function fetchMusteriler(q?: string) {
    setYukleniyor(true);
    try {
      const url = q
        ? `https://${DOMAIN}/api/musteriler?arama=${encodeURIComponent(q)}`
        : `https://${DOMAIN}/api/musteriler`;
      const res = await fetch(url);
      const data = await res.json();
      setMusteriler(data);
    } catch {
      setMusteriler([]);
    }
    setYukleniyor(false);
  }

  useFocusEffect(
    useCallback(() => {
      fetchMusteriler();
    }, [])
  );

  function handleArama(text: string) {
    setArama(text);
    if (aramaGecikme) clearTimeout(aramaGecikme);
    const t = setTimeout(() => fetchMusteriler(text), 400);
    setAramaGecikme(t);
  }

  const vipSayisi = musteriler.filter((m) => m.vip).length;
  const toplamHarcama = musteriler.reduce((acc, m) => acc + m.toplam_harcama, 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Müşteriler (CRM)</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.ozet}>
        <View style={styles.ozetKart}>
          <Text style={styles.ozetDeger}>{musteriler.length}</Text>
          <Text style={styles.ozetEtiket}>Toplam</Text>
        </View>
        <View style={styles.ozetKart}>
          <Text style={[styles.ozetDeger, { color: "#F59E0B" }]}>{vipSayisi}</Text>
          <Text style={styles.ozetEtiket}>VIP</Text>
        </View>
        <View style={styles.ozetKart}>
          <Text style={styles.ozetDeger}>₺{toplamHarcama.toLocaleString("tr-TR")}</Text>
          <Text style={styles.ozetEtiket}>Top. Harcama</Text>
        </View>
      </View>

      <View style={styles.aramaWrap}>
        <Feather name="search" size={16} color={C.textTertiary} style={styles.aramaIcon} />
        <TextInput
          style={styles.aramaInput}
          placeholder="İsim veya telefon ara..."
          placeholderTextColor={C.textTertiary}
          value={arama}
          onChangeText={handleArama}
          clearButtonMode="while-editing"
        />
      </View>

      {yukleniyor ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={C.tint} size="large" />
          <Text style={styles.loadingText}>Yükleniyor...</Text>
        </View>
      ) : musteriler.length === 0 ? (
        <View style={styles.bosWrap}>
          <Feather name="users" size={40} color={C.border} />
          <Text style={styles.bosText}>Henüz müşteri yok</Text>
          <Text style={styles.bosAlt}>Sipariş tamamlandıkça burası dolacak</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        >
          {musteriler.map((m) => (
            <TouchableOpacity
              key={m.tel}
              style={styles.musteri}
              onPress={() => router.push(`/admin/musteriler/${encodeURIComponent(m.tel)}`)}
              activeOpacity={0.7}
            >
              <View style={styles.musteriSol}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarHarf}>
                    {m.ad?.charAt(0)?.toUpperCase() || "?"}
                  </Text>
                </View>
              </View>
              <View style={styles.musteriOrta}>
                <View style={styles.musteriUst}>
                  <Text style={styles.musteriAd}>{m.ad}</Text>
                  {m.vip && (
                    <View style={styles.vipBadge}>
                      <Feather name="star" size={10} color="#92400E" />
                      <Text style={styles.vipText}>VIP</Text>
                    </View>
                  )}
                  {m.etiket ? (
                    <View style={styles.etiketBadge}>
                      <Text style={styles.etiketText}>{m.etiket}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.musteriTel}>
                  <Feather name="phone" size={11} color={C.textTertiary} /> {m.tel}
                </Text>
                {m.notlar ? (
                  <Text style={styles.musteriNot} numberOfLines={1}>
                    {m.notlar}
                  </Text>
                ) : null}
              </View>
              <View style={styles.musteriSag}>
                <Text style={styles.siparisSayisi}>{m.siparis_sayisi}</Text>
                <Text style={styles.siparisSayisiEtiket}>sipariş</Text>
                <Text style={styles.harcama}>
                  ₺{m.toplam_harcama.toLocaleString("tr-TR")}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.backgroundSecondary,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 17, fontWeight: "700", color: C.text },
  ozet: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  ozetKart: {
    flex: 1,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  ozetDeger: { fontSize: 18, fontWeight: "700", color: C.tint },
  ozetEtiket: { fontSize: 11, color: C.textSecondary, marginTop: 2 },
  aramaWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
  },
  aramaIcon: { marginRight: 8 },
  aramaInput: { flex: 1, paddingVertical: 11, fontSize: 15, color: C.text },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: C.textSecondary, fontSize: 14 },
  bosWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  bosText: { fontSize: 16, fontWeight: "600", color: C.textSecondary },
  bosAlt: { fontSize: 13, color: C.textTertiary },
  musteri: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.backgroundSecondary,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    gap: 12,
  },
  musteriSol: {},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.tint + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarHarf: { fontSize: 18, fontWeight: "700", color: C.tint },
  musteriOrta: { flex: 1, gap: 3 },
  musteriUst: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  musteriAd: { fontSize: 15, fontWeight: "600", color: C.text },
  vipBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  vipText: { fontSize: 10, fontWeight: "700", color: "#92400E" },
  etiketBadge: {
    backgroundColor: C.tint + "15",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  etiketText: { fontSize: 10, fontWeight: "600", color: C.tint },
  musteriTel: { fontSize: 12, color: C.textSecondary },
  musteriNot: { fontSize: 12, color: C.textTertiary, fontStyle: "italic" },
  musteriSag: { alignItems: "flex-end", gap: 2 },
  siparisSayisi: { fontSize: 20, fontWeight: "700", color: C.text },
  siparisSayisiEtiket: { fontSize: 10, color: C.textTertiary },
  harcama: { fontSize: 12, fontWeight: "600", color: C.green },
});
