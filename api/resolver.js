export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const apiKey = process.env.ZENNQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ success: false, error: "API Key belum dipasang di Vercel." });
  }

  try {
    const { url } = req.body || {};
    if (typeof url !== "string") {
      return res.status(400).json({ success: false, error: "URL tidak valid." });
    }

    let parsed;
    try { parsed = new URL(url.trim()); } catch {
      return res.status(400).json({ success: false, error: "URL tidak valid." });
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({ success: false, error: "URL harus menggunakan HTTP atau HTTPS." });
    }

    const upstream = await fetch("https://zennq.web.id/api/bypass", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey
      },
      body: JSON.stringify({ url: parsed.toString() })
    });

    const data = await upstream.json();
    const bypassedUrl = data?.data?.bypassedUrl;
    if (!upstream.ok || typeof bypassedUrl !== "string") {
      return res.status(502).json({
        success: false,
        error: data?.message || data?.error || "Layanan bypass gagal memproses tautan."
      });
    }

    let resultUrl;
    try { resultUrl = new URL(bypassedUrl); } catch {
      return res.status(502).json({ success: false, error: "Respons URL dari layanan tidak valid." });
    }
    if (!["http:", "https:"].includes(resultUrl.protocol)) {
      return res.status(502).json({ success: false, error: "Respons URL dari layanan tidak valid." });
    }

    return res.status(200).json({ success: true, bypassedUrl: resultUrl.toString() });
  } catch (error) {
    return res.status(502).json({ success: false, error: "Tidak dapat menghubungi layanan bypass." });
  }
}
