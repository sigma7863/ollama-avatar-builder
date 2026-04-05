import { json, error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';
import { SLOT_ORDER, type Selection } from '$lib/catalog';
import { compactCatalogForPrompt, validateAndFillSelection } from '$lib/validateSelection';

function extractJsonObject(text: string): unknown {
	const trimmed = text.trim();
	const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
	const candidate = fence ? fence[1].trim() : trimmed;
	try {
		return JSON.parse(candidate);
	} catch {
		const start = candidate.indexOf('{');
		const end = candidate.lastIndexOf('}');
		if (start >= 0 && end > start) {
			return JSON.parse(candidate.slice(start, end + 1));
		}
	}
	throw new Error('JSON parse failed');
}

export const POST: RequestHandler = async ({ request }) => {
	let body: { userText?: string; current?: Selection };
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON body');
	}
	const userText = typeof body.userText === 'string' ? body.userText.trim() : '';
	if (!userText) throw error(400, 'userText is required');

	const base = env.OLLAMA_URL ?? 'http://127.0.0.1:11434';
	const model = env.OLLAMA_MODEL ?? 'llama3.2';

	const catalogBlock = compactCatalogForPrompt();
	const current = body.current;
	const currentLine =
		current && typeof current === 'object'
			? `現在の選択（参考・変更してよい）: ${JSON.stringify(
					Object.fromEntries(SLOT_ORDER.map((s) => [s, current[s]]))
				)}`
			: '';

	const system = `あなたは「オラマ風ラマ」マスコットのアバターパーツ選択アシスタントです（独自イラストのパーツ。公式ロゴではない）。各スロットで指定IDのいずれか1つだけを選びます。
スロット名: ${SLOT_ORDER.join(', ')}
ルール:
- 返答はJSONオブジェクトのみ。説明文やマークダウン禁止。
- キーはスロット名と完全一致: ${SLOT_ORDER.map((s) => `"${s}"`).join(', ')}
- 値は各スロットで許可されたパーツIDの文字列のみ。

カタログ（IDとラベル・タグ）:
${catalogBlock}

ユーザーの要望に最も合う組み合わせを選んでください。`;

	const user = `${currentLine}\n要望: ${userText}`;

	let res: Response;
	try {
		res = await fetch(`${base.replace(/\/$/, '')}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model,
				stream: false,
				messages: [
					{ role: 'system', content: system },
					{ role: 'user', content: user }
				]
			})
		});
	} catch (e) {
		const msg = e instanceof Error ? e.message : 'fetch failed';
		throw error(502, `Ollama に接続できません (${msg})。OLLAMA_URL とローカルの ollama serve を確認してください。`);
	}

	if (!res.ok) {
		const t = await res.text();
		throw error(502, `Ollama エラー ${res.status}: ${t.slice(0, 500)}`);
	}

	const data = (await res.json()) as {
		message?: { content?: string };
	};
	const content = data.message?.content;
	if (typeof content !== 'string') {
		throw error(502, 'Ollama の応答形式が不正です');
	}

	let parsed: unknown;
	try {
		parsed = extractJsonObject(content);
	} catch {
		throw error(502, 'モデルが JSON を返しませんでした。別モデル（例: llama3.2）を試してください。');
	}

	const selection = validateAndFillSelection(parsed);
	return json({ selection });
};
