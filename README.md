<img src="icoon/192.png" width="96" alt="">

# Boven

Zie wat er boven je vliegt. Een webapp voor iPhone en iPad, met 54 eigen 3D-modellen en een glazen interface die de kaart breekt.

![Boven op iPhone](bron/schermen.png)

## Op je iPhone of iPad

1. Open https://lars-daarom.github.io/boven/ in Safari.
2. Tik op Deel en kies **Zet op beginscherm**. Laat **Open als webapp** aan staan.
3. Open Boven vanaf je beginscherm. Hij draait dan schermvullend en ook zonder internet.

GitHub Pages toont de hoofdmap van `main`. Laat die instelling zo staan.

## Live vluchten

Boven haalt posities op bij adsb.fi via een klein doorgeefadres op Spacefast (`neon-pine.space.fast`, code in `worker/spacefast/`), omdat de bron browsers niet rechtstreeks toelaat. Is die niet bereikbaar, dan toont de app een opname van echte vluchten boven Noordwest-Europa van 26 december 2026 en probeert hij het elke halve minuut opnieuw.

Je kunt ook een eigen bron gebruiken.

**Thuis, op je eigen wifi.** Je hebt alleen [Node.js](https://nodejs.org) 20 of nieuwer nodig.

```
node tools/lokaal.mjs
```

De computer toont een adres dat je op je iPhone of iPad opent. Locatie en offline gebruik werken alleen via https, dus niet op dit adres.

**Een eigen adres.** Vul bij Weergave, Eigen livebron een adres in dat `/v2/lat/…/lon/…/dist/…` beantwoordt in het formaat van adsb.fi en je pagina toelaat via CORS. Een Cloudflare Worker werkt hiervoor niet met adsb.fi, want dat weigert verkeer uit Workers.

## Aanpassen

```
npm install
npm run build
```

- `src/toestellen.js`: tekent duizenden toestellen in één keer op de videokaart
- `src/glas.js`: het glas, met lensrand, vervaging en randlicht
- `src/app.js`: schermen, veren en bediening
- `bron/`: Blender-bestanden en scripts voor de modellen, het icoon en de data

## Bronnen

Kaart: [OpenFreeMap](https://openfreemap.org), © [OpenMapTiles](https://openmaptiles.org), gegevens van [OpenStreetMap](https://www.openstreetmap.org/copyright). Vluchten: [adsb.fi](https://adsb.fi) (alleen persoonlijk, niet-commercieel gebruik) en [adsb.lol](https://adsb.lol) (ODbL). Routes: [adsbdb](https://www.adsbdb.com). Luchthavens: [OurAirports](https://ourairports.com). Maatschappijen: [OpenFlights](https://openflights.org) (ODbL). Kaartmotor: [MapLibre](https://maplibre.org). Font buiten Apple-apparaten: [Allo](https://allo.joshpuckett.me) (OFL).
