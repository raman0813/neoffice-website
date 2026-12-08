// Receives the website's contact/demo forms.
// Set ONE of these in Vercel > Settings > Environment Variables:
//   FORM_WEBHOOK_URL  - any webhook (Zapier, Make, HubSpot, Google Apps Script...) that should get each lead
//   RESEND_API_KEY - email each lead via resend.com. It goes to LEAD_EMAIL_TO, or raman@neoffice.ai if that is not set.
// Simple per-server spam limits: 5 enquiries per 10 minutes from one address.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== "object") return Response.json({ ok: false }, { status: 400 });
  // Spam trap filled in, or the form was submitted within 2 seconds: pretend it worked, send nothing.
  if (data.company_website || (typeof data.secs === "number" && data.secs < 2)) return Response.json({ ok: true });
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (tooMany(ip)) return Response.json({ ok: false, error: "too many requests" }, { status: 429 });
  delete data.secs;
  const lines = Object.entries(data).filter(([k, v]) => k !== "company_website" && k !== "secs" && String(v).trim() !== "" && !/^what do you want to solve/i.test(String(v))).map(([k, v]) => `${k}: ${String(v).slice(0, 2000)}`).join("\n");
  try {
    if (process.env.FORM_WEBHOOK_URL) {
      const r = await fetch(process.env.FORM_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(`webhook ${r.status}`);
    } else if (process.env.RESEND_API_KEY) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.LEAD_EMAIL_FROM || "NeOffice website <onboarding@resend.dev>", to: (process.env.LEAD_EMAIL_TO || "raman@neoffice.ai").split(",").map((x) => x.trim()), subject: `New website enquiry: ${data.form || "form"}`, text: lines }),
      });
      if (!r.ok) throw new Error(`resend ${r.status}`);
    } else {
      console.warn("Lead received but no FORM_WEBHOOK_URL or RESEND_API_KEY is set:\n" + lines);
      return Response.json({ ok: false, error: "not configured" }, { status: 503 });
    }
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Lead delivery failed", e, lines);
    return Response.json({ ok: false }, { status: 502 });
  }
}
