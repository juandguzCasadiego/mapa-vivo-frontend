# Mapa Vivo: frontend

Live global map. It starts as a globe with clouds from a few minutes ago and goes down to a cell of one hectare, 50 × 50 m or 100 m².

## Usage

Requires Node 22 or later and the backend running on port 4000.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The address keeps the position, so it can be shared.

## Publishing

Every change to `main` is published on GitHub Pages once these two repository settings are ready:

1. In Settings > Pages, the source is GitHub Actions.
2. In Settings > Secrets and variables > Actions > Variables, `VITE_API_URL` holds the backend address.

## What it shows

- **Clouds**: five geostationary satellites, with the age of the image in the legend. Over Asia, the Indian Ocean and Oceania the image is infrared, so it also works at night.
- **Isolated roofs**: every known building in Colombia with no other within 100 m. From far away a sample shows, and from zoom 10 all of them do. A brighter color means it stands out better from the satellite. The backend checks them every day with new images, and the list leads to each department.
- **Small groups**: sets of 2 to 20 roofs close to each other, with no other building within 100 m. They show in yellow from zoom 10 and come from Google and Microsoft data.
- **Coca by municipality**: hectares measured by SIMCI and destroyed labs, from official data. The card has the history since 2001, the trend and the likely range for the following year. It also compares roads, size, homicides, distance to the sea, legal crops and poverty with typical municipalities with and without coca. These are associations, not causes. It only shows from far away, because the data is about the whole municipality and not about a house.
- **Settlements**: groups of buildings detected by the models. Off by default.
- **Aircraft**: they appear from zoom 5. Between updates they move according to their heading and speed.
- **Today**: daily NASA photo of the whole world (NOAA-20 VIIRS), at 250 m per pixel and with the clouds of that day. The date changes a few hours after the satellite passes over the area.
- **Most recent**: from far away, the daily photo. From zoom 12, the newest Sentinel-2 pass that is clear in each area, at 10 m per pixel.
- **Sharpest**: from far away, a cloudless mosaic of 2025. From zoom 14, the version of the Esri photo with the most detail, even if it is old. The legend gives its date.
- **Cell**: a click shows its code, its coordinates and when the satellite passed.

## Structure

```
src/data   calls to the backend and aircraft connection
src/map    MapLibre style, layers and view
src/ui     striped border, legend, layer symbols and cell panel
src/lib    calculations and texts
```

Data fields keep the Spanish names used by the API, such as `hectareas` and `departamento`.

## Source terms

adsb.fi only allows personal, non-commercial use and requires a credit with a link. The EOxCloudless mosaic is CC BY-NC-SA 4.0, for non-commercial use only and with its visible credit. Esri images have their own terms. All of them must be reviewed before any commercial use.

## Branches

`main` holds what is published and `developer` what is in progress. Each feature leaves `developer` on a `feature/name` branch and comes back with a merge.
