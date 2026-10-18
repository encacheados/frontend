export { cn } from 'cn';

export type WithElementRef<T, Element extends HTMLElement = HTMLElement> = T & {
	ref?: Element | null;
};
