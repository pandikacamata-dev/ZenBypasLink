# ZEN BYPASS

Web sederhana yang meneruskan URL ke layanan resolver melalui Vercel Function.

## Deploy ke Vercel

1. Upload folder ini ke repository GitHub.
2. Import repository di Vercel.
3. Di Project Settings → Environment Variables, tambahkan:
   - Name: `RESOLVER_API_KEY`
   - Value: API key resolver milikmu
4. Deploy atau lakukan redeploy setelah menambahkan variabel.

Jangan menaruh API key di `public/index.html`, JavaScript browser, atau repository.

## Jalankan lokal

1. Install Node.js dan Vercel CLI.
2. Salin `.env.example` menjadi `.env` lalu isi API key.
3. Jalankan `npm run dev`.

API key tidak disertakan di paket ini. Format respons bergantung pada layanan resolver.
