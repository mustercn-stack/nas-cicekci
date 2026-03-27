import { useState } from "react";
import { useGetVitrinBloklar, useCreateVitrinBlok, useDeleteVitrinBlok, VitrinBlokBlokTipi } from "@workspace/api-client-react";
import { Plus, Trash2, Edit2, Image as ImageIcon } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export function Vitrin() {
  const { data: bloklar, isLoading, refetch } = useGetVitrinBloklar({});
  const { mutateAsync: createBlok, isPending: isCreating } = useCreateVitrinBlok();
  const { mutateAsync: deleteBlok } = useDeleteVitrinBlok();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    blok_tipi: "buket" as any,
    baslik: "",
    fiyat: "",
    sira: 1,
    aktif: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createBlok({
        data: {
          blok_tipi: formData.blok_tipi,
          baslik: formData.baslik,
          fiyat: Number(formData.fiyat),
          sira: Number(formData.sira),
          aktif: formData.aktif,
        }
      });
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      alert("Hata oluştu");
    }
  };

  const handleDelete = async (id: number) => {
    if(confirm("Bu öğeyi silmek istediğinize emin misiniz?")) {
      await deleteBlok({ id });
      refetch();
    }
  };

  if (isLoading) return <div className="p-10 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Vitrin Yönetimi</h1>
          <p className="text-muted-foreground mt-1">Müşteri sipariş formunda görünecek seçenekleri yönetin.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          <Plus className="w-5 h-5" /> Yeni Öğe Ekle
        </button>
      </div>

      {Object.values(VitrinBlokBlokTipi).map((tip) => {
        const items = bloklar?.filter(b => b.blok_tipi === tip) || [];
        if (items.length === 0) return null;
        
        return (
          <div key={tip} className="space-y-4">
            <h2 className="text-xl font-bold capitalize border-b border-border pb-2">{tip.replace("_", " ")} Seçenekleri</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {items.map(item => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-border shadow-sm group">
                  <div className="aspect-[4/3] bg-secondary relative flex items-center justify-center">
                    {item.gorsel_url ? (
                      <img src={item.gorsel_url} alt={item.baslik} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
                    )}
                    {!item.aktif && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 text-white text-xs rounded font-medium">Pasif</div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold">{item.baslik}</h3>
                    <p className="text-primary font-semibold text-sm mt-1">{item.fiyat ? formatCurrency(item.fiyat) : "-"}</p>
                    
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <button className="flex-1 py-1.5 bg-secondary text-foreground rounded text-sm font-medium hover:bg-secondary/80 flex items-center justify-center gap-1">
                        <Edit2 className="w-3 h-3" /> Düzenle
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="w-8 flex items-center justify-center text-red-500 hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Basic Modal implementation */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h2 className="text-2xl font-bold mb-6">Yeni Öğe Ekle</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Tür</label>
                <select 
                  value={formData.blok_tipi}
                  onChange={e => setFormData({...formData, blok_tipi: e.target.value as any})}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                >
                  {Object.values(VitrinBlokBlokTipi).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Başlık/İsim</label>
                <input 
                  required type="text" value={formData.baslik} onChange={e => setFormData({...formData, baslik: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Fiyat (₺)</label>
                <input 
                  type="number" value={formData.fiyat} onChange={e => setFormData({...formData, fiyat: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background"
                />
              </div>
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-secondary text-foreground rounded-xl font-medium">İptal</button>
                <button type="submit" disabled={isCreating} className="flex-1 py-3 bg-primary text-white rounded-xl font-medium">{isCreating ? "Ekleniyor..." : "Ekle"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
