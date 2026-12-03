# Wedding card · green & cream garden theme

Mobile-first wedding invitation website (React + Vite) in the style of the reference video:
olive embossed cover → pearl-trimmed curtains → cream garden card. Interface in six languages
(English, Malayalam, Hindi, Arabic, Urdu, Tamil) with a selector at the top of the page.

**Sample data only.** Names, dates and venues in `src/data/site.json` are placeholders.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5174
```

`?open=1` skips the cover. `?lang=ar` opens in a language.

## Content

| What | Where |
|---|---|
| All wedding details | `src/data/site.json` (any text may be `{ "en": …, "ml": …, "hi": …, "ar": …, "ur": …, "ta": … }`) |
| Interface words | `src/i18n/strings.js` — have a native speaker check each language once |
| Photos | `public/photos/`, listed under `photos` in site.json |
| Music | `public/music/song.mp3`; `music.startAt` is the start second |
| Title and link preview | `index.html` |

RSVPs are saved in the guest's own browser until a backend is connected (`src/lib/api.js`).
