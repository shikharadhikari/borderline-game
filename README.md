# Borderline

Twenty geography games in one static page. No server, no database.

## Put it online (Cloudflare Pages, free)
1. Open `dist/index.html` in a text editor. Near the top, find `window.SITE={report:''}` and put your email (or a form link) between the quotes. This turns on "Report a wrong answer".
2. Once you know your web address, in the same file change `content="og.png"` to `content="https://YOUR-ADDRESS/og.png"` so link previews show the picture.
3. Sign in at dash.cloudflare.com, open Workers & Pages, create a Pages project with "Upload assets", and drop in the `dist` folder's `index.html`, `og.png` and `apple-touch-icon.png`.
4. Open the address on your phone. Play a game, share a party link with a friend.

## Rebuild
`cd src && python3 build.py`

Map data: `python3 borders.py <data dir>` then `node build_data.js <data dir>`.
The data dir holds `node_modules` (world-countries, world-atlas, all-the-cities, topojson-client, topojson-server, topojson-simplify, flag-icons), `pop.csv`,
and `ind.geojson` / `disp.geojson` (ne_10m_admin_0_countries_ind and ne_10m_admin_0_disputed_areas from nvkelso/natural-earth-vector).
Icons and preview picture: `python3 assets.py`. Test: `python3 test.py <folder for screenshots>`.

## Data credits
World Bank (CC BY 4.0) via datasets/population; world-countries by mledoze (ODbL 1.0); GeoNames (CC BY 4.0) via all-the-cities;
Natural Earth (public domain); flag-icons (MIT); Lilita One and Nunito fonts (SIL OFL).
