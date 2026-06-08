import { useState, useEffect, useRef, useCallback } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const PALETTE = {
  void: "#050816",
  electric: "#00D9FF",
  neon: "#8A2EFF",
  ai: "#00FFB2",
  tech: "#F8FAFC",
  warning: "#FF6B35",
  danger: "#FF2D55",
  gold: "#FFD700",
};

const INITIAL_PRODUCTS = [
  { id: 1, name: "Quantum Processor X1", sku: "QP-X1-001", category: "Computing", stock: 142, minStock: 50, buyPrice: 4200, sellPrice: 6800, status: "active", trend: +12 },
  { id: 2, name: "Neural Interface v3", sku: "NI-V3-002", category: "Peripherals", stock: 23, minStock: 30, buyPrice: 1800, sellPrice: 3200, status: "critical", trend: -8 },
  { id: 3, name: "HoloDisplay 8K", sku: "HD-8K-003", category: "Displays", stock: 0, minStock: 10, buyPrice: 2100, sellPrice: 3900, status: "depleted", trend: -100 },
  { id: 4, name: "Synapse Drive 4TB", sku: "SD-4T-004", category: "Storage", stock: 287, minStock: 100, buyPrice: 320, sellPrice: 580, status: "active", trend: +34 },
  { id: 5, name: "PhotonCore GPU", sku: "PC-GPU-005", category: "Computing", stock: 67, minStock: 40, buyPrice: 8900, sellPrice: 14200, status: "active", trend: +5 },
  { id: 6, name: "BioScan Sensor", sku: "BS-S-006", category: "Sensors", stock: 8, minStock: 25, buyPrice: 560, sellPrice: 920, status: "critical", trend: -22 },
  { id: 7, name: "CrystalRAM 128GB", sku: "CR-128-007", category: "Memory", stock: 445, minStock: 150, buyPrice: 780, sellPrice: 1240, status: "active", trend: +18 },
  { id: 8, name: "VortexCool Pro", sku: "VC-P-008", category: "Cooling", stock: 19, minStock: 20, buyPrice: 290, sellPrice: 520, status: "critical", trend: -3 },
];

const SALES_DATA = [
  { month: "Jan", sales: 42800, profit: 18200 },
  { month: "Feb", sales: 51200, profit: 22100 },
  { month: "Mar", sales: 48600, profit: 19800 },
  { month: "Apr", sales: 67400, profit: 31200 },
  { month: "May", sales: 72100, profit: 35600 },
  { month: "Jun", sales: 89300, profit: 44200 },
];

const AI_INSIGHTS = [
  { id: 1, type: "warning", icon: "⚡", title: "Aumento de Demanda Detectado", msg: "La demanda de Neural Interface v3 proyecta +340% en los próximos 14 días. Se recomienda orden de reabastecimiento inmediata de 200 unidades.", confidence: 94 },
  { id: 2, type: "critical", icon: "🚨", title: "Agotamiento Inminente", msg: "HoloDisplay 8K lleva 3 días sin stock. Pérdida estimada de ingresos: $47,200. Se recomienda orden urgente.", confidence: 99 },
  { id: 3, type: "opportunity", icon: "🎯", title: "Oportunidad de Ingreso", msg: "El precio de PhotonCore GPU está 18% por debajo del promedio del mercado. Aumentar a $16,500 capturaría $12,400 adicionales al mes.", confidence: 87 },
  { id: 4, type: "anomaly", icon: "🔍", title: "Anomalía Detectada", msg: "El stock de BioScan Sensor disminuyó 40 unidades sin ventas registradas. Posible discrepancia en inventario — se recomienda auditoría.", confidence: 91 },
];

