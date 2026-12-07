/**
 * Cloudflare Pages Function — POST /api/forma
 *
 * Receives the site's forms ("kontakt" inquiry, "prijava-posao" job application) as JSON
 * { form, data } and e-mails them through Resend (https://resend.com).
 *
 * Settings (Cloudflare → Pages project → Settings → Variables and Secrets):
 *   RESEND_API_KEY  (secret)  API key from Resend
 *   FORM_FROM                 verified sender, e.g. "Mlinpek web <web@mlinpek.ba>"
 *   FORM_TO        (optional) recipient(s) of inquiries, comma separated; default GENERAL_TO
 *   FORM_TO_JOBS   (optional) extra recipient(s) for job-related mail, added to JOBS_TO
 *
 * Routing (client, 7. 12. 2026):
 *   - job applications and contact inquiries of type "Zapošljavanje" (vrsta=posao) → JOBS_TO
 *   - every other inquiry, "Opći upit" included → FORM_TO, or GENERAL_TO when it is not set
 *
 * Without RESEND_API_KEY / FORM_FROM it answers 503 and the form shows an honest error.
 */

interface Env {
  RESEND_API_KEY?: string;
  FORM_FROM?: string;
  FORM_TO?: string;
  FORM_TO_JOBS?: string;
}

const FORMS = new Set(["kontakt", "prijava-posao"]);
/** general inquiries */
const GENERAL_TO = "mlinpek@bih.net.ba";
/** everything about employment */
const JOBS_TO = ["pravna.sluzba@mlinpek.ba", "rusmir.alibegovic@mlinpek.ba"];
const list = (v?: string) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const MAX_BODY = 40_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LABELS: Record<string, string> = {
  vrsta: "Vrsta upita", ime: "Ime i prezime", tvrtka: "Tvrtka", email: "E-mail", telefon: "Telefon", poruka: "Poruka",
  radno_mjesto: "Radno mjesto", datum_prijave: "Datum prijave", ime_prezime: "Ime i prezime", datum_rodjenja: "Datum rođenja",
  adresa: "Adresa", grad: "Grad / Općina", vozacka_dozvola: "Vozačka dozvola", kategorija_vozacke: "Kategorija",
  strucna_sprema: "Stručna sprema", skola: "Škola / fakultet", zvanje: "Zvanje / smjer", godina_zavrsetka: "Godina završetka",
  poslodavac1_naziv: "1. poslodavac", poslodavac1_pozicija: "1. pozicija", poslodavac1_period: "1. period", poslodavac1_zadaci: "1. zadaci",
  poslodavac2_naziv: "2. poslodavac", poslodavac2_pozicija: "2. pozicija", poslodavac2_period: "2. period", poslodavac2_zadaci: "2. zadaci",
  strani_jezici: "Strani jezici", rad_na_racunaru: "Rad na računaru", kursevi: "Kursevi i certifikati", pocetak: "Početak rada",
  ocekivana_plata: "Očekivana neto plata (KM)", izvor: "Saznao/la za oglas", izvor_ostalo: "Ostalo", doprinos_pozicija: "Pozicija za doprinos",
  zasto: "Zašto je pravi kandidat", smjene: "Rad u smjenama", osudjivan: "Osuđivan/a", osudjivan_osnov: "Osnov", saglasnost: "Izjava i saglasnost",
  mjesto: "Mjesto",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false });

  let payload: { form?: unknown; data?: unknown };
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(400, { ok: false });
  }
  const form = typeof payload.form === "string" ? payload.form : "";
  if (!FORMS.has(form) || !payload.data || typeof payload.data !== "object") return json(400, { ok: false });

  const data: Record<string, string> = {};
  for (const [k, v] of Object.entries(payload.data as Record<string, unknown>)) {
    if (typeof v === "string" && k.length < 40) data[k] = v.slice(0, 5000).trim();
  }
  // honeypots (both forms) — pretend success, send nothing
  if (data["bot-field"] || data.bot_field) return json(200, { ok: true });

  const isJob = form === "prijava-posao";
  const aboutJobs = isJob || data.vrsta === "posao";
  const to = [
    ...new Set(
      (aboutJobs ? [...JOBS_TO, ...list(env.FORM_TO_JOBS)] : list(env.FORM_TO).length ? list(env.FORM_TO) : [GENERAL_TO]).map((a) =>
        a.toLowerCase(),
      ),
    ),
  ];
  if (!env.RESEND_API_KEY || !env.FORM_FROM || to.length === 0) return json(503, { ok: false, error: "not_configured" });

  const who = data.ime_prezime || data.ime || "nepoznato";
  const subject = isJob
    ? `Prijava za posao: ${data.radno_mjesto || "—"} — ${who}`
    : `Upit s web stranice (${data.vrsta || "opći upit"}) — ${who}`;
  const lines = Object.entries(data)
    .filter(([k, v]) => v && k !== "bot-field" && k !== "bot_field")
    .map(([k, v]) => `${LABELS[k] ?? k}:\n${v}\n`);
  const text = `${subject}\n${"—".repeat(40)}\n\n${lines.join("\n")}\n—\nPoslano s web stranice Mlinpek.`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.FORM_FROM,
      to,
      subject: subject.slice(0, 200),
      text,
      ...(data.email && EMAIL.test(data.email) ? { reply_to: data.email } : {}),
    }),
  });
  if (!res.ok) return json(502, { ok: false, error: "send_failed" });
  return json(200, { ok: true });
}

export async function onRequest(): Promise<Response> {
  return json(405, { ok: false });
}
