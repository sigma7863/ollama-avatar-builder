export type SlotId = 'background' | 'body' | 'face' | 'eyes' | 'accessory';

export interface Part {
	id: string;
	slot: SlotId;
	label: string;
	tags: string[];
	/** Public path under /static */
	file: string;
	zIndex: number;
}

export const SLOT_ORDER: SlotId[] = ['background', 'body', 'face', 'eyes', 'accessory'];

export const SLOT_LABELS: Record<SlotId, string> = {
	background: '背景',
	body: '毛色・からだ',
	face: '口もと',
	eyes: '目',
	accessory: 'アクセサリ'
};

/** オラマ風ラマのパーツ（独自イラスト。Ollama 公式ロゴの複製ではありません） */
export const PARTS: Part[] = [
	{
		id: 'bg-teal',
		slot: 'background',
		label: 'ティール',
		tags: ['ollama', 'teal', 'みどり', '開発', 'ローカル'],
		file: '/avatar/bg-teal.svg',
		zIndex: 0
	},
	{
		id: 'bg-terminal',
		slot: 'background',
		label: 'ターミナル',
		tags: ['dark', 'hack', 'CLI', '黒', 'こーど'],
		file: '/avatar/bg-terminal.svg',
		zIndex: 0
	},
	{
		id: 'bg-cloud',
		slot: 'background',
		label: 'くも',
		tags: ['sky', 'light', 'あおぞら', 'かるい'],
		file: '/avatar/bg-cloud.svg',
		zIndex: 0
	},
	{
		id: 'body-cream',
		slot: 'body',
		label: 'クリーム',
		tags: ['cute', 'light', 'かわいい', '明るい'],
		file: '/avatar/body-cream.svg',
		zIndex: 10
	},
	{
		id: 'body-gray',
		slot: 'body',
		label: 'グレー',
		tags: ['tech', 'cool', 'テック', 'クール'],
		file: '/avatar/body-gray.svg',
		zIndex: 10
	},
	{
		id: 'body-sand',
		slot: 'body',
		label: 'サンド',
		tags: ['warm', 'natural', 'あったか', 'ちきゅう色'],
		file: '/avatar/body-sand.svg',
		zIndex: 10
	},
	{
		id: 'face-smile',
		slot: 'face',
		label: 'えがお',
		tags: ['happy', 'smile', 'しあわせ', '笑顔'],
		file: '/avatar/face-smile.svg',
		zIndex: 20
	},
	{
		id: 'face-neutral',
		slot: 'face',
		label: 'むめん',
		tags: ['minimal', 'cool', '無表情', 'しずか'],
		file: '/avatar/face-neutral.svg',
		zIndex: 20
	},
	{
		id: 'face-goofy',
		slot: 'face',
		label: 'べろ',
		tags: ['playful', 'fun', 'おちゃめ', 'ふざけ'],
		file: '/avatar/face-goofy.svg',
		zIndex: 20
	},
	{
		id: 'eyes-open',
		slot: 'eyes',
		label: 'ぱっちり',
		tags: ['simple', 'open', 'シンプル'],
		file: '/avatar/eyes-open.svg',
		zIndex: 30
	},
	{
		id: 'eyes-glasses',
		slot: 'eyes',
		label: 'メガネ',
		tags: ['dev', 'smart', '開発者', 'がくしゃ'],
		file: '/avatar/eyes-glasses.svg',
		zIndex: 30
	},
	{
		id: 'eyes-closed',
		slot: 'eyes',
		label: 'にっこり線',
		tags: ['happy', 'relaxed', 'リラックス', '^^'],
		file: '/avatar/eyes-closed.svg',
		zIndex: 30
	},
	{
		id: 'acc-none',
		slot: 'accessory',
		label: 'なし',
		tags: ['minimal', 'なし', 'すっきり'],
		file: '/avatar/acc-none.svg',
		zIndex: 40
	},
	{
		id: 'acc-bow',
		slot: 'accessory',
		label: 'ちょうネクタイ',
		tags: ['cute', 'formal', 'かわいい', '正装'],
		file: '/avatar/acc-bow.svg',
		zIndex: 40
	},
	{
		id: 'acc-chip',
		slot: 'accessory',
		label: 'チップ',
		tags: ['AI', 'GPU', 'ML', 'ちっぷ'],
		file: '/avatar/acc-chip.svg',
		zIndex: 40
	},
	{
		id: 'acc-party',
		slot: 'accessory',
		label: 'パーティ帽',
		tags: ['party', 'celebrate', 'お祝い', 'パーティ'],
		file: '/avatar/acc-party.svg',
		zIndex: 40
	}
];

export type Selection = Record<SlotId, string>;

export function defaultSelection(): Selection {
	const s = {} as Selection;
	for (const slot of SLOT_ORDER) {
		const first = PARTS.find((p) => p.slot === slot);
		if (first) s[slot] = first.id;
	}
	return s;
}

export function partsForSlot(slot: SlotId): Part[] {
	return PARTS.filter((p) => p.slot === slot);
}

export function partById(id: string): Part | undefined {
	return PARTS.find((p) => p.id === id);
}

export function sortedLayers(selection: Selection): Part[] {
	return SLOT_ORDER.map((slot) => partById(selection[slot]))
		.filter((p): p is Part => p !== undefined)
		.sort((a, b) => a.zIndex - b.zIndex);
}
