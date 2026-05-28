import { useState } from 'react';

type Scenario = 'light' | 'typical' | 'heavy';

interface Segment {
	id: string;
	label: string;
	tokens: number;
	color: string;
	colorDark: string;
}

interface ScenarioData {
	id: Scenario;
	label: string;
	blurb: string;
	segments: Segment[];
}

const WINDOW = 200_000;

const COLORS = {
	system: { c: 'rgb(14 165 233)', d: 'rgb(56 189 248)' },
	memory: { c: 'rgb(2 132 199)', d: 'rgb(125 211 252)' },
	mcp: { c: 'rgb(124 58 237)', d: 'rgb(167 139 250)' },
	skill: { c: 'rgb(217 119 6)', d: 'rgb(251 191 36)' },
	history: { c: 'rgb(16 185 129)', d: 'rgb(52 211 153)' },
	observations: { c: 'rgb(225 29 72)', d: 'rgb(251 113 133)' },
};

const SCENARIOS: ScenarioData[] = [
	{
		id: 'light',
		label: 'Light',
		blurb: 'Claude Code, no MCP servers loaded, short session. The default state nobody actually ships in.',
		segments: [
			{ id: 'system', label: 'System prompt', tokens: 4_200, color: COLORS.system.c, colorDark: COLORS.system.d },
			{ id: 'memory', label: 'Auto-memory + CLAUDE.md', tokens: 700, color: COLORS.memory.c, colorDark: COLORS.memory.d },
			{ id: 'mcp', label: 'MCP tool definitions', tokens: 120, color: COLORS.mcp.c, colorDark: COLORS.mcp.d },
			{ id: 'skill', label: 'Skill index', tokens: 450, color: COLORS.skill.c, colorDark: COLORS.skill.d },
			{ id: 'history', label: 'Conversation history', tokens: 5_000, color: COLORS.history.c, colorDark: COLORS.history.d },
			{ id: 'observations', label: 'Tool observations', tokens: 2_000, color: COLORS.observations.c, colorDark: COLORS.observations.d },
		],
	},
	{
		id: 'typical',
		label: 'Typical',
		blurb: 'A real coding session by mid-afternoon. One or two MCP servers, ten or so file reads, twenty turns of conversation.',
		segments: [
			{ id: 'system', label: 'System prompt', tokens: 4_200, color: COLORS.system.c, colorDark: COLORS.system.d },
			{ id: 'memory', label: 'Auto-memory + CLAUDE.md', tokens: 1_200, color: COLORS.memory.c, colorDark: COLORS.memory.d },
			{ id: 'mcp', label: 'MCP tool definitions', tokens: 35_000, color: COLORS.mcp.c, colorDark: COLORS.mcp.d },
			{ id: 'skill', label: 'Skill index', tokens: 700, color: COLORS.skill.c, colorDark: COLORS.skill.d },
			{ id: 'history', label: 'Conversation history', tokens: 40_000, color: COLORS.history.c, colorDark: COLORS.history.d },
			{ id: 'observations', label: 'Tool observations', tokens: 18_000, color: COLORS.observations.c, colorDark: COLORS.observations.d },
		],
	},
	{
		id: 'heavy',
		label: 'Heavy',
		blurb: 'GitHub + Playwright + IDE-integration servers loaded together. The configuration the mmntm.net writeup measured at 143K tokens of tool definitions before the user typed.',
		segments: [
			{ id: 'system', label: 'System prompt', tokens: 4_200, color: COLORS.system.c, colorDark: COLORS.system.d },
			{ id: 'memory', label: 'Auto-memory + CLAUDE.md', tokens: 4_500, color: COLORS.memory.c, colorDark: COLORS.memory.d },
			{ id: 'mcp', label: 'MCP tool definitions', tokens: 143_000, color: COLORS.mcp.c, colorDark: COLORS.mcp.d },
			{ id: 'skill', label: 'Skill index', tokens: 800, color: COLORS.skill.c, colorDark: COLORS.skill.d },
			{ id: 'history', label: 'Conversation history', tokens: 30_000, color: COLORS.history.c, colorDark: COLORS.history.d },
			{ id: 'observations', label: 'Tool observations', tokens: 15_000, color: COLORS.observations.c, colorDark: COLORS.observations.d },
		],
	},
];

function total(segs: Segment[]) {
	return segs.reduce((acc, s) => acc + s.tokens, 0);
}

function fmt(tokens: number) {
	if (tokens >= 1000) return `${(tokens / 1000).toFixed(tokens >= 10_000 ? 0 : 1)}K`;
	return tokens.toString();
}

