// Edge Function: recebe a solicitação de abertura em domingos/feriados e a envia por e-mail ao sindicato.
// Nada é gravado em banco: o e-mail é o registro. A função só responde "ok" se o e-mail foi aceito pelo provedor.
//
// Deploy:   supabase functions deploy holiday-request --no-verify-jwt
// Secrets:  supabase secrets set RESEND_API_KEY=... NOTIFY_EMAIL=destino@exemplo.com
//           (opcionais) MAIL_FROM="Sindilojas Santa Cruz <avisos@seudominio.com.br>"  ALLOWED_ORIGIN=https://seusite.com.br

const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
});

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export interface Solicitacao {
  company_name: string;
  responsible_name: string;
  phone: string;
  email: string;
  request_type: "domingo" | "feriado";
  desired_date: string; // yyyy-mm-dd
  notes: string;
}

/** Valida e normaliza o corpo recebido. Retorna null se algo estiver inválido. */
export function parse(b: Record<string, unknown>): Solicitacao | null {
  const d = {
    company_name: str(b.company_name, 200),
    responsible_name: str(b.responsible_name, 200),
    phone: str(b.phone, 30).replace(/\D/g, ""),
    email: str(b.email, 200),
    request_type: str(b.request_type, 10),
    desired_date: str(b.desired_date, 10),
    notes: str(b.notes, 1000),
  };
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(d.desired_date) && !Number.isNaN(Date.parse(d.desired_date + "T00:00:00Z"));
  if (
    d.company_name.length < 2 ||
    d.responsible_name.length < 2 ||
    ![10, 11].includes(d.phone.length) ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email) ||
    !["domingo", "feriado"].includes(d.request_type) ||
    !dateOk
  ) return null;
  return d as Solicitacao;
}

const fmtPhone = (p: string) =>
  p.length === 11 ? `(${p.slice(0, 2)}) ${p.slice(2, 7)}-${p.slice(7)}` : `(${p.slice(0, 2)}) ${p.slice(2, 6)}-${p.slice(6)}`;

/** Monta o assunto, o HTML (com os dados principais em destaque) e a versão em texto. */
export function buildEmail(d: Solicitacao) {
  const [y, m, day] = d.desired_date.split("-");
  const data = `${day}/${m}/${y}`;
  const semana = new Date(d.desired_date + "T12:00:00Z").toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" });
  const tipo = d.request_type === "domingo" ? "Domingo" : "Feriado";
  const phone = fmtPhone(d.phone);

  const row = (k: string, v: string) =>
    `<tr><td style="padding:10px 16px;border-top:1px solid #e3e6ee;color:#5b6173;font-size:13px;width:130px">${k}</td>` +
    `<td style="padding:10px 16px;border-top:1px solid #e3e6ee;color:#1d2240;font-size:15px">${v}</td></tr>`;

  const html = `<!doctype html><html><body style="margin:0;background:#f0eee8;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #d9dce6">
  <tr><td style="background:#1d2240;color:#ffffff;padding:18px 24px;font-size:12px;letter-spacing:2px;text-transform:uppercase">
    Sindilojas Santa Cruz do Capibaribe &nbsp;·&nbsp; Nova solicitação
  </td></tr>
  <tr><td style="padding:28px 24px 8px">
    <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#3d7ab9;font-weight:bold">Pedido de abertura em ${tipo.toLowerCase()}</div>
    <div style="font-size:26px;line-height:1.2;font-weight:bold;color:#1d2240;margin-top:8px">${esc(d.company_name)}</div>
  </td></tr>
  <tr><td style="padding:16px 24px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff7e0;border:2px solid #e8a628">
      <tr>
        <td style="padding:16px 20px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#7a5200;font-weight:bold">${tipo}</td>
        <td align="right" style="padding:16px 20px;font-size:28px;font-weight:bold;color:#1d2240">${data}
          <div style="font-size:13px;font-weight:normal;color:#5b6173;text-transform:capitalize">${esc(semana)}</div></td>
      </tr>
    </table>
  </td></tr>
  <tr><td style="padding:0 24px 24px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #e3e6ee">
      ${row("Responsável", esc(d.responsible_name))}
      ${row("Telefone", `<a href="tel:+55${d.phone}" style="color:#1d2240">${phone}</a>`)}
      ${row("E-mail", `<a href="mailto:${esc(d.email)}" style="color:#1d2240">${esc(d.email)}</a>`)}
      ${row("Observações", d.notes ? esc(d.notes).replace(/\n/g, "<br>") : "—")}
    </table>
  </td></tr>
  <tr><td style="background:#f6f5f1;padding:14px 24px;font-size:12px;color:#7b8092">
    Enviado pelo formulário do site. Responder a este e-mail responde diretamente à empresa.
  </td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `Nova solicitação de abertura em ${tipo.toLowerCase()}`,
    `Empresa: ${d.company_name}`,
    `${tipo}: ${data} (${semana})`,
    `Responsável: ${d.responsible_name}`,
    `Telefone: ${phone}`,
    `E-mail: ${d.email}`,
    `Observações: ${d.notes || "—"}`,
  ].join("\n");

  const subject = `Solicitação de ${tipo.toLowerCase()} (${data}) – ${d.company_name}`.replace(/\s+/g, " ").slice(0, 200);
  return { subject, html, text };
}

export async function handle(req: Request, env: (k: string) => string | undefined): Promise<Response> {
  const origin = env("ALLOWED_ORIGIN") || "*";
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });

  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }

  // Isca anti-robô: robôs preenchem o campo oculto. Responde "ok" sem enviar nada.
  if (str(body.website, 50)) return json({ ok: true });

  const data = parse(body);
  if (!data) return json({ ok: false, error: "invalid_data" }, 400);

  const apiKey = env("RESEND_API_KEY");
  const to = (env("NOTIFY_EMAIL") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!apiKey || to.length === 0) {
    console.error("RESEND_API_KEY ou NOTIFY_EMAIL não configurados");
    return json({ ok: false, error: "not_configured" }, 500);
  }

  const { subject, html, text } = buildEmail(data);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env("MAIL_FROM") ?? "Sindilojas Santa Cruz <onboarding@resend.dev>",
        to,
        reply_to: data.email,
        subject,
        html,
        text,
      }),
    });
    if (!r.ok) {
      console.error("resend", r.status, await r.text());
      return json({ ok: false, error: "email_failed" }, 502);
    }
  } catch (e) {
    console.error("resend", e);
    return json({ ok: false, error: "email_failed" }, 502);
  }
  return json({ ok: true });
}

// deno-lint-ignore no-explicit-any
const D = (globalThis as any).Deno;
if (D?.serve) D.serve((req: Request) => handle(req, (k) => D.env.get(k)));
