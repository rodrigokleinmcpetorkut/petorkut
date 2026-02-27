import { addRecado, listRecados } from "@/lib/kv_store";

export async function GET() {
  const recados = await listRecados(50);
  return Response.json({ ok: true, recados });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { fromNick, toNick, text } = body || {};

  if (!fromNick || !toNick || !text) {
    return Response.json({ ok: false, error: "Campos obrigatórios: fromNick, toNick, text" }, { status: 400 });
  }

  const recado = await addRecado({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    fromNick: String(fromNick).slice(0, 32),
    toNick: String(toNick).slice(0, 32),
    text: String(text).slice(0, 1200),
  });

  return Response.json({ ok: true, recado });
}
