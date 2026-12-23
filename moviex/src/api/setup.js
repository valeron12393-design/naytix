module.exports = async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ ok: false });
  const expected = process.env.MOVIEX_SETUP_KEY;
  const supplied = typeof req.query?.key === "string" ? req.query.key : "";
  if (!expected || supplied !== expected) return res.status(404).json({ ok: false });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !secret) return res.status(503).json({ ok: false, error: "Telegram configuration incomplete" });
  const webhookUrl = "https://moviex-valeron5.vercel.app/api/telegram/webhook";
  try {
    const response = await fetch("https://api.telegram.org/bot" + token + "/setWebhook", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: secret, allowed_updates: ["message", "callback_query"], drop_pending_updates: false })
    });
    const data = await response.json();
    if (!response.ok || !data.ok) return res.status(502).json({ ok: false, telegram: data.description || "Telegram API error" });
    const infoResponse = await fetch("https://api.telegram.org/bot" + token + "/getWebhookInfo");
    const info = await infoResponse.json();
    return res.status(200).json({ ok: true, configured: true, webhook: info?.result?.url || webhookUrl, pendingUpdates: info?.result?.pending_update_count ?? null, lastError: info?.result?.last_error_message || null });
  } catch (error) {
    return res.status(502).json({ ok: false, error: "Telegram API request failed" });
  }
};