// ─── ANIMATED BACKGROUND ─────────────────────────────────────────────────────
function NeuralBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const nodes = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
      pulse: Math.random() * Math.PI * 2,
    }));

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        n.pulse += 0.02;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      nodes.forEach((a, i) => {
        nodes.slice(i + 1).forEach((b) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            const alpha = (1 - dist / 120) * 0.15;
            ctx.strokeStyle = `rgba(0,217,255,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
        const glow = (Math.sin(a.pulse) + 1) / 2;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r + glow, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,217,255,${0.3 + glow * 0.4})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed", inset: 0, width: "100%", height: "100%",
        pointerEvents: "none", zIndex: 0, opacity: 0.6,
      }}
    />
  );
}

// ─── GLOW CARD ────────────────────────────────────────────────────────────────
function GlowCard({ children, style = {}, color = PALETTE.electric, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: "rgba(5,8,22,0.7)",
        border: `1px solid ${hover ? color : "rgba(0,217,255,0.15)"}`,
        borderRadius: 16,
        backdropFilter: "blur(20px)",
        boxShadow: hover
          ? `0 0 40px ${color}33, 0 0 80px ${color}11, inset 0 1px 0 ${color}22`
          : `0 0 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)`,
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        cursor: onClick ? "pointer" : "default",
        transform: hover && onClick ? "translateY(-2px)" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
function KPICard({ icon, label, value, sub, color, trend }) {
  const [displayed, setDisplayed] = useState(0);
  const target = typeof value === "number" ? value : 0;
  useEffect(() => {
    let start = 0;
    const step = target / 40;
    const iv = setInterval(() => {
      start = Math.min(start + step, target);
      setDisplayed(Math.floor(start));
      if (start >= target) clearInterval(iv);
    }, 30);
    return () => clearInterval(iv);
  }, [target]);

  return (
    <GlowCard color={color} style={{ padding: 24, flex: 1, minWidth: 160 }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ color: "rgba(248,250,252,0.5)", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: PALETTE.tech, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>
        {typeof value === "number" ? displayed.toLocaleString() : value}
      </div>
      {sub && <div style={{ fontSize: 11, color: "rgba(248,250,252,0.4)", marginTop: 2, fontFamily: "'Share Tech Mono', monospace" }}>{sub}</div>}
      {trend !== undefined && (
        <div style={{ marginTop: 8, fontSize: 11, color: trend >= 0 ? PALETTE.ai : PALETTE.danger, fontFamily: "'Share Tech Mono', monospace" }}>
          {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}% vs período anterior
        </div>
      )}
    </GlowCard>
  );
}

// ─── MINI BAR CHART ───────────────────────────────────────────────────────────
function MiniBarChart({ data, color = PALETTE.electric }) {
  const max = Math.max(...data.map((d) => d.sales));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div
            style={{
              width: "100%",
              height: `${(d.sales / max) * 70}px`,
              background: `linear-gradient(180deg, ${color}, ${color}44)`,
              borderRadius: "4px 4px 0 0",
              boxShadow: `0 0 10px ${color}66`,
              animation: `growBar 0.8s ease ${i * 0.1}s both`,
            }}
          />
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 9, fontFamily: "'Share Tech Mono', monospace" }}>{d.month}</div>
        </div>
      ))}
    </div>
  );
}

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function Badge({ status }) {
  const cfg = {
    active: { color: PALETTE.ai, label: "ACTIVO", bg: `${PALETTE.ai}22` },
    critical: { color: PALETTE.warning, label: "CRÍTICO", bg: `${PALETTE.warning}22` },
    depleted: { color: PALETTE.danger, label: "AGOTADO", bg: `${PALETTE.danger}22` },
  }[status] || { color: PALETTE.electric, label: status.toUpperCase(), bg: `${PALETTE.electric}22` };

  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20, fontSize: 9,
      fontFamily: "'Share Tech Mono', monospace", letterSpacing: 1.5, fontWeight: 700,
      color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}44`,
    }}>
      {cfg.label}
    </span>
  );
}

