export function initSiteHeader() {
	const header = document.querySelector('.site-header');
	const button = header?.querySelector('button.menu');
	const dropdown = header?.querySelector('details');
	if (!header || !button || !dropdown) return;

	function setMenu(open: boolean) {
		button!.setAttribute('aria-expanded', String(open));
		button!.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
		if (!open) dropdown!.open = false;
	}

	button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
	document.addEventListener('click', ({ target }) => {
		if (!(target instanceof Element)) return;
		if (!header.contains(target) || target.closest('a')) setMenu(false);
		else if (!dropdown.contains(target)) dropdown.open = false;
	});
	document.addEventListener('keydown', ({ key }) => {
		if (key !== 'Escape') return;
		if (dropdown.open) {
			dropdown.open = false;
			dropdown.querySelector('summary')?.focus();
		} else if (button.getAttribute('aria-expanded') === 'true') {
			setMenu(false);
			button.focus();
		}
	});
	matchMedia('(max-width: 920px)').addEventListener('change', () => setMenu(false));
}
