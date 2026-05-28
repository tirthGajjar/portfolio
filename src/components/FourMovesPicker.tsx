import { useMemo, useState, type ReactNode } from 'react';

type Move = 'write' | 'select' | 'compress' | 'isolate';

interface Symptom {
	id: string;
	label: string;
	hint: string;
	scores: Partial<Record<Move, number>>;
}

const SYMPTOMS: Symptom[] = [
	{
		id: 'startup-bloat',
		label: 'Context is mostly full before the user types',
		hint: 'Tool definitions, system prompt, and memory eat 50%+ of the window at session start.',
		scores: { select: 3, write: 1 },
	},
	{
		id: 'tool-confusion',
		label: 'Agent picks the wrong tool from a large surface',
		hint: 'Symptoms: tools called in the wrong order, similar tools confused, dropped after 30+ in the surface.',
		scores: { select: 3 },
	},
	{
		id: 'forgot-goal',
		label: 'Agent has lost the plan around turn 20+',
		hint: 'Repeats earlier actions, asks for instructions already given, ignores the original ask.',
		scores: { write: 3, compress: 1 },
	},
	{
		id: 'context-stale',
		label: 'Window is full of old, no-longer-relevant tool output',
		hint: 'A long file read, an old search result, a verbose API response that hasn\'t been touched in 10 turns.',
		scores: { compress: 2, write: 2 },
	},
	{
		id: 'parallel-coupling',
		label: 'Sub-tasks need to run independently but stay coherent',
		hint: 'Parallel research, multi-source aggregation, anything where one window per sub-task pays for itself.',
		scores: { isolate: 3 },
	},
	{
		id: 'observation-bloat',
		label: 'A tool returned a payload that\'s 80% noise',
		hint: 'Spreadsheet rows, web page HTML, log dumps, anything where the agent only needed a slice.',
		scores: { isolate: 2, select: 2 },
	},
	{
		id: 'cache-decay',
		label: 'Cache hit rate dropped suddenly',
		hint: 'Dynamic timestamps in system prompt, tools added mid-session, non-deterministic serialization. Not really one of the four moves; flagged separately below.',
		scores: {},
	},
	{
		id: 'cross-session',
		label: 'Information should outlive this session',
		hint: 'User preferences, project conventions, learned facts about a codebase that the next session should know.',
		scores: { write: 3 },
	},
];

const MOVE_LABELS: Record<Move, string> = {
	write: 'Write',
	select: 'Select',
	compress: 'Compress',
	isolate: 'Isolate',
};

const MOVE_TAGLINES: Record<Move, string> = {
	write: 'Push state out of the window.',
	select: 'Pull state in on demand.',
	compress: 'Replace state with a smaller representation.',
	isolate: 'Run a separate context.',
};

const MOVE_TACTICS: Record<Move, string[]> = {
	write: [
		'Offload large tool outputs to disk; pass paths or URLs in the next turn.',
		'Maintain a `todo.md` the agent rewrites at the end of every turn and re-reads at the top of the next.',
		'Persist long-term facts (user preferences, project conventions) to a memory file the agent reads on session start, not into the system prompt.',
		'For long file reads, replace inline content with `path + summary` after the first turn that referenced it.',
	],
	select: [
		'Defer-load MCP tool definitions; expose a `search` tool over the catalog instead of all tools eagerly.',
		'Use retrieval (RAG, contextual retrieval, reranking) instead of stuffing reference docs into the prompt.',
		'For large API surfaces, expose two tools (`search`, `execute`) backed by an OpenAPI catalog the agent navigates.',
		'Lazy-expand tool schemas via `expandSchema` patterns when only one parameter is needed.',
	],
	compress: [
		'Boundary-summarize: use a separate model for summarization at sub-agent or task transitions.',
		'Trigger auto-compact at ~80% utilization, not at the cliff.',
		'Drop redundant tool observations (repeated reads of the same file, retry storms with identical outputs) before summarizing.',
		'Preserve trace structure where possible. Prose summaries of tool-call sequences lose the implicit decisions.',
	],
	isolate: [
		'Spawn sub-agents for genuinely parallel work (independent research branches, multi-source aggregation).',
		'Run agent-emitted code in a sandbox so intermediate results stay out of the prompt unless explicitly returned.',
		'Filter inside the sandbox; surface only the rows or fields the orchestrator needs.',
		'Don\'t use sub-agents for tightly-coupled work like coding. Cognition\'s Flappy Bird example exists for a reason.',
	],
};

function CheckIcon() {
	return (
		<svg
			width={12}
			height={12}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2.5}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	);
}

function SparklesIcon() {
	return (
		<svg
			width={14}
			height={14}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z" />
		</svg>
	);
}

function ArrowIcon() {
	return (
		<svg
			width={16}
			height={16}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<path d="M5 12h14" />
			<path d="m12 5 7 7-7 7" />
		</svg>
	);
}

