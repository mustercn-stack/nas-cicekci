CREATE TABLE "maliyetler" (
	"id" serial PRIMARY KEY NOT NULL,
	"bilesen_key" text NOT NULL,
	"bilesen_adi" text NOT NULL,
	"birim_fiyat" numeric(10, 2) DEFAULT '0' NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "maliyetler_bilesen_key_unique" UNIQUE("bilesen_key")
);
--> statement-breakpoint
CREATE TABLE "ortak_odemeler" (
	"id" serial PRIMARY KEY NOT NULL,
	"ortak_no" integer DEFAULT 2 NOT NULL,
	"tutar" numeric(12, 2) NOT NULL,
	"aciklama" text,
	"tarih" date NOT NULL,
	"created_at" timestamp DEFAULT now()
);
