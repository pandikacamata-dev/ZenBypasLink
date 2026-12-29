export default async function handler(req, res) {
  const fail = (code, message) => res.status(code).json({ status: false, message });
  if (req.method !== "POST") return fail(405, "Method tidak diizinkan.");

  let target;
  try { target = new URL(req.body?.url); } catch { return fail(400, "Link tidak valid."); }
  if (target.hostname !== "tiktok.com" && !target.hostname.endsWith(".tiktok.com"))
    return fail(400, "Masukkan link TikTok.");

  const apikey = process.env.SAIRI_APIKEY;
  if (!apikey) return fail(500, "API key belum diatur di server.");

  try {
    const params = new URLSearchParams({ url: target.href, apikey });
    const r = await fetch(`https://api.sairihost.com/api/download/tiktok?${params}`, {
      signal: AbortSignal.timeout(60000)
    });
    const data = await r.json();
    if (!data.status) return fail(502, data.message || "Video gagal diambil.");
    return res.status(200).json({ status: true, result: data.result });
  } catch {
    return fail(502, "API tidak bisa dihubungi. Coba lagi.");
  }
}
