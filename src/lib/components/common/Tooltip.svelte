<script lang="ts">
	import DOMPurify from 'dompurify';

	import { onDestroy } from 'svelte';

	import tippy, {
		type Instance as TippyInstance,
		type Placement as TippyPlacement,
		type Props as TippyProps
	} from 'tippy.js';

	export let elementId = '';

	export let as = 'div';
	export let className = 'flex';

	export let placement: TippyPlacement = 'top';
	export let content = `I'm a tooltip!`;
	export let touch = true;
	export let theme = '';
	export let offset: TippyProps['offset'] = [0, 4];
	export let allowHTML = false;
	export let tippyOptions: Partial<TippyProps> = {};
	export let interactive = false;

	export let onClick = () => {};

	let tooltipElement: HTMLElement | null = null;
	let tooltipInstance: TippyInstance | null = null;

	function destroyInstance() {
		if (tooltipInstance) {
			tooltipInstance.destroy();
			tooltipInstance = null;
		}
	}

	const getTooltipContent = () => {
		if (elementId) {
			return document.getElementById(elementId);
		}
		return allowHTML ? DOMPurify.sanitize(content) : content;
	};

	// Built on first hover or focus, as building one for every tooltip on the page is costly.
	const createInstance = () => {
		if (tooltipInstance || !tooltipElement || !content) {
			return;
		}
		tooltipInstance = tippy(tooltipElement, {
			content: getTooltipContent() ?? '',
			placement,
			allowHTML,
			touch,
			trigger: 'mouseenter focusin',
			onShow: () => {
				const focused = document.activeElement;
				if (
					!tooltipElement?.matches(':hover') &&
					tooltipElement?.contains(focused) &&
					!focused?.matches(':focus-visible')
				) {
					return false;
				}
			},
			...(theme !== '' ? { theme } : { theme: 'dark' }),
			arrow: false,
			offset,
			...(interactive ? { interactive: true, aria: { expanded: false } } : {}),
			plugins: [
				{
					fn: (instance) => {
						const onKeyDown = (e: KeyboardEvent) => {
							if (e.key === 'Escape') {
								e.stopPropagation();
								instance.hide();
							}
						};

						return {
							onMount: () => document.addEventListener('keydown', onKeyDown),
							onHide: () => document.removeEventListener('keydown', onKeyDown),
							onDestroy: () => document.removeEventListener('keydown', onKeyDown)
						};
					}
				}
			],
			...tippyOptions
		});
	};

	const focusHandler = () => {
		if (tooltipInstance) {
			return;
		}
		createInstance();
		// The new instance missed this focus event.
		tooltipInstance?.show();
	};

	$: if (tooltipElement && (content || elementId)) {
		// After the element changes, the old instance must be destroyed, otherwise the detached tippy floating DOM will be left behind
		if (tooltipInstance && tooltipInstance.reference !== tooltipElement) {
			destroyInstance();
		}

		tooltipInstance?.setContent(getTooltipContent() ?? '');
	} else if (tooltipInstance && content === '') {
		destroyInstance();
	}

	onDestroy(() => {
		destroyInstance();
	});
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<svelte:element
	this={as}
	bind:this={tooltipElement}
	class={className}
	on:click={onClick}
	on:pointerenter={createInstance}
	on:focusin={focusHandler}
>
	<slot />
</svelte:element>

<slot name="tooltip"></slot>