export default function FourMovesPicker() {
	const [selected, setSelected] = useState<Set<string>>(new Set());

	const toggle = (id: string) => {
		setSelected((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	const reset = () => setSelected(new Set());

	const { totals, top, cacheFlagged } = useMemo(() => {
		const sums: Record<Move, number> = { write: 0, select: 0, compress: 0, isolate: 0 };
		let cache = false;
		for (const id of selected) {
			const s = SYMPTOMS.find((x) => x.id === id);
			if (!s) continue;
			if (s.id === 'cache-decay') cache = true;
			for (const [m, v] of Object.entries(s.scores)) {
				sums[m as Move] += v ?? 0;
			}
		}
		const sorted = (Object.entries(sums) as Array<[Move, number]>).sort((a, b) => b[1] - a[1]);
		return {
			totals: sums,
			top: sorted[0][1] > 0 ? sorted[0][0] : null,
			cacheFlagged: cache,
		};
	}, [selected]);

	const maxScore = Math.max(1, ...Object.values(totals));

	return (
		<div
			data-four-moves
			className="not-prose my-10 rounded-2xl border border-sky-200/70 bg-sky-50/40 p-6 dark:border-sky-900/30 dark:bg-sky-950/15 sm:p-8"
		>
			<div className="mb-6 flex items-start justify-between gap-4">
				<div>
					<p className="flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400/80">
						<span className="text-sky-500 dark:text-sky-400">
							<SparklesIcon />
						</span>
						Symptom picker
					</p>
					<p
						role="heading"
						aria-level={3}
						className="mt-2 text-lg font-semibold text-neutral-900 dark:text-neutral-100"
					>
						Which move does your symptom want?
					</p>
				</div>
				{selected.size > 0 && (
					<button
						type="button"
						onClick={reset}
						className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100"
					>
						Reset
					</button>
				)}
			</div>

			<p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
				Pick every symptom you see in your stack. Most agents have more than one.
			</p>

			<div className="grid gap-2 sm:grid-cols-2">
				{SYMPTOMS.map((s) => {
					const isSelected = selected.has(s.id);
					return (
						<button
							key={s.id}
							type="button"
							onClick={() => toggle(s.id)}
							aria-pressed={isSelected}
							className={`group relative rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
								isSelected
									? 'border-sky-400 bg-sky-50 text-neutral-900 shadow-sm dark:border-sky-500/60 dark:bg-sky-500/10 dark:text-neutral-100'
									: 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60'
							}`}
						>
							<span className="flex items-start gap-2 font-medium leading-snug">
								{isSelected && (
									<span className="mt-0.5 shrink-0 text-sky-600 dark:text-sky-400">
										<CheckIcon />
									</span>
								)}
								<span>{s.label}</span>
							</span>
							<span className="mt-1 block text-[0.75rem] leading-snug text-neutral-500 dark:text-neutral-500">
								{s.hint}
							</span>
						</button>
					);
				})}
			</div>

			<div
				className={`mt-8 rounded-xl border p-5 transition-opacity duration-200 ${
					top
						? 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950'
						: 'border-dashed border-neutral-300 bg-transparent opacity-70 dark:border-neutral-700'
				}`}
				aria-live="polite"
			>
				<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-500">
					{top ? 'Primary move' : `Primary move (${selected.size} symptom${selected.size === 1 ? '' : 's'} selected)`}
				</p>
				{top ? (
					<>
						<p className="mt-2 flex items-center gap-2 text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
							<span className="text-sky-500 dark:text-sky-400">
								<ArrowIcon />
							</span>
							{MOVE_LABELS[top]}
						</p>
						<p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
							{MOVE_TAGLINES[top]}
						</p>

						<ul className="mt-4 space-y-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
							{MOVE_TACTICS[top].map((t, i) => (
								<li key={i} className="flex gap-2">
									<span className="mt-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-sky-500 dark:bg-sky-400" />
									<span>{t}</span>
								</li>
							))}
						</ul>

						{cacheFlagged && (
							<div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm dark:border-amber-900/60 dark:bg-amber-950/30">
								<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
									Cross-cutting: KV cache regression
								</p>
								<p className="mt-1.5 leading-relaxed text-amber-900 dark:text-amber-200">
									Cache decay is a prompt-construction bug, not one of the four moves. Audit for dynamic timestamps in the system prompt, non-deterministic JSON serialization, or tools added or removed mid-session. Watch <code className="rounded bg-amber-100/60 px-1 dark:bg-amber-900/30">cache_read_input_tokens / cache_creation_input_tokens</code> as a ratio.
								</p>
							</div>
						)}

						<div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
							{(Object.keys(totals) as Move[]).map((m) => (
								<div
									key={m}
									className="rounded-md border border-neutral-200 bg-neutral-50/50 px-2.5 py-2 dark:border-neutral-800 dark:bg-neutral-900/50"
								>
									<p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
										{MOVE_LABELS[m]}
									</p>
									<div className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
										<div
											className={`h-full rounded-full transition-all duration-300 ${
												m === top
													? 'bg-sky-400'
													: 'bg-neutral-400 dark:bg-neutral-600'
											}`}
											style={{ width: `${(totals[m] / maxScore) * 100}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</>
				) : (
					<p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-500">
						Pick at least one symptom above to see the primary move and tactics.
					</p>
				)}
			</div>
		</div>
	);
}