// ─── AI CHAT ──────────────────────────────────────────────────────────────────
function AIChat({ onClose }) {
  const [msgs, setMsgs] = useState([
    { role: "ai", text: "NEXUS IA en línea. Tengo visibilidad completa de tu ecosistema de inventario. ¿Cómo puedo optimizar tus operaciones hoy?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: userMsg }]);
    setLoading(true);

    const context = `Eres NEXUS IA, una inteligencia artificial ultra-avanzada de gestión de inventario para un sistema empresarial futurista llamado InventoryOS. Tienes acceso a los siguientes datos de inventario:
Productos: Quantum Processor X1 (stock: 142, activo), Neural Interface v3 (stock: 23, crítico - por debajo del mínimo de 30), HoloDisplay 8K (stock: 0, agotado), Synapse Drive 4TB (stock: 287, activo), PhotonCore GPU (stock: 67, activo), BioScan Sensor (stock: 8, crítico), CrystalRAM 128GB (stock: 445, activo), VortexCool Pro (stock: 19, crítico).
La tendencia de ventas mensuales es al alza. Valor total del inventario: $2.4M. Hablas en español, de forma concisa, analítica y con confianza. Usa información basada en datos. Respuestas de menos de 120 palabras.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: context,
          messages: [
            ...msgs.filter(m => m.role !== "ai" || msgs.indexOf(m) > 0).map(m => ({
              role: m.role === "ai" ? "assistant" : "user",
              content: m.text
            })),
            { role: "user", content: userMsg }
          ]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Processing error. Please retry.";
      setMsgs((m) => [...m, { role: "ai", text: reply }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: "Enlace neural interrumpido. Reconectando al núcleo NEXUS..." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, width: 420, height: 520,
      display: "flex", flexDirection: "column", zIndex: 200,
      background: "rgba(5,8,22,0.95)", border: `1px solid ${PALETTE.neon}44`,
      borderRadius: 20, backdropFilter: "blur(30px)",
      boxShadow: `0 0 60px ${PALETTE.neon}33, 0 0 120px ${PALETTE.neon}11`,
    }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${PALETTE.neon}22`, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: PALETTE.ai, boxShadow: `0 0 10px ${PALETTE.ai}` }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: PALETTE.tech, fontWeight: 700, fontSize: 16, fontFamily: "'Bebas Neue', cursive", letterSpacing: 3 }}>NEXUS AI</div>
          <div style={{ color: PALETTE.ai, fontSize: 9, fontFamily: "'Share Tech Mono', monospace", letterSpacing: 1 }}>NÚCLEO DE INTELIGENCIA DE INVENTARIO v4.2</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(248,250,252,0.4)", cursor: "pointer", fontSize: 18 }}>×</button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "85%", padding: "10px 14px", borderRadius: 12,
              background: m.role === "ai" ? `rgba(138,46,255,0.15)` : `rgba(0,217,255,0.1)`,
              border: `1px solid ${m.role === "ai" ? PALETTE.neon : PALETTE.electric}33`,
              color: PALETTE.tech, fontSize: 12, lineHeight: 1.6,
              fontFamily: m.role === "ai" ? "monospace" : "sans-serif",
            }}>
              {m.role === "ai" && <div style={{ color: PALETTE.neon, fontSize: 9, letterSpacing: 2, marginBottom: 4, fontWeight: 700 }}>NEXUS ▸</div>}
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 6, padding: 12 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                width: 6, height: 6, borderRadius: "50%", background: PALETTE.neon,
                animation: `pulse 1s ease ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px", borderTop: `1px solid ${PALETTE.neon}22`, display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Consultar NEXUS IA..."
          style={{
            flex: 1, background: "rgba(138,46,255,0.1)", border: `1px solid ${PALETTE.neon}33`,
            borderRadius: 10, padding: "8px 12px", color: PALETTE.tech, fontSize: 12,
            fontFamily: "'Share Tech Mono', monospace", outline: "none",
          }}
        />
        <button
          onClick={send}
          style={{
            background: `linear-gradient(135deg, ${PALETTE.neon}, ${PALETTE.electric})`,
            border: "none", borderRadius: 10, padding: "8px 16px",
            color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 12, fontFamily: "'Share Tech Mono', monospace",
          }}
        >
          ENVIAR
        </button>
      </div>
    </div>
  );
}

// ─── INVENTORY TABLE ──────────────────────────────────────────────────────────
function InventoryTable({ products, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : -1));

  const cols = [
    { key: "name", label: "PRODUCT" },
    { key: "sku", label: "SKU" },
    { key: "category", label: "CATEGORY" },
    { key: "stock", label: "STOCK" },
    { key: "sellPrice", label: "PRICE" },
    { key: "status", label: "STATUS" },
  ];

  return (
    <div>
      {/* Search bar */}
      <div style={{ marginBottom: 20, display: "flex", gap: 12 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Buscar inventario..."
          style={{
            flex: 1, background: "rgba(0,217,255,0.05)", border: `1px solid ${PALETTE.electric}33`,
            borderRadius: 12, padding: "10px 16px", color: PALETTE.tech, fontSize: 13,
            fontFamily: "'Share Tech Mono', monospace", outline: "none",
          }}
        />
        <button
          onClick={() => {
            const csv = [cols.map(c => c.label).join(","), ...filtered.map(p => cols.map(c => p[c.key]).join(","))].join("\n");
            const a = document.createElement("a");
            a.href = "data:text/csv," + encodeURIComponent(csv);
            a.download = "inventory.csv";
            a.click();
          }}
          style={{
            background: `rgba(0,255,178,0.1)`, border: `1px solid ${PALETTE.ai}44`,
            borderRadius: 12, padding: "10px 18px", color: PALETTE.ai,
            cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: 12, fontWeight: 700,
          }}
        >
          ↓ EXPORTAR
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid rgba(0,217,255,0.15)` }}>
              {[
                { key: "name", label: "PRODUCTO" },
                { key: "sku", label: "SKU" },
                { key: "category", label: "CATEGORÍA" },
                { key: "stock", label: "STOCK" },
                { key: "sellPrice", label: "PRECIO" },
                { key: "status", label: "ESTADO" },
              ].map((c) => (
                <th
                  key={c.key}
                  onClick={() => setSortKey(c.key)}
                  style={{
                    padding: "10px 16px", textAlign: "left", cursor: "pointer",
                    color: sortKey === c.key ? PALETTE.electric : "rgba(248,250,252,0.4)",
                    fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {c.label} {sortKey === c.key ? "▼" : ""}
                </th>
              ))}
              <th style={{ padding: "10px 16px", color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace" }}>ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => (
              <tr
                key={p.id}
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                  background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0,217,255,0.05)"}
                onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent"}
              >
                <td style={{ padding: "14px 16px", color: PALETTE.tech, fontWeight: 600, fontSize: 13, fontFamily: "'Share Tech Mono', monospace" }}>{p.name}</td>
                <td style={{ padding: "14px 16px", color: PALETTE.electric, fontFamily: "'Share Tech Mono', monospace", fontSize: 11 }}>{p.sku}</td>
                <td style={{ padding: "14px 16px", color: "rgba(248,250,252,0.6)", fontSize: 12 }}>{p.category}</td>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{
                      width: 60, height: 4, borderRadius: 2,
                      background: "rgba(255,255,255,0.1)",
                      position: "relative", overflow: "hidden",
                    }}>
                      <div style={{
                        height: "100%",
                        width: `${Math.min(100, (p.stock / (p.minStock * 3)) * 100)}%`,
                        background: p.stock === 0 ? PALETTE.danger : p.stock < p.minStock ? PALETTE.warning : PALETTE.ai,
                        borderRadius: 2,
                      }} />
                    </div>
                    <span style={{ color: PALETTE.tech, fontFamily: "'Share Tech Mono', monospace", fontSize: 12 }}>{p.stock}</span>
                  </div>
                </td>
                <td style={{ padding: "14px 16px", color: PALETTE.gold, fontFamily: "'Share Tech Mono', monospace", fontSize: 13, fontWeight: 700 }}>
                  ${p.sellPrice.toLocaleString()}
                </td>
                <td style={{ padding: "14px 16px" }}><Badge status={p.status} /></td>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => onEdit(p)} style={{
                      background: `rgba(0,217,255,0.1)`, border: `1px solid ${PALETTE.electric}44`,
                      borderRadius: 8, padding: "4px 10px", color: PALETTE.electric,
                      cursor: "pointer", fontSize: 10, fontFamily: "'Share Tech Mono', monospace",
                    }}>EDITAR</button>
                    <button onClick={() => onDelete(p.id)} style={{
                      background: `rgba(255,45,85,0.1)`, border: `1px solid ${PALETTE.danger}44`,
                      borderRadius: 8, padding: "4px 10px", color: PALETTE.danger,
                      cursor: "pointer", fontSize: 10, fontFamily: "'Share Tech Mono', monospace",
                    }}>BORRAR</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── PRODUCT MODAL ────────────────────────────────────────────────────────────
function ProductModal({ product, onSave, onClose }) {
  const [form, setForm] = useState(product || {
    name: "", sku: "", category: "", stock: 0, minStock: 0, buyPrice: 0, sellPrice: 0, status: "active"
  });

  const fields = [
    { key: "name", label: "NOMBRE DEL PRODUCTO", type: "text" },
    { key: "sku", label: "CÓDIGO SKU", type: "text" },
    { key: "category", label: "CATEGORÍA", type: "text" },
    { key: "stock", label: "STOCK ACTUAL", type: "number" },
    { key: "minStock", label: "STOCK MÍNIMO", type: "number" },
    { key: "buyPrice", label: "PRECIO DE COMPRA ($)", type: "number" },
    { key: "sellPrice", label: "PRECIO DE VENTA ($)", type: "number" },
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(5,8,22,0.9)", zIndex: 300,
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(10px)",
    }}>
      <GlowCard color={PALETTE.neon} style={{ width: 480, padding: 32 }}>
        <div style={{ color: PALETTE.neon, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>
          {product ? "MODIFICAR ACTIVO" : "REGISTRAR NUEVO ACTIVO"}
        </div>
        <div style={{ color: PALETTE.tech, fontSize: 20, fontWeight: 800, marginBottom: 24, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>
          {product ? product.name : "Nuevo Producto"}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {fields.map(({ key, label, type }) => (
            <div key={key} style={{ gridColumn: key === "name" ? "1/-1" : "auto" }}>
              <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 9, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 6 }}>{label}</div>
              <input
                type={type}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })}
                style={{
                  width: "100%", background: "rgba(138,46,255,0.1)", border: `1px solid ${PALETTE.neon}33`,
                  borderRadius: 10, padding: "10px 14px", color: PALETTE.tech, fontSize: 13,
                  fontFamily: "'Share Tech Mono', monospace", outline: "none", boxSizing: "border-box",
                }}
              />
            </div>
          ))}
          <div>
            <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 9, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 6 }}>ESTADO</div>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              style={{
                width: "100%", background: "rgba(138,46,255,0.1)", border: `1px solid ${PALETTE.neon}33`,
                borderRadius: 10, padding: "10px 14px", color: PALETTE.tech, fontSize: 13,
                fontFamily: "'Share Tech Mono', monospace", outline: "none", cursor: "pointer",
              }}
            >
              <option value="active">ACTIVO</option>
              <option value="critical">CRÍTICO</option>
              <option value="depleted">AGOTADO</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button
            onClick={() => onSave(form)}
            style={{
              flex: 1, background: `linear-gradient(135deg, ${PALETTE.neon}, ${PALETTE.electric})`,
              border: "none", borderRadius: 12, padding: "12px", color: "#fff",
              fontWeight: 700, cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: 12, letterSpacing: 2,
            }}
          >
            {product ? "ACTUALIZAR ACTIVO" : "REGISTRAR ACTIVO"}
          </button>
          <button onClick={onClose} style={{
            background: "rgba(255,45,85,0.1)", border: `1px solid ${PALETTE.danger}44`,
            borderRadius: 12, padding: "12px 20px", color: PALETTE.danger,
            cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: 12,
          }}>CANCELAR</button>
        </div>
      </GlowCard>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", icon: "⬡", label: "INICIO" },
  { id: "inventory", icon: "◈", label: "INVENTARIO" },
  { id: "analytics", icon: "◉", label: "ANÁLISIS" },
  { id: "ai", icon: "✦", label: "IA" },
  { id: "admin", icon: "⊛", label: "ADMIN" },
];

