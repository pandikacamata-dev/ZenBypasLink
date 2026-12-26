const API = "https://api.ruangapi.id/v1/bypass-tools:safelinku/resolve";

module.exports = async (req, res) => {
  const url = String(req.query.url || "").trim();
  const key = String(process.env.RUANGAPI_KEY || "").trim();
  if (!/^https?:\/\/\S+$/i.test(url))
    return res.status(400).json({ error: "Link tidak valid." });
  if (!key)
    return res.status(500).json({ error: "RUANGAPI_KEY belum diisi di Vercel." });

  try {
    const r = await fetch(API + "?url=" + encodeURIComponent(url), {
      headers: { "x-api-key": key },
    });
    const text = await r.text();
    let j = {};
    try { j = JSON.parse(text); } catch {}
    const d = j.data || j;
    const result = d.finalUrl || d.url || d.result;
    if (!r.ok || typeof result !== "string")
      return res.status(502).json({ error: "Status " + r.status + ": " + text.slice(0, 300) });
    res.status(200).json({ result });
  } catch (e) {
    res.status(502).json({ error: "Tidak bisa menghubungi API: " + e.message });
  }
};
