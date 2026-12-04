import plugin from 'tailwindcss/plugin';
import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';

/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			typography: {
				DEFAULT: {
					css: {
						pre: false,
						code: false,
						'pre code': false,
						'code::before': false,
						'code::after': false
					}
				}
			},
			padding: {
				'safe-bottom': 'env(safe-area-inset-bottom)'
			},
			transitionProperty: {
				width: 'width'
			}
		}
	},
	plugins: [
		typography,
		containerQueries,
		// Safari restyles the whole page on every focus change for the built-in `:where(.group):focus-within` shape.
		// `:not(html)` keeps these above arbitrary variants, which are emitted after plugin variants.
		plugin(({ matchVariant }) =>
			matchVariant(
				'group-focus-within',
				(_, { modifier }) =>
					`&:is(:where(.group${modifier ? `\\/${modifier}` : ''}:focus-within) *):not(html)`,
				{ values: { DEFAULT: '' } }
			)
		)
	]
};
