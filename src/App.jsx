import { useState, useEffect, useCallback } from "react";

const TOKEN = "bdZ7HXJRFaD6TUtuPYeHd1";
const BASE_URL = "https://brapi.dev/api";

const TICKERS_CONFIG = [
  { ticker: "ITUB4",  nome: "Itaú Unibanco",   setor: "Banco",      frequencia: "Mensal",     meses: [1,2,3,4,5,6,7,8,9,10,11,12], cor: "#F97316", dy: 7.1,  pvp: 1.8 },
  { ticker: "SANB11", nome: "Santander",        setor: "Banco",      frequencia: "Trimestral", meses: [2,5,8,11],                    cor: "#EF4444", dy: 8.45, pvp: 1.2 },
  { ticker: "BBSE3",  nome: "BB Seguridade",    setor: "Seguradora", frequencia: "Semestral",  meses: [3,9],                         cor: "#FACC15", dy: 12.99,pvp: 3.1 },
  { ticker: "TAEE11", nome: "Taesa",            setor: "Energia",    frequencia: "Semestral",  meses: [5,11],                        cor: "#22C55E", dy: 8.34, pvp: 1.4 },
  { ticker: "CMIG4",  nome: "Cemig",            setor: "Energia",    frequencia: "Semestral",  meses: [6,12],                        cor: "#06B6D4", dy: 8.1,  pvp: 1.1 },
  { ticker: "VIVT3",  nome: "Vivo / Telefônica",setor: "Telecom",    frequencia: "Semestral",  meses: [4,10],                        cor: "#A855F7", dy: 6.8,  pvp: 2.1 },
  { ticker: "BBAS3",  nome: "Banco do Brasil",  setor: "Banco",      frequencia: "Trimestral", meses: [3,6,9,12],                    cor: "#3B82F6", dy: 4.46, pvp: 0.8 },
];

const MESES_LABEL = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const MES_ATUAL = new Date().getMonth() + 1;

function barsiStatus(dy, pvp) {
  const dyOk  = dy >= 6;
  const pvpOk = pvp < 1.5;
  if (dyOk && pvpOk)  return { icon: "✅", label: "Comprar",  cor: "#22c55e", bg: "rgba(34,197,94,0.1)",  border: "rgba(34,197,94,0.25)"  };
  if (dyOk && !pvpOk) return { icon: "⚠️", label: "Yield OK", cor: "#eab308", bg: "rgba(234,179,8,0.1)", border: "rgba(234,179,8,0.25)"  };
  return               { icon: "❌", label: "Aguardar", cor: "#ef4444", bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)"   };
}

function fmt(val)    { if (val == null || isNaN(val)) return "—"; return `R$ ${Number(val).toFixed(2)}`; }
function fmtPct(val) { if (val == null || isNaN(val)) return "—"; return `${Number(val).toFixed(2)}%`;  }