export default function ContextBudgetVisualizer() {
	const [scenarioId, setScenarioId] = useState<Scenario>('typical');
	const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
	const used = total(scenario.segments);
	const free = Math.max(0, WINDOW - used);
	const usedPct = (used / WINDOW) * 100;

	return (
		<div
			data-context-budget
			className="not-prose my-10 rounded-2xl border border-sky-200/70 bg-sky-50/40 p-6 dark:border-sky-900/30 dark:bg-sky-950/15 sm:p-8"
		>
			<div className="mb-5">
				<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400/80">
					200K Claude window · what eats it
				</p>
				<p
					role="heading"
					aria-level={3}
					className="mt-2 text-lg font-semibold text-neutral-900 dark:text-neutral-100"
				>
					Where the tokens go before the user types
				</p>
			</div>

			<div role="tablist" aria-label="Scenario" className="mb-5 flex flex-wrap gap-2">
				{SCENARIOS.map((s) => {
					const isActive = s.id === scenarioId;
					return (
						<button
							key={s.id}
							type="button"
							role="tab"
							aria-selected={isActive}
							onClick={() => setScenarioId(s.id)}
							className={`rounded-lg border px-3.5 py-2 text-sm transition-all duration-150 ${
								isActive
									? 'border-sky-400 bg-sky-50 text-neutral-900 shadow-sm dark:border-sky-500/60 dark:bg-sky-500/10 dark:text-neutral-100'
									: 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60'
							}`}
						>
							<span className="font-medium">{s.label}</span>
						</button>
					);
				})}
			</div>

			<div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
				<p className="mb-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
					{scenario.blurb}
				</p>

				<div className="mb-3 flex items-baseline justify-between gap-2 text-sm">
					<span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
						Window utilization
					</span>
					<span className="font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
						<span className="font-semibold text-neutral-900 dark:text-neutral-100">
							{fmt(used)}
						</span>{' '}
						/ 200K <span className="text-neutral-400 dark:text-neutral-600">({usedPct.toFixed(0)}%)</span>
					</span>
				</div>

				<div
					className="flex h-7 w-full overflow-hidden rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900"
					role="img"
					aria-label={`Window utilization: ${used} of 200000 tokens used`}
				>
					{scenario.segments.map((seg) => (
						<div
							key={seg.id}
							className="h-full transition-all duration-300"
							style={{
								width: `${(seg.tokens / WINDOW) * 100}%`,
								background: `var(--bg-${seg.id})`,
							}}
							title={`${seg.label}: ${fmt(seg.tokens)} tokens`}
						/>
					))}
					{free > 0 && (
						<div
							className="h-full"
							style={{ width: `${(free / WINDOW) * 100}%` }}
							aria-label={`Free: ${fmt(free)} tokens`}
						/>
					)}
				</div>

				<style>
					{`
						[data-context-budget] {
							${scenario.segments.map((s) => `--bg-${s.id}: ${s.color};`).join('\n')}
						}
						:global(.dark) [data-context-budget] {
							${scenario.segments.map((s) => `--bg-${s.id}: ${s.colorDark};`).join('\n')}
						}
					`}
				</style>

				<ul className="mt-5 grid gap-2 sm:grid-cols-2">
					{scenario.segments.map((seg) => (
						<li
							key={seg.id}
							className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 bg-neutral-50/50 px-3 py-1.5 dark:border-neutral-800 dark:bg-neutral-900/50"
						>
							<span className="flex items-center gap-2 text-sm text-neutral-800 dark:text-neutral-200">
								<span
									className="inline-block h-2.5 w-2.5 rounded-sm"
									style={{ background: seg.color }}
									aria-hidden
								/>
								{seg.label}
							</span>
							<span className="font-mono text-[0.72rem] tabular-nums text-neutral-500 dark:text-neutral-500">
								{fmt(seg.tokens)} tok
								<span className="ml-1 text-neutral-400 dark:text-neutral-600">
									({((seg.tokens / WINDOW) * 100).toFixed(seg.tokens >= 1000 ? 1 : 2)}%)
								</span>
							</span>
						</li>
					))}
					<li className="flex items-center justify-between gap-3 rounded-md border border-dashed border-neutral-300 px-3 py-1.5 dark:border-neutral-700 sm:col-span-2">
						<span className="text-sm text-neutral-500 dark:text-neutral-500">
							Free for the user's question and the agent's response
						</span>
						<span
							className={`font-mono text-[0.72rem] tabular-nums ${
								free < 20_000
									? 'text-rose-600 dark:text-rose-400'
									: 'text-neutral-500 dark:text-neutral-500'
							}`}
						>
							{fmt(free)} tok
						</span>
					</li>
				</ul>
			</div>

			<p className="mt-5 text-[0.78rem] leading-relaxed text-neutral-500 dark:text-neutral-500">
				Startup-overhead figures (system prompt, memory, env info, MCP listing, skill index) from{' '}
				<a
					href="https://code.claude.com/docs/en/context-window"
					className="underline decoration-neutral-300 decoration-1 underline-offset-2 hover:decoration-neutral-500 dark:decoration-neutral-700 dark:hover:decoration-neutral-500"
					target="_blank"
					rel="noopener noreferrer"
				>
					Claude Code's published context-window doc
				</a>
				. Heavy MCP scenario uses the 143K-token measurement from the{' '}
				<a
					href="https://www.mmntm.net/articles/mcp-context-tax"
					className="underline decoration-neutral-300 decoration-1 underline-offset-2 hover:decoration-neutral-500 dark:decoration-neutral-700 dark:hover:decoration-neutral-500"
					target="_blank"
					rel="noopener noreferrer"
				>
					MCP context-tax writeup
				</a>
				. Conversation history and observation totals are typical mid-session figures.
			</p>
		</div>
	);
}
