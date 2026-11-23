import type { PersonalMetrics, MetricsSummary } from './metrics.ts';

export type MetricsMember = {
	id: string;
	name: string;
	status: 'active' | 'inactive';
	teams: { id: string; name: string }[];
};

export type CollaboratorMetrics = PersonalMetrics & { member: MetricsMember };

export type TeamMetrics = {
	team: { id: string; name: string };
	summary: MetricsSummary;
	courses: (MetricsSummary & {
		courseId: string;
		title: string;
		completedModules: number;
		totalModules: number;
	})[];
	members: { id: string; name: string; status: 'active' | 'inactive'; summary: MetricsSummary }[];
};
