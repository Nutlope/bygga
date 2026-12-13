<p align="center">
  <a href="https://www.usebygga.com"><img alt="Bygga" src="docs/img/og.png"></a>
</p>

<h1 align="center">Bygga</h1>

<p align="center">Type the name or article number on an IKEA box and follow every assembly step in 3D, drawn like the paper manual and read out loud. <a href="https://www.usebygga.com">usebygga.com</a></p>

## Tech stack

- Next.js 16 (App Router, Cache Components), React 19 and TypeScript, plain CSS with Motion, no UI kit
- A three.js line-art stage (`src/engine`) and a parametric plan generator (`src/lib/plan`) that draw 1,171 IKEA products (2,180 sizes, UK and US ranges) offline, built from IKEA's public listings (`scripts/ikea`)
- A hands-free voice: 1,476 pre-recorded Kokoro clips that play with no key, and Whisper on Together listening for "next" through an echo-cancelled mic (`/api/listen`, `hearIntent` in `src/lib/voice/commands.ts`)
- [Together AI](https://togetherai.link/) on each visitor's own key (`src/components/KeyModal.tsx`): drafts for products we don't have, photo lookup, and a help chat that answers with drawings of the exact panel, fitting or step
- Share cards drawn by the same engine (`scripts/og/render.mjs`), an A4 print view, and a service worker so opened guides work with no signal
- Tests: `npm run voice:check` replays 283 recorded listening runs, and `npm run ikea:check` tests every catalog row

## Cloning & running

1. Clone: `git clone https://github.com/Nutlope/bygga.git && cd bygga && npm install`
2. Run: `npm run dev`, open http://localhost:3000 and type `BISSA`
3. Jump to a step: http://localhost:3000/build/malm-3-drawers?step=12, or print the guide at `/build/malm-3-drawers/print`
4. See every build you've finished, side by side at true scale: http://localhost:3000/builds
5. Try the AI parts: `cp .env.example .env.local`, set `TOGETHER_API_KEY`, then paste `bygga-dev-mock-key-000000` into the app's key box. The server swaps in your `TOGETHER_API_KEY`, and only `npm run dev` accepts the mock key.
6. Replay the listening tests after touching the voice: `npm run voice:check`
7. Rebuild the catalog when IKEA's listings change: `npm run ikea:fetch && npm run ikea:build && npm run ikea:check`
8. Run the tests (translations included) after touching any copy: `npm test`. `npm run build` runs them first and stops when one fails.
9. Before pushing: `npm run lint && npm run build`

## Languages

The interface speaks English (the default, at `/`) and German (at `/de`), with [next-intl](https://next-intl.dev). The first visit follows the browser's language; the switcher in the header changes it and stays on the same page.

- Strings live in `src/messages/<locale>/<area>.json`. English is the source: `npm run i18n:check` and the type check fail when another language misses a key or changes a `{placeholder}`.
- Add a language: add its code to `src/i18n/routing.ts`, copy `src/messages/en` to `src/messages/<code>`, translate it and register the files in `src/i18n/messages.ts`.
- The privacy page stays English in every language (`ENGLISH_ONLY` in `src/i18n/routing.ts`): `/de/privacy` sends the visitor to `/privacy`.
- Not translated yet: the generated assembly steps (`src/lib/plan`) and the voice, which only speaks English (Kokoro has no voice for most languages). The help chat answers in the visitor's language.

## Roadmap

- [ ] teach the generator the last odd shapes in `scripts/ikea/skips.ts`: three-cornered shelves, corner combinations, PAX widths that don't split into frames
- [ ] give the voice more languages than English
- [ ] translate the generated assembly steps, not just the interface
- [ ] test the manual scanner (`NEXT_PUBLIC_SCAN=1`) on a stack of real manuals and bring it back
- We don't mirror IKEA's PDF manuals, on purpose. Every guide is generated, and each cover links to the official manual on ikea.com.

## License

MIT, see [LICENSE](LICENSE). Bygga is not affiliated with IKEA: IKEA and its product names are trademarks of Inter IKEA Systems B.V., and the license grants no rights in them (see [NOTICE](NOTICE)).
