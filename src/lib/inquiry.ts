export type Inquiry = {
	business: string;
	goal: string;
	contact: string;
};

export const questions = [
	{
		field: 'business',
		prompt: 'What does your business do?',
		placeholder: 'I run a property agency…',
		limit: 300,
	},
	{
		field: 'goal',
		prompt: 'How would you like AI to help?',
		placeholder: 'I want to follow up with leads faster…',
		limit: 500,
	},
	{
		field: 'contact',
		prompt: 'How can Evan reach you?',
		placeholder: 'Email or phone number',
		limit: 120,
	},
] as const;

export function validContact(text: string) {
	if (/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(text)) return true;
	return /^\+?[\d ().-]+$/.test(text) && /^\d{7,15}$/.test(text.replace(/\D/g, ''));
}

export function introduction({ business, goal, contact }: Inquiry) {
	return ['Business', business, '', 'AI goal', goal, '', 'Contact', contact].join('\n');
}

// Offline intent matching for the static site and while the model is unavailable.
// Weight the goal more heavily than the business description.
const examples = [
	[
		'leads qualify sales prospect prospects clients quotes inquiries follow crm conversion outreach',
		'Your agent could log new inquiries in your CRM and draft a personal follow-up for each lead.',
	],
	[
		'appointments calendar availability scheduling schedule book bookings booking reservations reminders',
		'Your agent could check your calendar and suggest open times before your team confirms a booking.',
	],
	[
		'service support desk calls questions answer email emails reply replies messages respond inbox whatsapp chatbot',
		'Your agent could draft replies from your policies and flag exceptions for your team.',
	],
	[
		'inventory stock orders shipping warehouse supplier logistics deliveries',
		'Your agent could check incoming orders against warehouse stock and flag shortages before shipping.',
	],
	[
		'invoice invoices accounting finance receipts payment payments billing payroll',
		'Your agent could match invoices to purchase orders and flag discrepancies for review.',
	],
	[
		'report reports reporting spreadsheet excel data insights analytics analysis dashboard',
		'Your agent could pull figures from your spreadsheets and flag unusual changes in a weekly report.',
	],
	[
		'marketing social content ads advertising posts writing blog seo',
		'Your agent could turn your team’s notes into on-brand drafts for review.',
	],
	[
		'documents files knowledge training search onboard onboarding policies manuals',
		'Your agent could answer staff questions using your approved documents and cite the source.',
	],
] as const;

export function localSuggestion({ business, goal }: Inquiry) {
	const words = (text: string) => new Set(text.toLowerCase().match(/[a-z]+/g));
	const context = words(business),
		intent = words(goal);
	let best = 0,
		reply = 'I’d start with one repeatable task and map which tools and data your agent needs to do it.';
	for (const [terms, idea] of examples) {
		const score = terms
			.split(' ')
			.reduce((total, word) => total + (intent.has(word) ? 4 : context.has(word) ? 1 : 0), 0);
		if (score > best) {
			best = score;
			reply = idea;
		}
	}
	return reply;
}
