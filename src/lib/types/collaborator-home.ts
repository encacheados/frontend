export type CollaboratorHomeContext = {
	user: { id: string; name: string };
	workspace: { id: string; name: string };
};

export type AssignedCourse = {
	assignmentId: string;
	courseId: string;
	courseVersionId: string;
	title: string;
	status: 'pending' | 'in_progress' | 'completed' | 'expired';
	startedAt: string | null;
	dueAt: string | null;
	progressPercentage: number;
};
