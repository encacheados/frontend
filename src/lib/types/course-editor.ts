export type CourseDetails = {
	id: string;
	name: string;
	description: string | null;
	status: 'draft' | 'published';
	updatedAt: string;
	readiness: {
		ready: boolean;
		missing: string[];
	} | null;
};

export type CourseEvaluation = {
	courseId: string;
	maxAttempts: number | null;
	passingScore: number;
};

export type CourseModule = {
	id: string;
	courseId: string;
	name: string;
	position: number;
	file: { name: string; mimeType: string; size: number; url: string; previewUrl: string } | null;
};

export type CourseQuestion = {
	id: string;
	courseId: string;
	prompt: string;
	position: number;
	options: Array<{ id: string; content: string; isCorrect?: boolean }>;
};
