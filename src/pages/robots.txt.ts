import type { APIRoute } from 'astro';
import { SITE_URL } from '../consts';

// Crawlers we explicitly want to encourage. Default policy (User-agent: *)
// is already permissive; these entries make the welcome unambiguous for the
// crawlers that consult per-agent rules and for operators auditing this file.
const ALLOWED_BOTS = [
	// Generative engines
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'anthropic-ai',
	'Claude-Web',
	'Claude-SearchBot',
	'Claude-User',
	'ClaudeBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'GoogleOther',
	'Applebot-Extended',
	'Meta-ExternalAgent',
	'Meta-ExternalFetcher',
	'cohere-ai',
	'CCBot',
	'YouBot',
	'DuckAssistBot',
	'Amazonbot',
	// Traditional search
	'Googlebot',
	'Googlebot-Image',
	'Bingbot',
	'DuckDuckBot',
	'Slurp',
	'Applebot',
];

export const GET: APIRoute = async ({ site }) => {
	const origin = (site ?? new URL(SITE_URL)).toString().replace(/\/$/, '');

	const lines: string[] = [
		'# tirth.dev robots policy',
		'# Generative engines and traditional search crawlers are explicitly welcome.',
		'# Per-agent rules below are redundant with the default policy but make intent unambiguous.',
		'',
		'User-agent: *',
		'Allow: /',
		'',
	];

	for (const bot of ALLOWED_BOTS) {
		lines.push(`User-agent: ${bot}`);
		lines.push('Allow: /');
		lines.push('');
	}

	lines.push(`Sitemap: ${origin}/sitemap-index.xml`);
	lines.push(`# LLM-readable site map: ${origin}/llms.txt`);
	lines.push(`# Expanded LLM context: ${origin}/llms-full.txt`);

	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
