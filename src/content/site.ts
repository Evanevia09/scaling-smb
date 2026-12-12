export const brand = {
	name: 'ScalingSMB',
	tagline: 'Forward deployed engineer',
};

export const nav = {
	services: 'Solutions',
	howItWorks: 'How it works',
	projects: 'Our work',
	contact: 'Contact',
	cta: 'Talk to AI',
	openMenu: 'Open menu',
	closeMenu: 'Close menu',
} as const;

export const blogNav = { label: 'Insights' } as const;

export const blogIndex = {
	eyebrow: 'ScalingSMB insights',
	title: 'Notes from the field.',
	lede: 'Practical lessons on AI agents, automation and finding new customers, from the people building these systems.',
	description:
		'Field notes from ScalingSMB on using AI, websites and local search to grow a small business.',
} as const;

export const hero = {
	tagline: brand.tagline,
	subheadline:
		'We build custom AI agents and automations that turn more leads into customers and give your team time back.',
	ctaPrimary: 'Book a strategy call',
	ctaSecondary: 'See how it works',
} as const;

export type ServiceIconId = 'seo' | 'web' | 'app' | 'ai' | 'ads';

export const featuredService = {
	id: 'forward-deployed-engineering',
	title: 'Forward Deployed Engineering',
	href: '/services/forward-deployed-engineering/',
	icon: 'ai',
	description: 'I build the infrastructure that connects your AI agents to your data, tools and workflows.',
} as const;

export const adzProduct = {
	title: 'Google Ads',
	href: '/services/google-ads/',
	icon: 'ads',
	description: 'Adz monitors your campaigns daily and flags wasted ad spend.',
} as const;

export const services = [featuredService] as const;

export const processSteps = [
	{
		number: '01',
		title: 'Find the bottleneck',
		description:
			'Show us a task your team repeats every day. We’ll measure the time it takes and agree on what a good result looks like.',
	},
	{
		number: '02',
		title: 'Build and test together',
		description:
			'We connect the tools you use and test the workflow on real examples. You decide which actions need approval.',
	},
	{
		number: '03',
		title: 'Launch and measure',
		description:
			'We train your team, track time saved and review exceptions with you before automating the next task.',
	},
] as const;

export const projects = [
	{
		id: 'island-junks',
		name: 'Island Junks',
		industry: 'Boat Rental, Hong Kong',
		service: 'SEO Optimized Website',
		description:
			'We rebuilt the Hong Kong boat rental site around the searches travelers use. Its average Google ranking rose from position 15 to 11, and traffic grew 12% in the second month.',
		quote: 'From rank 15 to 11 — 12% more traffic in month two.',
		imageKey: 'island-junks' as const,
	},
	{
		id: 'transpolink',
		name: 'Transpolink',
		industry: 'Premium Limousine Service',
		service: 'SEO Optimized Website',
		description:
			'We designed a search-friendly website for a premium limousine service so travelers could find the right car and request a ride.',
		imageKey: 'transpolink' as const,
	},
	{
		id: 'lof-hotel',
		name: 'Lof Hotel',
		industry: 'Multi-Location Hotel',
		service: 'Bespoke Web Redesign',
		description:
			'We brought multiple hotel locations together on one website. Guests can explore properties in one place, and the team can add locations as the group grows.',
		imageKey: 'lof-hotel' as const,
	},
	{
		id: 'whatsorders',
		name: 'WhatsOrders',
		industry: 'Online Ordering Platform for Restaurants',
		service: 'Progressive Web App (PWA)',
		description:
			'Our ordering app lets customers buy directly from their favorite restaurants. Each restaurant can use its own branding and keep more of each sale.',
		imageKey: 'whatsorder.food' as const,
	},
] as const;

export const contact = {
	lede: 'Book a 30-minute strategy call. We’ll find one task worth automating and figure out what it would take to get started.',
	phoneDisplay: '+853 6275 0705',
	phoneTel: '+85362750705',
	whatsappWa: 'https://wa.me/85362750705',
	email: 'scalingsmb@gmail.com',
	location: 'Macau · APAC (Remote worldwide)',
	businessHours: 'Mon – Fri, 9:00 AM – 6:00 PM (HKT)',
	scheduling: {
		meetingTitle: 'AI strategy call',
		duration: '30 min',
		description:
			'Bring one repetitive task. We’ll walk through how it works today and where AI could save your team time.',
		features: ['Google Meet', 'One-on-one'] as const,
		steps: ['Date', 'Time', 'Details'] as const,
		stepTitles: {
			date: 'Select a date',
			time: 'Time zone & time',
			details: 'Your contact details',
		},
		success: {
			title: 'Request received',
			message:
				'Your request was submitted successfully. We will be in touch soon to confirm your appointment.',
		},
		timeSlots: [
			'9:00 AM',
			'9:30 AM',
			'10:00 AM',
			'10:30 AM',
			'11:00 AM',
			'2:00 PM',
			'2:30 PM',
			'3:00 PM',
			'3:30 PM',
			'4:00 PM',
		] as const,
		/** Shown in the picker but not bookable */
		blockedTimeSlots: ['9:00 AM', '9:30 AM', '3:30 PM', '4:00 PM'] as const,
		timezones: [
			{ value: 'Asia/Macau', label: 'Hong Kong / Macau (HKT)' },
			{ value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
			{ value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
			{ value: 'Europe/London', label: 'London (GMT/BST)' },
			{ value: 'Asia/Singapore', label: 'Singapore (SGT)' },
		] as const,
	},
} as const;

export const contactFormServiceOptions: string[] = [...services.map((s) => s.title), 'Other'];

export const footer = {
	links: [
		{ label: nav.services, href: '#services' },
		{ label: nav.howItWorks, href: '#how-it-works' },
		{ label: nav.projects, href: '#projects' },
		{ label: blogNav.label, href: '/blog/' },
		{ label: contact.email, href: `mailto:${contact.email}` },
	] as const,
	copyright: '© 2026 ScalingSMB. All rights reserved.',
};

export const seo = {
	title: 'ScalingSMB — AI Agent Infrastructure & Workflow Automation',
	description:
		'We bring your business data together, connect AI agents to your tools and teach them how your team works so they can handle routine tasks.',
};

export const notFound = {
	title: 'Page not found — Scaling SMB',
	description: 'Explore AI infrastructure and workflow automation with ScalingSMB.',
	eyebrow: '404',
	headline: 'We couldn’t find that page.',
	lede: 'Go back to ScalingSMB or tell the assistant about your business.',
	home: 'Back home',
	cta: 'Talk to AI',
} as const;
