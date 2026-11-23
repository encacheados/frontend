import type { AssignedCourse, CollaboratorHomeContext } from '#lib/types/collaborator-home.ts';

export const collaboratorHomeContextMock: CollaboratorHomeContext = {
	user: { id: 'user-demo', name: 'Catalina Morales' },
	workspace: { id: 'workspace-demo', name: 'Capacitación interna' }
};

export const assignedCoursesMock: AssignedCourse[] = [
	{
		assignmentId: '1',
		courseId: 'course-1',
		courseVersionId: 'version-1',
		title: 'Protección de datos personales',
		status: 'in_progress',
		startedAt: '2026-10-20T12:00:00Z',
		completedAt: null,
		dueAt: '2026-10-30T23:59:00-03:00',
		progressPercentage: 45,
		accessState: 'active',
		canViewMaterials: true,
		canTakeEvaluation: true,
		completedOnTime: false
	},
	{
		assignmentId: '2',
		courseId: 'course-2',
		courseVersionId: 'version-2',
		title: 'Prevención de delitos',
		status: 'pending',
		startedAt: null,
		completedAt: null,
		dueAt: '2026-11-06T23:59:00-03:00',
		progressPercentage: 0,
		accessState: 'active',
		canViewMaterials: true,
		canTakeEvaluation: true,
		completedOnTime: false
	},
	{
		assignmentId: '3',
		courseId: 'course-3',
		courseVersionId: 'version-3',
		title: 'Seguridad de la información',
		status: 'completed',
		startedAt: '2026-10-12T12:00:00Z',
		completedAt: '2026-10-20T12:00:00Z',
		dueAt: '2026-10-22T23:59:00-03:00',
		progressPercentage: 100,
		accessState: 'active',
		canViewMaterials: true,
		canTakeEvaluation: false,
		completedOnTime: true
	},
	{
		assignmentId: '4',
		courseId: 'course-4',
		courseVersionId: 'version-4',
		title: 'Inducción a la organización',
		status: 'pending',
		startedAt: null,
		completedAt: null,
		dueAt: null,
		progressPercentage: 0,
		accessState: 'active',
		canViewMaterials: true,
		canTakeEvaluation: true,
		completedOnTime: false
	}
];