function Sidebar({ active, setActive }) {
  return (
    <div style={{
      width: 72, background: "rgba(5,8,22,0.95)", borderRight: "1px solid rgba(0,217,255,0.1)",
      display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 0",
      gap: 8, position: "relative", zIndex: 10,
      boxShadow: "4px 0 30px rgba(0,0,0,0.5)",
    }}>
      {/* Logo */}
      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: `linear-gradient(135deg, ${PALETTE.neon}, ${PALETTE.electric})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, boxShadow: `0 0 20px ${PALETTE.neon}66`,
        }}>⬡</div>
      </div>

      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => setActive(item.id)}
          title={item.label}
          style={{
            width: 48, height: 48, borderRadius: 14, border: "none", cursor: "pointer",
            background: active === item.id ? `rgba(0,217,255,0.15)` : "transparent",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
            color: active === item.id ? PALETTE.electric : "rgba(248,250,252,0.3)",
            fontSize: 20,
            boxShadow: active === item.id ? `0 0 20px ${PALETTE.electric}33, inset 0 0 0 1px ${PALETTE.electric}44` : "none",
            transition: "all 0.3s",
          }}
        >
          <span>{item.icon}</span>
          <span style={{ fontSize: 6, letterSpacing: 1, fontFamily: "'Share Tech Mono', monospace" }}>{item.label.slice(0, 3)}</span>
        </button>
      ))}
    </div>
  );
}

// ─── DASHBOARD VIEW ───────────────────────────────────────────────────────────
function DashboardView({ products }) {
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const totalValue = products.reduce((s, p) => s + p.stock * p.sellPrice, 0);
  const active = products.filter((p) => p.status === "active").length;
  const critical = products.filter((p) => p.status === "critical").length;
  const depleted = products.filter((p) => p.status === "depleted").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: PALETTE.electric, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>CENTRO DE OPERACIONES EN TIEMPO REAL</div>
          <div style={{ color: PALETTE.tech, fontSize: 28, fontWeight: 800, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>Panel Principal</div>
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 13, marginTop: 4, fontFamily: "'Share Tech Mono', monospace" }}>
            Tiempo activo: 99.97% · Última sincronización: <span style={{ color: PALETTE.ai }}>hace 0.2s</span>
          </div>
        </div>
        <div style={{ textAlign: "right", fontFamily: "'Share Tech Mono', monospace" }}>
          <div style={{ color: PALETTE.ai, fontSize: 10, letterSpacing: 2 }}>ESTADO IA</div>
          <div style={{ color: PALETTE.tech, fontSize: 12, display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: PALETTE.ai, boxShadow: `0 0 8px ${PALETTE.ai}`, animation: "pulse 2s infinite" }} />
            NEXUS EN LÍNEA
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <KPICard icon="📦" label="Total Unidades" value={totalStock} sub="en todos los productos" color={PALETTE.electric} trend={8} />
        <KPICard icon="💎" label="Valor Inventario" value={`$${(totalValue / 1000).toFixed(0)}K`} color={PALETTE.neon} trend={14} />
        <KPICard icon="✅" label="SKUs Activos" value={active} sub="de 8 en total" color={PALETTE.ai} trend={0} />
        <KPICard icon="⚠️" label="Críticos" value={critical} sub="necesitan atención" color={PALETTE.warning} trend={-3} />
        <KPICard icon="🚫" label="Agotados" value={depleted} sub="sin stock" color={PALETTE.danger} trend={100} />
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <GlowCard style={{ padding: 24 }}>
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>TENDENCIA DE INGRESOS</div>
          <div style={{ color: PALETTE.tech, fontWeight: 700, marginBottom: 16 }}>Ventas Mensuales</div>
          <MiniBarChart data={SALES_DATA} color={PALETTE.electric} />
          <div style={{ marginTop: 12, color: PALETTE.ai, fontSize: 11, fontFamily: "'Share Tech Mono', monospace" }}>▲ +23.4% vs trimestre anterior</div>
        </GlowCard>

        <GlowCard style={{ padding: 24 }}>
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>TENDENCIA DE GANANCIAS</div>
          <div style={{ color: PALETTE.tech, fontWeight: 700, marginBottom: 16 }}>Ganancia Neta Mensual</div>
          <MiniBarChart data={SALES_DATA.map(d => ({ ...d, sales: d.profit }))} color={PALETTE.ai} />
          <div style={{ marginTop: 12, color: PALETTE.ai, fontSize: 11, fontFamily: "'Share Tech Mono', monospace" }}>▲ +31.2% vs trimestre anterior</div>
        </GlowCard>
      </div>

      {/* Stock status */}
      <GlowCard style={{ padding: 24 }}>
        <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 16 }}>MATRIZ DE SALUD DE STOCK</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {products.map((p) => {
            const pct = Math.min(100, p.minStock > 0 ? (p.stock / (p.minStock * 3)) * 100 : 100);
            const color = p.stock === 0 ? PALETTE.danger : p.stock < p.minStock ? PALETTE.warning : PALETTE.ai;
            return (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 180, color: PALETTE.tech, fontSize: 12, flexShrink: 0 }}>{p.name}</div>
                <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${pct}%`,
                    background: `linear-gradient(90deg, ${color}, ${color}88)`,
                    borderRadius: 3,
                    boxShadow: `0 0 8px ${color}66`,
                    transition: "width 1s ease",
                  }} />
                </div>
                <div style={{ width: 50, textAlign: "right", color: color, fontFamily: "'Share Tech Mono', monospace", fontSize: 11 }}>{p.stock}</div>
                <Badge status={p.status} />
              </div>
            );
          })}
        </div>
      </GlowCard>
    </div>
  );
}

