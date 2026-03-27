CREATE TABLE "siparisler" (
	"id" serial PRIMARY KEY NOT NULL,
	"musteri_adi" text NOT NULL,
	"musteri_tel" text NOT NULL,
	"musteri_adres" text,
	"etkinlik_turu" text DEFAULT 'diger' NOT NULL,
	"durum" text DEFAULT 'onay' NOT NULL,
	"detaylar" jsonb DEFAULT '{}'::jsonb,
	"adimlar" jsonb DEFAULT '{}'::jsonb,
	"pleksi_durum" text DEFAULT 'bekle',
	"kapora" numeric(10, 2),
	"toplam_fiyat" numeric(10, 2),
	"fotograflar" jsonb DEFAULT '[]'::jsonb,
	"teslimat_tarihi" text,
	"notlar" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vitrin_bloklar" (
	"id" serial PRIMARY KEY NOT NULL,
	"blok_tipi" text NOT NULL,
	"ad" text,
	"baslik" text,
	"aciklama" text,
	"gorsel_url" text,
	"renk_hex" text,
	"fiyat" numeric(10, 2),
	"fiyat_etiketi" text,
	"detaylar" jsonb DEFAULT '{}'::jsonb,
	"aktif" boolean DEFAULT true NOT NULL,
	"sira" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ayarlar" (
	"id" serial PRIMARY KEY NOT NULL,
	"isletme_adi" text,
	"isletme_aciklama" text,
	"iban" text,
	"iban2" text,
	"iban_sahibi" text,
	"kapora_orani" numeric(5, 2) DEFAULT '30',
	"anne_fiyat" numeric(10, 2) DEFAULT '0',
	"kahve_fiyat" numeric(10, 2) DEFAULT '0',
	"pleksi_fiyat" numeric(10, 2) DEFAULT '0',
	"cikolata_fiyat" numeric(10, 2) DEFAULT '0',
	"min_siparis_tutari" numeric(10, 2) DEFAULT '0',
	"pleksici_tel" text,
	"admin_pin" text DEFAULT '1234',
	"whatsapp_tel" text,
	"ortaklar" text
);
--> statement-breakpoint
CREATE TABLE "urunler" (
	"id" serial PRIMARY KEY NOT NULL,
	"kategori" text DEFAULT 'kiz_isteme' NOT NULL,
	"tip" text DEFAULT 'set' NOT NULL,
	"baslik" text NOT NULL,
	"alt_baslik" text,
	"fiyat" numeric(10, 2),
	"gorseller" jsonb DEFAULT '[]'::jsonb,
	"icerik" jsonb DEFAULT '{}'::jsonb,
	"etiketler" jsonb DEFAULT '[]'::jsonb,
	"on_secimler" jsonb DEFAULT '{}'::jsonb,
	"aktif" boolean DEFAULT true NOT NULL,
	"sira" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "giderler" (
	"id" serial PRIMARY KEY NOT NULL,
	"tarih" date NOT NULL,
	"aciklama" text NOT NULL,
	"tutar" numeric(12, 2) NOT NULL,
	"kategori" text DEFAULT 'genel',
	"notlar" text,
	"created_at" timestamp DEFAULT now()
);
