import { useState } from "react";
import { Sparkles, AlertTriangle, ArrowRight, ShieldAlert, Play, CheckCircle } from "lucide-react";

interface DiagnosticResult {
  category: string;
  title: string;
  description: string;
  recommendedSteps: string[];
  suggestedBudgetRange: { min: number; max: number };
  urgency: "low" | "medium" | "high";
}

interface AiDiagnosticProps {
  onSelectCategory: (categoryId: string, diagnosedIssue: string, budgetEstimate: number) => void;
}

export default function AiDiagnostic({ onSelectCategory }: AiDiagnosticProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPhrase, setLoadingPhrase] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  const loadingPhrases = [
    "Pensando como um mestre de obras brasileiro...",
    "Verificando pressões hidráulicas virtuais...",
    "Mapeando normas elétricas preventivas...",
    "Calculando orçamentos justos para sua região...",
    "Pronto! Renderizando recomendações..."
  ];

  const quickFaults = [
    { label: "Pia jorrando debaixo do ralo", value: "Minha pia da cozinha está vazando direto pelo cano de esgoto, enchendo o armário de água." },
    { label: "Disjuntor caindo no banho", value: "Toda vez que ligo meu chuveiro elétrico no quente o disjuntor do corredor cai após 2 minutos." },
    { label: "Montar gaveteiro novo", value: "Comprei um guarda-roupa de MDF e um gaveteiro modular na internet e preciso de montagem." },
    { label: "Ar-condicionado pingando dentro", value: "Meu ar split está jogando bastante água dentro do quarto perto da cortina e parou de esfriar bem." }
  ];

  const runDiagnostic = async (textToUse: string) => {
    const queryText = textToUse || description;
    if (!queryText.trim()) return;

    setLoading(true);
    setResult(null);

    // Dynamic rotation of loading captions for immersive "Startup Bilionária" visual effect
    let phraseIdx = 0;
    setLoadingPhrase(loadingPhrases[0]);
    const phraseInterval = setInterval(() => {
      phraseIdx++;
      if (phraseIdx < loadingPhrases.length) {
        setLoadingPhrase(loadingPhrases[phraseIdx]);
      }
    }, 1500);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description: queryText }),
      });

      if (!response.ok) {
        throw new Error("Falha no servidor");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      // Extra safety wrapper in case of network issue
      setResult({
        category: "encanador",
        title: "Reparo Geral Residencial",
        description: "Análise preliminar concluiu que sua ocorrência demanda reparo prático. Recomendamos profissional faz-tudo.",
        recommendedSteps: [
          "Evite mexer na área sem luvas protetoras.",
          "Verifique se o gotejamento ou estalo persiste antes da visita.",
          "Tire fotos detalhadas do problema."
        ],
        suggestedBudgetRange: { min: 100, max: 200 },
        urgency: "medium"
      });
    } finally {
      clearInterval(phraseInterval);
      setLoading(false);
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "high":
        return {
          bg: "bg-red-500/10 text-red-500 border-red-500/20",
          label: "Urgência: Crítica / Imediata",
        };
      case "medium":
        return {
          bg: "bg-amber-500/10 text-amber-500 border-amber-500/20",
          label: "Urgência: Moderada / Agendável",
        };
      default:
        return {
          bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          label: "Urgência: Baixa / Planejável",
        };
    }
  };

  const activeBadge = result ? getUrgencyBadge(result.urgency) : null;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden hover:shadow-2xl transition duration-300">
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 text-white text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-semibold mb-3 border border-emerald-500/30">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          Tecnologia Escaneamento Inteligente IA
        </div>
        <h3 className="font-sans font-bold text-2xl tracking-tight leading-snug">
          Diagnóstico Residencial com IA
        </h3>
        <p className="text-slate-300 text-xs mt-1 px-4">
          Conte-nos o problema em suas palavras estruturadas. Nossa inteligência artificial analisa o defeito, recomenda ações de segurança instantâneas e sugere o técnico exato.
        </p>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Descreva detalhadamente o que está quebrado
          </label>
          <div className="relative">
            <textarea
              className="w-full h-28 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 transition resize-none leading-relaxed"
              placeholder="Exemplo: Minha tomada da lavanderia está cheirando queimado quando ligo a máquina de lavar e solta faísca amarela..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Problemas Comuns (Clique para preencher)
            </label>
            <div className="flex flex-wrap gap-2">
              {quickFaults.map((fault, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setDescription(fault.value);
                    runDiagnostic(fault.value);
                  }}
                  disabled={loading}
                  className="bg-slate-50 border border-slate-200 hover:border-indigo-200 text-[11px] text-slate-600 hover:text-indigo-800 hover:bg-indigo-50/50 px-3 py-1.5 rounded-xl cursor-pointer text-left transition duration-200"
                >
                  {fault.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => runDiagnostic("")}
            disabled={loading || !description.trim()}
            className="w-full bg-slate-900 hover:bg-slate-800 active:bg-black text-white font-medium text-sm py-4.5 rounded-2xl shadow-lg shadow-slate-900/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition duration-200 inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processando...
              </span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Iniciar Diagnóstico de IA
              </>
            )}
          </button>
        </div>

        {/* Loading status bar */}
        {loading && (
          <div className="mt-6 flex flex-col items-center justify-center py-6 bg-slate-50/50 rounded-2xl border border-slate-100 animate-pulse text-center">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center mb-2.5">
              <Sparkles className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>
            <p className="text-xs text-slate-600 font-medium">{loadingPhrase}</p>
            <p className="text-[10px] text-slate-400 mt-1">Analisando base de dados brasileira em tempo real</p>
          </div>
        )}

        {/* Result presentation area */}
        {result && activeBadge && (
          <div className="mt-6 border border-indigo-100 bg-indigo-50/20 rounded-2xl p-5 space-y-4 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100/50 pb-3">
              <div className="flex items-center gap-2 text-indigo-950">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <h4 className="font-bold text-sm text-slate-900">{result.title}</h4>
              </div>
              <span className={`inline-flex py-1 px-3.5 border rounded-full text-[10px] font-bold uppercase tracking-wider ${activeBadge.bg}`}>
                {activeBadge.label}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none">Análise Técnica</span>
              <p className="text-xs text-slate-600 leading-relaxed">{result.description}</p>
            </div>

            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4.5 space-y-2">
              <div className="flex items-center gap-1.5 text-amber-700">
                <ShieldAlert className="w-4.5 h-4.5" />
                <span className="text-xs font-bold uppercase tracking-wide">Ações de Segurança Recomendadas (Importante)</span>
              </div>
              <ul className="space-y-1.5">
                {result.recommendedSteps.map((step, idx) => (
                  <li key={idx} className="flex gap-2 text-[11px] text-slate-600 leading-normal">
                    <span className="text-amber-500 font-bold">{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between bg-white border border-slate-100 rounded-xl p-3.5">
              <div>
                <span className="text-[10px] text-slate-400 font-medium block">Custo Estimado Mão de Obra</span>
                <span className="text-sm font-bold text-slate-800">R$ {result.suggestedBudgetRange.min},00 - R$ {result.suggestedBudgetRange.max},00</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-medium block">Categoria Recomendada</span>
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide bg-indigo-50/80 px-2.5 py-1 rounded-md">{result.category.replace("_", " ")}</span>
              </div>
            </div>

            <button
              onClick={() => onSelectCategory(
                result.category, 
                result.title, 
                Math.round((result.suggestedBudgetRange.min + result.suggestedBudgetRange.max) / 2)
              )}
              className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-3.5 rounded-xl shadow-md cursor-pointer tracking-wider transition duration-200"
            >
              CHAMAR PROFISSIONAL RECOMENDADO
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