// ─── AI INSIGHTS VIEW ─────────────────────────────────────────────────────────
function AIInsightsView() {
  const typeColors = {
    warning: PALETTE.warning,
    critical: PALETTE.danger,
    opportunity: PALETTE.ai,
    anomaly: PALETTE.neon,
  };
  const typeLabels = { warning: "ADVERTENCIA", critical: "CRÍTICO", opportunity: "OPORTUNIDAD", anomaly: "ANOMALÍA" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <div style={{ color: PALETTE.neon, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>MOTOR DE INTELIGENCIA NEXUS</div>
        <div style={{ color: PALETTE.tech, fontSize: 28, fontWeight: 800, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>Análisis de IA</div>
        <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 13, marginTop: 4, fontFamily: "'Share Tech Mono', monospace" }}>
          Análisis neuronal actualizado cada 60 segundos · Precisión del modelo: <span style={{ color: PALETTE.ai }}>96.2%</span>
        </div>
      </div>

      {/* Confidence meter */}
      <GlowCard color={PALETTE.neon} style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          {[
            { label: "Precisión Predictiva", val: 94.2, color: PALETTE.ai },
            { label: "Detección de Anomalías", val: 99.1, color: PALETTE.electric },
            { label: "Pronóstico de Demanda", val: 87.6, color: PALETTE.neon },
            { label: "Optimización de Precios", val: 91.4, color: PALETTE.gold },
          ].map((m) => (
            <div key={m.label} style={{ flex: 1, minWidth: 120 }}>
              <div style={{ color: "rgba(248,250,252,0.5)", fontSize: 10, letterSpacing: 1, fontFamily: "'Share Tech Mono', monospace", marginBottom: 8 }}>{m.label}</div>
              <div style={{ color: m.color, fontFamily: "'Bebas Neue', cursive", fontSize: 28, letterSpacing: 2 }}>{m.val}%</div>
              <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, marginTop: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${m.val}%`, background: m.color, borderRadius: 2, boxShadow: `0 0 8px ${m.color}` }} />
              </div>
            </div>
          ))}
        </div>
      </GlowCard>

      {/* Insight cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {AI_INSIGHTS.map((ins) => {
          const color = typeColors[ins.type];
          return (
            <GlowCard key={ins.id} color={color} style={{ padding: 24, display: "flex", gap: 20, alignItems: "flex-start" }}>
              <div style={{ fontSize: 32, flexShrink: 0 }}>{ins.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
                  <div style={{ color, fontSize: 9, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", border: `1px solid ${color}44`, padding: "2px 8px", borderRadius: 4 }}>
                    {typeLabels[ins.type] || ins.type.toUpperCase()}
                  </div>
                  <div style={{ color: PALETTE.tech, fontWeight: 700, fontSize: 15 }}>{ins.title}</div>
                  <div style={{ marginLeft: "auto", color: color, fontFamily: "'Share Tech Mono', monospace", fontSize: 11 }}>
                    {ins.confidence}% de confianza
                  </div>
                </div>
                <div style={{ color: "rgba(248,250,252,0.7)", fontSize: 13, lineHeight: 1.6 }}>{ins.msg}</div>
              </div>
            </GlowCard>
          );
        })}
      </div>
    </div>
  );
}

// ─── ANALYTICS VIEW ───────────────────────────────────────────────────────────
function AnalyticsView({ products }) {
  const cats = [...new Set(products.map(p => p.category))];
  const catData = cats.map(c => ({
    cat: c,
    value: products.filter(p => p.category === c).reduce((s, p) => s + p.stock * p.sellPrice, 0),
    count: products.filter(p => p.category === c).length,
  }));
  const maxVal = Math.max(...catData.map(d => d.value));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <div style={{ color: PALETTE.electric, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>ANALÍTICAS AVANZADAS</div>
        <div style={{ color: PALETTE.tech, fontSize: 28, fontWeight: 800, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>Centro de Análisis</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* By category */}
        <GlowCard style={{ padding: 24 }}>
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 16 }}>VALOR POR CATEGORÍA</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {catData.sort((a, b) => b.value - a.value).map((d, i) => {
              const colors = [PALETTE.electric, PALETTE.neon, PALETTE.ai, PALETTE.gold, PALETTE.warning];
              const c = colors[i % colors.length];
              return (
                <div key={d.cat}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: PALETTE.tech, fontSize: 12 }}>{d.cat}</span>
                    <span style={{ color: c, fontFamily: "'Share Tech Mono', monospace", fontSize: 12, fontWeight: 700 }}>${(d.value / 1000).toFixed(0)}K</span>
                  </div>
                  <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${(d.value / maxVal) * 100}%`,
                      background: `linear-gradient(90deg, ${c}, ${c}66)`,
                      borderRadius: 2, boxShadow: `0 0 8px ${c}44`,
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlowCard>

        {/* Projection */}
        <GlowCard style={{ padding: 24 }}>
          <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 16 }}>PROYECCIÓN DE INGRESOS (6M)</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
            {[...SALES_DATA, { month: "Jul*", sales: 102000 }, { month: "Aug*", sales: 118000 }].map((d, i) => {
              const isPrediction = d.month.includes("*");
              const max = 120000;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{
                    width: "100%",
                    height: `${(d.sales / max) * 110}px`,
                    background: isPrediction
                      ? `repeating-linear-gradient(45deg, ${PALETTE.neon}44, ${PALETTE.neon}44 4px, transparent 4px, transparent 8px)`
                      : `linear-gradient(180deg, ${PALETTE.electric}, ${PALETTE.electric}44)`,
                    borderRadius: "4px 4px 0 0",
                    border: isPrediction ? `1px dashed ${PALETTE.neon}66` : "none",
                    boxShadow: isPrediction ? "none" : `0 0 10px ${PALETTE.electric}44`,
                  }} />
                  <div style={{ color: isPrediction ? PALETTE.neon : "rgba(248,250,252,0.4)", fontSize: 8, fontFamily: "'Share Tech Mono', monospace" }}>{d.month}</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 3, background: PALETTE.electric }} />
              <span style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>Real</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 12, height: 3, borderTop: `2px dashed ${PALETTE.neon}` }} />
              <span style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>Pronóstico IA</span>
            </div>
          </div>
        </GlowCard>
      </div>

      {/* Margin analysis */}
      <GlowCard style={{ padding: 24 }}>
        <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 16 }}>ANÁLISIS DE MÁRGENES — TODOS LOS PRODUCTOS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
          {products.map((p) => {
            const margin = ((p.sellPrice - p.buyPrice) / p.sellPrice * 100).toFixed(0);
            const color = margin > 50 ? PALETTE.ai : margin > 30 ? PALETTE.electric : PALETTE.warning;
            return (
              <div key={p.id} style={{
                padding: 16, background: "rgba(255,255,255,0.02)", borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.06)",
              }}>
                <div style={{ color: PALETTE.tech, fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
                <div style={{ color: color, fontFamily: "'Bebas Neue', cursive", fontSize: 24, letterSpacing: 2 }}>{margin}%</div>
                <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}>
                  ${p.buyPrice.toLocaleString()} → ${p.sellPrice.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </GlowCard>
    </div>
  );
}

// ─── ADMIN VIEW ───────────────────────────────────────────────────────────────
function AdminView() {
  const roles = [
    { name: "Lyra Chen", role: "Super Administrador", avatar: "LC", status: "online", perms: ["Acceso total"] },
    { name: "Marcus Valle", role: "Administrador", avatar: "MV", status: "online", perms: ["Inventario", "Análisis", "Reportes"] },
    { name: "Sora Yamamoto", role: "Supervisor", avatar: "SY", status: "away", perms: ["Ver inventario", "Reportes"] },
    { name: "Alex Rivera", role: "Empleado", avatar: "AR", status: "offline", perms: ["Ver inventario"] },
    { name: "Dana Kim", role: "Auditor", avatar: "DK", status: "online", perms: ["Solo lectura", "Exportar"] },
  ];
  const statusColor = { online: PALETTE.ai, away: PALETTE.warning, offline: "rgba(248,250,252,0.3)" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <div style={{ color: PALETTE.electric, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>CONTROL DE ACCESO</div>
        <div style={{ color: PALETTE.tech, fontSize: 28, fontWeight: 800, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>Panel Administrativo</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {roles.map((u) => (
          <GlowCard key={u.name} style={{ padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, flexShrink: 0,
              background: `linear-gradient(135deg, ${PALETTE.neon}, ${PALETTE.electric})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 800, fontSize: 14, fontFamily: "'Share Tech Mono', monospace",
              position: "relative",
            }}>
              {u.avatar}
              <div style={{
                position: "absolute", bottom: -2, right: -2,
                width: 10, height: 10, borderRadius: "50%",
                background: statusColor[u.status],
                border: "2px solid #050816",
                boxShadow: u.status === "online" ? `0 0 8px ${PALETTE.ai}` : "none",
              }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: PALETTE.tech, fontWeight: 700, fontSize: 13 }}>{u.name}</div>
              <div style={{ color: PALETTE.electric, fontSize: 10, fontFamily: "'Share Tech Mono', monospace", letterSpacing: 1 }}>{u.role.toUpperCase()}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                {u.perms.map((p) => (
                  <span key={p} style={{
                    padding: "2px 6px", borderRadius: 4, fontSize: 9,
                    background: "rgba(0,217,255,0.1)", color: PALETTE.electric,
                    border: "1px solid rgba(0,217,255,0.2)", fontFamily: "'Share Tech Mono', monospace",
                  }}>{p}</span>
                ))}
              </div>
            </div>
          </GlowCard>
        ))}
      </div>

      <GlowCard style={{ padding: 24 }}>
        <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 10, letterSpacing: 2, fontFamily: "'Share Tech Mono', monospace", marginBottom: 16 }}>REGISTRO DE ACTIVIDAD DEL SISTEMA</div>
        {[
          { time: "09:42:18", user: "Lyra Chen", action: "Actualizó precio de PhotonCore GPU", type: "edit" },
          { time: "09:38:01", user: "Marcus Valle", action: "Exportó reporte de inventario Q2", type: "export" },
          { time: "09:21:44", user: "NEXUS IA", action: "Detectó anomalía en stock de BioScan Sensor", type: "ai" },
          { time: "08:59:33", user: "Sora Yamamoto", action: "Consultó alertas de stock crítico", type: "view" },
          { time: "08:45:12", user: "Alex Rivera", action: "Inició sesión desde IP 192.168.1.44", type: "auth" },
        ].map((log, i) => {
          const typeColor = { edit: PALETTE.electric, export: PALETTE.ai, ai: PALETTE.neon, view: "rgba(248,250,252,0.4)", auth: PALETTE.gold }[log.type];
          return (
            <div key={i} style={{
              display: "flex", gap: 16, alignItems: "center", padding: "10px 0",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}>
              <div style={{ color: "rgba(248,250,252,0.3)", fontFamily: "'Share Tech Mono', monospace", fontSize: 11, flexShrink: 0 }}>{log.time}</div>
              <div style={{
                width: 6, height: 6, borderRadius: "50%", background: typeColor, flexShrink: 0,
                boxShadow: `0 0 6px ${typeColor}`,
              }} />
              <div style={{ color: typeColor, fontFamily: "'Share Tech Mono', monospace", fontSize: 12, flexShrink: 0 }}>{log.user}</div>
              <div style={{ color: "rgba(248,250,252,0.6)", fontSize: 12, flex: 1 }}>{log.action}</div>
            </div>
          );
        })}
      </GlowCard>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function InventoryOS() {
  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const handleSave = useCallback((form) => {
    if (editProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editProduct.id ? { ...editProduct, ...form } : p)));
    } else {
      setProducts((prev) => [...prev, { ...form, id: Date.now(), trend: 0 }]);
    }
    setModalOpen(false);
    setEditProduct(null);
  }, [editProduct]);

  const handleDelete = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleEdit = useCallback((p) => {
    setEditProduct(p);
    setModalOpen(true);
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: PALETTE.void, display: "flex",
      fontFamily: "'Share Tech Mono', monospace", position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Share+Tech+Mono&display=swap');
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.2)} }
        @keyframes growBar { from{transform:scaleY(0);transform-origin:bottom} to{transform:scaleY(1)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        ::-webkit-scrollbar-thumb { background: rgba(0,217,255,0.3); border-radius: 2px; }
        input, select, option { color-scheme: dark; }
      `}</style>

      <NeuralBackground />

      {/* Sidebar */}
      <Sidebar active={view} setActive={setView} />

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative", zIndex: 1 }}>
        {/* Top bar */}
        <div style={{
          height: 56, background: "rgba(5,8,22,0.9)", borderBottom: "1px solid rgba(0,217,255,0.1)",
          display: "flex", alignItems: "center", padding: "0 24px", gap: 16,
          backdropFilter: "blur(20px)",
        }}>
          <div style={{ flex: 1 }}>
            <span style={{ color: PALETTE.electric, fontFamily: "'Share Tech Mono', monospace", fontSize: 11, letterSpacing: 2 }}>
              INVENTORYOS ⬡ v4.2.0
            </span>
          </div>
          <div style={{ color: "rgba(248,250,252,0.3)", fontFamily: "'Share Tech Mono', monospace", fontSize: 11 }}>
            {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </div>
          {view === "inventory" && (
            <button
              onClick={() => { setEditProduct(null); setModalOpen(true); }}
              style={{
                background: `linear-gradient(135deg, ${PALETTE.neon}, ${PALETTE.electric})`,
                border: "none", borderRadius: 10, padding: "7px 16px",
                color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: 11, letterSpacing: 1,
                boxShadow: `0 0 20px ${PALETTE.neon}44`,
              }}
            >
              + NUEVO ACTIVO
            </button>
          )}
          <button
            onClick={() => setChatOpen((v) => !v)}
            style={{
              background: chatOpen ? `rgba(138,46,255,0.3)` : `rgba(138,46,255,0.1)`,
              border: `1px solid ${PALETTE.neon}44`, borderRadius: 10, padding: "7px 14px",
              color: PALETTE.neon, cursor: "pointer", fontFamily: "'Share Tech Mono', monospace", fontSize: 11,
              boxShadow: chatOpen ? `0 0 20px ${PALETTE.neon}44` : "none",
              transition: "all 0.3s",
            }}
          >
            ✦ NEXUS AI
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 28, animation: "fadeIn 0.4s ease" }}>
          {view === "dashboard" && <DashboardView products={products} />}
          {view === "inventory" && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ color: PALETTE.electric, fontSize: 10, letterSpacing: 3, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>SISTEMA DE GESTIÓN DE ACTIVOS</div>
                <div style={{ color: PALETTE.tech, fontSize: 28, fontWeight: 800, fontFamily: "'Bebas Neue', cursive", letterSpacing: 2 }}>Control de Inventario</div>
                <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 13, marginTop: 4, fontFamily: "'Share Tech Mono', monospace" }}>
                  {products.length} activos registrados · {products.filter(p => p.status === "active").length} activos
                </div>
              </div>
              <GlowCard style={{ padding: 24 }}>
                <InventoryTable products={products} onEdit={handleEdit} onDelete={handleDelete} />
              </GlowCard>
            </div>
          )}
          {view === "analytics" && <AnalyticsView products={products} />}
          {view === "ai" && <AIInsightsView />}
          {view === "admin" && <AdminView />}
        </div>
      </div>

      {/* Modals */}
      {modalOpen && (
        <ProductModal
          product={editProduct}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
        />
      )}
      {chatOpen && <AIChat onClose={() => setChatOpen(false)} />}
    </div>
  );
}
