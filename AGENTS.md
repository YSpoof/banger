# Agent Guide

Banger is a static site in vanilla TypeScript: no framework, hand-written CSS, no runtime dependencies. Keep it that way.

## The search path comes first

A search (`/?q=!yt Angular`) must leave for its destination as fast as the browser allows.

- `src/redirect.ts` is bundled by the `inlineRedirect` plugin of `vite.config.ts` into a classic inline script at the top of `<head>`. It redirects before anything else is parsed or fetched.
- It imports only `resolve.ts`, `settings.ts` and `providers.ts`. Never import page code into it, and look at its size in `dist/index.html` after a change.
- The service worker (`src/service-worker/index.ts`) answers the page from its cache, whatever the query: a search never waits for the network.
- `src/main.ts` is the configuration page. It does nothing when the inline script has hidden the document.
- The localStorage keys `defaultBang` and `customProviders`, and the shape of their values, are shared with deployed versions: settings saved by any of them must keep loading.

## Commands

- `pnpm check`: types, page and service worker.
- `pnpm test`: unit tests (`src/*.test.ts`, Node's test runner).
- `pnpm lint`: oxlint.
- `pnpm build`: the site in `dist/`.
