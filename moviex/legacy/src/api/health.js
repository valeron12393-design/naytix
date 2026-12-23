module.exports = (req, res) => {
  res.status(200).json({
    ok: true,
    app: "MOVIEX",
    stage: "telegram-webhook",
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    webhookSecretConfigured: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
    storageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  });
};