export { cn } from 'cn';

export type WithElementRef<T, Element extends HTMLElement = HTMLElement> = T & {
	ref?: Element | null;
};

export type WithoutChildrenOrChild<T> = Omit<T, 'children' | 'child'>;
export type WithoutChildren<T> = Omit<T, 'children'>;
