import { useMemo, useState, type ReactNode } from 'react';

type Bucket = 'mcp' | 'cli' | 'api' | 'skill';

interface Option {
	value: string;
	label: string;
	hint?: string;
	score: Partial<Record<Bucket, number>>;
	trifecta?: 'private' | 'untrusted';
}

interface Question {
	id: string;
	label: string;
	icon: ReactNode;
	options: Option[];
}

const iconProps = {
	width: 14,
	height: 14,
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.75,
	strokeLinecap: 'round' as const,
	strokeLinejoin: 'round' as const,
	'aria-hidden': true,
};

const UsersIcon = () => (
	<svg {...iconProps}>
		<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
		<circle cx="9" cy="7" r="4" />
		<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
		<path d="M16 3.13a4 4 0 0 1 0 7.75" />
	</svg>
);

const PackageIcon = () => (
	<svg {...iconProps}>
		<path d="M16.5 9.4 7.55 4.24" />
		<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
		<path d="m3.3 7 8.7 5 8.7-5" />
		<path d="M12 22V12" />
	</svg>
);

const KeyIcon = () => (
	<svg {...iconProps}>
		<circle cx="7.5" cy="15.5" r="3.5" />
		<path d="m21 2-9.6 9.6" />
		<path d="m15.5 7.5 3 3L22 7l-3-3" />
	</svg>
);

const ShieldIcon = () => (
	<svg {...iconProps}>
		<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3z" />
		<path d="M12 8v4" />
		<path d="M12 16h.01" />
	</svg>
);

const InboxIcon = () => (
	<svg {...iconProps}>
		<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
		<path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
	</svg>
);

