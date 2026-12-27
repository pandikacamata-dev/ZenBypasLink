export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  const apiKey = process.env.RESOLVER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: "Server belum dikonfigurasi: API key belum dipasang."
    });
  }

  try {
    const { url } = req.body || {};

    if (typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Masukkan URL yang valid."
      });
    }

    let parsed;
    try {
      parsed = new URL(url.trim());
    } catch {
      return res.status(400).json({
        success: false,
        message: "Format URL tidak valid."
      });
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Hanya URL HTTP atau HTTPS yang didukung."
      });
    }

    const upstream = await fetch(
      "https://resolver.zennq.web.id/api/resolver",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey
        },
        body: JSON.stringify({ url: parsed.toString() })
      }
    );

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text || "Resolver mengembalikan respons kosong." };
    }

    return res.status(upstream.status).json(data);
  } catch {
    return res.status(502).json({
      success: false,
      message: "Tidak dapat menghubungi layanan resolver."
    });
  }
}
