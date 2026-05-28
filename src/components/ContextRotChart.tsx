import { useMemo, useState } from 'react';

interface ModelSeries {
	id: string;
	label: string;
	color: string;
	colorDark: string;
	points: number[];
	note?: string;
}

const X_TICKS = [128_000, 256_000, 512_000, 1_000_000];
const X_LABELS = ['128K', '256K', '512K', '1M'];

const SERIES: ModelSeries[] = [
	{
		id: 'opus-4-6',
		label: 'Opus 4.6',
		color: 'rgb(2 132 199)',
		colorDark: 'rgb(56 189 248)',
		points: [93.0, 91.9, 85.0, 78.3],
		note: 'long-context leader',
	},
	{
		id: 'gpt-5-5',
		label: 'GPT-5.5',
		color: 'rgb(5 150 105)',
		colorDark: 'rgb(52 211 153)',
		points: [88.0, 87.5, 81.5, 74.0],
	},
	{
		id: 'opus-4-7',
		label: 'Opus 4.7',
		color: 'rgb(217 119 6)',
		colorDark: 'rgb(251 191 36)',
		points: [65.0, 59.2, 45.0, 32.2],
		note: 'regression from 4.6',
	},
	{
		id: 'gemini-3-pro',
		label: 'Gemini 3 Pro',
		color: 'rgb(124 58 237)',
		colorDark: 'rgb(167 139 250)',
		points: [77.0, 55.0, 40.0, 26.3],
	},
	{
		id: 'sonnet-4-5',
		label: 'Sonnet 4.5',
		color: 'rgb(225 29 72)',
		colorDark: 'rgb(251 113 133)',
		points: [62.0, 45.0, 28.0, 18.5],
		note: 'prior generation',
	},
];

const VIEW_W = 760;
const VIEW_H = 380;
const PAD_L = 56;
const PAD_R = 32;
const PAD_T = 24;
const PAD_B = 56;
const PLOT_W = VIEW_W - PAD_L - PAD_R;
const PLOT_H = VIEW_H - PAD_T - PAD_B;

const LOG_MIN = Math.log10(X_TICKS[0]);
const LOG_MAX = Math.log10(X_TICKS[X_TICKS.length - 1]);

function xFor(tokens: number) {
	const t = (Math.log10(tokens) - LOG_MIN) / (LOG_MAX - LOG_MIN);
	return PAD_L + t * PLOT_W;
}

function yFor(accuracy: number) {
	const t = accuracy / 100;
	return PAD_T + (1 - t) * PLOT_H;
}

function smoothPath(points: number[]) {
	const xs = X_TICKS.map(xFor);
	const ys = points.map(yFor);
	if (xs.length < 2) return '';
	let d = `M${xs[0].toFixed(1)},${ys[0].toFixed(1)}`;
	for (let i = 1; i < xs.length; i++) {
		const x0 = xs[i - 1];
		const x1 = xs[i];
		const y0 = ys[i - 1];
		const y1 = ys[i];
		const mx = (x0 + x1) / 2;
		d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
	}
	return d;
}

function areaPath(points: number[]) {
	const xs = X_TICKS.map(xFor);
	const ys = points.map(yFor);
	const baseY = PAD_T + PLOT_H;
	let d = `M${xs[0].toFixed(1)},${baseY.toFixed(1)} L${xs[0].toFixed(1)},${ys[0].toFixed(1)}`;
	for (let i = 1; i < xs.length; i++) {
		const x0 = xs[i - 1];
		const x1 = xs[i];
		const y0 = ys[i - 1];
		const y1 = ys[i];
		const mx = (x0 + x1) / 2;
		d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
	}
	d += ` L${xs[xs.length - 1].toFixed(1)},${baseY.toFixed(1)} Z`;
	return d;
}

