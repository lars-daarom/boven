<img src="icoon/192.png" width="96" alt="">

# Boven

Zie wat er boven je vliegt. Een webapp voor iPhone en iPad, met 54 eigen 3D-modellen en een glazen interface die de kaart breekt.

![Boven op iPhone](bron/schermen.png)

## Op je iPhone of iPad

1. Open https://lars-daarom.github.io/boven/ in Safari.
2. Tik op Deel en kies **Zet op beginscherm**. Laat **Open als webapp** aan staan.
3. Open Boven vanaf je beginscherm. Hij draait dan schermvullend en ook zonder internet.

GitHub Pages toont de hoofdmap van `main`. Laat die instelling zo staan.

## Wat je kunt doen

- **Vlucht aantikken.** Je ziet het pad dat hij echt gevlogen heeft, het hoogteverloop, wind en buitentemperatuur, de leeftijd en motoren van het toestel, een foto en bij wie hij waarschijnlijk op de radio zit.
- **Eerdere vluchten.** Van elk toestel de vluchten van de afgelopen 24 uur, om opnieuw af te spelen. Wat je bekeek, blijft op je toestel bewaard.
- **Cockpit.** Het uitzicht vanaf de linkerstoel, nagebouwd uit plek, hoogte, koers en rolhoek. Overdag satellietbeeld met reliëf, 's nachts de verlichting van echte wegen onder de sterren en maan van dat moment. Zonder wolken. Daaronder de twee schermen die een piloot gebruikt: vlieginstrument en navigatie.
- **Uit het raam.** Het uitzicht van een passagier, met een 3D-vleugel en de tipvorm die bij het toesteltype hoort. De vleugel is neutraal wit; oudere A320's kunnen in het echt andere tips hebben.
- **Luchthaven aantikken.** Aankomsten, vertrek, weer en radiofrequenties. De lijst komt uit live posities binnen 470 km en is dus geen dienstregeling.
- **Windkaart.** Vliegtuigen meten onderweg de wind. Boven voegt die metingen samen tot een stroming op de hoogte die je kiest. Waar niemand meet blijft de kaart leeg.
- **Filters.** Op soort, maatschappij, hoogte, snelheid en lucht of grond.
- **Zoeken.** Vluchtnummer, maatschappij, stad, type of registratie. Wat past licht meteen op de kaart op.
- **Terugkijken.** Van één vlucht het hele pad vanaf vertrek. Van de hele kaart alleen wat Boven zelf heeft gezien zolang de app open is, tot 90 minuten.
- **Taal.** Nederlands en Engels. De app volgt je toestel; bij Weergave kies je zelf. Vertalingen staan in `src/taal.js`.
- **Weergave.** Standaard, satelliet of reliëf, en bij elk vliegtuig niets, het nummer of het logo.

Geluid van de verkeersleiding zit niet in de app. LiveATC.net staat gebruik van zijn streams in andere apps niet toe, dus Boven opent daar de juiste pagina.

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

Kaart: [OpenFreeMap](https://openfreemap.org), © [OpenMapTiles](https://openmaptiles.org), gegevens van [OpenStreetMap](https://www.openstreetmap.org/copyright). Vluchten: [adsb.fi](https://adsb.fi) (alleen persoonlijk, niet-commercieel gebruik) en [adsb.lol](https://adsb.lol) (ODbL). Routes: [adsbdb](https://www.adsbdb.com). Luchthavens: [OurAirports](https://ourairports.com). Maatschappijen: [OpenFlights](https://openflights.org) (ODbL). Vliegpad: adsb.lol (ODbL, 500 vluchten per dag zonder sleutel). Bouwjaar en uitvoering: [airport-data.com](https://airport-data.com). Foto's: [Wikimedia Commons](https://commons.wikimedia.org) en airport-data.com, met naam en link bij de foto. Satelliet: [EOxCloudless](https://cloudless.eox.at) van EOX IT Services GmbH, bevat bewerkte Copernicus Sentinel-gegevens 2024 (CC BY-NC-SA 4.0). Reliëf: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) op AWS. Vliegveldweer: [Aviation Weather Center](https://aviationweather.gov). Sterren: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3, © Olaf Frohn). Logo's: Wikimedia Commons, zie `data/logo/bronnen.json`; het blijven merken van de maatschappijen. Kaartmotor: [MapLibre](https://maplibre.org). Font buiten Apple-apparaten: [Allo](https://allo.joshpuckett.me) (OFL).