const SparklesIcon = () => (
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

const CheckIcon = () => (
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

const AlertIcon = () => (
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
		<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
		<path d="M12 9v4" />
		<path d="M12 17h.01" />
	</svg>
);

const ArrowIcon = () => (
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

const questions: Question[] = [
	{
		id: 'consumer',
		label: 'Who will actually call this tool?',
		icon: <UsersIcon />,
		options: [
			{
				value: 'self',
				label: 'My own agent',
				hint: 'I write both the agent and the tool.',
				score: { cli: 2, api: 2 },
			},
			{
				value: 'external',
				label: 'A client I do not control',
				hint: 'Claude Desktop, Cursor, ChatGPT, IDE plugins.',
				score: { mcp: 3 },
			},
			{
				value: 'both',
				label: 'Both, depending on context',
				score: { mcp: 1, api: 1 },
			},
		],
	},
	{
		id: 'surface',
		label: 'What are you packaging?',
		icon: <PackageIcon />,
		options: [
			{
				value: 'capability',
				label: 'A capability the agent invokes',
				hint: 'Read, write, search, mutate state.',
				score: { mcp: 1, cli: 1, api: 1 },
			},
			{
				value: 'knowledge',
				label: 'Procedural knowledge or a runbook',
				hint: 'How to deploy, conventions, how this team does X.',
				score: { skill: 4 },
			},
			{
				value: 'rest',
				label: 'A stable REST surface that already exists',
				hint: 'Public OpenAPI, well-documented, agent-callable.',
				score: { api: 3 },
			},
		],
	},
	{
		id: 'state',
		label: 'Does it need session state, auth, or workspace context?',
		icon: <KeyIcon />,
		options: [
			{
				value: 'yes',
				label: 'Yes',
				hint: 'Long-lived session, OAuth, workspace-scoped data.',
				score: { mcp: 2 },
			},
			{
				value: 'no',
				label: 'No, each call is independent',
				score: { cli: 1, api: 1 },
			},
		],
	},
	{
		id: 'private',
		label: 'Does it touch private user or workspace data?',
		icon: <ShieldIcon />,
		options: [
			{ value: 'yes', label: 'Yes', score: {}, trifecta: 'private' },
			{ value: 'no', label: 'No, public data only', score: { mcp: 1 } },
		],
	},
	{
		id: 'untrusted',
		label: 'Does it ingest content from sources you do not control?',
		icon: <InboxIcon />,
		options: [
			{
				value: 'yes',
				label: 'Yes',
				hint: 'User submissions, scraped pages, error payloads, inbound email.',
				score: {},
				trifecta: 'untrusted',
			},
			{ value: 'no', label: 'No', score: {} },
		],
	},
];

const labels: Record<Bucket, string> = {
	mcp: 'Build an MCP server',
	cli: 'Ship a CLI the agent shells out to',
	api: 'Call the API directly',
	skill: 'Write a Skill or prompt file',
};

const reasoning: Record<Bucket, string> = {
	mcp: 'A client you do not control needs a uniform way to discover and invoke what you wrote. That is exactly the host-to-tool case MCP was built for.',
	cli: 'You write both ends, so the protocol is overhead. Pipe stdin and stdout. Agents already know shells.',
	api: 'The surface is stable and stateless. Hand the agent the spec and let it call HTTP. No wrapper needed.',
	skill: 'You are shipping knowledge, not a capability. A markdown file the agent loads on demand is lighter than a tool the model has to learn.',
};

export default function McpDecisionTool() {
	const [answers, setAnswers] = useState<Record<string, string>>({});

	const select = (qid: string, value: string) => {
		setAnswers((prev) => ({ ...prev, [qid]: value }));
	};

	const reset = () => setAnswers({});

	const { recommendation, totalScore, trifectaRisk, answeredCount } = useMemo(() => {
		const totals: Record<Bucket, number> = { mcp: 0, cli: 0, api: 0, skill: 0 };
		const flags = new Set<string>();
		let answered = 0;

		for (const q of questions) {
			const value = answers[q.id];
			if (!value) continue;
			answered += 1;
			const opt = q.options.find((o) => o.value === value);
			if (!opt) continue;
			for (const [bucket, delta] of Object.entries(opt.score)) {
				totals[bucket as Bucket] += delta ?? 0;
			}
			if (opt.trifecta) flags.add(opt.trifecta);
		}

		const sorted = (Object.entries(totals) as Array<[Bucket, number]>).sort((a, b) => b[1] - a[1]);
		const top = sorted[0];
		const total = sorted.reduce((sum, [, v]) => sum + v, 0);
		return {
			recommendation: total > 0 ? top[0] : null,
			totalScore: totals,
			trifectaRisk: flags.size === 2,
			answeredCount: answered,
		};
	}, [answers]);

	const complete = answeredCount === questions.length;

	return (
		<div
			data-mcp-tool
			className="not-prose my-10 rounded-2xl border border-sky-200/70 bg-sky-50/40 p-6 dark:border-sky-900/30 dark:bg-sky-950/15 sm:p-8"
		>
			<div className="mb-6 flex items-start justify-between gap-4">
				<div>
					<p className="flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400/80">
						<span className="text-sky-500 dark:text-sky-400">
							<SparklesIcon />
						</span>
						Decision picker
					</p>
					<p
						role="heading"
						aria-level={3}
						className="mt-2 text-lg font-semibold text-neutral-900 dark:text-neutral-100"
					>
						Should this be an MCP server?
					</p>
				</div>
				{answeredCount > 0 && (
					<button
						type="button"
						onClick={reset}
						className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100"
					>
						Reset
					</button>
				)}
			</div>

			<div className="space-y-6">
				{questions.map((q, idx) => {
					const selected = answers[q.id];
					return (
						<fieldset key={q.id} className="border-0 p-0">
							<legend className="mb-3 flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
								<span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
									{q.icon}
								</span>
								<span className="font-mono text-xs text-neutral-400 dark:text-neutral-600 tabular-nums">
									{String(idx + 1).padStart(2, '0')}
								</span>
								<span>{q.label}</span>
							</legend>
							<div className="flex flex-wrap gap-2">
								{q.options.map((opt) => {
									const isSelected = selected === opt.value;
									return (
										<button
											key={opt.value}
											type="button"
											onClick={() => select(q.id, opt.value)}
											aria-pressed={isSelected}
											title={opt.hint}
											className={`group relative rounded-lg border px-3.5 py-2 text-left text-sm transition-all duration-150 ${
												isSelected
													? 'border-sky-400 bg-sky-50 text-neutral-900 shadow-sm dark:border-sky-500/60 dark:bg-sky-500/10 dark:text-neutral-100'
													: 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60'
											}`}
										>
											<span className="flex items-center gap-1.5 font-medium">
												{isSelected && (
													<span className="text-sky-600 dark:text-sky-400">
														<CheckIcon />
													</span>
												)}
												{opt.label}
											</span>
											{opt.hint && (
												<span className="mt-0.5 block text-[0.75rem] leading-snug text-neutral-500 dark:text-neutral-500">
													{opt.hint}
												</span>
											)}
										</button>
									);
								})}
							</div>
						</fieldset>
					);
				})}
			</div>

			<div
				className={`mt-8 rounded-xl border p-5 transition-opacity duration-200 ${
					recommendation
						? 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950'
						: 'border-dashed border-neutral-300 bg-transparent opacity-70 dark:border-neutral-700'
				}`}
				aria-live="polite"
			>
				<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-500">
					{complete ? 'Recommendation' : `Recommendation (${answeredCount}/${questions.length} answered)`}
				</p>
				{recommendation ? (
					<>
						<p className="mt-2 flex items-center gap-2 text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
							<span className="text-sky-500 dark:text-sky-400">
								<ArrowIcon />
							</span>
							{labels[recommendation]}
						</p>
						<p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
							{reasoning[recommendation]}
						</p>

						{trifectaRisk && (
							<div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/70 p-4 text-sm dark:border-rose-900/60 dark:bg-rose-950/30">
								<p className="flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-rose-700 dark:text-rose-400">
									<AlertIcon />
									Trifecta warning
								</p>
								<p className="mt-1.5 leading-relaxed text-rose-900 dark:text-rose-200">
									Private data plus untrusted content plus an agent with external comms is the
									lethal trifecta. Whichever wrapper you pick, design the deployment as if it will
									be exploited: narrow scopes, strict allowlists, no exfil paths from this tool to
									anything else the agent can reach.
								</p>
							</div>
						)}

						<div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
							{(Object.keys(totalScore) as Bucket[]).map((bucket) => {
								const score = totalScore[bucket];
								const max = Math.max(...Object.values(totalScore), 1);
								return (
									<div
										key={bucket}
										className="rounded-md border border-neutral-200 bg-neutral-50/50 px-2.5 py-2 dark:border-neutral-800 dark:bg-neutral-900/50"
									>
										<p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
											{bucket === 'mcp'
												? 'MCP'
												: bucket === 'cli'
													? 'CLI'
													: bucket === 'api'
														? 'API'
														: 'Skill'}
										</p>
										<div className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
											<div
												className={`h-full rounded-full transition-all duration-300 ${
													bucket === recommendation
														? 'bg-sky-400'
														: 'bg-neutral-400 dark:bg-neutral-600'
												}`}
												style={{ width: `${(score / max) * 100}%` }}
											/>
										</div>
									</div>
								);
							})}
						</div>
					</>
				) : (
					<p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-500">
						Pick an option above to see a recommendation.
					</p>
				)}
			</div>
		</div>
	);
}
