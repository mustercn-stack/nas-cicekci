import { useState } from "react";
import { useLocation } from "wouter";
import { Lock } from "lucide-react";
import { useAdminLogin } from "@workspace/api-client-react";

export function AdminLogin() {
  const [, setLocation] = useLocation();
  const [pin, setPin] = useState("");
  const { mutateAsync: login, isPending, error } = useAdminLogin();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await login({ data: { pin } });
      if (res.success && res.token) {
        localStorage.setItem("nas_admin_token", res.token);
        setLocation("/admin");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-sidebar">
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract background" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-sidebar/80 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 m-auto w-full max-w-md p-8 glass-panel rounded-3xl bg-white shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">Yönetim Girişi</h1>
          <p className="text-muted-foreground mt-2">Devam etmek için PIN kodunu giriniz</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input 
              type="password"
              value={pin}
              onChange={e => setPin(e.target.value)}
              className="w-full px-6 py-4 text-center tracking-[0.5em] text-2xl rounded-xl bg-secondary/50 border-2 border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              placeholder="••••"
              maxLength={6}
              autoFocus
            />
            {error && <p className="text-red-500 text-sm text-center mt-3 font-medium">Hatalı PIN kodu</p>}
          </div>

          <button 
            type="submit"
            disabled={isPending || pin.length < 4}
            className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isPending ? "Giriş Yapılıyor..." : "Giriş Yap"}
          </button>
        </form>
      </div>
    </div>
  );
}