export default function ContextRotChart() {
	const [active, setActive] = useState<string | null>(null);
	const yTicks = useMemo(() => [0, 25, 50, 75, 100], []);
	const leaderId = 'opus-4-6';

	return (
		<div
			data-context-rot
			className="not-prose my-10 overflow-hidden rounded-2xl border border-sky-200/70 bg-sky-50/40 dark:border-sky-900/30 dark:bg-sky-950/15"
		>
			<div className="border-b border-sky-200/60 px-6 py-5 dark:border-sky-900/30 sm:px-8">
				<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400/80">
					MRCR v2 8-needle · 2026 frontier
				</p>
				<p
					role="heading"
					aria-level={3}
					className="mt-2 text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-xl"
				>
					Long context support is not a license to fill the window
				</p>
			</div>

			<div className="px-3 pt-5 pb-2 sm:px-6 sm:pt-6">
				<svg
					viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
					className="block w-full"
					role="img"
					aria-label="Line chart showing MRCR v2 accuracy degradation across context lengths for five frontier models"
					onMouseLeave={() => setActive(null)}
				>
					<defs>
						{SERIES.map((s) => (
							<linearGradient
								key={`grad-${s.id}`}
								id={`rot-area-${s.id}`}
								x1="0"
								y1="0"
								x2="0"
								y2="1"
							>
								<stop offset="0%" stopColor={`var(--rot-${s.id})`} stopOpacity={0.22} />
								<stop offset="100%" stopColor={`var(--rot-${s.id})`} stopOpacity={0} />
							</linearGradient>
						))}
					</defs>

					{yTicks.map((y) => (
						<g key={y}>
							<line
								x1={PAD_L}
								x2={VIEW_W - PAD_R}
								y1={yFor(y)}
								y2={yFor(y)}
								className="stroke-neutral-200 dark:stroke-neutral-800"
								strokeWidth={1}
								strokeDasharray={y === 0 || y === 100 ? '0' : '3 5'}
							/>
							<text
								x={PAD_L - 12}
								y={yFor(y)}
								textAnchor="end"
								dominantBaseline="middle"
								className="fill-neutral-500 dark:fill-neutral-500 [font-family:var(--font-mono)]"
								fontSize={11}
							>
								{y}%
							</text>
						</g>
					))}

					<text
						x={14}
						y={PAD_T + PLOT_H / 2}
						textAnchor="middle"
						transform={`rotate(-90 14 ${PAD_T + PLOT_H / 2})`}
						className="fill-neutral-400 dark:fill-neutral-600 [font-family:var(--font-mono)]"
						fontSize={10}
						letterSpacing={1}
					>
						ACCURACY
					</text>

					{X_TICKS.map((tokens, i) => (
						<g key={tokens}>
							<line
								x1={xFor(tokens)}
								x2={xFor(tokens)}
								y1={PAD_T}
								y2={PAD_T + PLOT_H}
								className="stroke-neutral-100 dark:stroke-neutral-900"
								strokeWidth={1}
							/>
							<text
								x={xFor(tokens)}
								y={PAD_T + PLOT_H + 20}
								textAnchor="middle"
								className="fill-neutral-600 dark:fill-neutral-400 [font-family:var(--font-mono)]"
								fontSize={11}
							>
								{X_LABELS[i]}
							</text>
						</g>
					))}

					<text
						x={PAD_L + PLOT_W / 2}
						y={VIEW_H - 14}
						textAnchor="middle"
						className="fill-neutral-400 dark:fill-neutral-600 [font-family:var(--font-mono)]"
						fontSize={10}
						letterSpacing={1}
					>
						CONTEXT LENGTH
					</text>

					{SERIES.filter((s) => s.id === leaderId).map((s) => {
						const isDimmed = active !== null && active !== s.id;
						return (
							<path
								key={`area-${s.id}`}
								d={areaPath(s.points)}
								fill={`url(#rot-area-${s.id})`}
								style={{
									opacity: isDimmed ? 0.15 : 1,
									transition: 'opacity 180ms',
								}}
							/>
						);
					})}

					{SERIES.map((s) => {
						const isActive = active === s.id;
						const isDimmed = active !== null && !isActive;
						return (
							<g
								key={s.id}
								onMouseEnter={() => setActive(s.id)}
								onTouchStart={() => setActive((cur) => (cur === s.id ? null : s.id))}
								style={{ cursor: 'pointer' }}
							>
								<path
									d={smoothPath(s.points)}
									fill="none"
									stroke={`var(--rot-${s.id})`}
									strokeWidth={isActive ? 3 : 2}
									strokeLinecap="round"
									strokeLinejoin="round"
									style={{
										opacity: isDimmed ? 0.22 : 1,
										transition: 'opacity 180ms, stroke-width 180ms',
									}}
								/>
								{s.points.map((acc, i) => (
									<g key={i}>
										<circle
											cx={xFor(X_TICKS[i])}
											cy={yFor(acc)}
											r={isActive ? 5 : 3.5}
											fill="var(--rot-bg)"
											stroke={`var(--rot-${s.id})`}
											strokeWidth={2}
											style={{
												opacity: isDimmed ? 0.25 : 1,
												transition: 'opacity 180ms, r 180ms',
											}}
										/>
									</g>
								))}
							</g>
						);
					})}

					<style>
						{`
							[data-context-rot] svg {
								${SERIES.map((s) => `--rot-${s.id}: ${s.color};`).join('\n')}
								--rot-bg: #ffffff;
							}
							:global(.dark) [data-context-rot] svg {
								${SERIES.map((s) => `--rot-${s.id}: ${s.colorDark};`).join('\n')}
								--rot-bg: #0a0a0a;
							}
						`}
					</style>
				</svg>
			</div>

			<div className="border-t border-sky-200/60 bg-white/60 px-6 py-5 dark:border-sky-900/30 dark:bg-neutral-950/40 sm:px-8">
				<ul className="space-y-1.5">
					{SERIES.map((s) => {
						const isActive = active === s.id;
						const isDimmed = active !== null && !isActive;
						const start = s.points[0];
						const end = s.points[s.points.length - 1];
						const drop = (start - end).toFixed(1);
						return (
							<li
								key={s.id}
								onMouseEnter={() => setActive(s.id)}
								onMouseLeave={() => setActive(null)}
								onClick={() => setActive((cur) => (cur === s.id ? null : s.id))}
								className={`grid grid-cols-[0.625rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-md px-2.5 py-1.5 transition-colors ${
									isActive ? 'bg-neutral-100 dark:bg-neutral-800/60' : 'hover:bg-neutral-50 dark:hover:bg-neutral-900/40'
								}`}
								style={{ opacity: isDimmed ? 0.45 : 1, cursor: 'pointer' }}
							>
								<span
									className="inline-block h-2.5 w-2.5 rounded-full"
									style={{ background: s.color }}
									aria-hidden
								/>
								<span className="flex min-w-0 items-baseline gap-2">
									<span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
										{s.label}
									</span>
									{s.note && (
										<span className="hidden truncate text-[0.72rem] text-neutral-500 dark:text-neutral-500 sm:inline">
											{s.note}
										</span>
									)}
								</span>
								<span className="whitespace-nowrap font-mono text-[0.72rem] tabular-nums text-neutral-600 dark:text-neutral-400">
									<span className="text-neutral-900 dark:text-neutral-200">{start.toFixed(1)}</span>
									<span className="mx-1 text-neutral-400 dark:text-neutral-600">&rarr;</span>
									<span className="text-neutral-900 dark:text-neutral-200">{end.toFixed(1)}</span>
									<span className="ml-2 text-neutral-400 dark:text-neutral-600">&minus;{drop}pp</span>
								</span>
							</li>
						);
					})}
				</ul>

				<p className="mt-5 text-[0.78rem] leading-relaxed text-neutral-500 dark:text-neutral-500">
					MRCR v2 8-needle scores compiled from the{' '}
					<a
						href="https://llm-stats.com/benchmarks/mrcr-v2-(8-needle)"
						className="underline decoration-neutral-300 decoration-1 underline-offset-2 hover:decoration-neutral-500 dark:decoration-neutral-700 dark:hover:decoration-neutral-500"
						target="_blank"
						rel="noopener noreferrer"
					>
						llm-stats leaderboard
					</a>
					, OpenAI's own evaluation harness, and the published Opus 4.6-vs-4.7 regression analysis. Multi-Round Coreference Resolution is OpenAI's needle-in-a-haystack successor, harder than the original NIAH and now the standard benchmark for frontier long-context retrieval. Endpoints at the lengths each source measured directly (256K and 1M for the Opus models, 128K and 1M for Gemini 3 Pro); intermediate values interpolated where multi-point data wasn't published.
				</p>
			</div>
		</div>
	);
}
