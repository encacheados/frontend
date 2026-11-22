export type CertificateSummary = {
	id: string;
	courseId: string;
	courseTitle: string;
	issuedAt: string;
	fileName: string;
};

export type CertificateList = {
	certificates: CertificateSummary[];
	total: number;
};

export const CERTIFICATES_PAGE_SIZE = 20;
export const MAX_CERTIFICATES_PER_DOWNLOAD = 20;
