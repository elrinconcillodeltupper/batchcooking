import React from "react";
import { useState } from "react";

const MODULES = [
  { id: "ebook", icon: "🍳", label: "Ebook de Recetas", color: "#E8572A" },
  { id: "redes", icon: "📱", label: "Contenido Redes", color: "#2A7AE8" },
  { id: "email", icon: "📧", label: "Email Marketing", color: "#2AE87A" },
];

const PERSONAS = ["1", "2", "3", "4"];
const SEMANAS = ["1 semana", "2 semanas", "4 semanas"];

const systemPrompts = {
  ebook: (personas, semana) => `Eres un chef experto en batch cooking para ${personas} persona(s). Genera un ebook completo de recetas para ${semana} con estas secciones:

1. PORTADA: Título atractivo del ebook
2. INTRODUCCIÓN: Breve (2-3 frases) sobre batch cooking
3. RECETAS (mínimo 5): Cada una con nombre, ingredientes (cantidades para ${personas} persona(s)), pasos numerados, tiempo prep y tiempo cocción
4. LISTA DE LA COMPRA: Lista organizada por categorías (frutas/verduras, carnes/proteínas, lácteos, despensa)
5. CONSEJO DEL CHEF: 1 tip final

Usa emojis para hacerlo visual. Sé específico con cantidades. Formato claro con secciones bien separadas.`,

  redes: (personas, semana) => `Eres un experto en marketing digital para creadores de contenido de alimentación y cocina. Genera un pack completo de contenido para redes sociales para ${semana} enfocado en batch cooking para ${personas} persona(s):

1. 3 POSTS DE INSTAGRAM: Cada uno con caption completo (150-200 palabras), hashtags relevantes (#batchcooking etc.) y descripción visual de la imagen sugerida
2. 5 IDEAS DE STORIES: Títulos + texto breve para cada story
3. 3 HOOKS PARA TIKTOK/REELS: Primeras 3 frases gancho para videos cortos
4. 1 CAPTION PARA POST DE VENTA: Para promover el ebook de recetas (precio 4,99€-7,99€)

Tono: cercano, motivador, práctico. Usa emojis estratégicamente.`,

  email: (personas, semana) => `Eres un copywriter experto en email marketing para negocios de alimentación y recetas. Genera una secuencia completa de emails para ${semana} para vender un ebook de batch cooking para ${personas} persona(s):

1. EMAIL DE BIENVENIDA: Asunto + cuerpo completo (cuando alguien se suscribe)
2. EMAIL DE VALOR #1: Asunto + cuerpo con un tip útil de batch cooking (sin vender)
3. EMAIL DE VENTA: Asunto + cuerpo completo para vender el ebook (precio 4,99€)
4. EMAIL DE SEGUIMIENTO: Para quienes no compraron (con urgencia/escasez)
5. EMAIL POST-COMPRA: Bienvenida a compradores del ebook

Cada email: asunto irresistible, cuerpo con storytelling, CTA claro. Tono cálido y profesional.`,
};

async function callClaude(prompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  return data.content?.map((b) => b.text || "").join("\n") || "Sin respuesta";
}

function LoadingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "currentColor",
            animation: "bounce 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}

