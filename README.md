# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@0.14.0 create --template minimal --types ts --add prettier --no-download-check --install npm ollama-avatar-builder
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Ollama（自然言語でラマ風パーツを選択）

1. [Ollama](https://ollama.com) を起動し、モデルを取得します（例: `ollama pull llama3.2`）。
2. 開発サーバーと同じマシンで `ollama serve` が動いていることを確認します。
3. 任意でプロジェクト直下に `.env` を置き、`OLLAMA_URL`（既定 `http://127.0.0.1:11434`）と `OLLAMA_MODEL`（既定 `llama3.2`）を指定します。

パーツはオラマ風ラマの独自 SVG（公式ロゴの複製ではありません）。UI は [SvelteKit](https://kit.svelte.dev)（Svelte 5）です。
