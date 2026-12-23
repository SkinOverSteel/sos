# Homepage performance

Run a production build and use the repository Playwright configuration to run
`e2e/budget.spec.ts`. The tests use cold 1× viewports and decoded resource
sizes. Lighthouse reports compressed transfer instead. Compare like profiles
and use production traffic data for real-user percentiles.

The hero uses pre-encoded AVIF variants and the reviewed WebP fallback.
To refresh the variants from the repository root with the existing Sharp install,
run the following with Node.

```js
const sharp = require('sharp')
for (const width of [520, 800, 1000]) {
  sharp('public/editorial/heart-steel.webp').resize({ width })
    .avif({quality: 61, effort: 6}).toFile('public/editorial/heart-steel-' + width + '.avif')
}
```

Archivo retains both variable axes. The Latin subset takes precedence for the
characters listed in globals.css. Keep the full licensed font for extended text.
To rebuild the subset with FontTools and Brotli installed outside the app, run

```sh
pyftsubset src/app/fonts/archivo.woff2 --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-036F,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' --flavor=woff2 --output-file=src/app/fonts/archivo-latin.woff2
```
