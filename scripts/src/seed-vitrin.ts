import { db } from "@workspace/db";
import { vitrinBlokTable } from "@workspace/db/schema";

async function main() {
  console.log("Vitrin blokları siliniyor...");
  await db.delete(vitrinBlokTable);

  console.log("Vitrin blokları ekleniyor...");

  const bloklar = [
    // ═══ KAMPANYALAR — ŞAKAYIK ═══
    {
      blok_tipi: "kampanya", sira: 10,
      ad: "k1", baslik: "Şakayık Kız İsteme Seti",
      aciklama: "61 adet buket + sandık",
      gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=800&q=80",
      fiyat: "6000", fiyat_etiketi: "6.000",
      detaylar: {
        kategori: "sakayik",
        gorseller: [
          "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=800&q=80",
          "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800&q=80",
          "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=800&q=80",
          "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf Şakayık Çiçek · 61 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler ve Tarih", "Özel Buket Süslemesi"],
          sandik: ["Premium Madlen Çikolata · 80 adet", "Gold veya Gümüş Cam Sandık", "Konsepte Uygun Renklerde Premium Draje", "Sandık Üzeri Pleksi · İsimler ve Tarih", "Sandık Üzeri Özel Süsleme"],
          hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz"]
        },
        on_secimler: { cicekTur: "sakayik", cicekAdet: 61, aranjanTipi: "buket", sandikModel: "gold", cikolataAdet: 80 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },
    {
      blok_tipi: "kampanya", sira: 12,
      ad: "k3", baslik: "Mini Şakayık Nişan Seti",
      aciklama: "21 adet buket + çikolata kutusu",
      gorsel_url: "https://images.unsplash.com/photo-1487530811015-780780169993?w=800&q=80",
      fiyat: "3200", fiyat_etiketi: "3.200",
      detaylar: {
        kategori: "sakayik",
        gorseller: [
          "https://images.unsplash.com/photo-1487530811015-780780169993?w=800&q=80",
          "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=800&q=80",
          "https://images.unsplash.com/photo-1502977249166-824b3a8a4d6d?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf Şakayık · 21 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler"],
          sandik: ["Premium Madlen Çikolata · 48 adet", "Gold Cam Kutu", "Draje"],
          hediye: ["Anne Gülü · Ücretsiz"]
        },
        on_secimler: { cicekTur: "sakayik", cicekAdet: 21, aranjanTipi: "buket", sandikModel: "gold", cikolataAdet: 48 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },
    {
      blok_tipi: "kampanya", sira: 13,
      ad: "k5", baslik: "Büyük Şakayık Nişan Seti",
      aciklama: "101 adet buket + özel sandık",
      gorsel_url: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=800&q=80",
      fiyat: "8500", fiyat_etiketi: "8.500",
      detaylar: {
        kategori: "sakayik",
        gorseller: [
          "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=800&q=80",
          "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=800&q=80",
          "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf Şakayık Çiçek · 101 adet", "Konsepte Uygun Premium Kağıt", "Buket Üzeri Pleksi · İsimler ve Tarih", "Özel VIP Süsleme"],
          sandik: ["Premium Madlen Çikolata · 96 adet", "Özel Ahşap Sandık", "Konsepte Uygun Draje", "Sandık Üzeri Pleksi", "VIP Sandık Süsleme"],
          hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz", "Sürpriz Hediye"]
        },
        on_secimler: { cicekTur: "sakayik", cicekAdet: 101, aranjanTipi: "buket", sandikModel: "gold", cikolataAdet: 96 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },

    // ═══ KAMPANYALAR — GÜL ═══
    {
      blok_tipi: "kampanya", sira: 11,
      ad: "k2", baslik: "Kadife Gül Kız İsteme Seti",
      aciklama: "41 adet gül buketi + sandık",
      gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=800&q=80",
      fiyat: "4500", fiyat_etiketi: "4.500",
      detaylar: {
        kategori: "gul",
        gorseller: [
          "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=800&q=80",
          "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?w=800&q=80",
          "https://images.unsplash.com/photo-1490750967868-88df5691cc99?w=800&q=80",
          "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf XL Kadife Gül · 41 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler ve Tarih", "Özel Buket Süslemesi"],
          sandik: ["Premium Madlen Çikolata · 80 adet", "Gold veya Gümüş Cam Sandık", "Konsepte Uygun Renklerde Premium Draje", "Sandık Üzeri Pleksi", "Sandık Üzeri Özel Süsleme"],
          hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz"]
        },
        on_secimler: { cicekTur: "gul", cicekAdet: 41, aranjanTipi: "buket", sandikModel: "gold", cikolataAdet: 80 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },
    {
      blok_tipi: "kampanya", sira: 14,
      ad: "k4", baslik: "Kırmızı Gül Premium Set",
      aciklama: "61 adet kırmızı gül + altın sandık",
      gorsel_url: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&q=80",
      fiyat: "5800", fiyat_etiketi: "5.800",
      detaylar: {
        kategori: "gul",
        gorseller: [
          "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&q=80",
          "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=800&q=80",
          "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf Kırmızı Gül · 61 adet", "Konsepte Uygun Kağıt Modeli", "Buket Üzeri Pleksi · İsimler ve Tarih", "Premium Süsleme"],
          sandik: ["Premium Madlen Çikolata · 80 adet", "Gold Sandık", "Konsepte Uygun Draje", "Sandık Üzeri Pleksi"],
          hediye: ["Anne Gülü · Ücretsiz", "Kahve Yanı Çiçeği · Ücretsiz"]
        },
        on_secimler: { cicekTur: "gul", cicekAdet: 61, aranjanTipi: "buket", sandikModel: "gold", cikolataAdet: 80 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },
    {
      blok_tipi: "kampanya", sira: 15,
      ad: "k6", baslik: "Mini Gül Seti",
      aciklama: "21 adet beyaz gül + çikolata",
      gorsel_url: "https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=800&q=80",
      fiyat: "2800", fiyat_etiketi: "2.800",
      detaylar: {
        kategori: "gul",
        gorseller: [
          "https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=800&q=80",
          "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&q=80",
        ],
        icerik: {
          buket: ["1. Sınıf Beyaz Gül · 21 adet", "Kağıt Modeli", "Buket Üzeri Pleksi"],
          sandik: ["Premium Çikolata · 48 adet", "Cam Kutu"],
          hediye: ["Anne Gülü · Ücretsiz"]
        },
        on_secimler: { cicekTur: "gul", cicekAdet: 21, aranjanTipi: "buket", sandikModel: "gumus", cikolataAdet: 48 },
        kilitli: ["cicekTur", "cicekAdet", "aranjanTipi"],
        prodType: "komple"
      }
    },

    // ═══ KENDİN OLUŞTUR KARTI ═══
    {
      blok_tipi: "kendin_karti", sira: 20,
      ad: "kendin",
      baslik: "Siparişini Kendin Oluştur!",
      aciklama: "Buket + Anne gülleri + Kahve yanı + Sandık çikolata",
      gorsel_url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600&q=75",
      fiyat_etiketi: "2.500'den başlar",
      detaylar: {}
    },

    // ═══ TEKLİ ÜRÜNLER ═══
    {
      blok_tipi: "tekli_urunler", sira: 30,
      ad: "buket",
      baslik: "Sadece Buket / Kutu",
      aciklama: "Çiçek buketi veya kutu aranjmanı",
      fiyat_etiketi: "1.200'den başlar",
      detaylar: { emoji: "💐", steps: ["Müşteri", "Çiçeğini Oluştur", "Ambalajını Seç", "Tarih", "Özet"] }
    },
    {
      blok_tipi: "tekli_urunler", sira: 31,
      ad: "sandik",
      baslik: "Sadece Çikolata Sandığı",
      aciklama: "Sandık modeli, çikolata ve süsleme",
      fiyat_etiketi: "800'den başlar",
      detaylar: { emoji: "🎁", steps: ["Müşteri", "Sandık ve Çikolata", "Tarih", "Özet"] }
    },

    // ═══ ÇİÇEK TÜRLERİ ═══
    { blok_tipi: "cicek_turleri", sira: 40, ad: "sakayik", baslik: "Yapay Şakayık", aciklama: "Yapay Şakayık", fiyat_etiketi: "🌸", aktif: true, detaylar: {} },
    { blok_tipi: "cicek_turleri", sira: 41, ad: "gul", baslik: "Yapay Gül", aciklama: "Yapay Gül", fiyat_etiketi: "🌹", aktif: true, detaylar: {} },
    { blok_tipi: "cicek_turleri", sira: 42, ad: "canli", baslik: "Canlı Gül", aciklama: "Canlı Gül", fiyat_etiketi: "🌷", aktif: false, detaylar: {} },

    // ═══ BUKET MODELLERİ ═══
    { blok_tipi: "buket_modeli", sira: 50, ad: "bm1", baslik: "Beyaz Mix", gorsel_url: "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=300&q=70", detaylar: { tur: "sakayik", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 51, ad: "bm2", baslik: "Pembe Hayal", gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=300&q=70", detaylar: { tur: "sakayik", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 52, ad: "bm3", baslik: "Bordo Zarafet", gorsel_url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=300&q=70", detaylar: { tur: "sakayik", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 53, ad: "bm4", baslik: "Somon Rüya", gorsel_url: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=300&q=70", detaylar: { tur: "sakayik", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 54, ad: "bm5", baslik: "Şakayık Kutu", gorsel_url: "https://images.unsplash.com/photo-1487530811015-780780169993?w=300&q=70", detaylar: { tur: "sakayik", tip: "kutu" } },
    { blok_tipi: "buket_modeli", sira: 55, ad: "bm6", baslik: "Kırmızı Klasik", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=300&q=70", detaylar: { tur: "gul", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 56, ad: "bm7", baslik: "Beyaz Saf", gorsel_url: "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?w=300&q=70", detaylar: { tur: "gul", tip: "buket" } },
    { blok_tipi: "buket_modeli", sira: 57, ad: "bm8", baslik: "Gül Kutu", gorsel_url: "https://images.unsplash.com/photo-1490750967868-88df5691cc99?w=300&q=70", detaylar: { tur: "gul", tip: "kutu" } },

    // ═══ SANDIK MODELLERİ ═══
    { blok_tipi: "sandik_modeller", sira: 60, ad: "gold", baslik: "Gold Sandık", fiyat_etiketi: "+800₺", renk_hex: "#C9A84C", gorsel_url: "https://images.unsplash.com/photo-1490750967868-88df5691cc99?w=200&q=70", detaylar: {} },
    { blok_tipi: "sandik_modeller", sira: 61, ad: "gumus", baslik: "Gümüş Sandık", fiyat_etiketi: "+800₺", renk_hex: "#9E9E9E", gorsel_url: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=200&q=70", detaylar: {} },

    // ═══ ÖZEL SANDIKLAR ═══
    { blok_tipi: "sandik_ozel", sira: 65, ad: "os1", baslik: "Hasır Sandık", fiyat_etiketi: "+1.200₺", gorsel_url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=200&q=70", detaylar: {} },
    { blok_tipi: "sandik_ozel", sira: 66, ad: "os2", baslik: "Ahşap Sandık", fiyat_etiketi: "+1.500₺", gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=200&q=70", detaylar: {} },

    // ═══ SANDIK SÜSLEMELERİ ═══
    { blok_tipi: "sandik_suslemeler", sira: 70, ad: "su1", baslik: "Gül + Hasır", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70", detaylar: {} },
    { blok_tipi: "sandik_suslemeler", sira: 71, ad: "su2", baslik: "Lale + Fiyonk", gorsel_url: "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=200&q=70", detaylar: {} },
    { blok_tipi: "sandik_suslemeler", sira: 72, ad: "su3", baslik: "Özel Tasarım", fiyat_etiketi: "Ek ücret", gorsel_url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=200&q=70", detaylar: {} },

    // ═══ ÇİKOLATA TASARIMLARI ═══
    { blok_tipi: "cik_tasarimlar", sira: 80, ad: "isim", baslik: "İsme Özel", gorsel_url: "https://images.unsplash.com/photo-1490750967868-88df5691cc99?w=200&q=70", detaylar: {} },
    { blok_tipi: "cik_tasarimlar", sira: 81, ad: "cicek", baslik: "Çiçekli", gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=200&q=70", detaylar: {} },
    { blok_tipi: "cik_tasarimlar", sira: 82, ad: "halka", baslik: "Halka Motifi", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70", detaylar: {} },
    { blok_tipi: "cik_tasarimlar", sira: 83, ad: "modern", baslik: "Modern Çizgi", gorsel_url: "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?w=200&q=70", detaylar: {} },

    // ═══ ANNE MODELLERİ ═══
    { blok_tipi: "anne_modeli", sira: 90, ad: "a1", baslik: "Tekli Kırmızı", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70", detaylar: {} },
    { blok_tipi: "anne_modeli", sira: 91, ad: "a2", baslik: "Tekli Beyaz", gorsel_url: "https://images.unsplash.com/photo-1528823872057-9c018a7a7553?w=200&q=70", detaylar: {} },
    { blok_tipi: "anne_modeli", sira: 92, ad: "a3", baslik: "Tekli Pembe", gorsel_url: "https://images.unsplash.com/photo-1502977249166-824b3a8a4d6d?w=200&q=70", detaylar: {} },
    { blok_tipi: "anne_modeli", sira: 93, ad: "a4", baslik: "Küçük Buket", gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=200&q=70", detaylar: {} },

    // ═══ KAHVE MODELLERİ ═══
    { blok_tipi: "kahve_modeli", sira: 100, ad: "k1", baslik: "Klasik Gül", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70", detaylar: {} },
    { blok_tipi: "kahve_modeli", sira: 101, ad: "k2", baslik: "Şakayık", gorsel_url: "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?w=200&q=70", detaylar: {} },
    { blok_tipi: "kahve_modeli", sira: 102, ad: "k3", baslik: "Lilyum", gorsel_url: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=200&q=70", detaylar: {} },
    { blok_tipi: "kahve_modeli", sira: 103, ad: "k4", baslik: "Papatya", gorsel_url: "https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=200&q=70", detaylar: {} },

    // ═══ KAĞIT RENKLERİ ═══
    { blok_tipi: "kagit_rengi", sira: 110, ad: "pudra", baslik: "Pudra", renk_hex: "#f8dde6", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 111, ad: "buz", baslik: "Buz Mavisi", renk_hex: "#d6eaf5", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 112, ad: "krem", baslik: "Krem", renk_hex: "#f5f0e8", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 113, ad: "gece", baslik: "Gece", renk_hex: "#1e1e2e", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 114, ad: "altin", baslik: "Altın", renk_hex: "#e8c97a", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 115, ad: "yesil", baslik: "Fıstık", renk_hex: "#c8e6c9", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 116, ad: "lila", baslik: "Lila", renk_hex: "#d8c2f0", aktif: true, detaylar: {} },
    { blok_tipi: "kagit_rengi", sira: 117, ad: "gri", baslik: "Gri", renk_hex: "#d4d4d4", aktif: false, detaylar: {} },

    // ═══ YAZI ALANI ═══
    { blok_tipi: "yazialani", sira: 120, ad: "kagit_pleksi", baslik: "Kağıt üzeri pleksi isimler ve tarih", gorsel_url: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=200&q=70", detaylar: {} },
    { blok_tipi: "yazialani", sira: 121, ad: "serit_pleksi", baslik: "Şerit üzeri pleksi isimler ve tarih", gorsel_url: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=200&q=70", detaylar: {} },
    { blok_tipi: "yazialani", sira: 122, ad: "kagit_pleksi_serit", baslik: "Kağıt üzeri pleksi + Özel Şerit Yazısı", gorsel_url: "https://images.unsplash.com/photo-1548460028-1e40c994e5d7?w=200&q=70", fiyat_etiketi: "+200₺", detaylar: {} },

    // ═══ ŞERİT YAZILARI ═══
    { blok_tipi: "serit_yazilari", sira: 130, ad: "99 Gülle Geldim", baslik: "99 Gülle Geldim", detaylar: {} },
    { blok_tipi: "serit_yazilari", sira: 131, ad: "Bir Gülümüz Eksik, Onu da Almaya Geldik", baslik: "Bir Gülümüz Eksik, Onu da Almaya Geldik", detaylar: {} },
    { blok_tipi: "serit_yazilari", sira: 132, ad: "Allah'ın Emriyle Kızınızı İstemeye Geldik", baslik: "Allah'ın Emriyle Kızınızı İstemeye Geldik", detaylar: {} },
    { blok_tipi: "serit_yazilari", sira: 133, ad: "Ömrünüzün Baharındasınız", baslik: "Ömrünüzün Baharındasınız", detaylar: {} },
  ];

  await db.insert(vitrinBlokTable).values(bloklar);
  console.log(`✅ ${bloklar.length} vitrin bloğu eklendi!`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
