export interface MailConfig {
  BREVO_API_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}
export function configured(env: MailConfig) {
  return !!(env.EMAIL_FROM && (env.BREVO_API_KEY || env.RESEND_API_KEY));
}
type Reserve = (key: string, max: number, expires: number) => Promise<unknown>;
export async function sendReport(
  env: MailConfig,
  id: string,
  email: string,
  reserve: Reserve,
  reportFailure: (reason: string) => void = () => {},
) {
  if (!configured(env)) return false;
  const now = Math.floor(Date.now() / 1000),
    day = Math.floor(now / 86400);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(email.trim().toLowerCase()),
  );
  const key = new Uint32Array(digest).join("-");
  const expiry = (day + 1) * 86400;
  if (
    !(await reserve("recipient/" + day + "/" + key, 3, expiry)) ||
    !(await reserve("mail/" + day, 90, expiry))
  )
    return false;
  const url = "https://tokenlane.tokenlane.workers.dev/r/" + id;
  const subject = "Your Tokenlane savings report";
  const text =
    "Here is the LLM cost comparison you requested.\n\nOpen your report at " +
    url +
    "\n\nAnyone with this link can view your workload and savings. Your contact details stay private.\n\nIf you did not request this email, you can ignore it.";
  const html =
    '<div style="font:16px/1.6 Arial,sans-serif;color:#162339;max-width:540px;margin:auto;padding:24px"><strong style="color:#bd421b">Tokenlane</strong><h1 style="font-size:26px">Your savings report</h1><p>Review your monthly costs, compare models and see how much each change could save.</p><p><a style="display:inline-block;background:#bd421b;color:white;padding:12px 20px;border-radius:8px;text-decoration:none" href="' +
    url +
    '">Open report</a></p><p>Anyone with this link can see the workload and savings. Your contact details stay private.</p><small>If you didn’t request this report, you can ignore this email.</small></div>';
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };
  if (env.BREVO_API_KEY) headers["api-key"] = env.BREVO_API_KEY;
  else headers.Authorization = "Bearer " + env.RESEND_API_KEY;
  try {
    const r = await fetch(
      env.BREVO_API_KEY
        ? "https://api.brevo.com/v3/smtp/email"
        : "https://api.resend.com/emails",
      {
        method: "POST",
        headers,
        // Workers supports manual redirects. A 3xx is rejected by the response check below.
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify(
          env.BREVO_API_KEY
            ? {
                sender: { name: "Tokenlane", email: env.EMAIL_FROM },
                to: [{ email }],
                subject,
                textContent: text,
                htmlContent: html,
              }
            : { from: env.EMAIL_FROM, to: [email], subject, text, html },
        ),
      },
    );
    if (!r.ok) {
      const failure = (await r.json().catch(() => null)) as {
        code?: string;
        message?: string;
      } | null;
      const code =
        [
          "unauthorized",
          "permission_denied",
          "invalid_parameter",
          "missing_parameter",
          "not_enough_credits",
          "access_denied",
          "forbidden",
          "authentication_error",
          "invalid_credentials",
          "not_acceptable",
          "account_under_validation",
          "account_suspended",
          "invalid_request",
        ].find((c) => c === failure?.code) ?? "other";
      const category =
        [
          "unrecognised IP",
          "IP address",
          "not found",
          "activation",
          "not activated",
          "not active",
          "not enabled",
          "suspended",
          "permission",
          "scope",
          "sender",
          "authoriz",
          "account",
          "API key",
        ].find((c) =>
          failure?.message?.toLowerCase().includes(c.toLowerCase()),
        ) ?? "unknown";
      reportFailure([r.status, code, category].join("-"));
      return false;
    }
    const ack = (await r.json()) as { messageId?: string; id?: string };
    const accepted = !!(env.BREVO_API_KEY ? ack.messageId : ack.id);
    if (!accepted) reportFailure("unexpected-response");
    return accepted;
  } catch (error) {
    reportFailure(
      error instanceof Error && error.name === "TimeoutError"
        ? "timeout"
        : "transport",
    );
    return false;
  }
}
