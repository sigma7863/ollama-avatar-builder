<script lang="ts">
	import {
		SLOT_ORDER,
		SLOT_LABELS,
		partsForSlot,
		sortedLayers,
		defaultSelection,
		type Selection,
		type SlotId
	} from '$lib/catalog';

	let selection = $state<Selection>(defaultSelection());
	let activeSlot = $state<SlotId>('background');
	let nlInput = $state('');
	let nlLoading = $state(false);
	let nlError = $state('');
	let downloadError = $state('');

	const layers = $derived(sortedLayers(selection));

	function setPart(slot: SlotId, id: string) {
		selection = { ...selection, [slot]: id };
	}

	function resetAll() {
		selection = defaultSelection();
		nlError = '';
		downloadError = '';
	}

	function randomLocal() {
		const next = { ...selection };
		for (const slot of SLOT_ORDER) {
			const opts = partsForSlot(slot);
			next[slot] = opts[Math.floor(Math.random() * opts.length)]!.id;
		}
		selection = next;
		nlError = '';
		downloadError = '';
	}

	async function applyOllama() {
		nlError = '';
		nlLoading = true;
		try {
			const res = await fetch('/api/interpret', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ userText: nlInput, current: selection })
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) {
				nlError = typeof data.message === 'string' ? data.message : res.statusText;
				return;
			}
			if (data.selection && typeof data.selection === 'object') {
				selection = { ...selection, ...data.selection };
			}
		} catch (e) {
			nlError = e instanceof Error ? e.message : '通信に失敗しました';
		} finally {
			nlLoading = false;
		}
	}

	async function downloadPng() {
		downloadError = '';
		const size = 512;
		try {
			// #region agent log
			fetch('http://127.0.0.1:7331/ingest/16cb1a1d-6299-47a1-8ef7-5428dfad4c0f', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '277d06' },
				body: JSON.stringify({
					sessionId: '277d06',
					runId: 'post-fix',
					hypothesisId: 'H1',
					location: '+page.svelte:downloadPng',
					message: 'downloadPng start',
					data: { layerCount: layers.length },
					timestamp: Date.now()
				})
			}).catch(() => {});
			// #endregion
			const canvas = document.createElement('canvas');
			canvas.width = size;
			canvas.height = size;
			const ctx = canvas.getContext('2d');
			if (!ctx) {
				// #region agent log
				fetch('http://127.0.0.1:7331/ingest/16cb1a1d-6299-47a1-8ef7-5428dfad4c0f', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '277d06' },
					body: JSON.stringify({
						sessionId: '277d06',
						runId: 'post-fix',
						hypothesisId: 'H2',
						location: '+page.svelte:downloadPng',
						message: 'getContext 2d null',
						data: {},
						timestamp: Date.now()
					})
				}).catch(() => {});
				// #endregion
				downloadError = 'キャンバスを初期化できませんでした。';
				return;
			}
			ctx.clearRect(0, 0, size, size);
			for (const part of layers) {
				const img = new Image();
				img.decoding = 'async';
				img.src = part.file;
				await new Promise<void>((resolve, reject) => {
					img.onload = () => resolve();
					img.onerror = () => reject(new Error(`画像の読み込みに失敗しました: ${part.file}`));
				});
				ctx.drawImage(img, 0, 0, size, size);
			}
			const blob = await new Promise<Blob | null>((resolve) => {
				canvas.toBlob((b) => resolve(b), 'image/png');
			});
			if (!blob) {
				// #region agent log
				fetch('http://127.0.0.1:7331/ingest/16cb1a1d-6299-47a1-8ef7-5428dfad4c0f', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '277d06' },
					body: JSON.stringify({
						sessionId: '277d06',
						runId: 'post-fix',
						hypothesisId: 'H3',
						location: '+page.svelte:downloadPng',
						message: 'toBlob returned null',
						data: {},
						timestamp: Date.now()
					})
				}).catch(() => {});
				// #endregion
				throw new Error('PNG の生成に失敗しました。');
			}
			const a = document.createElement('a');
			const url = URL.createObjectURL(blob);
			a.href = url;
			a.download = 'ollama-llama-avatar.png';
			a.click();
			queueMicrotask(() => URL.revokeObjectURL(url));
			// #region agent log
			fetch('http://127.0.0.1:7331/ingest/16cb1a1d-6299-47a1-8ef7-5428dfad4c0f', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '277d06' },
				body: JSON.stringify({
					sessionId: '277d06',
					runId: 'post-fix',
					hypothesisId: 'H4',
					location: '+page.svelte:downloadPng',
					message: 'downloadPng success',
					data: { bytes: blob.size },
					timestamp: Date.now()
				})
			}).catch(() => {});
			// #endregion
		} catch (e) {
			const msg = e instanceof Error ? e.message : 'PNG の保存に失敗しました';
			downloadError = msg;
			// #region agent log
			fetch('http://127.0.0.1:7331/ingest/16cb1a1d-6299-47a1-8ef7-5428dfad4c0f', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '277d06' },
				body: JSON.stringify({
					sessionId: '277d06',
					runId: 'post-fix',
					hypothesisId: 'H5',
					location: '+page.svelte:downloadPng',
					message: 'downloadPng catch',
					data: { errorMessage: msg },
					timestamp: Date.now()
				})
			}).catch(() => {});
			// #endregion
		}
	}
