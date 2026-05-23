import { useState, useEffect } from "react";
import { 
  Wrench, ShieldCheck, Star, Users, Award, Hammer, Compass, Grid, Sparkles, AlertTriangle, ArrowRight, CheckCircle, Heart
} from "lucide-react";
import { Provider, ServiceRequest, Coupon, SupportTicket } from "./types";
import { INITIAL_PROVIDERS, INITIAL_COUPONS, INITIAL_TICKETS } from "./mockData";
import CustomerDashboard from "./components/CustomerDashboard";
import ProviderDashboard from "./components/ProviderDashboard";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  // Splash & Onboarding loading state
  const [showSplash, setShowSplash] = useState(true);
  const [onboardingStep, setOnboardingStep] = useState(0);

  // Synced Global Database state
  const [providers, setProviders] = useState<Provider[]>(INITIAL_PROVIDERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [activeRequest, setActiveRequest] = useState<ServiceRequest | null>(null);

  // Cashback and platform profile attributes
  const [cashbackBalance, setCashbackBalance] = useState(25);
  const [isPremium, setIsPremium] = useState(false);

  // Active persona selector: client, provider, or admin
  const [activeRole, setActiveRole] = useState<"client" | "provider" | "admin">("client");

  // Dismiss splash on first boot
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Shared updater handlers
  const handleVerifyProvider = (proId: string) => {
    setProviders(prev => prev.map(p => p.id === proId ? { ...p, isVerified: true } : p));
  };

  const handleAddCoupon = (newCoupon: Coupon) => {
    setCoupons(prev => [newCoupon, ...prev]);
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
  };

  const handleResolveTicket = (id: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: "resolved" as const } : t));
  };

  const handleCreateRequest = (req: ServiceRequest) => {
    setActiveRequest(req);
  };

  const handleUpdateRequest = (updated: ServiceRequest) => {
    setActiveRequest(updated);
  };

  const handleCancelRequest = () => {
    setActiveRequest(null);
  };

  const handleSubscribePremium = () => {
    setIsPremium(true);
    setCashbackBalance(prev => prev + 15); // VIP Welcome bonus
  };

  // Splendid Onboarding cards mapping
  const onboardingCards = [
    {
      title: "Solução de Reparos Rápidos no Brasil",
      desc: "Não quebre a cabeça tentando consertar canos velhos or fiação queimada desprotegido. Encontre maridos de aluguel credenciados em tempo real na sua cidade.",
      pic: "https://images.unsplash.com/photo-1621905252507-b354bc25edac?w=500&auto=format&fit=crop&q=80"
    },
    {
      title: "Inteligência Artificial de Diagnóstico",
      desc: "Explique o defeito em suas próprias palavras e nossa IA conectada sugere a melhor categoria, estimativa realista de custo e provisões de segurança imediatas.",
      pic: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=500&auto=format&fit=crop&q=80"
    },
    {
      title: "Obras Confiáveis de Extrema Confiança",
      desc: "Todos os profissionais são submetidos a robusta verificação legal, incluindo certidão criminal e dados de CNPJ. Pagamentos via PIX ou Cartão protegidos pelo aplicativo.",
      pic: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=500&auto=format&fit=crop&q=80"
    }
  ];

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-slate-900 text-white flex flex-col items-center justify-center p-6 z-50">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="space-y-4 text-center animate-scaleUp z-10">
          <div className="w-20 h-20 bg-emerald-500 text-slate-900 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20 mb-4 border border-emerald-400">
            <Wrench className="w-10 h-10 animate-bounce" />
          </div>
          <h1 className="font-sans font-bold text-3xl tracking-tight text-white">Marido De Aluguel</h1>
          <p className="text-slate-400 text-xs tracking-wider uppercase">Marketplace Inteligente de Serviços Gerais</p>
          
          <div className="pt-8 flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Carregando ecossistema de profissionais...
          </div>
        </div>
      </div>
    );
  }

  if (onboardingStep < onboardingCards.length) {
    const card = onboardingCards[onboardingStep];
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl overflow-hidden max-w-4xl w-full border border-slate-100 shadow-2xl flex flex-col md:flex-row align-stretch">
          <div className="md:w-1/2 relative bg-slate-900 min-h-[300px] md:min-h-full">
            <img 
              src={card.pic} 
              alt={card.title} 
              className="absolute inset-0 w-full h-full object-cover opacity-85" 
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
          </div>

          <div className="md:w-1/2 p-8 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-1">
                {onboardingCards.map((_, i) => (
                  <span 
                    key={i} 
                    className={`w-4 h-1.5 rounded-full transition ${i === onboardingStep ? "bg-slate-900" : "bg-slate-200"}`} 
                  />
                ))}
              </div>
              <h2 className="font-sans font-bold text-2xl text-slate-900 tracking-tight leading-snug">{card.title}</h2>
              <p className="text-slate-600 text-xs leading-relaxed">{card.desc}</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <button 
                onClick={() => setOnboardingStep(onboardingCards.length)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold leading-none cursor-pointer"
              >
                Pular Onboarding
              </button>
              <button
                onClick={() => setOnboardingStep(prev => prev + 1)}
                className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3.5 rounded-xl cursor-pointer shadow-md inline-flex items-center gap-1.5"
              >
                Próximo Passo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans">
      
      {/* Upper Global Navigation in Sleek Interface brand color */}
      <header className="sticky top-0 bg-brand-blue text-white shadow-lg z-40 px-6 py-3 min-h-[72px] flex items-center">
        <div className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo Area with design-specified icon and colors */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-green text-white rounded-[10px] flex items-center justify-center font-black text-2xl shadow-sm">
              M
            </div>
            <div>
              <h1 className="font-sans font-extrabold text-lg tracking-tight text-white leading-none">
                MARIDO DE ALUGUEL
              </h1>
              <p className="text-[10px] text-emerald-405 opacity-80 uppercase tracking-widest block leading-none mt-1">
                Marketplace Profissional
              </p>
            </div>
          </div>

          {/* Persona role switcher bar (FLOAT INTERACTIVE SELECTION) in Sleek Dark Blue layout */}
          <div className="bg-slate-950/40 p-1.5 rounded-2xl flex items-center gap-1 border border-white/10">
            {[
              { id: "client", label: "Área do Cliente" },
              { id: "provider", label: "Área do Prestador" },
              { id: "admin", label: "Painel Admin" }
            ].map((role) => (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id as any)}
                className={`py-2 px-4 rounded-xl text-xs font-bold leading-none cursor-pointer transition-all duration-200 ${
                  activeRole === role.id 
                    ? "bg-brand-green text-white shadow-md" 
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          {/* Current profile email tag */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-300 block font-medium">Conta ativa</span>
              <span className="text-xs font-bold text-emerald-400 block">beckertaigor@gmail.com</span>
            </div>
            <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-900 border-2 border-brand-green">
              U
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Dynamic routing based on active role */}
        {activeRole === "client" && (
          <CustomerDashboard 
            providers={providers}
            activeRequest={activeRequest}
            onRequestCreated={handleCreateRequest}
            onRequestUpdated={handleUpdateRequest}
            onRequestCanceled={handleCancelRequest}
            cashbackBalance={cashbackBalance}
            onUpdateCashback={setCashbackBalance}
            isPremium={isPremium}
            onSubscribePremium={handleSubscribePremium}
          />
        )}

        {activeRole === "provider" && (
          <ProviderDashboard 
            provider={providers[0]} // Uses Carlos Silva as active provider profile inside prototype
            onUpdateProvider={(updated) => setProviders(prev => prev.map(p => p.id === updated.id ? updated : p))}
            activeRequest={activeRequest}
            onRequestUpdated={handleUpdateRequest}
            onRequestCanceled={handleCancelRequest}
          />
        )}

        {activeRole === "admin" && (
          <AdminDashboard 
            providers={providers}
            onVerifyProvider={handleVerifyProvider}
            coupons={coupons}
            onAddCoupon={handleAddCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            tickets={tickets}
            onResolveTicket={handleResolveTicket}
          />
        )}

      </main>

      {/* Premium custom footer */}
      <footer className="bg-white border-t border-slate-100 mt-12 py-6 text-center text-[11px] text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <p>© 2026 Marido de Aluguel Ninjaplay Tecnologia de Serviços S.A. Todos os direitos reservados no Brasil.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">Termos de Uso</span>
            <span className="hover:text-slate-600 cursor-pointer">Segurança Antifraude</span>
            <span className="hover:text-slate-600 cursor-pointer">Parceria Concessionárias</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
