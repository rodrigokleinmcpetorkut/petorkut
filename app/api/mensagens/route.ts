import { addMensagem, listMensagens } from "@/lib/kv_store";

export async function GET() {
  const mensagens = await listMensagens(50);
  return Response.json({ ok: true, mensagens });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { fromNick, toNick, text } = body || {};

  if (!fromNick || !toNick || !text) {
    return Response.json({ ok: false, error: "Campos obrigatórios: fromNick, toNick, text" }, { status: 400 });
  }

  const msg = await addMensagem({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    fromNick: String(fromNick).slice(0, 32),
    toNick: String(toNick).slice(0, 32),
    text: String(text).slice(0, 2000),
    read: false,
  });

  return Response.json({ ok: true, mensagem: msg });
}
