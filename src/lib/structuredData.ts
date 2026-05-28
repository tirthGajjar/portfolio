import {
	PERSON_KNOWS_ABOUT,
	PERSON_LOCATION,
	PERSON_NAME,
	SITE_DESCRIPTION,
	SITE_TITLE,
	SITE_URL,
	SOCIAL_LINKS,
} from '../consts';

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BIG_CIRCLE_ID = `${SOCIAL_LINKS.bigCircle}/#organization`;
const PERSON_LOGO = `${SITE_URL}/apple-touch-icon.png`;

const personSchema = {
	'@type': 'Person',
	'@id': PERSON_ID,
	name: PERSON_NAME,
	url: SITE_URL,
	description: SITE_DESCRIPTION,
	jobTitle: 'AI Engineer',
	image: PERSON_LOGO,
	address: {
		'@type': 'PostalAddress',
		addressCountry: 'IN',
	},
	homeLocation: {
		'@type': 'Country',
		name: PERSON_LOCATION,
	},
	worksFor: {
		'@id': BIG_CIRCLE_ID,
	},
	alumniOf: [
		{
			'@type': 'Organization',
			name: 'MAQ Software',
			url: 'https://maqsoftware.com',
		},
		{
			'@type': 'Organization',
			name: 'SalesHandy',
			url: 'https://www.saleshandy.com',
		},
		{
			'@type': 'Organization',
			name: 'RAx Labs Inc.',
		},
	],
	knowsAbout: [...PERSON_KNOWS_ABOUT],
	sameAs: [SOCIAL_LINKS.github, SOCIAL_LINKS.linkedin, SOCIAL_LINKS.bigCircle],
};

const bigCircleSchema = {
	'@type': 'Organization',
	'@id': BIG_CIRCLE_ID,
	name: 'BigCircle',
	url: SOCIAL_LINKS.bigCircle,
	founder: {
		'@id': PERSON_ID,
	},
};

const websiteSchema = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: SITE_TITLE,
	description: SITE_DESCRIPTION,
	publisher: {
		'@id': PERSON_ID,
	},
	about: {
		'@id': PERSON_ID,
	},
	inLanguage: 'en',
};

type WebPageType = 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ProfilePage';

type GraphInput = {
	path: string;
	title: string;
	description: string;
	type?: WebPageType;
	dateModified?: string;
	breadcrumbs?: BreadcrumbItem[];
	faqs?: FAQItem[];
	itemList?: {
		name: string;
		items: Array<{ name: string; url?: string; description?: string }>;
	};
};

export type BreadcrumbItem = { name: string; path: string };
export type FAQItem = { question: string; answer: string };

function normalizeUrl(path: string): string {
	const normalizedPath = path === '/' ? path : path.replace(/\/?$/, '/');
	return new URL(normalizedPath, SITE_URL).toString();
}

function buildWebPageSchema({
	path,
	title,
	description,
	type = 'WebPage',
	dateModified,
}: GraphInput) {
	const url = normalizeUrl(path);

	const schema: Record<string, unknown> = {
		'@type': type,
		'@id': `${url}#webpage`,
		url,
		name: title,
		description,
		isPartOf: {
			'@id': WEBSITE_ID,
		},
		about: {
			'@id': PERSON_ID,
		},
		mainEntity: {
			'@id': PERSON_ID,
		},
		inLanguage: 'en',
	};

	if (dateModified) {
		schema.dateModified = dateModified;
	}

	return schema;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: normalizeUrl(item.path),
		})),
	};
}

export function buildFAQSchema(faqs: FAQItem[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: faqs.map((faq) => ({
			'@type': 'Question',
			name: faq.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: faq.answer,
			},
		})),
	};
}

function buildItemListSchema(input: NonNullable<GraphInput['itemList']>) {
	return {
		'@type': 'ItemList',
		name: input.name,
		itemListElement: input.items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			...(item.url ? { url: item.url } : {}),
			...(item.description ? { description: item.description } : {}),
		})),
	};
}

export function buildPersonPageGraph(input: GraphInput) {
	const graph: unknown[] = [
		bigCircleSchema,
		personSchema,
		websiteSchema,
		buildWebPageSchema(input),
	];

	if (input.breadcrumbs && input.breadcrumbs.length > 0) {
		graph.push(buildBreadcrumbSchema(input.breadcrumbs));
	}

	if (input.faqs && input.faqs.length > 0) {
		graph.push(buildFAQSchema(input.faqs));
	}

	if (input.itemList) {
		graph.push(buildItemListSchema(input.itemList));
	}

	return {
		'@context': 'https://schema.org',
		'@graph': graph,
	};
}

type BlogPostingInput = {
	path: string;
	title: string;
	description: string;
	pubDate: Date;
	updatedDate?: Date;
	heroImageUrl?: string;
	category?: string;
	tags?: string[];
	wordCount?: number;
	readingMinutes?: number;
	breadcrumbs?: BreadcrumbItem[];
	faqs?: FAQItem[];
};

export function buildBlogPostingGraph(input: BlogPostingInput) {
	const url = normalizeUrl(input.path);
	const datePublished = input.pubDate.toISOString();
	const dateModified = (input.updatedDate ?? input.pubDate).toISOString();

	const posting: Record<string, unknown> = {
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		headline: input.title,
		description: input.description,
		url,
		mainEntityOfPage: {
			'@id': `${url}#webpage`,
		},
		isPartOf: {
			'@id': WEBSITE_ID,
		},
		author: {
			'@id': PERSON_ID,
		},
		publisher: {
			'@id': PERSON_ID,
		},
		datePublished,
		dateModified,
		inLanguage: 'en',
		...(input.heroImageUrl ? { image: input.heroImageUrl } : { image: PERSON_LOGO }),
		...(input.category ? { articleSection: input.category } : {}),
		...(input.tags && input.tags.length > 0 ? { keywords: input.tags.join(', ') } : {}),
		...(input.wordCount ? { wordCount: input.wordCount } : {}),
		...(input.readingMinutes
			? { timeRequired: `PT${Math.max(1, Math.round(input.readingMinutes))}M` }
			: {}),
	};

	const webPage = {
		'@type': 'WebPage',
		'@id': `${url}#webpage`,
		url,
		name: input.title,
		description: input.description,
		isPartOf: { '@id': WEBSITE_ID },
		primaryImageOfPage: input.heroImageUrl ? { '@id': `${url}#primaryimage` } : undefined,
		datePublished,
		dateModified,
		inLanguage: 'en',
		about: { '@id': PERSON_ID },
		mainEntity: { '@id': `${url}#article` },
	};

	const graph: unknown[] = [bigCircleSchema, personSchema, websiteSchema, webPage, posting];

	if (input.breadcrumbs && input.breadcrumbs.length > 0) {
		graph.push(buildBreadcrumbSchema(input.breadcrumbs));
	}

	if (input.faqs && input.faqs.length > 0) {
		graph.push(buildFAQSchema(input.faqs));
	}

	return {
		'@context': 'https://schema.org',
		'@graph': graph,
	};
}