</script>

<svelte:head>
	<title>オラマ風ラマ・アバターメーカー</title>
</svelte:head>

<main class="wrap">
	<header class="head">
		<h1>オラマ風ラマ・アバターメーカー</h1>
		<p class="sub">
			<a href="https://ollama.com" target="_blank" rel="noreferrer">Ollama</a>
			の雰囲気のラマキャラを、パーツの重ね合わせで組み立てます。自然言語の指示は SvelteKit の API からローカルの
			Ollama に送り、パーツ ID を選んでもらいます。
		</p>
		<p class="disclaimer">
			イラストはこのデモ用の独自デザインです。Ollama 公式のロゴやマスコットの複製ではありません。Ollama
			社との関係もありません。
		</p>
	</header>

	<section class="grid">
		<div class="preview-card">
			<h2>プレビュー</h2>
			<div class="stage" aria-label="アバタープレビュー">
				{#each layers as part (part.id)}
					<img class="layer" src={part.file} alt="" width="256" height="256" />
				{/each}
			</div>
			<div class="actions">
				<button type="button" class="btn primary" onclick={downloadPng}>PNG を保存</button>
				<button type="button" class="btn" onclick={randomLocal}>ランダム</button>
				<button type="button" class="btn" onclick={resetAll}>リセット</button>
			</div>
			{#if downloadError}
				<p class="err" role="alert">{downloadError}</p>
			{/if}
		</div>

		<div class="panel">
			<h2>パーツ</h2>
			<div class="tabs" role="tablist">
				{#each SLOT_ORDER as slot (slot)}
					<button
						type="button"
						class="tab"
						class:active={activeSlot === slot}
						onclick={() => (activeSlot = slot)}
						role="tab"
						aria-selected={activeSlot === slot}
					>
						{SLOT_LABELS[slot]}
					</button>
				{/each}
			</div>
			<ul class="choices">
				{#each partsForSlot(activeSlot) as p (p.id)}
					<li>
						<button
							type="button"
							class="choice"
							class:sel={selection[activeSlot] === p.id}
							onclick={() => setPart(activeSlot, p.id)}
						>
							<img src={p.file} alt="" width="64" height="64" />
							<span>{p.label}</span>
						</button>
					</li>
				{/each}
			</ul>

			<h2 class="mt">Ollama にパーツを選んでもらう</h2>
			<p class="hint">
				例: 「ターミナルっぽく」「ティール背景でメガネ」「クリーム色でパーティ帽」「チップ胸元でテック風」
			</p>
			<div class="nl">
				<input
					class="input"
					type="text"
					bind:value={nlInput}
					placeholder="日本語や英語で要望を入力"
					disabled={nlLoading}
				/>
				<button type="button" class="btn primary" disabled={nlLoading} onclick={applyOllama}>
					{nlLoading ? '待機中…' : '適用'}
				</button>
			</div>
			{#if nlError}
				<p class="err" role="alert">{nlError}</p>
			{/if}
			<p class="fine">
				<code>.env</code> に <code>OLLAMA_URL</code>（既定
				<code>http://127.0.0.1:11434</code>）と <code>OLLAMA_MODEL</code>（既定
				<code>llama3.2</code>）を設定できます。先に <code>ollama pull モデル名</code> が必要です。
			</p>
		</div>
	</section>
</main>

<style>
	.wrap {
		max-width: 960px;
		margin: 0 auto;
		padding: 1.5rem 1rem 3rem;
		font-family:
			system-ui,
			-apple-system,
			'Segoe UI',
			sans-serif;
		color: #1a1a1a;
	}
	.head h1 {
		font-size: 1.5rem;
		margin: 0 0 0.35rem;
	}
	.sub {
		margin: 0;
		color: #444;
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.sub a {
		color: #0f766e;
	}
	.disclaimer {
		margin: 0.65rem 0 0;
		font-size: 0.8rem;
		color: #666;
		line-height: 1.45;
	}
	.grid {
		display: grid;
		gap: 1.5rem;
		margin-top: 1.5rem;
	}
	@media (min-width: 800px) {
		.grid {
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}
	}
	.preview-card,
	.panel {
		background: #fafafa;
		border: 1px solid #e0e0e0;
		border-radius: 12px;
		padding: 1rem 1.1rem;
	}
	h2 {
		font-size: 1rem;
		margin: 0 0 0.75rem;
	}
	.stage {
		position: relative;
		width: min(100%, 280px);
		aspect-ratio: 1;
		margin: 0 auto 1rem;
		border-radius: 12px;
		overflow: hidden;
		background: #fff;
		box-shadow: inset 0 0 0 1px #eee;
	}
	.layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		pointer-events: none;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
	}
	.btn {
		border: 1px solid #bdbdbd;
		background: #fff;
		border-radius: 8px;
		padding: 0.45rem 0.85rem;
		font-size: 0.9rem;
		cursor: pointer;
	}
	.btn:hover:not(:disabled) {
		background: #f5f5f5;
	}
	.btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.btn.primary {
		background: #0d9488;
		border-color: #0d9488;
		color: #fff;
	}
	.btn.primary:hover:not(:disabled) {
		background: #0f766e;
		border-color: #0f766e;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.75rem;
	}
	.tab {
		border: 1px solid #ccc;
		background: #fff;
		border-radius: 999px;
		padding: 0.3rem 0.65rem;
		font-size: 0.8rem;
		cursor: pointer;
	}
	.tab.active {
		background: #1a1a1a;
		color: #fff;
		border-color: #1a1a1a;
	}
	.choices {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
		gap: 0.5rem;
	}
	.choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		width: 100%;
		padding: 0.4rem;
		border: 1px solid #e0e0e0;
		border-radius: 10px;
		background: #fff;
		cursor: pointer;
		font-size: 0.75rem;
	}
	.choice:hover {
		border-color: #90caf9;
	}
	.choice.sel {
		border-color: #0d9488;
		box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.25);
	}
	.choice img {
		border-radius: 8px;
		background: #f5f5f5;
	}
	.mt {
		margin-top: 1.25rem;
	}
	.hint {
		font-size: 0.85rem;
		color: #555;
		margin: 0 0 0.5rem;
	}
	.nl {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.input {
		flex: 1;
		min-width: 160px;
		border: 1px solid #ccc;
		border-radius: 8px;
		padding: 0.45rem 0.6rem;
		font-size: 0.95rem;
	}
	.err {
		color: #c62828;
		font-size: 0.85rem;
		margin: 0.5rem 0 0;
	}
	.fine {
		font-size: 0.75rem;
		color: #666;
		line-height: 1.45;
		margin: 1rem 0 0;
	}
	code {
		font-size: 0.85em;
		background: #eee;
		padding: 0.05rem 0.25rem;
		border-radius: 4px;
	}
</style>
