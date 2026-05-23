import React, { useState } from "react";
import { 
  Check, X, BadgeCheck, Star, Award, ShieldAlert, TrendingUp, AlertCircle, Wrench, 
  MapPin, CheckCircle2, UserCheck, Inbox, UploadCloud, ShieldCheck, Landmark, DollarSign, RefreshCw 
} from "lucide-react";
import { Provider, ServiceRequest } from "../types";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ProviderDashboardProps {
  provider: Provider;
  onUpdateProvider: (updated: Provider) => void;
  activeRequest: ServiceRequest | null;
  onRequestUpdated: (req: ServiceRequest) => void;
  onRequestCanceled: () => void;
}

export default function ProviderDashboard({
  provider,
  onUpdateProvider,
  activeRequest,
  onRequestUpdated,
  onRequestCanceled
}: ProviderDashboardProps) {
  // Offline/Online state
  const [isOnline, setIsOnline] = useState(true);
  
  // Registration and credentials edit modal
  const [bankName, setBankName] = useState(provider.bankName);
  const [bankAgency, setBankAgency] = useState(provider.bankAgency);
  const [bankAccount, setBankAccount] = useState(provider.bankAccount);
  const [pixKey, setPixKey] = useState(provider.pixKey);
  const [successMsg, setSuccessMsg] = useState("");

  // Simulated identity checklist
  const [identityStatus, setIdentityStatus] = useState<"pending" | "approved">("approved");
  const [certificationUploaded, setCertificationUploaded] = useState(true);

  // Financial statistics model
  const revenueData = [
    { name: "Seg", Ganhos: 220 },
    { name: "Ter", Ganhos: 410 },
    { name: "Qua", Ganhos: 320 },
    { name: "Qui", Ganhos: 540 },
    { name: "Sex", Ganhos: 680 },
    { name: "Sáb", Ganhos: 890 },
    { name: "Dom", Ganhos: 450 },
  ];

  const handleSaveBankInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProvider({
      ...provider,
      bankName,
      bankAgency,
      bankAccount,
      pixKey
    });
    setSuccessMsg("Dados financeiros salvos com sucesso e integrados ao Mercado Pago Split!");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  // Simulate accepting job
  const acceptIncomingJob = () => {
    if (!activeRequest) return;
    const accept = { ...activeRequest, status: "accepted" as const };
    onRequestUpdated(accept);
  };

  // Transition job status from accepted to arriving or in_progress (Working)
  const advanceJobStatus = () => {
    if (!activeRequest) return;
    if (activeRequest.status === "accepted" || activeRequest.status === "arriving") {
      const arrived = { ...activeRequest, status: "in_progress" as const };
      onRequestUpdated(arrived);
    } else if (activeRequest.status === "in_progress") {
      // Completed, waiting customer payout confirmation
      const finalPrice = activeRequest.budget;
      const completed = { ...activeRequest, status: "in_progress" as const }; // we keep in_progress, customer triggers rating/completion
      onRequestUpdated(completed);
    }
  };

  const cancelJobSimulate = () => {
    onRequestCanceled();
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Status Bar Wrapper with Quick switch */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img 
                src={provider.avatar} 
                alt={provider.name} 
                className="w-14 h-14 rounded-2xl object-cover border border-slate-100" 
                referrerPolicy="no-referrer"
              />
              <span className={`absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full border-2 border-white ${
                isOnline ? "bg-emerald-500" : "bg-slate-300"
              }`} />
            </div>
            
            <div>
              <div className="flex items-center gap-1.5 bg-slate-50 border px-2.5 py-0.5 rounded-full w-fit">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500">{provider.category.replace("_", " ")}</span>
              </div>
              <h3 className="font-bold text-base text-slate-900 mt-1">{provider.name}</h3>
              <p className="text-[10px] text-slate-400">Prestador Credenciado no Brasil</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div>
              <span className="text-[9px] text-slate-400 font-bold block text-right uppercase tracking-wider">Status de Trabalho</span>
              <button 
                onClick={() => setIsOnline(!isOnline)}
                className={`py-2 px-4 rounded-xl font-bold text-xs cursor-pointer transition ${
                  isOnline 
                    ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" 
                    : "bg-slate-100 text-slate-400 border border-slate-200"
                }`}
              >
                {isOnline ? "● ONLINE (Recebendo Clientes)" : "○ DESCONECTADO"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-start">
        
        {/* Left Columns: Operations & incoming alerts */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Real-time Uber Job Alert Notification */}
          {activeRequest && activeRequest.status !== "completed" && activeRequest.status !== "canceled" ? (
            <div className="bg-brand-blue text-white rounded-3xl p-6 border border-brand-green/30 shadow-xl space-y-5 animate-scaleUp">
              
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-green animate-ping"></span>
                  <span className="text-xs uppercase font-extrabold tracking-widest text-brand-green">🚨 NOVA SOLICITAÇÃO RECEBIDA!</span>
                </div>
                <span className="text-[10px] text-slate-300">Há 1.4 km de distância</span>
              </div>

              <div className="space-y-1 text-left">
                <h4 className="font-sans font-bold text-base text-white">{activeRequest.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{activeRequest.description}"</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-white/5 p-4 rounded-2xl border border-white/5 text-xs text-slate-300">
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Cliente</span>
                  <span className="font-bold text-white block mt-0.5">{activeRequest.clientName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Endereço de Reparo</span>
                  <span className="font-medium text-white truncate block mt-0.5">{activeRequest.address}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold text-[10px] uppercase">Ganhos de Serviços (85% Líquido)</span>
                  <span className="font-black text-brand-green block text-sm mt-0.5">R$ {activeRequest.providerEarnings},00</span>
                </div>
              </div>

              {/* Status workflow triggers directly in provider side */}
              <div className="space-y-2">
                {activeRequest.status === "pending" ? (
                  <div className="flex gap-3">
                    <button
                      onClick={acceptIncomingJob}
                      className="flex-1 bg-brand-green hover:bg-[#27b966] text-white font-bold text-xs py-3.5 rounded-xl cursor-pointer shadow-md tracking-wider uppercase transition-all duration-200"
                    >
                      ACEITAR CHAMADO RESIDENCIAL
                    </button>
                    <button
                      onClick={cancelJobSimulate}
                      className="bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-5 rounded-xl cursor-pointer tracking-wider transition-all"
                    >
                      Recusar
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-white/10 text-brand-green p-3 rounded-xl text-xs font-medium border border-white/15 text-center">
                      Chamado ativo! Status Atual do Cliente: <span className="font-bold text-white uppercase">{activeRequest.status}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={advanceJobStatus}
                        className="flex-1 bg-brand-green hover:bg-[#27b966] text-white font-bold text-xs py-3.5 rounded-xl cursor-pointer shadow-sm tracking-widest uppercase transition-all duration-200"
                      >
                        {activeRequest.status === "accepted" || activeRequest.status === "arriving" 
                          ? "✓ Marcar como cheguei no local" 
                          : "★ Marcar como serviço finalizado"}
                      </button>
                      <button
                        onClick={cancelJobSimulate}
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold text-xs px-4 rounded-xl cursor-pointer transition border border-red-500/10"
                      >
                        Desistir
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-8 text-center space-y-3">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-sans font-bold text-xs text-slate-800">Aguardando solicitações do mercado</h4>
              <p className="text-[10px] text-slate-400 px-12 leading-relaxed">Fique com o botão ONLINE ligado. Assim que um cliente de sua cidade fizer uma busca ou requisição, o sinal tocará aqui instantaneamente com geolocalização exata do conserto.</p>
            </div>
          )}

          {/* Earning Statistical Charts area */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
            <div>
              <h4 className="font-sans font-bold text-sm text-slate-900">Estatísticas de Faturamento (R$)</h4>
              <p className="text-[10px] text-slate-400">Ganhos diários deduzidos de comissões do aplicativo</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorGanhos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => [`R$ ${value},00`, "Ganhos Líquidos"]} />
                  <Area type="monotone" dataKey="Ganhos" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorGanhos)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Right sidebar: Verification and detailed banking setting form. */}
        <div className="space-y-6">
          
          {/* Identity verification status display */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 space-y-4 text-left">
            <h4 className="font-sans font-bold text-xs text-slate-950 flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
              Verificação Administrativa
            </h4>

            <div className="space-y-3 text-[11px]">
              
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-slate-500 font-medium">Antecedentes Criminais</span>
                <span className="text-emerald-600 bg-emerald-50 font-bold px-1.5 py-0.5 rounded">✓ Aprovado</span>
              </div>
              
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-slate-500 font-medium">Auto-Declaração de CPF/CNPJ</span>
                <span className="text-emerald-600 bg-emerald-50 font-bold px-1.5 py-0.5 rounded">✓ Conferido</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Certificado de Capacitância</span>
                {certificationUploaded ? (
                  <span className="text-emerald-600 bg-emerald-50 font-bold px-1.5 py-0.5 rounded">✓ Validado</span>
                ) : (
                  <button 
                    onClick={() => setCertificationUploaded(true)}
                    className="text-indigo-600 font-black cursor-pointer bg-indigo-50 px-1 py-0.5 rounded"
                  >
                    Fazer Upload
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* Banking payouts details edit */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
            <h4 className="font-sans font-bold text-xs text-slate-900 flex items-center gap-1.5 text-left">
              <Landmark className="w-4.5 h-4.5 text-indigo-500" />
              Transferências Bancárias (PIX)
            </h4>

            <form onSubmit={handleSaveBankInfo} className="space-y-3.5 text-left">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold block uppercase">Nome do Banco</label>
                <input 
                  type="text" 
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block uppercase">Agência</label>
                  <input 
                    type="text" 
                    value={bankAgency}
                    onChange={(e) => setBankAgency(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block uppercase">Conta CC</label>
                  <input 
                    type="text" 
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-semibold block uppercase">Chave PIX (Para Recebimento)</label>
                <input 
                  type="text" 
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-slate-800"
                  required
                />
              </div>

              {successMsg && <p className="text-[10px] font-semibold text-emerald-600 block">{successMsg}</p>}

              <button
                type="submit"
                className="w-full bg-slate-950 font-bold hover:bg-slate-800 text-white text-[11px] py-2.5 rounded-xl block text-center cursor-pointer"
              >
                Salvar Dados Financeiros
              </button>
            </form>
          </div>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border rounded-2xl p-4 text-center">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Chamados Concluídos</span>
              <span className="text-xl font-bold block text-slate-800 mt-1">{provider.completedJobs + (activeRequest?.status === 'completed' ? 1 : 0)}</span>
            </div>
            <div className="bg-white border rounded-2xl p-4 text-center">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Fidelidade Estrelas</span>
              <span className="text-xl font-bold text-amber-500 mt-1 flex items-center justify-center gap-0.5">
                ★ {provider.rating.toFixed(1)}
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
