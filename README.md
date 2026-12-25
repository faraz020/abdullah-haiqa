# For Haiqa, from Abdullah

A midnight peony garden with three animated 3D flowers, a sealed-envelope interaction, and the supplied letter on warm ivory paper. Static HTML, CSS, and JavaScript; no build, package installation, account, or environment variables required to deploy.

## Deploy to Vercel

1. Import this GitHub repository as a new Vercel project.
2. Set **Framework Preset** to **Other**.
3. Leave the build command empty and use **.** for the output directory.
4. Deploy, then send Haiqa the resulting website link.

## Local preview

Run `python -m http.server 8080` from this directory, then open http://localhost:8080.

## Details

- The letter opens in a native dialog, supports Escape, and restores focus when closed.
- The page adapts to narrow screens and provides visible keyboard focus and large controls.
- Real WebGL petals unfold from closed buds, stems grow upward, light travels along stems, silk threads shimmer, and loose petals and fireflies drift through the scene. Pointer movement gently changes the bouquet's angle. Flowers bloom again periodically; **Bloom again** replays the opening.
- Flower motion respects the system reduced motion setting and stops when the page is hidden or the garden is offscreen. Pause/resume is available. If WebGL is unavailable, a rendered peony appears instead.
- Without JavaScript, the full letter is readable directly below the introduction.
- The user-supplied MP3 starts at 0:20 when the letter is opened, at 55% player volume. A small sound icon pauses or resumes playback; there is no song banner. Playback loops from 0:20. If the browser blocks playback, tap the sound icon.
- Typography uses Google Fonts with local serif and sans-serif fallbacks. Three.js 0.180.0 is bundled locally in `vendor/`, with its MIT license; the garden makes no CDN requests.
- Search indexing is discouraged. This does not make the site or repository private.

## Artwork

Petal surface geometry is adapted from [Luminous Peonies by Halil Çolak](https://halilcolak.com/en/kaynak-kodlar/isiktan-sakayiklar). The original source is retained in `source/luminous_peonies.py`. The fallback and letter artwork use an isolated bloom rendered from that source. Artwork rights remain with its creator; no upstream license is asserted. The browser shaders, growth choreography, petal morph animation, lighting, particles, layout, and letter interactions are implemented for this page.
