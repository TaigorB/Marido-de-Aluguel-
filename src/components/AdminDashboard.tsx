import React, { useState } from "react";
import { 
  ShieldAlert, UserCheck, Trash, Plus, Percent, Check, Landmark, Award, Shield, AlertCircle,
  TrendingUp, Users, DollarSign, Wallet, FileText, PlusCircle, CheckCircle, Ticket, X
} from "lucide-react";
import { Provider, Coupon, SupportTicket } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface AdminDashboardProps {
  providers: Provider[];
  onVerifyProvider: (proId: string) => void;
  coupons: Coupon[];
  onAddCoupon: (c: Coupon) => void;
  onDeleteCoupon: (id: string) => void;
  tickets: SupportTicket[];
  onResolveTicket: (id: string) => void;
}

export default function AdminDashboard({
  providers,
  onVerifyProvider,
  coupons,
  onAddCoupon,
  onDeleteCoupon,
  tickets,
  onResolveTicket
}: AdminDashboardProps) {
  
  // Create Coupon state
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState(15);
  const [newType, setNewType] = useState<"percent" | "fixed">("percent");
  const [minPurchase, setMinPurchase] = useState(80);
  const [newDesc, setNewDesc] = useState("");
  const [couponCreatedMsg, setCouponCreatedMsg] = useState("");

  // Simulated metrics and data
  const chartData = [
    { name: "Janeiro", Plataforma: 14200, Prestadores: 80400 },
    { name: "Fevereiro", Plataforma: 18400, Prestadores: 104200 },
    { name: "Março", Plataforma: 22100, Prestadores: 125100 },
    { name: "Abril", Plataforma: 29800, Prestadores: 169000 },
    { name: "Maio (Parcial)", Plataforma: 34100, Prestadores: 193200 },
  ];

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) return;

    const newCp: Coupon = {
      id: "cp_" + Date.now(),
      code: newCode.toUpperCase().trim(),
      discount: newDiscount,
      type: newType,
      minPurchase,
      description: newDesc || `${newDiscount}${newType === 'percent' ? '%' : ' BRL'} de Desconto no app.`,
      expiresBy: "30/12/2026"
    };

    onAddCoupon(newCp);
    setNewCode("");
    setNewDesc("");
    setCouponCreatedMsg(`Cupom ${newCp.code} criado e divulgado aos clientes!`);
    setTimeout(() => setCouponCreatedMsg(""), 3500);
  };

  const pendingPros = providers.filter(p => !p.isVerified);

  return (
    <div className="space-y-6">
      
      {/* App Stats Header section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Faturamento Bruto Brasil", val: "R$ 671.900,00", desc: "Transacionado no Mercado Pago", icon: DollarSign, color: "text-blue-600 bg-blue-50" },
          { label: "Comissão Retida App (15%)", val: "R$ 100.785,00", desc: "Lucro líquido do marketplace", icon: Wallet, color: "text-emerald-600 bg-emerald-50" },
          { label: "Clientes Cadastrados", val: "14.810 Usuários", desc: "Escalado em todo Brasil", icon: Users, color: "text-indigo-600 bg-indigo-50" },
          { label: "Prestadores Registrados", val: "318 Maridos de Aluguel", desc: "Sindicato e autônomos verificados", icon: UserCheck, color: "text-rose-600 bg-rose-50" },
        ].map((item, idx) => (
          <div key={idx} className="bg-white border rounded-3xl p-5 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{item.label}</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.color}`}>
                <item.icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <h4 className="text-xl font-bold text-slate-800 mt-2">{item.val}</h4>
            <p className="text-[10px] text-slate-400 mt-1">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-start">
        
        {/* Left column panels */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Revenue Chart statistics */}
          <div className="bg-white border rounded-3xl p-6 space-y-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900">Histórico de Divisão de Repasses (PIX Split)</h3>
              <p className="text-[10px] text-slate-400">Valores faturados em Reais (R$) de repasse imediato vs rentabilidade retida</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={11} stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis fontSize={11} stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="Prestadores" stackId="a" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Plataforma" stackId="a" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pending Verifications lists */}
          <div className="bg-white border rounded-3xl p-6 space-y-4 text-left">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900">Cadastros Pendentes de Autônomos ({pendingPros.length})</h3>
              <p className="text-[10px] text-slate-400">Verificação de certidões e certificados de cursos técnicos antes de ativar proximidade</p>
            </div>

            {pendingPros.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-700 mt-1">Todos os prestadores cadastrados encontram-se verificados.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingPros.map((pro) => (
                  <div key={pro.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                    <div className="flex gap-3">
                      <img src={pro.avatar} alt="" className="w-10 h-10 rounded-xl object-cover" referrerPolicy="no-referrer" />
                      <div>
                        <h4 className="font-bold text-xs text-slate-800">{pro.name}</h4>
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded uppercase">{pro.category}</span>
                        <p className="text-[10px] text-slate-500 leading-snug mt-0.5">{pro.description}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => onVerifyProvider(pro.id)}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Aprovar CPF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Customer reports ticketing desk */}
          <div className="bg-white border rounded-3xl p-6 space-y-4 text-left">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900">SAC & Registro de Reclamações de Clientes</h3>
              <p className="text-[10px] text-slate-400">Tickets de desentendimentos ou reavaliação de danos reportados pelo chat</p>
            </div>

            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="border border-slate-100 rounded-2xl p-4.5 space-y-2 bg-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">TICKET: {t.id} • {t.createdAt}</span>
                      <h4 className="font-bold text-xs text-slate-800 mt-0.5">{t.reporterName} contra {t.reportedName}</h4>
                    </div>
                    <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      t.status === "open" ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600"
                    }`}>
                      {t.status === "open" ? "Aberto" : "Resolvido"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed italic border-l-2 border-indigo-200 pl-3">
                    "{t.description}"
                  </p>

                  {t.status === "open" && (
                    <div className="pt-1.5 flex gap-2">
                      <button
                        onClick={() => onResolveTicket(t.id)}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] px-3.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        Marcar como Resolvido no SAC
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Columns: Admin tools & Coupon creation form */}
        <div className="space-y-6">
          
          {/* Coupon Generator Form tool */}
          <div className="bg-white border rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-sans font-bold text-xs text-slate-900 flex items-center gap-1.5 text-left">
              <Percent className="w-4.5 h-4.5 text-emerald-500" />
              Criar Cupom de Desconto
            </h4>

            <form onSubmit={handleCreateCoupon} className="space-y-3 text-left">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold block uppercase">Código do Cupom</label>
                <input 
                  type="text" 
                  placeholder="EX: DESCONTOVIP" 
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg uppercase focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block uppercase">Valor Curto</label>
                  <input 
                    type="number" 
                    value={newDiscount}
                    onChange={(e) => setNewDiscount(parseInt(e.target.value))}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block uppercase">Tipo</label>
                  <select 
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  >
                    <option value="percent">Porcentagem (%)</option>
                    <option value="fixed">Fixo (R$)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-semibold block uppercase">Texto Explicativo</label>
                <input 
                  type="text" 
                  placeholder="Ex: R$ 15,00 OFF adicionado" 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              {couponCreatedMsg && <p className="text-[10px] font-semibold text-emerald-600 block">{couponCreatedMsg}</p>}

              <button
                type="submit"
                className="w-full bg-slate-900 border hover:bg-slate-800 text-white text-[11px] font-bold py-2.5 rounded-xl block text-center cursor-pointer"
              >
                Salvar & Publicar Cupom
              </button>
            </form>
          </div>

          {/* List of active Coupons for deletion */}
          <div className="bg-white border rounded-3xl p-5 space-y-3 shadow-sm text-left">
            <h5 className="font-sans font-bold text-xs text-slate-900">Cupons Ativos ({coupons.length})</h5>
            <div className="space-y-2">
              {coupons.map((cp) => (
                <div key={cp.id} className="border border-slate-100 p-2.5 rounded-xl flex items-center justify-between text-xs bg-slate-50/50">
                  <div>
                    <span className="font-mono font-bold text-indigo-900 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">{cp.code}</span>
                    <p className="text-[10px] text-slate-500 mt-1 font-medium">{cp.description}</p>
                  </div>
                  <button
                    onClick={() => onDeleteCoupon(cp.id)}
                    className="text-slate-400 hover:text-slate-600 p-1.5 bg-white border border-slate-100 rounded-xl cursor-pointer"
                  >
                    <Trash className="w-3.5 h-3.5 text-rose-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
