const cache = new Map<string, HTMLAudioElement>();

export function playSound(url: string, { volume = 1 }: { volume?: number } = {}) {
	if (typeof window === 'undefined') return;
	let audio = cache.get(url);
	if (!audio) {
		audio = new Audio(url);
		audio.preload = 'auto';
		cache.set(url, audio);
	}
	audio.volume = volume;
	audio.currentTime = 0;
	audio.play().catch(() => {});
}
