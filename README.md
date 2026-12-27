# Banger

Banger is a lightweight search engine wrapper that lets you use "bangs" to quickly search across different websites directly from your browser's search bar.

## What are "bangs"?

Bangs are special commands prefixed with an exclamation mark (`!`) that redirect your search to specific websites. For example:

- `!gg angular` searches for "angular" on Google
- `!yt javascript tutorial` searches for "javascript tutorial" on YouTube
- `!gh react` searches for "react" on GitHub

## Features

- Use bangs in any browser by setting Banger as your default search engine
- Configure your preferred default search engine
- Add, edit and remove your own bangs
- Export your settings to a file and import them in another browser
- Works entirely locally after first load (self-caching)
- Redirects before the page loads, without touching the network
- Portuguese and English, following the browser's language

## Available Bangs

Banger supports many search providers, including:

- `!gg` - Google
- `!dd` - DuckDuckGo
- `!yt` - YouTube
- `!ytm` - YouTube Music
- `!gh` - GitHub
- `!npm` - npm packages (npmx)
- `!mdn` - MDN Web Docs
- And many more!
- You can also add custom ones in the `!cfg` menu.

## How to Set Up

1. Visit [https://banger.lzart.com.br](https://banger.lzart.com.br)
2. Copy the search engine URL: `https://banger.lzart.com.br?q=%s`
3. Add it to your browser's search engines:
   - [Instructions for Chrome](https://support.google.com/chrome/answer/95426?hl=pt-BR&co=GENIE.Platform%3DDesktop&oco=1)
   - [Instructions for Firefox](https://support.mozilla.org/pt-PT/kb/adicionar-ou-remover-motores-de-pesquisa-firefox#w_adicionar-um-motor-de-pesquisa-a-partir-da-barra-da-pesquisa)

## Usage

1. Type `!` followed by the bang code and your search term in your browser's address bar
2. If no bang is provided, your default search engine will be used
3. Use `!cfg` to access the configuration page where you can set your default search engine

## Configuration

You can configure your default search engine by:

1. Typing `!cfg` in the search bar to access the configuration page
2. Clicking on any bang in the list to set it as your default

A bang that Banger does not know stays in the search: `css !important` searches for exactly that.

### Your own bangs

Under "Your bangs" on the configuration page, add a bang with a name, the bang itself and a URL in which `_PLACEHOLDER_` marks where the search goes, for example `https://wiki.archlinux.org/index.php?search=_PLACEHOLDER_`. App links such as `obsidian://search?query=_PLACEHOLDER_` work too.

## Technical Details

- Vanilla TypeScript, no framework and no runtime dependencies
- Works offline after initial load: the service worker answers every search from its cache
- Redirects before the page loads: an inline script in `<head>`, served from the service worker cache

## Development

This project is developed and maintained by [LZArt](https://lzart.com.br).

## License

This project is open source.

## Links

- [Banger Website](https://banger.lzart.com.br)
- [LZArt](https://lzart.com.br)
