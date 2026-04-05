import { PARTS, SLOT_ORDER, type Selection, type SlotId } from './catalog';

const validIdsBySlot = (): Map<SlotId, Set<string>> => {
	const m = new Map<SlotId, Set<string>>();
	for (const slot of SLOT_ORDER) {
		m.set(slot, new Set(PARTS.filter((p) => p.slot === slot).map((p) => p.id)));
	}
	return m;
};

const bySlot = validIdsBySlot();

export function validateAndFillSelection(raw: unknown): Selection {
	const out = {} as Selection;
	const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

	for (const slot of SLOT_ORDER) {
		const allowed = bySlot.get(slot)!;
		const v = obj[slot];
		const id = typeof v === 'string' && allowed.has(v) ? v : undefined;
		if (id) {
			out[slot] = id;
		} else {
			const fallback = PARTS.find((p) => p.slot === slot);
			if (fallback) out[slot] = fallback.id;
		}
	}
	return out;
}

export function compactCatalogForPrompt(): string {
	const lines: string[] = [];
	for (const slot of SLOT_ORDER) {
		const items = PARTS.filter((p) => p.slot === slot).map(
			(p) => `${p.id}(${p.label}; tags:${p.tags.join(',')})`
		);
		lines.push(`${slot}: ${items.join(' | ')}`);
	}
	return lines.join('\n');
}
