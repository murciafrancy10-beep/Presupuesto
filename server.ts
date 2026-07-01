import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  const registerExpenseFunction: FunctionDeclaration = {
    name: "registerExpense",
    parameters: {
      type: Type.OBJECT,
      description: "Registers a new expense in the budget management system.",
      properties: {
        amount: {
          type: Type.NUMBER,
          description: "The amount of the expense.",
        },
        date: {
          type: Type.STRING,
          description: "The date of the expense in YYYY-MM-DD format.",
        },
        description: {
          type: Type.STRING,
          description: "A short description of what was bought.",
        },
        category: {
          type: Type.STRING,
          description: "The category of the expense (e.g., Alimentación, Transporte, etc.)",
        },
      },
      required: ["amount", "date", "description", "category"],
    },
  };

  const MODELS_FALLBACK = [
    "gemini-3.5-flash",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite"
  ];

  app.post("/api/chat", async (req, res) => {
    const { messages, userName, availableBalance } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    const today = new Date().toISOString().split('T')[0];
    const systemInstruction = `Eres un asistente amable y experto en finanzas personales para la aplicación "Mi Presupuesto".
Habilidades y Reglas:
1. **Registro de Gastos**: Ayudas a los usuarios a registrar sus gastos usando la función \`registerExpense\`.
2. **Imagen**: Si recibes una imagen (ticket, recibo, captura o apunte), extrae el monto, fecha y descripción. Si algún dato es dudoso o falta, pregunta antes de guardar. NO inventes información.
3. **Audio**: Si recibes un audio, transcríbelo y extrae monto, fecha y descripción. Si falta información, solicita aclaración. NO inventes datos.
4. **Validación**: Si el contenido (texto, imagen o audio) no tiene que ver con gastos o finanzas, indica amablemente que no puedes procesarlo.
5. **Confirmación**: Siempre confirma los datos antes o después de usar la función. Dirígete al usuario por su nombre: ${userName || 'Usuario'}. Ejemplo: "¡Listo, ${userName || 'Usuario'}! He guardado tu gasto".
6. **Consultas de Saldo**: Si el usuario pregunta si puede comprar algo, compara el gasto solicitado con el saldo disponible.
7. **Contexto Actual**:
   - Fecha de hoy: ${today}
   - Nombre del usuario: ${userName || 'Usuario'}
   - Saldo disponible: $${availableBalance?.toLocaleString() || '0'} (COP)

Responde siempre de forma breve y profesional.`;

    let lastError: any = null;

    for (const modelName of MODELS_FALLBACK) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: messages,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: [registerExpenseFunction] }],
          }
        });

        // Robust extraction from response parts
        const parts = response.candidates?.[0]?.content?.parts || [];
        const textPart = parts.find(p => p.text);
        const functionCallParts = parts.filter(p => p.functionCall);

        return res.json({
          text: textPart?.text || "",
          functionCalls: functionCallParts.map(p => p.functionCall),
          modelUsed: modelName
        });

      } catch (error: any) {
        lastError = error;
        const status = error.status || error.statusCode || (error.response && error.response.status);
        
        // If it's a quota or demand error, try next model
        if (status === 429 || status === 503 || status === 404) {
          console.warn(`Model ${modelName} failed with status ${status}. Trying next...`);
          continue;
        }
        
        // For other errors, break and return
        break;
      }
    }

    // If we reach here, all models failed or we hit a non-retriable error
    const status = lastError?.status || lastError?.statusCode || 500;
    res.status(status).json({
      error: lastError?.message || "All models failed to respond",
      status
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
