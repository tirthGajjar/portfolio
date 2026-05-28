import { useState } from 'react';

type Version = 'v1' | 'v2' | 'v3';
type Direction = 'request' | 'response';

interface Step {
	direction: Direction;
	label: string;
	tokens: number;
}

interface Trace {
	tabLabel: string;
	surface: string;
	toolDefTokens: number;
	steps: Step[];
}

const QUERY = 'List issues assigned to bob@example.com, with labels and current state.';

const TRACES: Record<Version, Trace> = {
	v1: {
		tabLabel: 'v1 · 30+ tools',
		surface: '30+ tools mirroring GraphQL endpoints',
		toolDefTokens: 3000,
		steps: [
			{ direction: 'request', label: 'get_user_by_email("bob@example.com")', tokens: 24 },
			{ direction: 'response', label: '{ id: "u_4f2a" }', tokens: 12 },
			{ direction: 'request', label: 'get_user_issues("u_4f2a")', tokens: 18 },
			{ direction: 'response', label: '[{ id, title }, …×12]', tokens: 312 },
			{ direction: 'request', label: 'get_issue_labels("i_1f2b")', tokens: 22 },
			{ direction: 'response', label: '[{ name: "bug" }, { name: "p1" }]', tokens: 38 },
			{ direction: 'request', label: 'get_issue_state("i_1f2b")', tokens: 22 },
			{ direction: 'response', label: '{ state: "in_progress" }', tokens: 24 },
			{ direction: 'request', label: 'get_issue_assignees("i_1f2b")', tokens: 24 },
			{ direction: 'response', label: '[{ name: "Bob" }]', tokens: 24 },
		],
	},
	v2: {
		tabLabel: 'v2 · 7 tools',
		surface: 'get_issue_info(issue_id, info_category) collapses the per-issue fanout',
		toolDefTokens: 700,
		steps: [
			{ direction: 'request', label: 'get_user_by_email("bob@example.com")', tokens: 24 },
			{ direction: 'response', label: '{ id: "u_4f2a" }', tokens: 12 },
			{ direction: 'request', label: 'get_user_issues("u_4f2a")', tokens: 18 },
			{ direction: 'response', label: '[{ id, title }, …×12]', tokens: 312 },
			{
				direction: 'request',
				label: 'get_issue_info("i_1f2b", ["labels","state","assignees"])',
				tokens: 36,
			},
			{
				direction: 'response',
				label: '{ labels: […], state: …, assignees: […] }',
				tokens: 78,
			},
		],
	},
	v3: {
		tabLabel: 'v3 · 2 tools',
		surface: 'execute_readonly_query and execute_mutation_query, raw GraphQL passthrough',
		toolDefTokens: 240,
		steps: [
			{
				direction: 'request',
				label:
					'execute_readonly_query(`{ user(email: "bob@example.com") { issues { nodes { id title state { name } labels { nodes { name } } assignee { name } } } } }`)',
				tokens: 96,
			},
			{
				direction: 'response',
				label: '{ user: { issues: { nodes: [ {…}, …×12 ] } } }',
				tokens: 332,
			},
		],
	},
};

const VERSIONS: Version[] = ['v1', 'v2', 'v3'];

function roundTripCount(trace: Trace) {
	return trace.steps.filter((s) => s.direction === 'request').length;
}

function roundTripTokens(trace: Trace) {
	return trace.steps.reduce((acc, s) => acc + s.tokens, 0);
}

function totalTokens(trace: Trace) {
	return trace.toolDefTokens + roundTripTokens(trace);
}

const MAX_TOTAL = Math.max(...VERSIONS.map((v) => totalTokens(TRACES[v])));

function ArrowOut() {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 14 14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M2 7h9" />
			<path d="M7.5 3.5L11 7l-3.5 3.5" />
		</svg>
	);
}

function ArrowIn() {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 14 14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 7H3" />
			<path d="M6.5 3.5L3 7l3.5 3.5" />
		</svg>
	);
}

