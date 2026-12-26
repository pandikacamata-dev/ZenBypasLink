const API = "https://api.ruangapi.id/v1/bypass-tools:safelinku/resolve";

module.exports = async (req, res) => {
  const url = String(req.query.url || "").trim();
  if (!/^https?:\/\/\S+$/i.test(url))
    return res.status(400).json({ error: "Link tidak valid." });
  if (!process.env.RUANGAPI_KEY)
    return res.status(500).json({ error: "RUANGAPI_KEY belum diisi di Vercel." });

  try {
    const r = await fetch(API + "?url=" + encodeURIComponent(url), {
      headers: { "x-api-key": process.env.RUANGAPI_KEY },
    });
    const j = await r.json().catch(() => ({}));
    const d = j.data || j;
    const result = d.finalUrl || d.url || d.result;
    if (!r.ok || typeof result !== "string")
      return res.status(r.ok ? 502 : r.status).json({ error: j.message || "Bypass gagal." });
    res.status(200).json({ result });
  } catch {
    res.status(502).json({ error: "Server API tidak bisa dihubungi. Coba lagi." });
  }
};
