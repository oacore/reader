# CORE PDF Reader

CORE Reader is a full-featured PDF viewer with enhancements especially for academic papers built on top of [PDF.js](https://mozilla.github.io/pdf.js/)

Stack: Next.js (App Router, served under `/reader`), React, TypeScript, antd with the
`@oacore/core-ui` theme, zustand, axios and PDF.js.

## Installation & Preview

The project requires [**Node.js**][node-download] 24.14 or newer and the [**pnpm**][pnpm-install] package manager.

`@oacore/core-ui` comes from the GitHub npm registry. Generate a GitHub token with package read
permission [here][github-token] and add it to your user `~/.npmrc`:

```sh
//npm.pkg.github.com/:_authToken=<github_token_with_packages_read_permission>
@oacore:registry=https://npm.pkg.github.com/
```

```sh
pnpm install     # to install all dependencies
pnpm dev         # to start the development server
```

Open [localhost:3000/reader/&lt;article id&gt;](http://localhost:3000/reader/1) to preview.

PDFs on `core.ac.uk` are not served to `localhost` (CORS), so locally the reader shows its
"redirecting" notice for them.

## Checks

```sh
pnpm lint        # ESLint
pnpm typecheck   # TypeScript
```

## Production deployment

```sh
pnpm install --frozen-lockfile
pnpm build       # builds into .next
pnpm start       # starts the server
```

The Docker image (see `Dockerfile`) needs the `NPM_TOKEN` build arg; it serves on port 8080.

[github-token]: https://github.com/settings/tokens
[node-download]: https://nodejs.org/en/download/
[pnpm-install]: https://pnpm.io/installation
