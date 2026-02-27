'use client'

import { useEffect, useState } from "react";

type Msg = {
  id: string;
  fromNick: string;
  toNick: string;
  text: string;
  createdAt?: string;
  read?: boolean;
};

export default function MensagensPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Msg[]>([]);
  const [fromNick, setFromNick] = useState("");
  const [toNick, setToNick] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/mensagens", { cache: "no-store" });
      const data = await res.json();
      if (!data?.ok) throw new Error(data?.error || "Falha ao carregar mensagens");
      setItems(data.mensagens || []);
    } catch (e: any) {
      setErr(e?.message || "Erro ao carregar");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function send() {
    setErr(null);
    setOkMsg(null);
    if (!fromNick.trim() || !toNick.trim() || !text.trim()) {
      setErr("Preencha: de, para e mensagem.");
      return;
    }
    try {
      const res = await fetch("/api/mensagens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromNick, toNick, text }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Falha ao enviar mensagem");
      setText("");
      setOkMsg("Mensagem enviada ✨");
      await refresh();
    } catch (e: any) {
      setErr(e?.message || "Erro ao enviar");
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <h1 style={{ margin: "10px 0 6px", fontSize: 34 }}>Mensagens ✉️</h1>
      <p style={{ opacity: 0.85, marginTop: 0 }}>
        Inbox do PetOrkut (0.1). Leve, rápido e com cara de rede social viva.
      </p>

      <div style={{ display: "grid", gap: 10, padding: 14, borderRadius: 18, border: "1px solid rgba(255,255,255,.16)", background: "rgba(255,255,255,.06)" }}>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
          <input value={fromNick} onChange={(e) => setFromNick(e.target.value)} placeholder="De (seu nick)" style={inputStyle} />
          <input value={toNick} onChange={(e) => setToNick(e.target.value)} placeholder="Para (nick do perfil)" style={inputStyle} />
        </div>

        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva uma mensagem…" style={{ ...inputStyle, minHeight: 110, resize: "vertical" }} />

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={send} style={btnPrimary}>Enviar mensagem ✨</button>
          <button type="button" onClick={refresh} style={btn}>Atualizar</button>
        </div>

        {err && <div style={{ color: "#ffb3c1" }}>⚠ {err}</div>}
        {okMsg && <div style={{ color: "#b8ffcf" }}>✅ {okMsg}</div>}
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
        {loading ? (
          <div style={{ opacity: 0.8 }}>Carregando…</div>
        ) : items.length === 0 ? (
          <div style={{ opacity: 0.8 }}>Ainda não há mensagens. Envie a primeira 😄</div>
        ) : (
          items.map((m) => (
            <div key={m.id} style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <div><b>{m.fromNick}</b> → <b>{m.toNick}</b></div>
                <div style={{ opacity: 0.75, fontSize: 12 }}>{m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}</div>
              </div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{m.text}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 12px",
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,.18)",
  background: "rgba(0,0,0,.35)",
  color: "white",
  outline: "none",
};

const btn: React.CSSProperties = {
  padding: "11px 14px",
  borderRadius: 999,
  border: "1px solid rgba(255,255,255,.18)",
  background: "rgba(255,255,255,.08)",
  color: "white",
  cursor: "pointer",
};

const btnPrimary: React.CSSProperties = {
  ...btn,
  border: "none",
  color: "#0b0516",
  fontWeight: 900,
  background: "linear-gradient(90deg,#ff2bd6,#39f5ff,#ffe94b)",
};

const card: React.CSSProperties = {
  padding: 14,
  borderRadius: 18,
  border: "1px solid rgba(255,255,255,.14)",
  background: "rgba(0,0,0,.28)",
};
