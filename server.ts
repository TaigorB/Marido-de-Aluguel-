import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of Gemini API to prevent app crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

// REST API endpoint to diagnose home maintenance issues using Gemini 3.5 Flash inside full-stack wrapper
app.post("/api/diagnose", async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ error: "Descrição do problema é obrigatória" });
  }

  const ai = getGenAI();

  if (!ai) {
    // Graceful offline fallback when Gemini API key is not ready or configured, ensuring robust UX
    console.warn("GEMINI_API_KEY não foi configurada. Usando simulador local de diagnóstico.");
    const fallbackResponse = mockDiagnostic(description);
    return res.json(fallbackResponse);
  }

  try {
    const systemPrompt = `Você é um Assistente Técnico do "Marido de Aluguel", um marketplace de serviços domésticos e residenciais especializados no Brasil.
Seu papel é analisar a descrição do problema doméstico enviada pelo usuário em português e retornar um diagnóstico preciso estruturado em JSON com as chaves:
- category: A melhor categoria de profissional para resolver o problema, sendo estritamente um dos seguintes identificadores simples e minúsculos: "encanador", "eletricista", "pintor", "pedreiro", "montador_moveis", "diarista", "tecnico_informatica", "chaveiro", "jardineiro", "marceneiro", "mecanico", "tecnico_ar_condicionado", "gesseiro", "soldador".
- title: Título curto e profissional em português para o problema (ex: "Vazamento de Sifão na Pia", "Disjuntor Desarmando").
- description: Diagnóstico resumido explicando o que pode estar ocorrendo em português de forma clara e amigável.
- recommendedSteps: Lista de 3 a 4 ações ou passos de segurança em português recomendados ao usuário antes do profissional chegar (ex: "Feche o registro geral", "Evite tocar na fiação").
- suggestedBudgetRange: Objeto contendo "min" e "max" com estimativas reais em Reais (R$) para o custo de mão de obra (ex: min: 100, max: 180).
- urgency: Nível de urgência da situação ("low", "medium" ou "high").

Retorne estritamente um objeto JSON com esta estrutura precisa. Não retorne markdown, blablabla adicional ou blocos de código markdown (\`\`\`), apenas o JSON direto válido.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: description,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["category", "title", "description", "recommendedSteps", "suggestedBudgetRange", "urgency"],
          properties: {
            category: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            recommendedSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedBudgetRange: {
              type: Type.OBJECT,
              required: ["min", "max"],
              properties: {
                min: { type: Type.INTEGER },
                max: { type: Type.INTEGER }
              }
            },
            urgency: { type: Type.STRING }
          }
        },
        temperature: 0.1,
      }
    });

    const text = response.text?.trim() || "{}";
    const dataResponse = JSON.parse(text);
    return res.json(dataResponse);
  } catch (error) {
    console.error("Erro na API do Gemini:", error);
    // Return high-quality mock if actual call fails for any transient reason
    const fallbackResponse = mockDiagnostic(description);
    return res.json(fallbackResponse);
  }
});

function mockDiagnostic(desc: string) {
  const text = desc.toLowerCase();
  
  if (text.includes("fio") || text.includes("energia") || text.includes("tomada") || text.includes("chuveiro") || text.includes("apagou") || text.includes("curto") || text.includes("luz") || text.includes("disjuntor")) {
    return {
      category: "eletricista",
      title: "Falha de Circuito Elétrico",
      description: "Sua descrição sugere um problema na fiação, disjuntores ou conexões elétricas de segurança. Recomenda-se cautela máxima para evitar acidentes.",
      recommendedSteps: [
        "Desligue o disjuntor geral do imóvel no quadro de força.",
        "Não tente tocar ou manusear cabos elétricos descascados ou expostos.",
        "Evite ligar novos aparelhos na mesma rede enquanto o reparo não é realizado."
      ],
      suggestedBudgetRange: { min: 120, max: 250 },
      urgency: "high"
    };
  }

  if (text.includes("vazamento") || text.includes("água") || text.includes("pia") || text.includes("torneira") || text.includes("cano") || text.includes("infiltração") || text.includes("esgoto") || text.includes("entupiu")) {
    return {
      category: "encanador",
      title: "Infiltração ou Vazamento Hidráulico",
      description: "Detectamos indícios de vazamento de água, sifão solto ou cano danificado que necessita de intervenção rápida para evitar desperdício de água e mofo.",
      recommendedSteps: [
        "Feche o registro de gaveta ou registro geral do cômodo afetado.",
        "Coloque um balde de contenção abaixo do ponto se o gotejamento persistir.",
        "Evite utilizar outros ramais hidráulicos da mesma tubulação temporariamente."
      ],
      suggestedBudgetRange: { min: 90, max: 190 },
      urgency: "high"
    };
  }

  if (text.includes("montar") || text.includes("guarda") || text.includes("armário") || text.includes("mesa") || text.includes("móvel") || text.includes("cama") || text.includes("cadeira")) {
    return {
      category: "montador_moveis",
      title: "Montagem/Ajuste de Mobiliário",
      description: "Parece tratar-se da montagem, alinhamento ou conserto de peças de mobília que requerem ferramentas corretas e nivelamento.",
      recommendedSteps: [
        "Mantenha todos os parafusos e componentes originais dentro da embalagem ou potes.",
        "Desocupe o espaço ao redor do móvel para conferir segurança e mobilidade.",
        "Não force nenhuma corrediça ruidosa para evitar espanar a madeira MDF."
      ],
      suggestedBudgetRange: { min: 80, max: 180 },
      urgency: "low"
    };
  }

  if (text.includes("ar") || text.includes("ar-condicionado") || text.includes("quente") || text.includes("resfria") || text.includes("gela") || text.includes("clima")) {
    return {
      category: "tecnico_ar_condicionado",
      title: "Manutenção de Climatizador",
      description: "Análise inicial indica necessidade de higienização de filtros, reposição de gás ou investigação de panes elétricas na condensadora do sistema de ar-condicionado.",
      recommendedSteps: [
        "Mantenha o ar-condicionado desligado para evitar superaquecimento no motor.",
        "Não limpe os filtros internos com produtos químicos abrasivos.",
        "Verifique se o dreno externo não está obstruído por folhagem ou objetos."
      ],
      suggestedBudgetRange: { min: 140, max: 280 },
      urgency: "medium"
    };
  }

  // General default handyman response
  return {
    category: "encanador",
    title: "Suporte Técnico Residencial Sob Demanda",
    description: "Sua solicitação foi mapeada para as especialidades de serviços residenciais gerais. Um 'Marido de Aluguel' ajudará no reparo ou diagnóstico especializado.",
    recommendedSteps: [
      "Isole o local para prevenir acessos desavisados de crianças ou pets.",
      "Tire fotos nítidas do local do dano para enviar pelo chat do app.",
      "Verifique se há fornecimento ativo de água e eletricidade para os testes pós-serviço."
    ],
    suggestedBudgetRange: { min: 90, max: 160 },
    urgency: "medium"
  };
}

// Vite and static asset configuration wrapper
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Marido De Aluguel] Servidor Express escutando na porta ${PORT}`);
  });
}

startServer();