export default function LinearRoundTripDiagram() {
	const [version, setVersion] = useState<Version>('v1');
	const trace = TRACES[version];
	const trips = roundTripCount(trace);
	const tripTokens = roundTripTokens(trace);
	const total = totalTokens(trace);

	return (
		<div
			data-linear-roundtrip
			className="not-prose my-10 rounded-2xl border border-sky-200/70 bg-sky-50/40 p-6 dark:border-sky-900/30 dark:bg-sky-950/15 sm:p-8"
		>
			<div className="mb-5">
				<p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400/80">
					Linear MCP · same query, three implementations
				</p>
				<p
					role="heading"
					aria-level={3}
					className="mt-2 text-lg font-semibold text-neutral-900 dark:text-neutral-100"
				>
					What ruthless curation actually buys you
				</p>
			</div>

			<div className="mb-5 rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
				<p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
					Query
				</p>
				<p className="mt-1 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
					{QUERY}
				</p>
			</div>

			<div role="tablist" aria-label="Linear MCP version" className="mb-5 flex flex-wrap gap-2">
				{VERSIONS.map((v) => {
					const isActive = v === version;
					return (
						<button
							key={v}
							type="button"
							role="tab"
							aria-selected={isActive}
							onClick={() => setVersion(v)}
							className={`rounded-lg border px-3.5 py-2 text-left text-sm transition-all duration-150 ${
								isActive
									? 'border-sky-400 bg-sky-50 text-neutral-900 shadow-sm dark:border-sky-500/60 dark:bg-sky-500/10 dark:text-neutral-100'
									: 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60'
							}`}
						>
							<span className="font-medium">{TRACES[v].tabLabel}</span>
						</button>
					);
				})}
			</div>

			<div
				role="tabpanel"
				key={version}
				className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950"
			>
				<div className="mb-4 flex items-baseline justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-900">
					<p className="text-sm leading-snug text-neutral-700 dark:text-neutral-300">
						{trace.surface}
					</p>
					<p className="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
						Tool defs: {trace.toolDefTokens.toLocaleString()} tok
					</p>
				</div>

				<ol className="lrt-steps space-y-1.5">
					{trace.steps.map((step, idx) => {
						const isRequest = step.direction === 'request';
						return (
							<li
								key={`${version}-${idx}`}
								className="lrt-step grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-start gap-x-3 font-mono text-[0.78rem] leading-relaxed sm:text-[0.82rem]"
								style={{ animationDelay: `${idx * 45}ms` }}
							>
								<span
									className={`mt-1 flex h-5 w-5 items-center justify-center rounded-md ${
										isRequest
											? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
											: 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800/60 dark:text-neutral-400'
									}`}
									aria-label={isRequest ? 'request to server' : 'response from server'}
								>
									{isRequest ? <ArrowOut /> : <ArrowIn />}
								</span>
								<span
									className={`min-w-0 [overflow-wrap:anywhere] ${
										isRequest
											? 'text-neutral-900 dark:text-neutral-100'
											: 'text-neutral-500 dark:text-neutral-400'
									}`}
								>
									{step.label}
								</span>
								<span className="shrink-0 tabular-nums text-neutral-400 dark:text-neutral-600">
									{step.tokens} tok
								</span>
							</li>
						);
					})}
				</ol>

				<div className="mt-5 grid gap-3 border-t border-neutral-100 pt-4 text-sm dark:border-neutral-900 sm:grid-cols-3">
					<Stat label="Round trips" value={trips.toString()} />
					<Stat label="Round-trip cost" value={`${tripTokens.toLocaleString()} tok`} />
					<Stat label="Plus tool defs" value={`${total.toLocaleString()} tok total`} accent />
				</div>
			</div>

			<div className="mt-6">
				<p className="mb-3 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
					Total session cost, scaled to v1
				</p>
				<ul className="space-y-2">
					{VERSIONS.map((v) => {
						const t = TRACES[v];
						const totalV = totalTokens(t);
						const trips = t.toolDefTokens;
						const round = roundTripTokens(t);
						const totalPct = (totalV / MAX_TOTAL) * 100;
						const tripsPct = (trips / MAX_TOTAL) * 100;
						const roundPct = (round / MAX_TOTAL) * 100;
						const isActive = v === version;
						return (
							<li key={v} className="grid grid-cols-[3.5rem_1fr_5rem] items-center gap-3">
								<button
									type="button"
									onClick={() => setVersion(v)}
									className={`font-mono text-[0.7rem] uppercase tracking-[0.14em] transition-colors ${
										isActive
											? 'text-sky-700 dark:text-sky-300'
											: 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100'
									}`}
								>
									{v}
								</button>
								<div
									className={`h-2.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-900 ${
										isActive ? 'ring-1 ring-sky-300 dark:ring-sky-500/50' : ''
									}`}
									aria-label={`${v} total cost ${totalV} tokens`}
								>
									<div className="flex h-full">
										<div
											className="h-full bg-sky-400 transition-all duration-500 dark:bg-sky-500"
											style={{ width: `${tripsPct}%` }}
											title={`Tool definitions: ${trips} tok`}
										/>
										<div
											className="h-full bg-sky-200 transition-all duration-500 dark:bg-sky-500/40"
											style={{ width: `${roundPct}%` }}
											title={`Round-trip cost: ${round} tok`}
										/>
									</div>
								</div>
								<p className="text-right font-mono text-[0.75rem] tabular-nums text-neutral-600 dark:text-neutral-400">
									{totalV.toLocaleString()} tok
									<span className="ml-1 text-[0.65rem] text-neutral-400 dark:text-neutral-600">
										({Math.round(totalPct)}%)
									</span>
								</p>
							</li>
						);
					})}
				</ul>
				<p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-neutral-500 dark:text-neutral-500">
					<span className="inline-flex items-center gap-1.5">
						<span className="inline-block h-2 w-2 rounded-sm bg-sky-400 dark:bg-sky-500" />
						Tool definitions loaded
					</span>
					<span className="inline-flex items-center gap-1.5">
						<span className="inline-block h-2 w-2 rounded-sm bg-sky-200 dark:bg-sky-500/40" />
						Round-trip request and response
					</span>
				</p>
			</div>

			<p className="mt-5 text-[0.78rem] leading-relaxed text-neutral-500 dark:text-neutral-500">
				Token counts are illustrative; ratios match the per-call collapse Block reports
				across the three iterations. The dominant cost in v1 is the standing prompt of 30+
				tool descriptions, not the calls themselves.
			</p>

			<style>{`
				.lrt-step { animation: lrt-fade-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both; }
				@keyframes lrt-fade-in {
					from { opacity: 0; transform: translateY(3px); }
					to   { opacity: 1; transform: translateY(0); }
				}
				@media (prefers-reduced-motion: reduce) {
					.lrt-step { animation: none !important; }
				}
			`}</style>
		</div>
	);
}

interface StatProps {
	label: string;
	value: string;
	accent?: boolean;
}

function Stat({ label, value, accent }: StatProps) {
	return (
		<div>
			<p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-500">
				{label}
			</p>
			<p
				className={`mt-1 font-mono text-base tabular-nums ${
					accent
						? 'font-semibold text-neutral-900 dark:text-neutral-100'
						: 'text-neutral-700 dark:text-neutral-300'
				}`}
			>
				{value}
			</p>
		</div>
	);
}
