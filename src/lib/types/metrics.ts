export type CourseMetricState = 'completed' | 'overdue_incomplete' | 'active';

export type MetricsSummary = {
	assigned: number;
	completed: number;
	overdueIncomplete: number;
	active: number;
};

export type CourseMetric = {
	courseId: string;
	courseVersionId: string;
	assignmentId: string;
	title: string;
	state: CourseMetricState;
	completedModules: number;
	totalModules: number;
	progressPercentage: number;
	dueAt: string | null;
};

export type PersonalMetrics = {
	summary: MetricsSummary;
	courses: CourseMetric[];
};
