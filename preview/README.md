# Body Atlas preview

This is a separate GitHub Pages route at [preview/](https://amirnemati13.github.io/Body-Atlas-V12/preview/). The V12 entry points, datasets, 3D engine, pose files and license notices stay in the parent directory. Serve the repository root over HTTP so that module imports and model requests resolve. No build step is needed.

## Where to make changes

- `start.js` selects the 3D viewer or the illustrated fallback. `app.js` handles navigation, URL state, language and controls.
- `catalog.js`, `categories.js` and `finder.js` index bilingual labels, common design tasks, the original ten category paths and all 30 sheets.
- `sheet.js` renders measured data, age groups and qualitative topics. `compare.js` only compares available observations under the same metric key. The unit conversion always starts from the source value in millimetres.
- `measures.js` keeps diagram selections, row controls and the existing renderer in sync. `motion.js` handles the Panero controls and the projected guides.
- `globe.js`, `social.js` and `lightlab.js` handle the geographic and lighting tools.
- `atlas.css` defines the shared theme, home and finder. `study.css` covers sheets and model controls. `labs.css` covers the globe and lighting. The source index uses `sources.html` and `sources.css`.

## Checks

With Chrome and Playwright installed, run `node tests/preview.cjs` from the repository root. The test intercepts local requests at a simulated project path and runs both a 3D and a WebGL-disabled session. It checks the 30 sheets, Persian and English navigation, six viewport widths, measurement selection, links, saved sheets, units, the social panel, motion, source pages and lighting. Set `ATLAS_BROWSER=msedge` to use Edge.

## Reading the data

The original [data and artwork terms](../README.md) apply. Population samples, measurement methods and years differ. Comparisons are descriptive, and a dash indicates an unavailable percentile. A design-intent search opens a related body measurement. Finished product dimensions require design judgment. A source value is retained even if there is no illustrated landmark pair. Manual 3D distances are estimates from model geometry. See the [source index](sources.html) and [sheet audit](../Panero%20-%20Sheet%20Audit.html).
