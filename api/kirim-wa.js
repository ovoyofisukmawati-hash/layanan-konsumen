module.exports = async (req, res) => {
  // 1. Atur Header CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // 2. Tangani Preflight Request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // 3. Hanya izinkan POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  try {
    const { text } = req.body;

    // ==========================================
    // MEMBACA DARI ENVIRONMENT VARIABLES VERCEL
    // ==========================================
    const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    // Validasi jika env belum diset
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      throw new Error("Environment Variable Telegram belum dikonfigurasi di Vercel.");
    }

    // Tembak API Telegram
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: "Markdown" 
      })
    });

    const data = await response.json();

    if (!data.ok) {
        throw new Error(data.description || "Gagal mengirim pesan ke Telegram");
    }

    return res.status(200).json({ success: true, data });

  } catch (error) {
    console.error("Error API:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
