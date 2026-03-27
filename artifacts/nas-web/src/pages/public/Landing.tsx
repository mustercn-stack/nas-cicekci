import { Link } from "wouter";
import { ArrowRight, Star, Heart, Clock } from "lucide-react";
import { motion } from "framer-motion";

export function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20">
      {/* Navbar */}
      <header className="absolute top-0 w-full z-50 glass-panel border-b-0 border-x-0 border-t-0 rounded-none bg-white/40">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="text-3xl font-display font-bold italic text-primary">
            NAS
          </div>
          <Link 
            href="/admin/login" 
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Yönetim
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex-1 flex flex-col justify-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-floral.png`} 
            alt="Beautiful floral arrangement" 
            className="w-full h-full object-cover opacity-30 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-6 text-balance leading-tight">
              En Özel Anlarınız İçin <br/>
              <span className="text-primary italic">Özel Tasarımlar</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Kız isteme, nişan ve özel günleriniz için özenle hazırlanan kişiselleştirilebilir çiçek aranjmanları ve çikolata sandıkları.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/siparis"
                className="group relative px-8 py-4 bg-primary text-white rounded-full font-medium text-lg overflow-hidden shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Siparişe Başla <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
              <a 
                href="#nasil-calisir"
                className="px-8 py-4 bg-white/50 hover:bg-white text-foreground rounded-full font-medium text-lg border border-border backdrop-blur-sm transition-all"
              >
                Nasıl Çalışır?
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="nasil-calisir" className="py-24 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">Mükemmel Deneyim</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full opacity-50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: Star,
                title: "Adım Adım Özelleştirin",
                desc: "Çiçek seçiminden kutu rengine, çikolatadan özel pleksi isimliklere kadar her detayı siz belirleyin."
              },
              {
                icon: Heart,
                title: "Premium Kalite",
                desc: "En taze çiçekler ve en kaliteli çikolatalar ile hazırlanan tasarımlar, sevdiklerinize layık."
              },
              {
                icon: Clock,
                title: "Zamanında Teslimat",
                desc: "Siparişleriniz tam belirttiğiniz tarihte, en güvenli şekilde hazırlanarak size teslim edilir."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="text-center p-8 rounded-3xl bg-secondary/30 border border-secondary hover:bg-secondary/50 transition-colors"
              >
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
