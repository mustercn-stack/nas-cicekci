import { db } from "@workspace/db";
import { urunlerTable } from "@workspace/db/schema";

const urunler = [
  {
    kategori: "kiz_isteme",
    tip: "set",
    baslik: "Şakayık Premium Set",
    alt_baslik: "61 adet şakayık buketi + gold sandık + çikolata",
    fiyat: "6000.00",
    gorseller: [
      "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600&q=80",
      "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=600&q=80",
    ],
    icerik: {
      buket: ["1. Sınıf Şakayık Çiçek · 61 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler ve Tarih", "Özel Buket Süslemesi"],
      sandik: ["Premium Madlen Çikolata · 80 adet", "Gold Cam Sandık", "Premium Draje", "Sandık Üzeri Pleksi · İsimler ve Tarih"],
      hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz"],
    },
    etiketler: ["61 adet Şakayık", "Gold Cam Sandık", "80 Çikolata", "Anne Gülü"],
    on_secimler: { cicekTur: "sakayik", cicekAdet: 61 },
    aktif: true,
    sira: 1,
  },
  {
    kategori: "kiz_isteme",
    tip: "set",
    baslik: "Kadife Gül Premium Set",
    alt_baslik: "41 adet gül buketi + gümüş sandık + çikolata",
    fiyat: "4500.00",
    gorseller: [
      "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=600&q=80",
      "https://images.unsplash.com/photo-1502977249166-824b3a8a4d6d?w=600&q=80",
    ],
    icerik: {
      buket: ["1. Sınıf XL Kadife Gül · 41 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler ve Tarih", "Özel Buket Süslemesi"],
      sandik: ["Premium Madlen Çikolata · 80 adet", "Gümüş Cam Sandık", "Premium Draje", "Sandık Üzeri Pleksi"],
      hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz"],
    },
    etiketler: ["41 adet Kadife Gül", "Gümüş Sandık", "80 Çikolata"],
    on_secimler: { cicekTur: "gul", cicekAdet: 41 },
    aktif: true,
    sira: 2,
  },
  {
    kategori: "kiz_isteme",
    tip: "set",
    baslik: "Pembe Hayal Seti",
    alt_baslik: "21 adet gülle romantik başlangıç",
    fiyat: "2500.00",
    gorseller: [
      "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600&q=80",
    ],
    icerik: {
      buket: ["Seçilen Çiçek Türü · 21 adet", "Kağıt Ambalaj", "Pleksi İsimler"],
      sandik: ["Çikolata · 40 adet", "Ahşap Sandık"],
      hediye: [],
    },
    etiketler: ["21 adet Çiçek", "Ahşap Sandık", "40 Çikolata"],
    on_secimler: {},
    aktif: true,
    sira: 3,
  },
  {
    kategori: "kiz_isteme",
    tip: "tekli",
    baslik: "Sadece Buket",
    alt_baslik: "Çiçek buketi veya kutu aranjmanı",
    fiyat: "1200.00",
    gorseller: [
      "https://images.unsplash.com/photo-1487530811015-780780169993?w=400&q=80",
    ],
    icerik: {},
    etiketler: ["Buket veya Kutu", "Özel Tasarım"],
    on_secimler: {},
    aktif: true,
    sira: 10,
  },
  {
    kategori: "kiz_isteme",
    tip: "tekli",
    baslik: "Sadece Çikolata Sandığı",
    alt_baslik: "Sandık modeli, çikolata ve süsleme",
    fiyat: "800.00",
    gorseller: [
      "https://images.unsplash.com/photo-1490750967868-88df5691cc99?w=400&q=80",
    ],
    icerik: {},
    etiketler: ["Sandık", "Özel Çikolata"],
    on_secimler: {},
    aktif: true,
    sira: 11,
  },
  {
    kategori: "bebek",
    tip: "set",
    baslik: "Bebek Kız Seti",
    alt_baslik: "Pembe tema, özel süsleme",
    fiyat: "1800.00",
    gorseller: [
      "https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=600&q=80",
    ],
    icerik: {
      buket: ["Pembe Çiçekler · 21 adet", "Bebek Temalı Ambalaj"],
      sandik: ["İsme Özel Çikolata · 30 adet"],
      hediye: ["Tebrik Kartı · Ücretsiz"],
    },
    etiketler: ["Pembe Tema", "21 Çiçek", "30 Çikolata"],
    on_secimler: {},
    aktif: true,
    sira: 20,
  },
  {
    kategori: "bebek",
    tip: "set",
    baslik: "Bebek Erkek Seti",
    alt_baslik: "Mavi & beyaz tema, premium paket",
    fiyat: "1800.00",
    gorseller: [
      "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=600&q=80",
    ],
    icerik: {
      buket: ["Mavi & Beyaz Çiçekler", "Erkek Bebek Temalı Ambalaj"],
      sandik: ["İsme Özel Çikolata · 30 adet"],
      hediye: ["Tebrik Kartı · Ücretsiz"],
    },
    etiketler: ["Mavi Tema", "Özel Tasarım"],
    on_secimler: {},
    aktif: true,
    sira: 21,
  },
];

async function main() {
  console.log("Ürünler seeding...");
  await db.delete(urunlerTable);
  for (const u of urunler) {
    await db.insert(urunlerTable).values(u as any);
  }
  console.log(`${urunler.length} ürün eklendi.`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
