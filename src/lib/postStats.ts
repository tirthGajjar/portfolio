const WORDS_PER_MINUTE = 200;
const WORDS_PER_TOKEN = 0.75;

export interface PostStats {
	words: number;
	tokens: number;
	minutes: number;
}

export function computePostStats(body: string | undefined | null): PostStats {
	const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
	const tokens = Math.round(words / WORDS_PER_TOKEN);
	const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
	return { words, tokens, minutes };
}

export function formatTokens(tokens: number): string {
	if (tokens < 1000) return `${tokens}`;
	const k = tokens / 1000;
	return k >= 10 ? `${Math.round(k)}k` : `${k.toFixed(1)}k`;
}