function exportToPDF(content, title) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Lora', Georgia, serif;
          color: #1a1a1a;
          background: #fff;
          padding: 56px 64px;
          max-width: 800px;
          margin: 0 auto;
          line-height: 1.8;
        }
        .header {
          border-bottom: 3px solid #E8572A;
          padding-bottom: 20px;
          margin-bottom: 36px;
        }
        .badge {
          font-family: 'Inter', sans-serif;
          font-size: 10px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: #E8572A;
          margin-bottom: 8px;
        }
        h1 {
          font-size: 28px;
          font-weight: 600;
          color: #111;
          line-height: 1.2;
        }
        .meta {
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          color: #999;
          margin-top: 6px;
        }
        pre {
          font-family: 'Lora', Georgia, serif;
          font-size: 14px;
          line-height: 1.9;
          white-space: pre-wrap;
          color: #222;
        }
        .footer {
          margin-top: 48px;
          padding-top: 16px;
          border-top: 1px solid #eee;
          font-family: 'Inter', sans-serif;
          font-size: 10px;
          color: #bbb;
          letter-spacing: 2px;
          text-transform: uppercase;
          text-align: center;
        }
        @media print {
          body { padding: 32px 40px; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="badge">Batch Cooking Studio · Generado con IA</div>
        <h1>${title}</h1>
        <div class="meta">${new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</div>
      </div>
      <pre>${content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
      <div class="footer">Powered by Claude · Batch Cooking Studio</div>
    </body>
    </html>
  `);
  printWindow.document.close();
  setTimeout(() => {
    printWindow.print();
  }, 400);
}

function ResultBlock({ content, onCopy, copied, title }) {
  return (
    <div style={{ position: "relative", marginTop: 16 }}>
      <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 6, zIndex: 2 }}>
        <button
          onClick={() => exportToPDF(content, title)}
          style={{
            background: "rgba(232,87,42,0.18)",
            border: "1px solid rgba(232,87,42,0.35)",
            color: "#E8572A",
            borderRadius: 6,
            padding: "4px 12px",
            fontSize: 12,
            cursor: "pointer",
            transition: "all 0.2s",
            fontFamily: "inherit",
          }}
        >
          ↓ PDF
        </button>
        <button
          onClick={onCopy}
          style={{
            background: copied ? "#2AE87A" : "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#fff",
            borderRadius: 6,
            padding: "4px 12px",
            fontSize: 12,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          {copied ? "✓ Copiado" : "Copiar"}
        </button>
      </div>
      <pre
        style={{
          background: "rgba(0,0,0,0.35)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 12,
          padding: "18px 16px",
          paddingRight: 130,
          color: "#e8e8e8",
          fontSize: 13,
          lineHeight: 1.7,
          whiteSpace: "pre-wrap",
          fontFamily: "'Georgia', serif",
          maxHeight: 420,
          overflowY: "auto",
        }}
      >
        {content}
      </pre>
    </div>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState("ebook");
  const [personas, setPersonas] = useState("2");
  const [semana, setSemana] = useState("1 semana");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [copied, setCopied] = useState({});

  const generate = async (moduleId) => {
    setLoading((l) => ({ ...l, [moduleId]: true }));
    try {
      const prompt = systemPrompts[moduleId](personas, semana);
      const result = await callClaude(prompt);
      setResults((r) => ({ ...r, [moduleId]: result }));
    } catch (e) {
      setResults((r) => ({ ...r, [moduleId]: "Error al generar. Inténtalo de nuevo." }));
    }
    setLoading((l) => ({ ...l, [moduleId]: false }));
  };

  const copyResult = (moduleId) => {
    if (results[moduleId]) {
      navigator.clipboard.writeText(results[moduleId]);
      setCopied((c) => ({ ...c, [moduleId]: true }));
      setTimeout(() => setCopied((c) => ({ ...c, [moduleId]: false })), 2000);
    }
  };

  const activeColor = MODULES.find((m) => m.id === activeModule)?.color || "#E8572A";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)",
        fontFamily: "'Palatino Linotype', 'Book Antiqua', Georgia, serif",
        color: "#f0f0f0",
        padding: "0 0 60px",
      }}
    >
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }
        select option { background: #1a1a2e; color: #f0f0f0; }
      `}</style>

      {/* HEADER */}
      <div
        style={{
          textAlign: "center",
          padding: "52px 20px 36px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ fontSize: 13, letterSpacing: 5, color: "#888", textTransform: "uppercase", marginBottom: 14 }}>
          Sistema de Generación de Contenido
        </div>
        <h1
          style={{
            fontSize: "clamp(28px, 6vw, 52px)",
            fontWeight: 400,
            margin: 0,
            lineHeight: 1.1,
            background: `linear-gradient(135deg, #fff 40%, ${activeColor})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            transition: "all 0.5s",
          }}
        >
          Batch Cooking Studio
        </h1>
        <p style={{ color: "#777", marginTop: 12, fontSize: 15, fontStyle: "italic" }}>
          Genera ebooks, contenido y emails con IA en segundos
        </p>
      </div>

      {/* CONFIGURACIÓN */}
      <div
        style={{
          maxWidth: 720,
          margin: "36px auto 0",
          padding: "0 20px",
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16,
            padding: "24px 28px",
            display: "flex",
            gap: 24,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div style={{ flex: 1, minWidth: 160 }}>
            <label style={{ fontSize: 11, letterSpacing: 3, color: "#888", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
              Personas
            </label>
            <select
              value={personas}
              onChange={(e) => setPersonas(e.target.value)}
              style={{
                background: "rgba(0,0,0,0.4)",
                border: `1px solid ${activeColor}44`,
                color: "#f0f0f0",
                borderRadius: 8,
                padding: "10px 14px",
                fontSize: 15,
                width: "100%",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {PERSONAS.map((p) => (
                <option key={p} value={p}>{p} persona{p !== "1" ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label style={{ fontSize: 11, letterSpacing: 3, color: "#888", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
              Período
            </label>
            <select
              value={semana}
              onChange={(e) => setSemana(e.target.value)}
              style={{
                background: "rgba(0,0,0,0.4)",
                border: `1px solid ${activeColor}44`,
                color: "#f0f0f0",
                borderRadius: 8,
                padding: "10px 14px",
                fontSize: 15,
                width: "100%",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {SEMANAS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* TABS */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 28,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14,
            padding: 6,
          }}
        >
          {MODULES.map((mod) => (
            <button
              key={mod.id}
              onClick={() => setActiveModule(mod.id)}
              style={{
                flex: 1,
                padding: "12px 8px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                fontSize: "clamp(11px, 2vw, 14px)",
                fontFamily: "inherit",
                fontWeight: activeModule === mod.id ? 600 : 400,
                transition: "all 0.25s",
                background: activeModule === mod.id
                  ? `linear-gradient(135deg, ${mod.color}22, ${mod.color}44)`
                  : "transparent",
                color: activeModule === mod.id ? mod.color : "#666",
                borderBottom: activeModule === mod.id
                  ? `2px solid ${mod.color}`
                  : "2px solid transparent",
              }}
            >
              {mod.icon} {mod.label}
            </button>
          ))}
        </div>

        {/* PANEL ACTIVO */}
        {MODULES.map((mod) =>
          mod.id === activeModule ? (
            <div
              key={mod.id}
              style={{ animation: "fadeIn 0.3s ease", marginTop: 20 }}
            >
              <div
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${mod.color}22`,
                  borderRadius: 16,
                  padding: "28px 24px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 22, fontWeight: 400, color: mod.color }}>
                      {mod.icon} {mod.label}
                    </h2>
                    <p style={{ margin: "6px 0 0", color: "#666", fontSize: 13 }}>
                      {mod.id === "ebook" && `Recetas batch cooking · ${personas} persona(s) · ${semana}`}
                      {mod.id === "redes" && `Posts, stories y hooks · ${semana}`}
                      {mod.id === "email" && `Secuencia completa de emails · ${semana}`}
                    </p>
                  </div>
                  <button
                    onClick={() => generate(mod.id)}
                    disabled={loading[mod.id]}
                    style={{
                      background: loading[mod.id]
                        ? "rgba(255,255,255,0.05)"
                        : `linear-gradient(135deg, ${mod.color}, ${mod.color}bb)`,
                      border: "none",
                      color: loading[mod.id] ? mod.color : "#fff",
                      borderRadius: 10,
                      padding: "12px 26px",
                      fontSize: 15,
                      fontFamily: "inherit",
                      cursor: loading[mod.id] ? "not-allowed" : "pointer",
                      fontWeight: 600,
                      letterSpacing: 0.5,
                      transition: "all 0.2s",
                      minWidth: 140,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      justifyContent: "center",
                    }}
                  >
                    {loading[mod.id] ? (
                      <>Generando <LoadingDots /></>
                    ) : (
                      results[mod.id] ? "↻ Regenerar" : "✦ Generar"
                    )}
                  </button>
                </div>

                {!results[mod.id] && !loading[mod.id] && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "48px 20px",
                      color: "#444",
                      border: "2px dashed rgba(255,255,255,0.06)",
                      borderRadius: 12,
                      fontSize: 15,
                    }}
                  >
                    <div style={{ fontSize: 36, marginBottom: 12 }}>{mod.icon}</div>
                    Pulsa <strong style={{ color: mod.color }}>Generar</strong> para crear el contenido con IA
                  </div>
                )}

                {loading[mod.id] && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "48px 20px",
                      color: mod.color,
                      fontSize: 15,
                    }}
                  >
                    <div style={{ fontSize: 32, marginBottom: 14 }}>✦</div>
                    Claude está generando tu contenido…
                  </div>
                )}

                {results[mod.id] && !loading[mod.id] && (
                  <ResultBlock
                    content={results[mod.id]}
                    onCopy={() => copyResult(mod.id)}
                    copied={copied[mod.id]}
                    title={`${mod.icon} ${mod.label} · ${personas} persona(s) · ${semana}`}
                  />
                )}
              </div>
            </div>
          ) : null
        )}

        {/* FOOTER */}
        <div
          style={{
            textAlign: "center",
            marginTop: 44,
            color: "#444",
            fontSize: 12,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Powered by Claude · Batch Cooking Studio
        </div>
      </div>
    </div>
  );
}