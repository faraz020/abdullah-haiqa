# For Haiqa, from Abdullah

A small apology with luminous pink peonies, warm ivory paper, dusty rose details, and the supplied letter. Plain HTML, CSS, and JavaScript; no build, dependencies, account, or environment variables required.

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
- Flower motion respects the system reduced motion setting; a pause button is available.
- Without JavaScript, the full letter is readable directly below the introduction.
- The user-supplied MP3 starts at 0:20 when the letter is opened, at 55% player volume. A small sound icon pauses or resumes playback; there is no song banner. Playback loops from 0:20. If the browser blocks playback, tap the sound icon.
- Typography uses Google Fonts with local serif and sans-serif fallbacks. Artwork has no external dependencies.
- Search indexing is discouraged. This does not make the site or repository private.

## Artwork

Original browser canvas illustration inspired by the luminous peony concept in [Luminous Peonies by Halil Çolak](https://halilcolak.com/en/kaynak-kodlar/isiktan-sakayiklar). The page does not copy or bundle the reference's source code or media.
