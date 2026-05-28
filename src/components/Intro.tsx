import { RoughNotation, RoughNotationGroup } from 'react-rough-notation';
import { useEffect, useState } from 'react';

const baseProps = {
	animationDuration: 800,
	multiline: true,
	padding: [2, 4] as [number, number],
};

export default function Intro() {
	const [isDark, setIsDark] = useState(() =>
		typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
	);

	useEffect(() => {
		const root = document.documentElement;
		const sync = () => setIsDark(root.classList.contains('dark'));
		sync();
		const obs = new MutationObserver(sync);
		obs.observe(root, { attributes: true, attributeFilter: ['class'] });
		return () => obs.disconnect();
	}, []);

	const engineerColor = isDark ? '#92400e' : '#FCD34D';
	const founderColor = isDark ? '#065f46' : '#6EE7B7';
	const teamBuilderColor = isDark ? '#9f1239' : '#FDA4AF';
	const bigCircleColor = isDark ? '#fbbf24' : '#f59e0b';

	return (
		<RoughNotationGroup show>
			<p className="text-xl leading-relaxed text-neutral-800 dark:text-neutral-200 sm:text-2xl">
				<RoughNotation
					{...baseProps}
					type="highlight"
					color={engineerColor}
					animationDelay={400}
				>
					<span className="px-1 font-medium text-amber-900 dark:text-amber-100">
						AI engineer
					</span>
				</RoughNotation>
				{' '}in India,{' '}
				<RoughNotation
					{...baseProps}
					type="highlight"
					color={founderColor}
					animationDelay={900}
				>
					<span className="px-1 font-medium text-emerald-900 dark:text-emerald-100">founder</span>
				</RoughNotation>
				, and{' '}
				<RoughNotation
					{...baseProps}
					type="highlight"
					color={teamBuilderColor}
					animationDelay={1400}
				>
					<span className="px-1 font-medium text-rose-900 dark:text-rose-100">team builder</span>
				</RoughNotation>
				.
			</p>

			<p className="mt-6 text-lg text-neutral-700 dark:text-neutral-300">
				Close to a decade across the stack: frontend, backend, infra, design, and now AI systems
				end to end. I work from India with teams building model-powered products that need to
				make it past demo-quality.
			</p>

			<p className="mt-6 text-lg text-neutral-700 dark:text-neutral-300">
				For the last five years, AI systems have been the bulk of my work, anchored at{' '}
				<RoughNotation
					{...baseProps}
					type="underline"
					color={bigCircleColor}
					strokeWidth={2}
					animationDelay={1900}
				>
					<a
						href="https://bigcircle.tech"
						className="font-medium text-neutral-900 dark:text-neutral-100"
					>
						BigCircle
					</a>
				</RoughNotation>
				, the studio I founded. That work is mostly production LLM systems: agents, MCP tools,
				retrieval pipelines, evals, fallbacks, and the full-stack infrastructure around them.
			</p>

			<p className="mt-6 text-lg text-neutral-700 dark:text-neutral-300">
				I've taken agentic systems from prototype to production, both on products of my own and
				on partner engagements. The niche is not "AI feature" work in the abstract. It's
				context engineering, tool design, evals, and cost-and-latency-aware systems that hold
				up under real traffic.
			</p>

			<p className="mt-6 text-base text-neutral-500 dark:text-neutral-400">
				Writing and thinking these days about agent architectures, eval-driven development, and
				the distance between an LLM demo and a system that stays up under load.
			</p>
		</RoughNotationGroup>
	);
}