function Spinner() {
  return (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", height:60 }}>
      <div style={{ width:28, height:28, borderRadius:"50%", border:"3px solid rgba(255,255,255,0.08)", borderTopColor:"#F97316", animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}

function StockCard({ config, price, chg, high52, low52, volume, loading, onClick, selecionado }) {
  const status = barsiStatus(config.dy, config.pvp);
  const isSel  = selecionado === config.ticker;

  return (
    <div onClick={onClick} style={{
      background: isSel ? status.bg : "rgba(255,255,255,0.03)",
      border: `1px solid ${isSel ? status.border : "rgba(255,255,255,0.07)"}`,
      borderRadius: 14, padding: "18px 16px", cursor: "pointer",
      transition: "all 0.2s",
      transform: isSel ? "translateY(-3px)" : "none",
      boxShadow: isSel ? `0 8px 24px ${status.cor}18` : "none",
    }}>
      {/* Topo */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
        <div>
          <div style={{ fontFamily:"monospace", fontSize:"0.8rem", fontWeight:700, color:config.cor, letterSpacing:"0.05em" }}>{config.ticker}</div>
          <div style={{ fontSize:"0.78rem", color:"#94a3b8", marginTop:2 }}>{config.nome}</div>
        </div>
        <div style={{ padding:"3px 8px", borderRadius:20, fontSize:"0.68rem", fontWeight:600, background:status.bg, color:status.cor, border:`1px solid ${status.border}` }}>
          {status.icon} {status.label}
        </div>
      </div>

      {/* Preço ao vivo */}
      <div style={{ marginBottom:12 }}>
        {loading ? <Spinner /> : (
          <>
            <div style={{ fontSize:"1.6rem", fontWeight:700, color:"#f1f5f9", lineHeight:1 }}>{fmt(price)}</div>
            {chg != null && (
              <div style={{ fontSize:"0.72rem", marginTop:4, color: chg >= 0 ? "#22c55e" : "#ef4444" }}>
                {chg >= 0 ? "▲" : "▼"} {Math.abs(chg).toFixed(2)}% hoje
              </div>
            )}
          </>
        )}
      </div>

      {/* Indicadores */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
        {[
          { label:"DY 12m",  value: fmtPct(config.dy),  cor: config.dy  >= 6   ? "#22c55e" : "#ef4444" },
          { label:"P/VP",    value: config.pvp.toFixed(2), cor: config.pvp < 1.5 ? "#22c55e" : "#eab308" },
          { label:"Freq.",   value: config.frequencia,  cor: "#cbd5e1" },
          { label:"Setor",   value: config.setor,       cor: "#cbd5e1" },
        ].map(item => (
          <div key={item.label} style={{ background:"rgba(255,255,255,0.04)", borderRadius:8, padding:"8px 10px" }}>
            <div style={{ fontSize:"0.6rem", color:"#64748b", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:3 }}>{item.label}</div>
            <div style={{ fontSize:"0.85rem", fontWeight:600, color:item.cor }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* Barra de meses */}
      <div style={{ marginTop:12, display:"flex", gap:3 }}>
        {MESES_LABEL.map((m, i) => {
          const paga  = config.meses.includes(i + 1);
          const atual = i + 1 === MES_ATUAL;
          return (
            <div key={m} title={paga ? `Paga em ${m}` : ""} style={{
              flex:1, height:4, borderRadius:2,
              background: paga ? (atual ? config.cor : `${config.cor}70`) : "rgba(255,255,255,0.07)",
              outline: atual ? `1px solid ${config.cor}` : "none", outlineOffset:1,
            }} />
          );
        })}
      </div>
      <div style={{ fontSize:"0.6rem", color:"#374151", marginTop:4 }}>Meses de pagamento histórico</div>
    </div>
  );
}

export default function App() {
  const [quotes, setQuotes]           = useState({});
  const [loading, setLoading]         = useState(true);
  const [erro, setErro]               = useState(null);
  const [updatedAt, setUpdatedAt]     = useState(null);
  const [selecionado, setSelecionado] = useState(null);
  const [aba, setAba]                 = useState("painel");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const map = {};
      await Promise.all(
        TICKERS_CONFIG.map(async ({ ticker }) => {
          const res  = await fetch(`${BASE_URL}/quote/${ticker}?token=${TOKEN}`);
          if (!res.ok) throw new Error(`HTTP ${res.status} em ${ticker}`);
          const json = await res.json();
          if (json.results?.[0]) map[ticker] = json.results[0];
        })
      );
      setQuotes(map);
      setUpdatedAt(new Date());
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const alertas       = TICKERS_CONFIG.filter(c => c.dy >= 6 && c.pvp < 1.5);
  const pagandoMes    = TICKERS_CONFIG.filter(c => c.meses.includes(MES_ATUAL));
  const stockSel      = TICKERS_CONFIG.find(c => c.ticker === selecionado);
  const dataSel       = quotes[selecionado];

  return (
    <div style={{ fontFamily:"'Georgia', serif", background:"#080d18", minHeight:"100vh", color:"#e2e8f0", padding:"28px 20px" }}>

      {/* Header */}
      <div style={{ maxWidth:1100, margin:"0 auto 28px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
          <div>
            <div style={{ fontSize:"0.65rem", letterSpacing:"0.3em", color:"#475569", textTransform:"uppercase", marginBottom:4 }}>Método Barsi · Monitor de Oportunidades</div>
            <h1 style={{ margin:0, fontSize:"1.8rem", fontWeight:400, color:"#f1f5f9", letterSpacing:"-0.02em" }}>Barsi Monitor</h1>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
            {updatedAt && <span style={{ fontSize:"0.68rem", color:"#374151" }}>Atualizado {updatedAt.toLocaleTimeString("pt-BR")}</span>}
            <button onClick={fetchData} disabled={loading} style={{
              background:"rgba(249,115,22,0.12)", border:"1px solid rgba(249,115,22,0.3)",
              color:"#f97316", borderRadius:8, padding:"6px 14px", cursor:"pointer",
              fontSize:"0.75rem", fontFamily:"inherit", opacity: loading ? 0.5 : 1,
            }}>
              {loading ? "Atualizando…" : "↻ Atualizar"}
            </button>
          </div>
        </div>

        <div style={{ display:"flex", gap:10, marginTop:16, flexWrap:"wrap" }}>
          {[
            { label:`${alertas.length} prontas para aporte`,  cor:"#22c55e", bg:"rgba(34,197,94,0.08)",  border:"rgba(34,197,94,0.2)"  },
            { label:`${pagandoMes.length} pagando este mês`,  cor:"#f97316", bg:"rgba(249,115,22,0.08)", border:"rgba(249,115,22,0.2)" },
            { label:`${TICKERS_CONFIG.length} ações monitoradas`, cor:"#64748b", bg:"rgba(255,255,255,0.04)", border:"rgba(255,255,255,0.08)" },
          ].map(c => (
            <div key={c.label} style={{ padding:"4px 12px", borderRadius:20, fontSize:"0.72rem", fontWeight:600, color:c.cor, background:c.bg, border:`1px solid ${c.border}` }}>
              {c.label}
            </div>
          ))}
        </div>
      </div>

      {/* Abas */}
      <div style={{ maxWidth:1100, margin:"0 auto 24px", display:"flex", gap:4, borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
        {[["painel","📊 Painel"],["calendario","📅 Calendário"],["alertas","🔔 Alertas"]].map(([id, label]) => (
          <button key={id} onClick={() => setAba(id)} style={{
            background:"none", border:"none",
            color: aba===id ? "#f97316" : "#475569",
            fontSize:"0.8rem", padding:"8px 16px", cursor:"pointer", fontFamily:"inherit",
            borderBottom: aba===id ? "2px solid #f97316" : "2px solid transparent",
            marginBottom:"-1px", transition:"all 0.15s",
          }}>{label}</button>
        ))}
      </div>

      {erro && (
        <div style={{ maxWidth:1100, margin:"0 auto 20px", padding:"12px 16px", background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:10, color:"#fca5a5", fontSize:"0.8rem" }}>
          ⚠️ Erro ao buscar dados: {erro}
        </div>
      )}

      {/* ── PAINEL ── */}
      {aba === "painel" && (
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(220px, 1fr))", gap:14 }}>
            {TICKERS_CONFIG.map(cfg => {
              const d = quotes[cfg.ticker];
              return (
                <StockCard
                  key={cfg.ticker}
                  config={cfg}
                  price={d?.regularMarketPrice}
                  chg={d?.regularMarketChangePercent}
                  high52={d?.fiftyTwoWeekHigh}
                  low52={d?.fiftyTwoWeekLow}
                  volume={d?.regularMarketVolume}
                  loading={loading && !d}
                  selecionado={selecionado}
                  onClick={() => setSelecionado(selecionado === cfg.ticker ? null : cfg.ticker)}
                />
              );
            })}
          </div>

          {stockSel && dataSel && (
            <div style={{ marginTop:20, padding:"18px 20px", background:"rgba(255,255,255,0.03)", border:`1px solid ${stockSel.cor}30`, borderRadius:12, display:"flex", gap:16, alignItems:"flex-start", flexWrap:"wrap" }}>
              <div style={{ fontFamily:"monospace", color:stockSel.cor, fontWeight:700, fontSize:"1rem", minWidth:70 }}>{stockSel.ticker}</div>
              <div style={{ flex:1 }}>
                <div style={{ color:"#cbd5e1", fontSize:"0.85rem", marginBottom:6 }}>{dataSel.longName || dataSel.shortName}</div>
                <div style={{ display:"flex", gap:20, flexWrap:"wrap", fontSize:"0.75rem", color:"#64748b" }}>
                  <span>Máx. 52s: <strong style={{color:"#94a3b8"}}>{fmt(dataSel.fiftyTwoWeekHigh)}</strong></span>
                  <span>Mín. 52s: <strong style={{color:"#94a3b8"}}>{fmt(dataSel.fiftyTwoWeekLow)}</strong></span>
                  <span>Volume: <strong style={{color:"#94a3b8"}}>{dataSel.regularMarketVolume?.toLocaleString("pt-BR") ?? "—"}</strong></span>
                  <span>P/L: <strong style={{color:"#94a3b8"}}>{dataSel.priceEarnings?.toFixed(2) ?? "—"}</strong></span>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop:20, padding:"14px 16px", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:10, display:"flex", gap:20, flexWrap:"wrap" }}>
            <div style={{ fontSize:"0.7rem", color:"#475569", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.08em", alignSelf:"center" }}>Critérios Barsi:</div>
            {[
              { label:"DY ≥ 6%", desc:"Dividend Yield mínimo" },
              { label:"P/VP < 1,5", desc:"Próximo ao valor patrimonial" },
              { label:"Setor perene", desc:"Banco, energia, telecom, seguro" },
              { label:"Nunca vender", desc:"Reinvestir dividendos" },
            ].map(c => (
              <div key={c.label} style={{ fontSize:"0.72rem" }}>
                <span style={{ color:"#f97316", fontWeight:600 }}>{c.label}</span>
                <span style={{ color:"#374151" }}> · {c.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CALENDÁRIO ── */}
      {aba === "calendario" && (
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(6, 1fr)", gap:10 }}>
            {MESES_LABEL.map((mes, idx) => {
              const mesNum   = idx + 1;
              const pagadoras = TICKERS_CONFIG.filter(c => c.meses.includes(mesNum));
              const isAtual  = mesNum === MES_ATUAL;
              return (
                <div key={mes} style={{
                  background: isAtual ? "rgba(249,115,22,0.06)" : pagadoras.length > 0 ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.01)",
                  border: `1px solid ${isAtual ? "rgba(249,115,22,0.3)" : pagadoras.length > 0 ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)"}`,
                  borderRadius:12, padding:"14px 12px", minHeight:160,
                }}>
                  <div style={{ fontSize:"0.7rem", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:10, color: isAtual ? "#f97316" : pagadoras.length > 0 ? "#e2e8f0" : "#1f2937" }}>
                    {isAtual ? `→ ${mes}` : mes}
                  </div>
                  {pagadoras.map(cfg => (
                    <div key={cfg.ticker} style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
                      <div style={{ width:7, height:7, borderRadius:"50%", background:cfg.cor, flexShrink:0 }} />
                      <div>
                        <div style={{ fontSize:"0.68rem", fontFamily:"monospace", color:cfg.cor, fontWeight:700 }}>{cfg.ticker}</div>
                        <div style={{ fontSize:"0.58rem", color:"#475569" }}>DY {cfg.dy}%</div>
                      </div>
                    </div>
                  ))}
                  {pagadoras.length === 0 && <div style={{ fontSize:"0.62rem", color:"#1e293b" }}>sem pagamentos</div>}
                  {pagadoras.length > 0 && (
                    <div style={{ marginTop:8, paddingTop:8, borderTop:"1px solid rgba(255,255,255,0.05)", fontSize:"0.6rem", color:"#334155" }}>
                      {pagadoras.length} pagadora{pagadoras.length > 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop:16, padding:"12px 16px", background:"rgba(234,179,8,0.05)", border:"1px solid rgba(234,179,8,0.12)", borderRadius:10, fontSize:"0.72rem", color:"#78716c", lineHeight:1.6 }}>
            📌 DY e P/VP são referências históricas (jun/2026). Cotações são ao vivo via brapi.dev. Datas exatas de pagamento variam a cada ano.
          </div>
        </div>
      )}

      {/* ── ALERTAS ── */}
      {aba === "alertas" && (
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ marginBottom:20 }}>
            <h2 style={{ margin:"0 0 4px", fontSize:"1rem", fontWeight:400, color:"#94a3b8" }}>Oportunidades de aporte agora</h2>
            <p style={{ margin:0, fontSize:"0.75rem", color:"#374151" }}>Ações com DY ≥ 6% e P/VP &lt; 1,5 simultaneamente.</p>
          </div>

          {alertas.length === 0 ? (
            <div style={{ padding:"32px", textAlign:"center", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:12, color:"#374151", fontSize:"0.85rem" }}>
              Nenhuma ação atende todos os critérios no momento.
            </div>
          ) : alertas.map(cfg => {
            const d = quotes[cfg.ticker];
            return (
              <div key={cfg.ticker} style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap", padding:"16px 20px", marginBottom:10, background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.2)", borderRadius:12 }}>
                <div style={{ width:44, height:44, borderRadius:"50%", background:`${cfg.cor}20`, border:`2px solid ${cfg.cor}60`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"monospace", fontSize:"0.65rem", color:cfg.cor, fontWeight:700, flexShrink:0 }}>
                  {cfg.ticker.slice(0,4)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:"monospace", color:cfg.cor, fontWeight:700 }}>{cfg.ticker}</div>
                  <div style={{ fontSize:"0.78rem", color:"#94a3b8" }}>{cfg.nome} · {cfg.setor}</div>
                </div>
                <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
                  {[
                    { label:"DY",     value: fmtPct(cfg.dy)        },
                    { label:"P/VP",   value: cfg.pvp.toFixed(2)    },
                    { label:"Cotação",value: fmt(d?.regularMarketPrice) },
                  ].map(item => (
                    <div key={item.label} style={{ textAlign:"center" }}>
                      <div style={{ fontSize:"1.1rem", fontWeight:700, color:"#22c55e" }}>{item.value}</div>
                      <div style={{ fontSize:"0.6rem", color:"#475569" }}>{item.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding:"6px 14px", borderRadius:20, fontSize:"0.72rem", fontWeight:600, background:"rgba(34,197,94,0.15)", color:"#22c55e", border:"1px solid rgba(34,197,94,0.3)" }}>
                  ✅ Aporte indicado
                </div>
              </div>
            );
          })}

          <div style={{ marginTop:28 }}>
            <h3 style={{ margin:"0 0 12px", fontSize:"0.8rem", fontWeight:400, color:"#374151", textTransform:"uppercase", letterSpacing:"0.08em" }}>Em monitoramento</h3>
            {TICKERS_CONFIG.filter(c => !alertas.find(a => a.ticker === c.ticker)).map(cfg => {
              const motivo = cfg.dy < 6 ? `DY ${cfg.dy}% < 6%` : `P/VP ${cfg.pvp} alto`;
              return (
                <div key={cfg.ticker} style={{ display:"flex", alignItems:"center", gap:14, flexWrap:"wrap", padding:"12px 16px", marginBottom:8, background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.05)", borderRadius:10, opacity:0.7 }}>
                  <div style={{ fontFamily:"monospace", color:cfg.cor, fontWeight:700, fontSize:"0.8rem", minWidth:60 }}>{cfg.ticker}</div>
                  <div style={{ flex:1, fontSize:"0.75rem", color:"#64748b" }}>{cfg.nome}</div>
                  <div style={{ fontSize:"0.7rem", color:"#ef4444" }}>⏳ {motivo}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ maxWidth:1100, margin:"32px auto 0", paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.05)", display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
        <span style={{ fontSize:"0.65rem", color:"#1e293b" }}>Cotações ao vivo: brapi.dev · DY e P/VP: referência jun/2026</span>
        <span style={{ fontSize:"0.65rem", color:"#1e293b" }}>⚠️ Não é recomendação de investimento</span>
      </div>
    </div>
  );
}