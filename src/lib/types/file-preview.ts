export type PreviewKind = 'pdf' | 'image' | 'video' | 'download';

const PREVIEW_KIND_BY_MIME: Record<string, Exclude<PreviewKind, 'download'>> = {
	'application/pdf': 'pdf',
	'image/png': 'image',
	'image/jpeg': 'image',
	'video/mp4': 'video',
	'video/webm': 'video'
};

export function getPreviewKind(mimeType: string | undefined): PreviewKind {
	return PREVIEW_KIND_BY_MIME[(mimeType ?? '').toLowerCase()] ?? 'download';
}
