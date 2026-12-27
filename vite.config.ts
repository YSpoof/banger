import { build, defineConfig, type Plugin, type Rolldown } from "vite";
import typedSwPlugin from "vite-plugin-typed-sw";

// Puts src/redirect.ts, bundled, in place of the <!--redirect--> mark of
// index.html, as a classic inline script: it runs before anything else loads.
const inlineRedirect = (): Plugin => ({
  name: "inline-redirect",
  transformIndexHtml: {
    order: "pre",
    async handler(html) {
      const result = await build({
        configFile: false,
        logLevel: "warn",
        publicDir: false,
        build: {
          write: false,
          lib: { entry: "src/redirect.ts", formats: ["iife"], name: "redirect" },
        },
      });
      const [{ output }] = [result].flat() as Rolldown.RolldownOutput[];
      // Without its indentation the page is a third smaller.
      return html
        .replace(/^\s+/gm, "")
        .replace("<!--redirect-->", () => `<script>${output[0].code.trim()}</script>`);
    },
  },
});

export default defineConfig(({ command }) => ({
  // No service worker in dev: its cached page would hide every edit.
  plugins: [inlineRedirect(), typedSwPlugin({ load: command === "build" })],
  server: {
    port: 4321,
    allowedHosts: ["dev.lzart.com.br"],
    forwardConsole: true,
  },
  build: {
    target: "esnext",
    reportCompressedSize: false,
  },
}));
