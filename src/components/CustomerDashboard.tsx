import React, { useState, useEffect } from "react";
import { 
  Droplet, Zap, Paintbrush, Hammer, Package, Sparkles, Laptop, Key, Flower, Wrench, Car, Wind, Layers, Scissors,
  Search, Star, MapPin, Grid, SlidersHorizontal, ChevronRight, Bookmark, BadgeCheck, Phone, Check,
  AlertOctagon, Plus, Send, X, Clock, Wallet, HelpCircle, Sparkle, Percent, Heart, MessageSquare, CreditCard, ChevronDown,
  Compass
} from "lucide-react";
import { Category, Provider, ServiceRequest, Coupon, Message, FAQItem } from "../types";
import { INITIAL_CATEGORIES, INITIAL_PROVIDERS, INITIAL_COUPONS, GENERAL_FAQ } from "../mockData";
import AiDiagnostic from "./AiDiagnostic";

// Map string icon names to Lucide icon components to avoid JSX compilation issues
const getCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case "Droplet": return <Droplet className="w-5 h-5 text-blue-500" />;
    case "Zap": return <Zap className="w-5 h-5 text-amber-500" />;
    case "Paintbrush": return <Paintbrush className="w-5 h-5 text-emerald-500" />;
    case "Hammer": return <Hammer className="w-5 h-5 text-indigo-500" />;
    case "Package": return <Package className="w-5 h-5 text-orange-500" />;
    case "Sparkles": return <Sparkles className="w-5 h-5 text-purple-500" />;
    case "Laptop": return <Laptop className="w-5 h-5 text-cyan-500" />;
    case "Key": return <Key className="w-5 h-5 text-slate-500" />;
    case "Flower": return <Flower className="w-5 h-5 text-green-500" />;
    case "Wrench": return <Wrench className="w-5 h-5 text-rose-500" />;
    case "Car": return <Car className="w-5 h-5 text-sky-500" />;
    case "Wind": return <Wind className="w-5 h-5 text-blue-400" />;
    case "Layers": return <Layers className="w-5 h-5 text-teal-500" />;
    case "Scissors": return <Scissors className="w-5 h-5 text-violet-500" />;
    default: return <SettingsIcon className="w-5 h-5 text-slate-500" />;
  }
};

const SettingsIcon = (props: any) => <Wrench {...props} />;

interface CustomerDashboardProps {
  providers: Provider[];
  activeRequest: ServiceRequest | null;
  onRequestCreated: (req: ServiceRequest) => void;
  onRequestUpdated: (req: ServiceRequest) => void;
  onRequestCanceled: () => void;
  cashbackBalance: number;
  onUpdateCashback: (val: number) => void;
  isPremium: boolean;
  onSubscribePremium: () => void;
}

