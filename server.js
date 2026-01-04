import express from "express";
import helmet from "helmet";
import cors from "cors";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "200kb" }));

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID || "@DFXEngAuditPro";

if (!BOT_TOKEN) {
  console.error("BOT_TOKEN is missing");
}

function esc(s = "") {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

app.get("/health", (_, res) => res.json({ ok: true }));

app.post("/lead", async (req, res) => {
  try {
    const { name, contact, stage, timeline, details, source } = req.body;

    if (!name || !contact || !stage || !timeline) {
      return res.status(400).json({ ok: false });
    }

    const text = `
<b>🆕 Новая заявка — инженерный аудит</b>

<b>👤 Имя:</b> ${esc(name)}
<b>📞 Контакт:</b> ${esc(contact)}
<b>📍 Стадия:</b> ${esc(stage)}
<b>⏱ Срок выхода на стройку:</b> ${esc(timeline)}
<b>🔎 Источник:</b> ${esc(source || "site")}

<b>📝 Комментарий:</b>
${esc(details || "—")}
`;

    const tg = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });

    if (!tg.ok) throw new Error("Telegram error");

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Lead API running on", PORT));
