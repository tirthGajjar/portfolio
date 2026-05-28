import type { BlogCategory } from './categories';

export interface CategoryStyle {
	text: string;
	textHover: string;
	border: string;
	bg: string;
	ring: string;
	dot: string;
}

export const CATEGORY_COLORS: Record<BlogCategory, CategoryStyle> = {
	Agents: {
		text: 'text-amber-700 dark:text-amber-400',
		textHover: 'hover:text-amber-900 dark:hover:text-amber-300',
		border: 'border-amber-400 dark:border-amber-300/70',
		bg: 'bg-amber-400/10 dark:bg-amber-400/15',
		ring: 'focus-visible:ring-amber-400/40',
		dot: 'bg-amber-400 dark:bg-amber-300',
	},
	MCP: {
		text: 'text-sky-700 dark:text-sky-400',
		textHover: 'hover:text-sky-900 dark:hover:text-sky-300',
		border: 'border-sky-400 dark:border-sky-300/70',
		bg: 'bg-sky-400/10 dark:bg-sky-400/15',
		ring: 'focus-visible:ring-sky-400/40',
		dot: 'bg-sky-400 dark:bg-sky-300',
	},
	'Context engineering': {
		text: 'text-emerald-700 dark:text-emerald-400',
		textHover: 'hover:text-emerald-900 dark:hover:text-emerald-300',
		border: 'border-emerald-400 dark:border-emerald-300/70',
		bg: 'bg-emerald-400/10 dark:bg-emerald-400/15',
		ring: 'focus-visible:ring-emerald-400/40',
		dot: 'bg-emerald-400 dark:bg-emerald-300',
	},
	'Off-topic': {
		text: 'text-rose-700 dark:text-rose-400',
		textHover: 'hover:text-rose-900 dark:hover:text-rose-300',
		border: 'border-rose-400 dark:border-rose-300/70',
		bg: 'bg-rose-400/10 dark:bg-rose-400/15',
		ring: 'focus-visible:ring-rose-400/40',
		dot: 'bg-rose-400 dark:bg-rose-300',
	},
};

export function categoryStyle(category: string): CategoryStyle {
	return CATEGORY_COLORS[category as BlogCategory] ?? CATEGORY_COLORS.Agents;
}