export default function CustomerDashboard({
  providers,
  activeRequest,
  onRequestCreated,
  onRequestUpdated,
  onRequestCanceled,
  cashbackBalance,
  onUpdateCashback,
  isPremium,
  onSubscribePremium
}: CustomerDashboardProps) {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<"home" | "requests" | "favorites" | "faq">("home");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Filters
  const [maxDistance, setMaxDistance] = useState(5);
  const [minRating, setMinRating] = useState(4.0);
  const [sortBy, setSortBy] = useState<"distance" | "rating" | "price">("rating");

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(["p1", "p3"]);

  // Requesting process
  const [bookingProvider, setBookingProvider] = useState<Provider | null>(null);
  const [bookingCategory, setBookingCategory] = useState<Category | null>(null);
  const [formAddress, setFormAddress] = useState("Av. Paulista, 1000 - Bela Vista, São Paulo - SP");
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formSchedule, setFormSchedule] = useState(""); // empty means immediate
  const [formPayment, setFormPayment] = useState<"pix" | "credit_card" | "wallet">("pix");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);

  // Simulation step controller (Uber matching)
  const [matchingState, setMatchingState] = useState<"idle" | "searching" | "found">("idle");
  const [matchingTimeLeft, setMatchingTimeLeft] = useState(4); // seconds to match

  // Live Chat
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");

  // Reviews submission
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // FAQ search
  const [faqSearch, setFaqSearch] = useState("");

  // Immediate location simulation trigger
  const [locatedAddress, setLocatedAddress] = useState(true);

  // Auto-fill form from AI Diagnosis trigger
  const handleSelectAiCategory = (categoryId: string, diagnosedIssue: string, budgetEstimate: number) => {
    const catObj = INITIAL_CATEGORIES.find(c => c.id === categoryId) || INITIAL_CATEGORIES[0];
    setSelectedCategory(categoryId);
    setFormTitle(diagnosedIssue);
    setFormDesc(`Identificado via diagnóstico inteligente por IA.\nProblema sugerido: ${diagnosedIssue}`);
    
    // Choose first matching available provider as pre-selection
    const matchPro = providers.find(p => p.category === categoryId) || providers[0];
    handleBookProvider(matchPro);
  };

  const handleBookProvider = (provider: Provider) => {
    const cat = INITIAL_CATEGORIES.find(c => c.id === provider.category) || null;
    setBookingCategory(cat);
    setBookingProvider(provider);
    setFormTitle(formTitle || `Reparo geral do tipo ${cat?.name || ""}`);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(f => f !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const applyCoupon = () => {
    setCouponError("");
    const matched = INITIAL_COUPONS.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    if (matched) {
      setAppliedCoupon(matched);
    } else {
      setCouponError("Cupom inválido ou expirado.");
      setAppliedCoupon(null);
    }
  };

  const handlePhotoUploadSimulate = () => {
    // Simulates attaching photos with high resolution links
    const mockPhotos = [
      "https://images.unsplash.com/photo-1581094288338-2314dddb7eed?w=400&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&auto=format&fit=crop&q=60"
    ];
    setUploadedPhotos([...uploadedPhotos, mockPhotos[uploadedPhotos.length % mockPhotos.length]]);
  };

  // Submit request & Start visual matching flow (Uber matchmaking simulation)
  const submitRequest = () => {
    if (!bookingProvider) return;

    setMatchingState("searching");
    setMatchingTimeLeft(4);

    const basePrice = bookingProvider.pricePerCall;
    let finalDiscount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.type === "percent") {
        finalDiscount = (basePrice * appliedCoupon.discount) / 100;
      } else {
        finalDiscount = appliedCoupon.discount;
      }
    }

    const appFeeRate = isPremium ? 0.08 : 0.15; // premium users pay less app service commission / pro pays less
    const appCommission = Math.max(10, Math.round(basePrice * appFeeRate));
    const finalPrice = Math.max(30, basePrice - finalDiscount);

    const newReq: ServiceRequest = {
      id: "req_" + Date.now(),
      clientId: "client_user",
      clientName: "beckertaigor@gmail.com",
      providerId: bookingProvider.id,
      providerName: bookingProvider.name,
      providerAvatar: bookingProvider.avatar,
      category: bookingProvider.category,
      title: formTitle || `Serviço com ${bookingProvider.name}`,
      description: formDesc || "Nenhuma descrição complementar adicionada.",
      budget: finalPrice,
      scheduledFor: formSchedule || undefined,
      status: "pending",
      createdAt: new Date().toLocaleDateString("pt-BR"),
      address: formAddress,
      paymentMethod: formPayment,
      isPaid: false,
      appFee: appCommission,
      providerEarnings: finalPrice - appCommission,
      picsSent: uploadedPhotos
    };

    onRequestCreated(newReq);
  };

  // Step 2 logic: simulated timeline of provider accepting and proceeding
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeRequest && activeRequest.status === "pending" && matchingState === "searching") {
      if (matchingTimeLeft > 0) {
        timer = setTimeout(() => {
          setMatchingTimeLeft(prev => prev - 1);
        }, 1000);
      } else {
        setMatchingState("found");
        const updated = { ...activeRequest, status: "accepted" as const };
        onRequestUpdated(updated);
        
        // Populate initial chat greeting
        setChatMessages([
          {
            id: "msg_init",
            senderId: bookingProvider?.id || "p1",
            senderName: bookingProvider?.name || "Carlos",
            content: `Olá! Sou o ${bookingProvider?.name}. Recebi seu pedido de "${activeRequest.title}" no aplicativo e já confirmei. Gostaria de enviar fotos ou dar detalhes complementares do que precisa?`,
            timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            status: "read"
          }
        ]);
      }
    }
    return () => clearTimeout(timer);
  }, [matchingTimeLeft, matchingState, activeRequest]);

  // Simulate arrival routing step
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeRequest && activeRequest.status === "accepted") {
      timer = setTimeout(() => {
        const updated = { ...activeRequest, status: "arriving" as const };
        onRequestUpdated(updated);
        
        // Pro sends notification chat
        setChatMessages(prev => [
          ...prev,
          {
            id: "msg_arr_" + Date.now(),
            senderId: activeRequest.providerId || "p1",
            senderName: activeRequest.providerName || "Profissional",
            content: "Estou a caminho do seu endereço na minha moto com meu estojo de ferramentas completo! Distância de cerca de 5 minutos.",
            timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            status: "read"
          }
        ]);
      }, 7000);
    }
    return () => clearTimeout(timer);
  }, [activeRequest]);

  // Chat message submission
  const postChatMessage = (customTxt = "") => {
    const textToSend = customTxt || newMessage;
    if (!textToSend.trim() || !activeRequest) return;

    const userMsg: Message = {
      id: "msg_cli_" + Date.now(),
      senderId: "client_user",
      senderName: "Cliente (Você)",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      status: "sent"
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customTxt) setNewMessage("");

    // Simulate smart replies from Handymen based on key triggers
    setTimeout(() => {
      let replyText = "Excelente! Já estou registrando suas informações adicionais aqui.";
      const lowTxt = textToSend.toLowerCase();
      if (lowTxt.includes("elevador") || lowTxt.includes("subir")) {
        replyText = "Perfeito, vou subir direto pelo elevador conforme indicado de forma inteligente.";
      } else if (lowTxt.includes("chave") || lowTxt.includes("registro")) {
        replyText = "Ótimo! Fechar o registro ou desligar a chave geral nos dá 100% de segurança no trabalho rápido.";
      } else if (lowTxt.includes("foto") || lowTxt.includes("veja")) {
        replyText = "Consigo entender muito melhor pelas fotos. Estou analisando o material para economizar no tempo de trabalho.";
      } else if (lowTxt.includes("apressa") || lowTxt.includes("rápido") || lowTxt.includes("tempo")) {
        replyText = "Sem problemas, agilizarei o cercado de consertos para liberar seu imóvel o quanto antes.";
      }

      setChatMessages(prev => [
        ...prev,
        {
          id: "msg_pro_reply_" + Date.now(),
          senderId: activeRequest.providerId || "p1",
          senderName: activeRequest.providerName || "Profissional",
          content: replyText,
          timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
          status: "read"
        }
      ]);
    }, 2000);
  };

  // Submit Rating & Review and finish up active service
  const submitReview = () => {
    if (!activeRequest) return;
    
    // update state
    const processed = { 
      ...activeRequest, 
      status: "completed" as const, 
      rated: true,
      ratingStars: reviewStars,
      ratingComment: reviewComment
    };
    
    // Add cashback for the transaction
    const cashbackEarned = isPremium ? Math.round(activeRequest.budget * 0.05) : Math.round(activeRequest.budget * 0.012);
    if (cashbackEarned > 0) {
      onUpdateCashback(cashbackBalance + cashbackEarned);
    }
    
    onRequestUpdated(processed);
    setReviewComment("");
    setReviewStars(5);
    setActiveTab("requests");
  };

  // Filters logic
  const filteredProviders = providers
    .filter(p => !selectedCategory || p.category === selectedCategory)
    .filter(p => p.distanceKm <= maxDistance)
    .filter(p => p.rating >= minRating)
    .filter(p => {
      if (!searchTerm) return true;
      return p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
             p.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
             p.description.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === "distance") return a.distanceKm - b.distanceKm;
      if (sortBy === "price") return a.pricePerCall - b.pricePerCall;
      return b.rating - a.rating; // default matches stars rating
    });

  return (
    <div className="space-y-6">
      {/* Search Header and Quick Profile stats */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-slate-400 text-xs font-semibold block">Sua Localização de Atendimento</span>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="w-4.5 h-4.5 text-emerald-500" />
              <input 
                type="text" 
                value={formAddress} 
                onChange={(e) => setFormAddress(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none w-72 md:w-96 border-b border-transparent hover:border-slate-300" 
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2.5 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="text-[10px] text-slate-400 block font-medium uppercase leading-none">Cashback Acumulado</span>
                <span className="text-xs font-bold text-slate-800">R$ {cashbackBalance},00</span>
              </div>
            </div>

            {isPremium ? (
              <div className="bg-gradient-to-r from-amber-500 to-amber-605 text-white rounded-2xl px-4 py-2.5 text-xs font-bold leading-tight flex items-center gap-1.5 shadow-sm">
                <Sparkle className="w-3.5 h-3.5 fill-white" />
                Membro Premium
              </div>
            ) : (
              <button 
                onClick={onSubscribePremium}
                className="bg-brand-green hover:bg-[#27b966] text-white px-4.5 py-2.5 rounded-2xl text-xs font-black cursor-pointer shadow-sm tracking-wide transition uppercase duration-200"
              >
                Assinar Premium
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-8">
        {[
          { id: "home", label: "Buscar Serviços", icon: Search },
          { id: "requests", label: "Meus Pedidos", icon: Clock },
          { id: "favorites", label: "Favoritos", icon: Heart },
          { id: "faq", label: "Central de Ajuda", icon: HelpCircle },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`flex items-center gap-2 pb-4 text-xs font-bold tracking-wide relative cursor-pointer pt-1 transition-all duration-200 ${
              activeTab === t.id ? "text-brand-blue border-b-2 border-brand-green font-black" : "text-slate-400 hover:text-brand-blue"
            }`}
          >
            <t.icon className={`w-4 h-4 ${activeTab === t.id ? "text-brand-green" : "text-slate-400"}`} />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Search & Booking View */}
      {activeTab === "home" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-start">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Category selection horizontal scroll */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-sans font-bold text-sm text-slate-900">Selecione uma Categoria</h4>
                {selectedCategory && (
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className="text-indigo-600 hover:text-indigo-800 text-[11px] font-bold"
                  >
                    Ver Todas
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {INITIAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
                    className={`p-3.5 rounded-2xl text-left border flex flex-col justify-between h-28 cursor-pointer transition-all duration-200 ${
                      selectedCategory === cat.id 
                        ? "border-brand-green bg-brand-green text-white shadow-md" 
                        : "border-slate-200 bg-white text-slate-800 hover:border-brand-green/35"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                      {getCategoryIcon(cat.iconName)}
                    </div>
                    <div>
                      <span className="text-[11px] font-bold block truncate leading-tight">{cat.label}</span>
                      <span className={`text-[9px] block mt-0.5 leading-none ${selectedCategory === cat.id ? "text-slate-100" : "text-slate-400"}`}>R$ {cat.averagePrice}/visita</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Suggestion Promotion Wrapper */}
            <div className="bg-radial from-slate-900 to-indigo-950 text-white rounded-3xl p-6 relative overflow-hidden border border-indigo-900/40">
              <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl"></div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Suporte Técnico Expresso</p>
              <h3 className="font-sans font-bold text-lg mt-1 tracking-tight">Não sabe qual prestador ou categoria escolher?</h3>
              <p className="text-xs text-slate-300 mt-2 max-w-lg leading-relaxed">
                Escreva resumidamente o vazamento, curto-circuito ou barulho no seu imóvel e deixe o diagnóstico assistido sugerir o reparo imediatamente com estimativa de preço justo!
              </p>
              <div className="flex gap-4 mt-4">
                <a href="#ai-diagnostic" className="bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 px-4.5 py-2.5 rounded-xl text-xs font-bold transition">
                  Diagnosticar com IA
                </a>
              </div>
            </div>

            {/* Providers matching filters */}
            <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="font-sans font-bold text-sm text-slate-900">Profissionais Autônomos Próximos</h4>
                  <p className="text-[10px] text-slate-400">Resultados correspondentes a filtros em raio no Brasil</p>
                </div>
                
                {/* Search Term Input */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Filtrar especialidade..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-xs bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 w-32 focus:w-44 transition-all"
                  />
                </div>
              </div>

              {/* Sliders and filters panels */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Distância Máxima: {maxDistance} km</label>
                  <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={maxDistance} 
                    onChange={(e) => setMaxDistance(parseInt(e.target.value))} 
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Média Avaliações: ★ {minRating.toFixed(1)}</label>
                  <input 
                    type="range" 
                    min="4.0" 
                    max="5.0" 
                    step="0.1" 
                    value={minRating} 
                    onChange={(e) => setMinRating(parseFloat(e.target.value))} 
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Ordenar Resultados Por</label>
                  <select 
                    value={sortBy} 
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="w-full text-xs font-semibold bg-white border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-slate-900 transition"
                  >
                    <option value="rating">Melhor Avaliado (Estrelas)</option>
                    <option value="distance">Menor Distância (km)</option>
                    <option value="price">Menor Tarifa Base (R$)</option>
                  </select>
                </div>
              </div>

              {/* Handymen grid results */}
              {filteredProviders.length === 0 ? (
                <div className="py-12 border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
                  <AlertOctagon className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">Nenhum profissional encontrado nesta faixa de filtros.</p>
                  <button 
                    onClick={() => { setSelectedCategory(null); setMaxDistance(10); setMinRating(4.0); setSearchTerm(""); }}
                    className="bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Resetar Filtros
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProviders.map((pro) => {
                    const isFav = favorites.includes(pro.id);
                    return (
                      <div 
                        key={pro.id} 
                        onClick={() => handleBookProvider(pro)}
                        className="bg-white border border-slate-100 hover:border-slate-200 hover:shadow-md rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition duration-200"
                      >
                        <div className="flex gap-4">
                          <img 
                            src={pro.avatar} 
                            alt={pro.name} 
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-bold text-sm text-slate-800 leading-tight">{pro.name}</h5>
                              
                              {pro.isVerified && (
                                <span className="bg-emerald-500/10 text-emerald-600 rounded-full py-0.5 px-1.5 text-[9px] font-bold inline-flex items-center gap-0.5">
                                  <BadgeCheck className="w-3 h-3 fill-emerald-600 text-white" />
                                  Verificado
                                </span>
                              )}

                              {pro.isPremium && (
                                <span className="bg-amber-500/10 text-amber-600 rounded-full py-0.5 px-1.5 text-[9px] font-bold inline-flex items-center">
                                  ★ Elite
                                </span>
                              )}
                            </div>
                            
                            <p className="text-[11px] text-slate-500 font-medium truncate max-w-md">{pro.description}</p>
                            
                            <div className="flex items-center gap-3.5 text-[11px] text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                <span className="font-bold text-slate-700">{pro.rating.toFixed(1)}</span>
                                <span>({pro.reviewsCount})</span>
                              </span>
                              <span>•</span>
                              <span>{pro.distanceKm} km de você</span>
                              <span>•</span>
                              <span className="font-semibold text-slate-700">{pro.completedJobs} serv. concluídos</span>
                            </div>

                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {pro.specialties.map((spec, i) => (
                                <span key={i} className="bg-slate-50 text-slate-600 text-[9px] px-2 py-0.5 rounded-md border border-slate-100 font-medium">
                                  {spec}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Call CTA button section */}
                        <div className="flex items-center justify-between md:flex-col md:items-end gap-2 border-t md:border-t-0 border-slate-50 pt-2.5 md:pt-0 shrink-0">
                          <div className="md:text-right">
                            <span className="text-[9px] text-slate-400 block leading-none font-medium">Orçamento médio</span>
                            <span className="text-sm font-bold text-slate-800">R$ {pro.pricePerCall},00 <span className="text-[10px] text-slate-400 font-normal">/ chamada</span></span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => toggleFavorite(pro.id, e)}
                              className="p-2 border border-slate-100 hover:bg-rose-50 hover:border-rose-100 rounded-xl cursor-pointer"
                            >
                              <Heart className={`w-4 h-4 ${isFav ? "text-rose-500 fill-rose-500" : "text-slate-400"}`} />
                            </button>
                            <span className="bg-brand-green hover:bg-[#27b966] text-white font-bold text-[11px] px-4.5 py-2.5 rounded-xl transition duration-200 shadow-xs">
                              Contratar
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Diagnostics insertion block */}
            <div id="ai-diagnostic" className="scroll-mt-6">
              <AiDiagnostic onSelectCategory={handleSelectAiCategory} />
            </div>

          </div>

          {/* Right rail sidebar: Active match or Request detailed sidebar */}
          <div className="space-y-6">
            
            {/* 1. If currently under request matching flow */}
            {activeRequest && activeRequest.status !== "completed" ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                  <h4 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    Chamado em Execução
                  </h4>
                  <span className="text-[10px] text-slate-400 font-bold tracking-wide">ID: {activeRequest.id.replace("req_", "")}</span>
                </div>

                {/* Simulated statuses timeline */}
                <div className="space-y-4">
                  {activeRequest.status === "pending" && (
                    <div className="text-center py-6 space-y-3">
                      <div className="relative inline-flex">
                        <span className="flex h-12 w-12 rounded-full bg-indigo-50 leading-none items-center justify-center">
                          <Compass className="w-6 h-6 text-indigo-600 animate-spin" />
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800">Buscando profissionais disponíveis...</h5>
                        <p className="text-[10px] text-slate-400 px-4 mt-1 leading-normal">Estamos transmitindo os coordenadas do problema à rede de 'Maridos de Aluguel' por perto do seu CEP.</p>
                      </div>
                    </div>
                  )}

                  {activeRequest.status !== "pending" && (
                    <div className="flex gap-3 bg-slate-50 p-4.5 rounded-2xl border border-slate-100">
                      {activeRequest.providerAvatar && (
                        <img 
                          src={activeRequest.providerAvatar} 
                          alt={activeRequest.providerName} 
                          className="w-12 h-12 rounded-xl object-cover shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Prestador Alocado</span>
                        <h5 className="text-xs font-bold text-slate-800">{activeRequest.providerName}</h5>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Documentos e Antecedentes Verificados
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Operational Tracker */}
                  <div className="border border-slate-100 rounded-2xl p-4 space-y-3.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Status de Atendimento</span>
                    
                    <div className="space-y-3">
                      {[
                        { label: "Buscando Profissional", desc: "Sua solicitação está ativa", target: ["pending", "accepted", "arriving", "in_progress"] },
                        { label: "Profissional a Caminho", desc: "Deslocando na região com kit de ferramentas", target: ["arriving", "in_progress"] },
                        { label: "Serviço em Progresso", desc: "No local avaliando e reparando o vazamento", target: ["in_progress"] },
                      ].map((step, idx) => {
                        const isDone = step.target.includes(activeRequest.status);
                        const isCurrent = (idx === 0 && activeRequest.status === "pending") || 
                                          (idx === 1 && activeRequest.status === "accepted") || 
                                          (idx === 1 && activeRequest.status === "arriving") ||
                                          (idx === 2 && activeRequest.status === "in_progress");
                        return (
                          <div key={idx} className="flex gap-3 text-left">
                            <div className="flex flex-col items-center">
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                isCurrent 
                                  ? "bg-indigo-600 text-white animate-pulse" 
                                  : isDone 
                                    ? "bg-slate-950 text-white" 
                                    : "bg-slate-100 text-slate-400"
                              }`}>
                                {isDone ? "✓" : idx + 1}
                              </span>
                              {idx < 2 && <span className={`w-0.5 h-6 ${isDone ? "bg-slate-950" : "bg-slate-100"}`}></span>}
                            </div>
                            <div className="space-y-0.5">
                              <span className={`text-xs font-bold leading-none ${isCurrent ? "text-indigo-600" : "text-slate-700"}`}>
                                {step.label}
                              </span>
                              <span className="text-[10px] text-slate-400 leading-none block">{step.desc}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Real-time Simulated interactive Chat with matched provider */}
                  {activeRequest.status !== "pending" && (
                    <div className="border border-slate-100 rounded-2xl p-4.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Chat com Marido de Aluguel</span>
                        <div className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          Online
                        </div>
                      </div>

                      {/* Chat box container */}
                      <div className="h-44 overflow-y-auto space-y-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-50 text-[11px]">
                        {chatMessages.map((msg) => {
                          const isClient = msg.senderId === "client_user";
                          return (
                            <div key={msg.id} className={`flex flex-col ${isClient ? "items-end" : "items-start"}`}>
                              <span className="text-[9px] text-slate-400 font-medium px-1 mb-0.5">{msg.senderName} • {msg.timestamp}</span>
                              <div className={`p-2 rounded-xl max-w-[85%] ${
                                isClient ? "bg-slate-950 text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-800 rounded-tl-none font-medium"
                              }`}>
                                {msg.content}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Default Fast Presets Helper */}
                      <div className="space-y-1">
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block">Respostas Rápidas de Segurança</span>
                        <div className="flex flex-wrap gap-1">
                          {[
                            "Pode subir, moro no apto.",
                            "Acabei de fechar o registro geral de água.",
                            "Tirei fotos adicionais do local do vazamento."
                          ].map((preset, idx) => (
                            <button
                              key={idx}
                              onClick={() => postChatMessage(preset)}
                              className="bg-white border border-slate-200 hover:border-slate-300 text-[10px] text-slate-600 px-2 py-1 rounded-lg cursor-pointer transition"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Chat entry form */}
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          placeholder="Digite sua mensagem para o profissional..." 
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && postChatMessage()}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-800"
                        />
                        <button 
                          onClick={() => postChatMessage()}
                          className="p-2 bg-slate-900 text-white hover:bg-slate-800 rounded-xl cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Financial Summary & Pay Action Button */}
                  <div className="border border-slate-100 bg-slate-50/50 p-4.5 rounded-2xl text-left space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Finanças do Chamado</span>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">Tarifa Mão de Obra</span>
                      <span className="font-semibold text-slate-800">R$ {activeRequest.budget},00</span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-200/50">
                      <span className="text-slate-500">Mapeamento de Impostos</span>
                      <span className="text-[10px] text-slate-400">PIX Cashback Incluso</span>
                    </div>

                    {/* Simulates rating feedback block if payment is pending */}
                    {activeRequest.status === "in_progress" && (
                      <div className="pt-4 border-t border-slate-200/50 space-y-4 animate-scaleUp">
                        <div className="bg-emerald-500/10 text-emerald-800 text-[11px] p-3 rounded-xl font-medium">
                          O profissional deu o conserto por finalizado! Avalie de acordo com o trabalho prestado abaixo para liberar e pagar o PIX.
                        </div>

                        <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-100">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Deixe suas Estrelas & Avaliação</label>
                          <div className="flex gap-1.5 justify-center">
                            {[1, 2, 3, 4, 5].map((stars) => (
                              <button
                                key={stars}
                                onClick={() => setReviewStars(stars)}
                                className="cursor-pointer"
                              >
                                <Star className={`w-6 h-6 ${stars <= reviewStars ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                              </button>
                            ))}
                          </div>

                          <textarea
                            placeholder="Deixe um comentário público sobre este profissional (ex: Atencioso, trouxe ferramentas corretas)..."
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            className="w-full text-xs p-2 bg-slate-50 rounded-lg h-16 border border-slate-150 resize-none focus:outline-none"
                          />

                          <button
                            onClick={submitReview}
                            className="w-full bg-brand-green hover:bg-[#27b966] font-bold text-white text-[11px] py-2.5 rounded-xl block text-center shadow-sm cursor-pointer transition-all duration-200"
                          >
                            Avaliar & Confirmar Pagamento
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  onClick={onRequestCanceled}
                  className="w-full border border-slate-100 text-slate-400 hover:text-slate-600 font-bold text-[10px] py-2 rounded-xl text-center cursor-pointer block transition"
                >
                  Cancelar Chamado de Emergência
                </button>
              </div>
            ) : (
              /* Request form setup if pre-selected bookingProvider is present */
              bookingProvider ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                    <h4 className="font-sans font-bold text-sm text-slate-900">Solicitar Reparo Residencial</h4>
                    <button 
                      onClick={() => setBookingProvider(null)}
                      className="text-slate-400 hover:text-slate-600 p-1 rounded-full bg-slate-50"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 py-1">
                    <img 
                      src={bookingProvider.avatar} 
                      alt="" 
                      className="w-10 h-10 rounded-xl object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="text-[10px] text-slate-400 leading-none">Profissional Selecionado</span>
                      <h5 className="text-xs font-bold text-slate-800">{bookingProvider.name}</h5>
                      <span className="text-[9px] text-indigo-600 bg-indigo-50 font-bold px-1.5 py-0.5 rounded uppercase">{bookingProvider.category.replace("_", " ")}</span>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-3 text-left">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Título do conserto (breve resumo)</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Torneira que não fecha" 
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-250 p-2.5 rounded-xl text-xs focus:outline-none focus:border-slate-500 text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Notas adicionais (opcional)</label>
                      <textarea 
                        placeholder="Ex: Fica vazando uma gota constante, preciso de vedação nova tipo elastômero..."
                        value={formDesc}
                        onChange={(e) => setFormDesc(e.target.value)}
                        className="w-full h-16 bg-slate-50 border border-slate-250 p-2.5 rounded-xl text-xs focus:outline-none focus:border-slate-500 text-slate-800 resize-none"
                      />
                    </div>

                    {/* Photo upload mock block */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Fotos do Problema ({uploadedPhotos.length} anexadas)</label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {uploadedPhotos.map((url, i) => (
                          <img key={i} src={url} alt="" className="w-10 h-10 rounded-lg object-cover border" referrerPolicy="no-referrer" />
                        ))}
                        <button
                          type="button"
                          onClick={handlePhotoUploadSimulate}
                          className="w-10 h-10 rounded-lg bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 text-slate-400 flex items-center justify-center font-bold text-lg cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Schedule block */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Agendar para Outro Horário?</label>
                      <select
                        value={formSchedule}
                        onChange={(e) => setFormSchedule(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-250 text-xs p-2.5 rounded-xl text-slate-700 outline-none"
                      >
                        <option value="">⚡ Chamar Imediato (Estilo Uber/Ninja)</option>
                        <option value="Amanhã - 09:00">Amanhã - 09:00</option>
                        <option value="Amanhã - 14:00">Amanhã - 14:00</option>
                        <option value="Próximo Sábado - 10:00">Próximo Sábado - 10:00</option>
                      </select>
                    </div>

                    {/* Payment selection */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-1">Forma de Pagamento pelo App</label>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        {[
                          { id: "pix", label: "PIX", icon: CreditCard },
                          { id: "credit_card", label: "Cartão", icon: CreditCard },
                          { id: "wallet", label: "Carteira", icon: Wallet }
                        ].map((pay) => (
                          <button
                            key={pay.id}
                            type="button"
                            onClick={() => setFormPayment(pay.id as any)}
                            className={`p-2 border rounded-xl font-bold text-[10px] cursor-pointer transition ${
                              formPayment === pay.id ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                            }`}
                          >
                            {pay.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interactive promo coupon insertion */}
                    <div className="space-y-1 bg-indigo-50/20 p-2.5 border border-indigo-100/50 rounded-xl">
                      <label className="text-[9px] font-bold text-indigo-950 uppercase tracking-wider block">Cupom Proparcial</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="EX: PRIMEIRAFELIZ ou MARIDO10" 
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-1 text-[10px] uppercase bg-white border border-slate-200 rounded-lg p-1 px-2.5"
                        />
                        <button 
                          type="button" 
                          onClick={applyCoupon}
                          className="bg-indigo-600 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </div>
                      
                      {couponError && <p className="text-[9px] text-rose-500 font-semibold">{couponError}</p>}
                      {appliedCoupon && (
                        <p className="text-[9px] text-emerald-600 font-bold block">
                          ✓ Cupom {appliedCoupon.code} Ativo! Desconto: {appliedCoupon.type === 'percent' ? `${appliedCoupon.discount}%` : `R$ ${appliedCoupon.discount},00`}
                        </p>
                      )}
                    </div>

                    {/* Financial projection totalizer */}
                    <div className="pt-2 border-t border-slate-100 text-xs space-y-1 block">
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Chamado Técnico Base:</span>
                        <span>R$ {bookingProvider.pricePerCall},00</span>
                      </div>
                      
                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-emerald-600 font-semibold">
                          <span>Desconto Cupom:</span>
                          <span>
                            - R$ {appliedCoupon.type === "percent" 
                              ? ((bookingProvider.pricePerCall * appliedCoupon.discount) / 100).toFixed(0) 
                              : appliedCoupon.discount},00
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-slate-900 font-bold text-sm pt-1 pb-1">
                        <span>Total Líquido:</span>
                        <span>
                          R$ {Math.max(30, bookingProvider.pricePerCall - (appliedCoupon 
                            ? (appliedCoupon.type === 'percent' 
                              ? (bookingProvider.pricePerCall * appliedCoupon.discount) / 100 
                              : appliedCoupon.discount)
                            : 0))},00
                        </span>
                      </div>
                    </div>

                  </div>

                  <button
                    onClick={submitRequest}
                    className="w-full bg-brand-green hover:bg-[#27b966] font-bold text-white text-xs py-3.5 rounded-2xl block text-center shadow-md active:scale-98 transition-all duration-200 cursor-pointer uppercase tracking-wider"
                  >
                    Confirmar & Transmitir Pedido
                  </button>
                </div>
              ) : (
                /* Static placeholder if no card selected */
                <div className="bg-slate-50 border border-slate-200 border-dashed rounded-3xl p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-white border border-slate-100 flex items-center justify-center rounded-2xl mx-auto shadow-sm">
                    <SlidersHorizontal className="w-6 h-6 text-slate-400" />
                  </div>
                  <h4 className="font-sans font-bold text-xs text-slate-800">Selecione um Profissional</h4>
                  <p className="text-[10px] text-slate-400 px-4 leading-normal">Escolha uma categoria acima, confira as avaliações de estrelas e a distância em quilômetros, ou clique em Diagnóstico por IA para iniciar o preenchimento automático.</p>
                </div>
              )
            )}

            {/* Quick Available Promo Coupons Box */}
            <div className="bg-white rounded-3xl border border-slate-100 p-5 space-y-3.5 shadow-sm text-left">
              <div className="flex items-center justify-between pb-1">
                <h5 className="font-sans font-bold text-xs text-slate-900 flex items-center gap-1">
                  <Percent className="w-4 h-4 text-emerald-500" />
                  Cupons Promocionais do Dia
                </h5>
              </div>
              <div className="space-y-2">
                {INITIAL_COUPONS.map((cp) => (
                  <div key={cp.id} className="border border-indigo-100 bg-indigo-50/15 p-2.5 rounded-xl relative overflow-hidden block">
                    <span className="text-[8px] text-indigo-400 uppercase font-black tracking-widest absolute top-1.5 right-2">Expira em breve</span>
                    <span 
                      onClick={() => { setCouponCode(cp.code); setAppliedCoupon(cp); }}
                      className="inline-block text-[10px] font-black tracking-wider text-indigo-900 bg-indigo-100 border border-indigo-200/50 px-2 py-0.5 rounded cursor-pointer select-all uppercase"
                    >
                      {cp.code}
                    </span>
                    <p className="text-[9px] text-slate-500 font-semibold mt-1 leading-normal">{cp.description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: My Jobs Requests Ledger */}
      {activeTab === "requests" && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-6">
          <div>
            <h3 className="font-sans font-bold text-base text-slate-900">Histórico Completo de Pedidos</h3>
            <p className="text-xs text-slate-400 mt-0.5">Acompanhamento e notas fiscais de trabalhos em todo Brasil</p>
          </div>

          {activeRequest ? (
            <div className="space-y-4">
              <div key={activeRequest.id} className="border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-50 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold tracking-wide">ID do Atendimento: {activeRequest.id.replace("req_","")}</span>
                    <h4 className="font-bold text-sm text-slate-800 mt-0.5">{activeRequest.title}</h4>
                  </div>
                  <span className={`inline-block text-[9px] font-bold uppercase tracking-wider py-1 px-3 rounded-full ${
                    activeRequest.status === "completed" 
                      ? "bg-slate-950 text-white" 
                      : activeRequest.status === "canceled"
                        ? "bg-rose-50 text-rose-500 border border-rose-100"
                        : "bg-amber-50 text-amber-600 border border-amber-100"
                  }`}>
                    {activeRequest.status === "completed" ? "Concluído" : activeRequest.status === "canceled" ? "Cancelado" : `Em andamento (${activeRequest.status})`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Prestador de Serviço</span>
                    <div className="flex items-center gap-1.5 mt-0.5 font-bold text-slate-800">
                      {activeRequest.providerName}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Local de Reparo</span>
                    <span className="font-semibold text-slate-700 truncate block mt-0.5">{activeRequest.address}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Total Financeiro</span>
                    <span className="font-bold text-slate-800 block mt-0.5">R$ {activeRequest.budget},00 ({activeRequest.paymentMethod.toUpperCase()})</span>
                  </div>
                </div>

                {activeRequest.rated && activeRequest.ratingStars && (
                  <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-100 mt-2 space-y-1 block">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      Sua Avaliação: {activeRequest.ratingStars} Estrelas
                    </div>
                    {activeRequest.ratingComment && <p className="text-[11px] text-slate-500 italic mt-0.5">"{activeRequest.ratingComment}"</p>}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed border-slate-200 rounded-2xl max-w-xl mx-auto space-y-3">
              <Clock className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-sans font-bold text-xs text-slate-800">Nenhum chamado ativo ou histórico</h4>
              <p className="text-[10px] text-slate-400 px-12 leading-relaxed">Você ainda não solicitou consertos residenciais. Escolha a especialidade desejada na tela de buscas para iniciar.</p>
              <button 
                onClick={() => setActiveTab("home")}
                className="bg-slate-900 text-white font-bold text-[10px] px-3.5 py-2 rounded-xl cursor-pointer"
              >
                Solicitar Agora
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Favorites Grid */}
      {activeTab === "favorites" && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4">
          <div>
            <h3 className="font-sans font-bold text-base text-slate-900">Prestadores Favoritados</h3>
            <p className="text-xs text-slate-400 mt-0.5">Profissionais mais confiáveis de seu condomínio ou residência</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {providers.filter(p => favorites.includes(p.id)).map((pro) => (
              <div 
                key={pro.id}
                onClick={() => { setSelectedCategory(pro.category); handleBookProvider(pro); setActiveTab("home"); }}
                className="border border-slate-100 hover:border-slate-200 p-4 rounded-2xl flex items-start gap-3 cursor-pointer transition bg-white shadow-sm"
              >
                <img src={pro.avatar} alt="" className="w-12 h-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
                <div className="space-y-0.5 flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-xs text-slate-800">{pro.name}</h5>
                    <button 
                      onClick={(e) => toggleFavorite(pro.id, e)}
                      className="text-rose-500"
                    >
                      <Heart className="w-3.5 h-3.5 fill-rose-500" />
                    </button>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{pro.category.replace("_", " ")}</span>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="font-bold text-slate-800">{pro.rating.toFixed(1)}</span>
                    <span>({pro.reviewsCount} avaliações)</span>
                  </div>
                </div>
              </div>
            ))}

            {favorites.length === 0 && (
              <div className="col-span-full py-12 text-center border border-dashed border-slate-200 rounded-2xl">
                <Heart className="w-8 h-8 text-rose-200 mx-auto" />
                <p className="text-xs text-slate-400 mt-1.5">Nenhum prestador favoritado ainda.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Support Central Portuguese FAQ */}
      {activeTab === "faq" && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-sans font-bold text-base text-slate-900">Perguntas Frequentes & Suporte 24h</h3>
              <p className="text-xs text-slate-400 mt-0.5">Tudo sobre garantias, reembolsos, seguros e segurança antifraude</p>
            </div>

            <div className="bg-slate-50 border rounded-xl px-3 py-1.5 inline-flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Pesquisar ajuda..." 
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="text-xs bg-transparent border-none outline-none w-52 text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GENERAL_FAQ.filter(item => {
              if (!faqSearch) return true;
              return item.question.toLowerCase().includes(faqSearch.toLowerCase()) || 
                     item.answer.toLowerCase().includes(faqSearch.toLowerCase());
            }).map((item, idx) => (
              <div key={idx} className="border border-slate-100 p-5 rounded-2xl space-y-1 bg-slate-50/20 text-left">
                <h5 className="font-bold text-xs text-slate-800 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 block shrink-0"></span>
                  {item.question}
                </h5>
                <p className="text-[11px] text-slate-600 leading-relaxed pl-3.5">{item.answer}</p>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/20 rounded-3xl p-6 text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-sans font-bold text-sm text-red-950 flex items-center gap-1.5">
                <AlertOctagon className="w-5 h-5 text-red-600 animate-pulse" />
                Linha Direta de Emergência & Boletins
              </h4>
              <p className="text-[11px] text-red-900 max-w-xl leading-relaxed">
                Problemas de vazamento com inundações urgentes ou riscos mecânicos graves? Nosso canal prioritário aciona a rede de encanadores elite em até 3 minutos no seu endereço.
              </p>
            </div>
            <button
              onClick={() => {
                const enc = providers.find(p => p.category === "encanador") || providers[0];
                handleBookProvider(enc);
                setFormTitle("Inundação Hidráulica Emergencial");
                setFormDesc("Vazamento crítico descontrolado, necessita de chegada imediata.");
                setActiveTab("home");
              }}
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4.5 py-3 rounded-xl shadow-md transition shrink-0 cursor-pointer text-center"
            >
              Chamar Urgência Encanador
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
