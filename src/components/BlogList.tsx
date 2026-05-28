import { useMemo, useState } from 'react';
import { categoryStyle } from '../lib/categoryColors';

export interface BlogListPost {
	slug: string;
	title: string;
	description: string;
	pubDate: string;
	category: string;
	tags: string[];
	tokens: number;
	minutes: number;
}

interface Props {
	posts: BlogListPost[];
	categories: readonly string[];
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
});

function formatTokens(tokens: number): string {
	if (tokens < 1000) return tokens.toString();
	const k = tokens / 1000;
	return k >= 10 ? `${Math.round(k)}k` : `${k.toFixed(1)}k`;
}

export default function BlogList({ posts, categories }: Props) {
	const [activeCategory, setActiveCategory] = useState<string | null>(null);
	const [query, setQuery] = useState('');

	const filtered = useMemo(() => {
		let list = posts;
		if (activeCategory) {
			list = list.filter((p) => p.category === activeCategory);
		}
		const q = query.trim().toLowerCase();
		if (q) {
			list = list.filter(
				(p) =>
					p.title.toLowerCase().includes(q) ||
					p.description.toLowerCase().includes(q) ||
					p.tags.some((t) => t.toLowerCase().includes(q)),
			);
		}
		return list;
	}, [posts, activeCategory, query]);

	const groupedByYear = useMemo(() => {
		const groups: Record<string, BlogListPost[]> = {};
		for (const p of filtered) {
			const year = new Date(p.pubDate).getFullYear().toString();
			(groups[year] ??= []).push(p);
		}
		return Object.entries(groups).sort((a, b) => Number(b[0]) - Number(a[0]));
	}, [filtered]);

	const isFiltering = activeCategory !== null || query.trim() !== '';
	const categoryCounts = useMemo(() => {
		const counts: Record<string, number> = {};
		for (const p of posts) {
			counts[p.category] = (counts[p.category] ?? 0) + 1;
		}
		return counts;
	}, [posts]);

	const chipBase =
		'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2';
	const chipInactive =
		'border border-neutral-300 text-neutral-700 hover:bg-neutral-100 focus-visible:ring-neutral-400/40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800';
	const chipActiveAll =
		'border border-neutral-900 bg-neutral-900 text-white focus-visible:ring-neutral-400/40 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900';

	return (
		<div>
			<div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => setActiveCategory(null)}
						className={`${chipBase} ${activeCategory === null ? chipActiveAll : chipInactive}`}
						aria-pressed={activeCategory === null}
					>
						All
						<span className="font-mono text-[0.625rem] opacity-60">{posts.length}</span>
					</button>
					{categories.map((cat) => {
						const count = categoryCounts[cat] ?? 0;
						if (count === 0) return null;
						const active = activeCategory === cat;
						const style = categoryStyle(cat);
						const activeClasses = `border ${style.border} ${style.bg} ${style.text} ${style.ring}`;
						return (
							<button
								key={cat}
								type="button"
								onClick={() => setActiveCategory(active ? null : cat)}
								className={`${chipBase} ${active ? activeClasses : chipInactive}`}
								aria-pressed={active}
							>
								<span
									className={`inline-block h-1.5 w-1.5 rounded-full ${style.dot}`}
									aria-hidden="true"
								/>
								{cat}
								<span className="font-mono text-[0.625rem] opacity-60">{count}</span>
							</button>
						);
					})}
				</div>
				<label className="relative block w-full sm:w-64">
					<span className="sr-only">Search posts</span>
					<input
						type="search"
						placeholder="Search..."
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						className="w-full rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder-neutral-500"
					/>
				</label>
			</div>

			{filtered.length === 0 ? (
				<p className="mt-16 text-neutral-600 dark:text-neutral-400">
					Nothing matches. Try a different filter or search term.
				</p>
			) : (
				<div className="mt-12 space-y-14">
					{groupedByYear.map(([year, postsInYear]) => (
						<section key={year}>
							{!isFiltering && (
								<h2 className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-600">
									{year}
								</h2>
							)}
							<ol className={`${!isFiltering ? 'mt-6' : ''} space-y-12`}>
								{postsInYear.map((post) => (
									<li key={post.slug}>
										<div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-500">
											<span>{dateFormatter.format(new Date(post.pubDate))}</span>
											<span
												className="text-neutral-300 dark:text-neutral-700"
												aria-hidden="true"
											>
												/
											</span>
											{(() => {
												const style = categoryStyle(post.category);
												return (
													<button
														type="button"
														onClick={() => setActiveCategory(post.category)}
														className={`transition-colors ${style.text} ${style.textHover}`}
														aria-label={`Filter by ${post.category}`}
													>
														{post.category}
													</button>
												);
											})()}
											<span
												className="text-neutral-300 dark:text-neutral-700"
												aria-hidden="true"
											>
												/
											</span>
											<span className="text-neutral-400 dark:text-neutral-600">
												~{formatTokens(post.tokens)} tokens · {post.minutes} min
											</span>
										</div>
										<h3 className="mt-2 text-xl font-semibold leading-snug text-neutral-900 dark:text-neutral-100">
											<a
												href={`/blog/${post.slug}/`}
												className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-amber-400 hover:decoration-2"
											>
												{post.title}
											</a>
										</h3>
										{post.description && (
											<p className="mt-2 max-w-2xl leading-relaxed text-neutral-600 dark:text-neutral-400">
												{post.description}
											</p>
										)}
										{post.tags.length > 0 && (
											<div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
												{post.tags.map((tag) => (
													<button
														key={tag}
														type="button"
														onClick={() => setQuery(tag)}
														className="font-mono text-[0.6875rem] text-neutral-400 transition-colors hover:text-amber-700 dark:text-neutral-600 dark:hover:text-amber-400"
														aria-label={`Search for ${tag}`}
													>
														#{tag}
													</button>
												))}
											</div>
										)}
									</li>
								))}
							</ol>
						</section>
					))}
				</div>
			)}
		</div>
	);
}
