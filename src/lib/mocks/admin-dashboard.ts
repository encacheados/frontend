import type {
	AdminDashboardSummary,
	CourseDeadline,
	TeamCompliance
} from '#lib/types/admin-dashboard.ts';

export const adminDashboardSummaryMock: AdminDashboardSummary = {
	activeCourses: 12,
	draftCourses: 3,
	enrolledPeople: 148,
	compliancePercentage: 76
};

export const courseDeadlinesMock: CourseDeadline[] = [
	{
		id: 'deadline-1',
		courseId: 'course-1',
		courseName: 'Protección de datos',
		dueDate: '2026-10-20'
	},
	{
		id: 'deadline-2',
		courseId: 'course-2',
		courseName: 'Prevención de delitos',
		dueDate: '2026-10-20'
	},
	{
		id: 'deadline-3',
		courseId: 'course-3',
		courseName: 'Política de regalos',
		dueDate: '2026-10-23'
	}
];

export const teamComplianceMock: TeamCompliance[] = [
	{
		teamId: 'team-sales',
		teamName: 'Ventas',
		compliancePercentage: 85
	},
	{
		teamId: 'team-operations',
		teamName: 'Operaciones',
		compliancePercentage: 68
	},
	{
		teamId: 'team-people',
		teamName: 'Personas',
		compliancePercentage: 92
	},
	{
		teamId: 'team-admin',
		teamName: 'Administración',
		compliancePercentage: 74
	}
];
