export const BLOG_CATEGORIES = ['Agents', 'MCP', 'Context engineering', 'Off-topic'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
