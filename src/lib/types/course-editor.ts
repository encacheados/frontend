export type CourseDetails = {
	id: string;
	name: string;
	description: string;
	updatedAt: string;
};

export type CourseEvaluation = {
	courseId: string;
	maxAttempts: number;
	passingScore: number;
};

export type CourseModule = {
	id: string;
	courseId: string;
	name: string;
	position: number;
	file: { name: string; mimeType: string; size: number; url: string };
};

export type CourseQuestion = {
	id: string;
	courseId: string;
	prompt: string;
	position: number;
	options: Array<{ id: string; content: string; isCorrect: boolean }>;
};
