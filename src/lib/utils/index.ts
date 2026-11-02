export { cn } from 'cn';

export type WithElementRef<T, Element extends HTMLElement = HTMLElement> = T & {
	ref?: Element | null;
};

export type WithoutChildrenOrChild<T> = T extends unknown ? Omit<T, 'children' | 'child'> : never;
export type WithoutChildren<T> = Omit<T, 'children'>;
