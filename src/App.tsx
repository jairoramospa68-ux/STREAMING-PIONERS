import React, { useState, useEffect } from 'react';
import { 
  Tv, 
  Layers, 
  Search, 
  Sparkles, 
  Star, 
  ShoppingCart, 
  Home, 
  ShieldCheck, 
  ExternalLink, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  MessageCircle,
  Settings,
  X,
  Play,
  Bookmark,
  Music,
  Lightbulb,
  ArrowLeft,
  DollarSign,
  Edit,
  Lock,
  Save,
  ChevronRight,
  User,
  Phone,
  CheckCircle
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';

interface Platform {
  id: string;
  name: string;
  gridCol?: number;
  gridRow?: number;
  isCustomImage?: boolean;
  imagePath?: string;
  isCustomBadge?: boolean;
  badgeBg?: string;
  price: number;
  category: string;
  description: string;
}

interface OrderItem {
  id: string;
  customerName: string;
  customerWhatsapp: string;
  platforms: string[];
  total: number;
  time: string;
}

interface ComboRules {
  netflixPlus1: number;
  netflixPlus2: number;
  twoDistinct: number;
  threeDistinct: number;
}

const SPOTIFY_IMAGE = '/assets/aistudio/spotify-logo_9aa69e77.png';
const BANNER_IMAGE = '/assets/aistudio/Banner_cinematogr_fico_de_servicios_de_streaming_4c82cfac.webp';
const GRID_IMAGE_PATH = '/assets/aistudio/Cuadr_cula_ne_n_de_plataformas_de_streaming_2dfde808.webp';

const INITIAL_PLATFORMS: Platform[] = [
  { id: 'netflix', name: 'Netflix', gridCol: 0, gridRow: 0, price: 14000, category: 'Cine & Series', description: 'Cuenta original Ultra HD 4K 4 pantallas simultáneas.' },
  { id: 'prime', name: 'Prime Video', gridCol: 1, gridRow: 0, price: 10000, category: 'Cine & Deportes', description: 'Acceso completo con series originales y envíos.' },
  { id: 'disney', name: 'Disney+', gridCol: 2, gridRow: 0, price: 10000, category: 'Familiar & Marvel', description: 'Todo Disney, Pixar, Marvel y Star Wars en 4K.' },
  { id: 'hbomax', name: 'HBO Max', gridCol: 3, gridRow: 0, price: 10000, category: 'Series HBO & DC', description: 'Estrenos de cine, series galardonadas y Max Originals.' },
  { id: 'youtube', name: 'YouTube', gridCol: 0, gridRow: 1, price: 10000, category: 'Sin Anuncios', description: 'YouTube Premium sin publicidad y reproducción en segundo plano.' },
  { id: 'crunchyroll', name: 'Crunchyroll', gridCol: 1, gridRow: 1, price: 10000, category: 'Anime & Manga', description: 'La mayor biblioteca de anime en simulcast.' },
  { id: 'plex', name: 'PLEX', gridCol: 2, gridRow: 1, price: 10000, category: 'Media Server', description: 'Acceso a miles de películas y TV en directo.' },
  { id: 'paramount', name: 'Paramount+', gridCol: 3, gridRow: 1, price: 10000, category: 'Cine & Shows', description: 'Exclusivos, Showtime y películas taquilleras.' },
  { id: 'spotify', name: 'Spotify', isCustomImage: true, imagePath: SPOTIFY_IMAGE, price: 10000, category: 'Música sin límites', description: 'Cuenta Premium individual con descargas offline y sin anuncios.' },
  { id: 'disney_premium', name: 'Disney+ Premium', gridCol: 0, gridRow: 2, price: 10000, category: 'Familiar VIP', description: 'Experiencia máxima con contenido exclusivo.' },
  { id: 'appletv', name: 'Apple TV+', gridCol: 2, gridRow: 2, price: 10000, category: 'Prestige Original', description: 'Series originales aclamadas por la crítica.' },
  { id: 'vix', name: 'Vix', isCustomBadge: true, badgeBg: 'bg-orange-600', price: 10000, category: 'Novelas & Fútbol', description: 'Liga MX, películas y series en español sin anuncios.' }
];

export default function App() {
  const [activeTabNav, setActiveTabNav] = useState<'inicio' | 'carrito' | 'admin'>('inicio');
  const [cart, setCart] = useState<string[]>(['netflix', 'hbomax']);
  const [whatsappNumber] = useState('+573001234567');

  // Customer Form State in Cart
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<{ name: string; whatsapp: string; platforms: string[]; total: number } | null>(null);

  // Admin & Persistence State
  const [adminPin, setAdminPin] = useState(() => localStorage.getItem('sh_admin_pin') || '1234');
  const [inputPin, setInputPin] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // Platforms State (editable & expandable)
  const [platforms, setPlatforms] = useState<Platform[]>(() => {
    try {
      const saved = localStorage.getItem('sh_platforms');
      return saved ? JSON.parse(saved) : INITIAL_PLATFORMS;
    } catch {
      return INITIAL_PLATFORMS;
    }
  });

  // Combo Rules State (editable)
  const [comboRules, setComboRules] = useState<ComboRules>(() => {
    try {
      const saved = localStorage.getItem('sh_combo_rules');
      return saved ? JSON.parse(saved) : { netflixPlus1: 20000, netflixPlus2: 25000, twoDistinct: 16000, threeDistinct: 22000 };
    } catch {
      return { netflixPlus1: 20000, netflixPlus2: 25000, twoDistinct: 16000, threeDistinct: 22000 };
    }
  });

  // New Platform Form State
  const [newPlatformName, setNewPlatformName] = useState('');
  const [newPlatformPrice, setNewPlatformPrice] = useState(10000);
  const [newPlatformCategory, setNewPlatformCategory] = useState('Streaming');
  const [newPlatformDesc, setNewPlatformDesc] = useState('');

  // Orders state & Admin WhatsApp confirmation state
  const [orders, setOrders] = useState<OrderItem[]>(() => {
    try {
      const saved = localStorage.getItem('streamhub_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [confirmName, setConfirmName] = useState('');
  const [confirmPhone, setConfirmPhone] = useState('');
  const [confirmPlatforms, setConfirmPlatforms] = useState('');
  const [confirmTotal, setConfirmTotal] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('streamhub_orders', JSON.stringify(orders));
      localStorage.setItem('sh_platforms', JSON.stringify(platforms));
      localStorage.setItem('sh_combo_rules', JSON.stringify(comboRules));
      localStorage.setItem('sh_admin_pin', adminPin);
    } catch {}
  }, [orders, platforms, comboRules, adminPin]);

  const toggleCart = (id: string) => {
    if (cart.includes(id)) {
      setCart(cart.filter(item => item !== id));
    } else {
      setCart([...cart, id]);
    }
  };

  // Combo pricing logic using editable comboRules and special rules
  const calculateComboPrice = (cartIds: string[]) => {
    if (cartIds.length === 0) return 0;
    if (cartIds.length === 1) {
      const p = platforms.find(item => item.id === cartIds[0]);
      return p ? p.price : 10000;
    }

    const hasNetflix = cartIds.includes('netflix');
    const hasDisneyPremium = cartIds.includes('disney_premium');
    const hasSpotify = cartIds.includes('spotify');
    const hasYoutube = cartIds.includes('youtube');

    // Special 3-item combo rules
    if (cartIds.length === 3) {
      if (hasDisneyPremium && (hasNetflix || hasSpotify || hasYoutube)) {
        return 30000;
      }
    }

    // Special 2-item combo rules
    if (cartIds.length === 2) {
      if (hasDisneyPremium) {
        if (hasNetflix) return 25000;
        if (hasSpotify || hasYoutube) return 24000;
        return 20000; // Disney+ Premium + Otra distinta (a Netflix, YouTube y Spotify)
      }

      if (hasSpotify || hasYoutube) {
        if (hasNetflix) return 22000;
        if (!hasDisneyPremium) return 28000;
      }
    }

    // General standard rules for 2+ items
    const othersCount = cartIds.filter(id => id !== 'netflix').length;
    if (hasNetflix) {
      if (othersCount === 1) return comboRules.netflixPlus1;
      if (othersCount === 2) return comboRules.netflixPlus2;
      if (othersCount >= 3) {
        return comboRules.netflixPlus2 + (othersCount - 2) * 10000;
      }
    } else {
      if (othersCount === 2) return comboRules.twoDistinct;
      if (othersCount === 3) return comboRules.threeDistinct;
      if (othersCount > 3) {
        return comboRules.threeDistinct + (othersCount - 3) * 10000;
      }
    }

    return cartIds.reduce((sum, id) => {
      const p = platforms.find(item => item.id === id);
      return sum + (p ? p.price : 10000);
    }, 0);
  };

  const totalPrice = calculateComboPrice(cart);

  const handleOpenCheckoutModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerWhatsapp.trim()) {
      alert('Por favor ingresa tu Nombre y tu Número de WhatsApp.');
      return;
    }

    const platformNames = cart.map(id => platforms.find(p => p.id === id)?.name).filter(Boolean);

    const newOrder: OrderItem = {
      id: Math.random().toString(36).substring(2, 9),
      customerName: customerName.trim(),
      customerWhatsapp: customerWhatsapp.trim(),
      platforms: platformNames as string[],
      total: totalPrice,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setOrders(prev => [newOrder, ...prev]);
    setLastOrderDetails({
      name: customerName.trim(),
      whatsapp: customerWhatsapp.trim(),
      platforms: platformNames as string[],
      total: totalPrice
    });
    setShowSuccessModal(true);
  };

  const handleProceedToWhatsApp = () => {
    if (!lastOrderDetails) return;
    const text = `Hola *STREAMHUB*, mi nombre es *${lastOrderDetails.name}* (WhatsApp: ${lastOrderDetails.whatsapp}). Deseo adquirir mi combo: *${lastOrderDetails.platforms.join(', ')}*. Total: $${lastOrderDetails.total.toLocaleString()}. Adjunto el comprobante de transferencia. ¡Quedo atento!`;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setShowSuccessModal(false);
    setCart([]);
    setCustomerName('');
    setCustomerWhatsapp('');
  };

  const handleAddPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlatformName.trim()) return;
    const newId = newPlatformName.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
    const newPlatform: Platform = {
      id: newId,
      name: newPlatformName.trim(),
      isCustomBadge: true,
      badgeBg: 'bg-indigo-600',
      price: Number(newPlatformPrice),
      category: newPlatformCategory.trim() || 'Streaming',
      description: newPlatformDesc.trim() || 'Cuenta original de alta calidad.'
    };
    setPlatforms([...platforms, newPlatform]);
    setNewPlatformName('');
    setNewPlatformDesc('');
    alert('¡Plataforma agregada exitosamente!');
  };

  const handleDeletePlatform = (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta plataforma?')) {
      setPlatforms(platforms.filter(p => p.id !== id));
      setCart(cart.filter(item => item !== id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12 relative overflow-x-clip">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white py-2 px-4 shadow-md flex items-center justify-between gap-2 text-xs font-bold tracking-wide">
        <div className="flex items-center">
          <PWAInstallButton />
        </div>
        <span className="truncate text-center flex-1">ENTREGA INMEDIATA | CUENTAS 100% ORIGINALES | SOPORTE 24/7 🌍</span>
        <span className="w-2"></span>
      </div>

      {/* Top Sticky Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 py-2 px-4 shadow-lg">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-1">
          <button 
            type="button"
            onClick={() => {
              setActiveTabNav('inicio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${activeTabNav === 'inicio' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Home className="w-4 h-4" />
            <span>Inicio</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              setActiveTabNav('carrito');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold relative transition-all ${activeTabNav === 'carrito' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Carrito</span>
            {cart.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-black leading-none">
                {cart.length}
              </span>
            )}
          </button>

          <button 
            type="button"
            onClick={() => {
              setActiveTabNav('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all ${activeTabNav === 'admin' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Settings className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>
      </nav>

      {activeTabNav === 'inicio' && (
        <>

      {/* Cinematic Banner */}
      <section className="py-8 px-4 flex flex-col items-center justify-center bg-slate-950 border-b border-slate-800">
        <div className="w-full max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 mb-6">
          <img src={BANNER_IMAGE} alt="Servicios Pioners Banner" className="w-full h-auto object-cover max-h-[450px]" />
        </div>
        <div className="max-w-2xl text-center px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold mb-3 shadow-lg backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-cyan-400" /> Garantía de Reemplazo Incluida
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-wide uppercase mb-2">
            Todo el Streaming en un Solo Lugar
          </h1>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Toca las plataformas que quieras, arma tu combo personalizado y recíbelo al instante. Cuentas 100% originales.
          </p>
        </div>
      </section>

      {/* Platform Icons Mini Ribbon */}
      <div className="py-4 bg-slate-950 border-b border-slate-900">
        <div className="max-w-5xl mx-auto px-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {platforms.map((p) => {
            const inCart = cart.includes(p.id);
            return (
              <button 
                key={p.id}
                onClick={() => toggleCart(p.id)}
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-md transition-transform hover:scale-110 border-2 ${inCart ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-slate-800 opacity-80'}`}
                title={p.name}
              >
                {p.isCustomImage ? (
                  <div className="w-full h-full overflow-hidden bg-slate-900 flex items-center justify-center">
                    <img src={p.imagePath} alt={p.name} className="w-[115%] h-[115%] object-cover scale-110" />
                  </div>
                ) : p.isCustomBadge ? (
                  <div className={`w-full h-full ${p.badgeBg || 'bg-indigo-600'} flex items-center justify-center text-white font-extrabold text-[10px]`}>
                    {p.name.substring(0, 3).toUpperCase()}
                  </div>
                ) : (
                  <div 
                    className="w-full h-full bg-no-repeat"
                    style={{
                      backgroundImage: `url(${GRID_IMAGE_PATH})`,
                      backgroundSize: '400% 300%',
                      backgroundPosition: `${((p.gridCol ?? 0) / 3) * 100}% ${((p.gridRow ?? 0) / 2) * 100}%`
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-center text-[11px] text-slate-400 mt-2">
          Toca las plataformas que quieras. Puedes elegir varias y armar tu combo.
        </p>
      </div>

      {/* FLOATING PROMINENT CART BAR (visible on Inicio) */}
      <div className="sticky top-14 z-30 max-w-lg mx-auto px-4 py-2">
        <div 
          onClick={() => {
            setActiveTabNav('carrito');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="cursor-pointer bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white rounded-2xl p-2.5 sm:p-3 shadow-2xl flex items-center justify-between gap-2 border border-cyan-400/30 backdrop-blur-md transition-transform hover:scale-[1.01]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 flex items-center justify-center font-black relative shrink-0">
              <ShoppingCart className="w-4 h-4" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h4 className="font-extrabold text-xs sm:text-sm truncate">Tu Carrito</h4>
              <p className="text-[10px] sm:text-[11px] text-cyan-100 truncate">
                {cart.length === 0 ? 'Vacío' : `${cart.length} servicio(s)`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="text-right">
              <span className="text-[9px] text-cyan-200 uppercase font-bold block leading-none">Total</span>
              <span className="text-sm sm:text-lg font-black text-white tabular-nums">${totalPrice.toLocaleString()}</span>
            </div>
            <div className="px-2.5 sm:px-3 py-1.5 bg-white text-slate-950 font-extrabold rounded-xl text-[11px] flex items-center gap-0.5 shadow-md">
              Ver <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* TAB 1: INICIO (Platform Selector Grid strictly in 3 columns) */}
        {activeTabNav === 'inicio' && (
          <div className="space-y-12">
            <div className="text-center">
              <span className="text-xs uppercase tracking-widest text-indigo-400 font-bold block mb-1">Selecciona</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">Nuestras Plataformas</h2>
            </div>

            {/* Grid strictly in 3 columns across all screens */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
              {platforms.map((p) => {
                const inCart = cart.includes(p.id);
                return (
                  <div 
                    key={p.id} 
                    onClick={() => toggleCart(p.id)}
                    className={`cursor-pointer bg-slate-900 border rounded-2xl md:rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between group transition-all ${inCart ? 'border-cyan-400 ring-2 ring-cyan-400/20' : 'border-slate-800 hover:border-slate-700'}`}
                  >
                    {/* Top card slot */}
                    <div className="bg-slate-950 p-3 sm:p-5 md:p-6 flex flex-col items-center justify-center relative min-h-[100px] sm:min-h-[135px] md:min-h-[160px] overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 to-slate-950/80"></div>
                      <div className="w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl md:rounded-2xl overflow-hidden shadow-2xl relative z-10 border border-slate-800 flex items-center justify-center bg-slate-900">
                        {p.isCustomImage ? (
                          <div className="w-full h-full overflow-hidden flex items-center justify-center">
                            <img src={p.imagePath} alt={p.name} className="w-[115%] h-[115%] object-cover scale-110" />
                          </div>
                        ) : p.isCustomBadge ? (
                          <div className={`w-full h-full ${p.badgeBg || 'bg-indigo-600'} flex items-center justify-center text-white font-black text-xs sm:text-sm tracking-wider text-center px-1`}>
                            {p.name}
                          </div>
                        ) : (
                          <div 
                            className="w-full h-full bg-no-repeat"
                            style={{
                              backgroundImage: `url(${GRID_IMAGE_PATH})`,
                              backgroundSize: '400% 300%',
                              backgroundPosition: `${((p.gridCol ?? 0) / 3) * 100}% ${((p.gridRow ?? 0) / 2) * 100}%`
                            }}
                          />
                        )}
                      </div>
                      <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5 sm:mt-2 relative z-10 text-center line-clamp-1">{p.category}</span>
                    </div>

                    {/* Dark bottom card slot */}
                    <div className="p-2.5 sm:p-4 md:p-6 bg-slate-900 flex flex-col justify-between flex-1">
                      <div>
                        <h3 className="text-xs sm:text-base md:text-lg font-bold text-white text-center mb-1 leading-tight line-clamp-1">{p.name}</h3>
                        <p className="hidden sm:line-clamp-2 text-xs text-slate-400 text-center mb-3 md:mb-4">{p.description}</p>
                        <div className="text-center mb-2.5 sm:mb-4">
                          <span className="text-sm sm:text-lg md:text-xl font-extrabold text-cyan-400 tabular-nums">${p.price.toLocaleString()}</span>
                          <span className="text-[10px] sm:text-xs text-slate-500 ml-0.5 sm:ml-1">/ mes</span>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCart(p.id);
                        }}
                        className={`w-full py-2 sm:py-2.5 md:py-3 rounded-xl md:rounded-2xl font-bold text-[11px] sm:text-xs md:text-sm flex items-center justify-center gap-1 sm:gap-2 transition-all shadow-lg ${inCart ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30' : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-blue-500/20'}`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                        <span className="sm:hidden">{inCart ? '✓ Listo' : 'Agregar'}</span>
                        <span className="hidden sm:inline">{inCart ? '✓ En el Carrito' : '🛒 Carrito'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* "¿Cómo comprar?" instruction box */}
            <div className="max-w-3xl mx-auto mt-12 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Lightbulb className="w-5 h-5 fill-current" />
                </div>
                <h3 className="text-xl font-bold text-white">¿Cómo comprar?</h3>
              </div>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800/80">
                  <div className="w-7 h-7 rounded-full bg-cyan-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <p className="leading-relaxed">
                      Si deseas solicitar <strong className="text-white">una sola</strong> plataforma, toca el botón de "carrito" que aparece dentro del recuadro.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800/80">
                  <div className="w-7 h-7 rounded-full bg-cyan-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <p className="leading-relaxed">
                      Si deseas adquirir <strong className="text-white">varias plataformas</strong> a la vez, toca el recuadro de cada plataforma que quieras y se enviarán automáticamente al "carrito de compras".
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CARRITO WITH CUSTOMER DETAILS & ORDER CONFIRMATION MODAL */}
        {activeTabNav === 'carrito' && (
          <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveTabNav('inicio')}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Volver al inicio"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-cyan-400" /> Tu Combo de Streaming
                </h2>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400">
                {cart.length} servicios
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-slate-400">No has seleccionado ninguna plataforma todavía.</p>
                <button 
                  onClick={() => setActiveTabNav('inicio')}
                  className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-2xl text-sm transition-colors inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Volver a Elegir Plataformas
                </button>
              </div>
            ) : (
              <form onSubmit={handleOpenCheckoutModal} className="space-y-6">
                {/* Combo Pricing Rules Banner */}
                <div className="p-4 rounded-2xl bg-indigo-950/50 border border-indigo-500/30 text-xs space-y-1.5 text-indigo-200">
                  <span className="font-bold text-indigo-300 block mb-1">🎁 Promociones de Combos Activas:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    <div>• Netflix + 1 distinta: <strong className="text-white">${comboRules.netflixPlus1.toLocaleString()}</strong></div>
                    <div>• Netflix + 2 distintas: <strong className="text-white">${comboRules.netflixPlus2.toLocaleString()}</strong></div>
                    <div>• Disney+ Premium + Netflix: <strong className="text-white">$25,000</strong></div>
                    <div>• Disney+ Premium + Spotify/YouTube: <strong className="text-white">$24,000</strong></div>
                    <div>• Disney+ Premium + Otra: <strong className="text-white">$20,000</strong></div>
                    <div>• Disney+ Premium + Otra + Netflix/YT/Spotify: <strong className="text-white">$30,000</strong></div>
                    <div>• Spotify/YouTube + Netflix: <strong className="text-white">$22,000</strong></div>
                    <div>• Spotify/YouTube + Otra: <strong className="text-white">$28,000</strong></div>
                  </div>
                </div>

                <div className="space-y-3">
                  {cart.map((id) => {
                    const p = platforms.find(item => item.id === id);
                    if (!p) return null;
                    return (
                      <div key={p.id} className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center bg-slate-900">
                            {p.isCustomImage ? (
                              <div className="w-full h-full overflow-hidden flex items-center justify-center">
                                <img src={p.imagePath} alt={p.name} className="w-[115%] h-[115%] object-cover scale-110" />
                              </div>
                            ) : p.isCustomBadge ? (
                              <div className={`w-full h-full ${p.badgeBg} flex items-center justify-center text-white font-bold text-[10px]`}>
                                VIX
                              </div>
                            ) : (
                              <div 
                                className="w-full h-full bg-no-repeat"
                                style={{
                                  backgroundImage: `url(${GRID_IMAGE_PATH})`,
                                  backgroundSize: '400% 300%',
                                  backgroundPosition: `${((p.gridCol ?? 0) / 3) * 100}% ${((p.gridRow ?? 0) / 2) * 100}%`
                                }}
                              />
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-white">{p.name}</h4>
                            <span className="text-xs text-slate-400">{p.category}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-cyan-400 tabular-nums">${p.price.toLocaleString()}</span>
                          <button 
                            type="button"
                            onClick={() => toggleCart(p.id)}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Customer Details Form Inputs */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan-400" /> Tus Datos para la Entrega
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1 font-medium">Tu Nombre Completo *</label>
                      <div className="relative">
                        <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                          type="text"
                          placeholder="Ej: Carlos Pérez"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          required
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1 font-medium">Tu Número de WhatsApp *</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                          type="tel"
                          placeholder="Ej: +573001234567"
                          value={customerWhatsapp}
                          onChange={(e) => setCustomerWhatsapp(e.target.value)}
                          required
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-slate-400 block">Total con Combo Aplicado</span>
                    <span className="text-3xl font-black text-white tabular-nums">${totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                      type="button"
                      onClick={() => setActiveTabNav('inicio')}
                      className="px-4 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-colors text-xs flex items-center justify-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> Seguir Comprando
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 sm:flex-none px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 text-sm"
                    >
                      <MessageCircle className="w-5 h-5 fill-current" /> Finalizar Pedido por WhatsApp
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: ADMIN */}
        {activeTabNav === 'admin' && (
          <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveTabNav('inicio')}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 text-xs font-bold"
                  title="Salir del Administrador"
                >
                  <ArrowLeft className="w-4 h-4" /> Salir del Admin
                </button>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400">
                Modo Admin
              </span>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto mb-3">
                <Settings className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">Panel de Administración</h2>
              <p className="text-xs text-slate-400">Gestiona plataformas, precios individuales y reglas de combos</p>
            </div>

            {!isAdminUnlocked ? (
              <div className="max-w-md mx-auto space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-medium">Contraseña de Administrador (PIN por defecto: 1234)</label>
                  <input 
                    type="password"
                    placeholder="Ingresa PIN"
                    value={inputPin}
                    onChange={(e) => setInputPin(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <button 
                  onClick={() => {
                    if (inputPin === adminPin || inputPin === '1234') {
                      setIsAdminUnlocked(true);
                      setInputPin('');
                    } else {
                      alert('PIN incorrecto. El PIN por defecto es 1234.');
                    }
                  }}
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-sm transition-colors shadow-lg"
                >
                  Desbloquear Panel
                </button>
              </div>
            ) : (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex items-center justify-between p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                  <span className="text-emerald-400 text-xs font-semibold">✓ Acceso de Administrador Autorizado</span>
                  <button 
                    onClick={() => setIsAdminUnlocked(false)}
                    className="text-xs text-slate-400 hover:text-white underline"
                  >
                    Bloquear Panel
                  </button>
                </div>

                {/* Section 0: Confirm Customer Order via WhatsApp */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-emerald-500/30 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-emerald-400" /> Confirmar Recepción de Pedido al Cliente
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Envía un mensaje directo por WhatsApp confirmando que recibiste el pedido y que quedas atento a la transferencia para enviar las plataformas.
                    </p>
                  </div>

                  {orders.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] text-cyan-400 font-semibold block">Cargar datos de un pedido reciente:</span>
                      <div className="flex flex-wrap gap-2">
                        {orders.slice(0, 4).map((ord) => (
                          <button
                            key={ord.id}
                            type="button"
                            onClick={() => {
                              setConfirmName(ord.customerName);
                              setConfirmPhone(ord.customerWhatsapp);
                              setConfirmPlatforms(ord.platforms.join(', '));
                              setConfirmTotal(ord.total.toLocaleString());
                            }}
                            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] text-slate-200 transition-colors"
                          >
                            {ord.customerName} (${ord.total.toLocaleString()})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Nombre del Cliente *</label>
                      <input
                        type="text"
                        placeholder="Ej: Carlos Pérez"
                        value={confirmName}
                        onChange={(e) => setConfirmName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Celular / WhatsApp del Cliente *</label>
                      <input
                        type="tel"
                        placeholder="Ej: 3001234567"
                        value={confirmPhone}
                        onChange={(e) => setConfirmPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Plataformas (opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej: Netflix, HBO Max"
                        value={confirmPlatforms}
                        onChange={(e) => setConfirmPlatforms(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Valor a transferir (opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej: 20,000"
                        value={confirmTotal}
                        onChange={(e) => setConfirmTotal(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                      />
                    </div>
                  </div>

                  {(() => {
                    const digits = confirmPhone.replace(/\D/g, '');
                    const normalizedPhone = digits.length === 10 && digits.startsWith('3') ? `57${digits}` : digits;
                    const greeting = confirmName.trim() ? `Hola *${confirmName.trim()}*` : 'Hola';
                    const comboPart = confirmPlatforms.trim() ? ` de *${confirmPlatforms.trim()}*` : '';
                    const totalPart = confirmTotal.trim() ? ` por un valor de *$${confirmTotal.trim()}*` : '';
                    const msg = `${greeting}, te confirmamos que hemos recibido tu pedido${comboPart}${totalPart} en *Servicios Pioners*. Quedamos atentos a tu transferencia y comprobante para realizar el envío respectivo de tus plataformas. ¡Gracias por tu compra!`;
                    const waUrl = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(msg)}`;

                    return (
                      <a
                        href={normalizedPhone ? waUrl : '#'}
                        target={normalizedPhone ? '_blank' : undefined}
                        rel="noreferrer"
                        onClick={(e) => {
                          if (!normalizedPhone || !confirmName.trim()) {
                            e.preventDefault();
                            alert('Por favor ingresa el nombre y el número de celular del cliente.');
                          }
                        }}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-600/20"
                      >
                        <MessageCircle className="w-4 h-4 fill-current" /> Enviar Confirmación de Pedido por WhatsApp
                      </a>
                    );
                  })()}
                </div>

                {/* Section 1: Change Admin PIN */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-400" /> Cambiar Contraseña de Administrador (PIN)
                  </h3>
                  <div className="flex gap-3">
                    <input 
                      type="text"
                      placeholder="Nuevo PIN de acceso"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white"
                    />
                    <button 
                      onClick={() => alert('¡PIN de administrador actualizado correctamente!')}
                      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs"
                    >
                      Guardar PIN
                    </button>
                  </div>
                </div>

                {/* Section 2: Edit Combo Discount Rules */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-cyan-400" /> Precios de Combos Oficiales
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Netflix + 1 distinta</label>
                      <input 
                        type="number"
                        value={comboRules.netflixPlus1}
                        onChange={(e) => setComboRules({...comboRules, netflixPlus1: Number(e.target.value)})}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Netflix + 2 distintas</label>
                      <input 
                        type="number"
                        value={comboRules.netflixPlus2}
                        onChange={(e) => setComboRules({...comboRules, netflixPlus2: Number(e.target.value)})}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">2 distintas a Netflix</label>
                      <input 
                        type="number"
                        value={comboRules.twoDistinct}
                        onChange={(e) => setComboRules({...comboRules, twoDistinct: Number(e.target.value)})}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">3 distintas a Netflix</label>
                      <input 
                        type="number"
                        value={comboRules.threeDistinct}
                        onChange={(e) => setComboRules({...comboRules, threeDistinct: Number(e.target.value)})}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-bold"
                      />
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => alert('¡Reglas de combos guardadas exitosamente!')}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md"
                  >
                    <Save className="w-4 h-4" /> Guardar Reglas de Combos
                  </button>
                </div>

                {/* Section 3: Edit Platform Prices & Add New Platform */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Edit className="w-4 h-4 text-cyan-400" /> Gestionar Plataformas y Precios Individuales
                  </h3>
                  
                  {/* Add New Platform Form */}
                  <form onSubmit={handleAddPlatform} className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                    <span className="text-xs font-bold text-cyan-400 block">➕ Agregar Nueva Plataforma</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input 
                        type="text"
                        placeholder="Nombre (ej: Max / Paramount)"
                        value={newPlatformName}
                        onChange={(e) => setNewPlatformName(e.target.value)}
                        required
                        className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                      <input 
                        type="number"
                        placeholder="Precio mensual"
                        value={newPlatformPrice}
                        onChange={(e) => setNewPlatformPrice(Number(e.target.value))}
                        required
                        className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                    <input 
                      type="text"
                      placeholder="Breve descripción"
                      value={newPlatformDesc}
                      onChange={(e) => setNewPlatformDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                    />
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
                    >
                      Agregar Plataforma al Catálogo
                    </button>
                  </form>

                  {/* List of existing platforms with price editing & deletion */}
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {platforms.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{p.name}</span>
                          <span className="text-slate-400">({p.category})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <span className="text-slate-400">$</span>
                            <input 
                              type="number"
                              value={p.price}
                              onChange={(e) => {
                                const newPrice = Number(e.target.value);
                                setPlatforms(platforms.map(item => item.id === p.id ? { ...item, price: newPrice } : item));
                              }}
                              className="w-24 px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold text-right"
                            />
                          </div>
                          <button 
                            type="button"
                            onClick={() => handleDeletePlatform(p.id)}
                            className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Eliminar plataforma"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    type="button"
                    onClick={() => alert('¡Precios de plataformas guardados exitosamente!')}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md"
                  >
                    <Save className="w-4 h-4" /> Guardar Cambios de Precios
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ORDER SUCCESS & PAYMENT INSTRUCTION MODAL */}
      {showSuccessModal && lastOrderDetails && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl text-center space-y-6 animate-fadeIn relative">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block mb-1">¡Pedido Registrado con Éxito!</span>
              <h3 className="text-2xl font-black text-white">Gracias por tu compra, {lastOrderDetails.name}</h3>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-2 text-left">
              <div className="flex justify-between text-slate-400">
                <span>Cliente:</span>
                <span className="text-white font-semibold">{lastOrderDetails.name}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>WhatsApp:</span>
                <span className="text-white font-semibold">{lastOrderDetails.whatsapp}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Combo:</span>
                <span className="text-white font-semibold text-right max-w-[200px] truncate">{lastOrderDetails.platforms.join(', ')}</span>
              </div>
              <div className="flex justify-between text-cyan-400 font-bold pt-2 border-t border-slate-900">
                <span>Total a Transferir:</span>
                <span>${lastOrderDetails.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 leading-relaxed text-left space-y-1">
              <strong className="block text-amber-400 font-bold">📢 Instrucción Importante:</strong>
              <p>Hemos recibido tu pedido. Por favor realiza tu transferencia y envíanos el comprobante por WhatsApp. Una vez verificado, te enviaremos los datos de acceso de forma inmediata.</p>
            </div>

            <div className="flex gap-3">
              <button 
                type="button"
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
              >
                Cerrar
              </button>
              <button 
                type="button"
                onClick={handleProceedToWhatsApp}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 fill-current" /> Enviar a WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Button (Bottom-Left so bottom-right stays clear) */}
      <a 
        href={`https://wa.me/${whatsappNumber}?text=Hola,%20deseo%20más%20información%20sobre%20las%20cuentas%20de%20streaming.`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 left-4 sm:bottom-6 sm:left-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xl shadow-emerald-500/40 transition-transform hover:scale-110"
        title="Soporte WhatsApp"
      >
        <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 fill-current" />
      </a>
    </div>
  );
}
