import { registerSW } from "virtual:typed-sw-register";

import { startPage } from "./page.ts";

// Also on a search that the service worker did not answer yet: the next one is served from its cache.
registerSW({ immediate: true });

// The inline redirect script hides the document when a search is on its way out.
if (!document.documentElement.hidden) startPage();
