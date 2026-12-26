// Geeft alleen vluchtposities door, alleen aan Boven
const APP = 'https://lars-daarom.github.io';
const PAD = /^\/v2\/lat\/-?\d{1,2}(\.\d{1,2})?\/lon\/-?\d{1,3}(\.\d{1,2})?\/dist\/(\d{1,2}|1\d\d|2[0-4]\d|250)$/;
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const h = { 'Access-Control-Allow-Origin': APP, 'Content-Type': 'application/json; charset=utf-8', 'X-Robots-Tag': 'noindex' };
    const fout = (status, t) => new Response(JSON.stringify({ fout: t }), { status, headers: { ...h, 'Cache-Control': 'no-store' } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...h, 'Access-Control-Allow-Methods': 'GET' } });
    if (request.method !== 'GET' || !PAD.test(pathname)) return fout(404, 'onbekend pad');
    try {
      const r = await fetch('https://opendata.adsb.fi/api' + pathname, { headers: { 'User-Agent': 'Boven (persoonlijk gebruik; lars-daarom.github.io/boven)' }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return fout(503, 'bron tijdelijk druk');
      return new Response(r.body, { headers: { ...h, 'Cache-Control': 'public, max-age=4' } });
    } catch {
      return fout(502, 'bron niet bereikbaar');
    }
  },
};
