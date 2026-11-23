import { createServer } from '@msw/serve';
import { http, HttpResponse } from 'msw';

const origin = 'http://127.0.0.1:4174';
const workspaceId = 'workspace-1';
const publishedCourse = {
	id: 'course-safety',
	title: 'Seguridad en el trabajo',
	status: 'published',
	instructor: { id: 'member-instructor', name: 'Ana Instructor', status: 'active' }
};
const instructor = {
	id: 'member-instructor',
	name: 'Ana Instructor',
	rut: '87654321-4',
	role: 'instructor',
	status: 'active'
};
const members = [
	{ id: 'member-collaborator', name: 'Carlos Colaborador', status: 'active' },
	{ id: 'member-collaborator-2', name: 'María Colaboradora', status: 'active' }
];
const team = { id: 'team-1', name: 'Operaciones', members };

let assignments;
let learner;

function resetState() {
	assignments = [
		{
			userId: 'member-collaborator',
			assignmentId: 'assignment-existing',
			courseId: publishedCourse.id,
			courseVersionId: 'course-version-1',
			title: publishedCourse.title,
			status: 'in_progress',
			startedAt: '2026-11-20T12:00:00.000Z',
			completedAt: null,
			dueAt: null,
			progressPercentage: 50,
			accessState: 'active',
			canViewMaterials: true,
			canTakeEvaluation: true,
			completedOnTime: false
		}
	];
	learner = {
		currentModuleIndex: 0,
		attemptsLeft: 3,
		attemptsUsed: 0,
		completedModules: new Set(),
		completed: false
	};
}
resetState();

function role(request) {
	const token = request.headers.get('authorization') ?? '';
	if (token.includes('collaborator-new')) return 'collaborator-new';
	if (token.includes('collaborator')) return 'collaborator';
	return 'admin';
}

function workspaceList(roleName) {
	return [
		{
			id: workspaceId,
			name: 'Espacio Principal',
			companyName: 'Trace',
			members: members.length + 1,
			role: roleName.startsWith('collaborator') ? 'collaborator' : 'admin',
			createdAt: '23 nov 2026'
		}
	];
}

function assignedCourseFor(userId) {
	return assignments.filter((assignment) => assignment.userId === userId);
}

const handlers = [
	http.get(`${origin}/health`, () => HttpResponse.json({ ok: true })),
	http.post(`${origin}/__reset`, () => {
		resetState();
		return HttpResponse.json({ ok: true });
	}),
	http.get(`${origin}/api/workspaces/context`, ({ request }) => {
		const currentRole = role(request);
		return HttpResponse.json({
			user: {
				id: currentRole === 'collaborator-new' ? 'member-collaborator-2' : 'user-1',
				name: currentRole === 'admin' ? 'Admin Trace' : 'María Colaboradora'
			},
			workspace: { id: workspaceId, name: 'Espacio Principal' }
		});
	}),
	http.get(`${origin}/api/me/workspaces`, ({ request }) =>
		HttpResponse.json(workspaceList(role(request)))
	),
	http.get(`${origin}/api/courses`, ({ request }) => {
		const url = new URL(request.url);
		const filtered = url.searchParams.get('status')
			? [publishedCourse].filter((course) => course.status === url.searchParams.get('status'))
			: [publishedCourse];
		const skip = Number(url.searchParams.get('skip') ?? 0);
		const take = Number(url.searchParams.get('take') ?? filtered.length);
		return HttpResponse.json({
			courses: filtered.slice(skip, skip + take),
			total: filtered.length
		});
	}),
	http.get(`${origin}/api/workspaces/members`, () =>
		HttpResponse.json({ members: [instructor], total: 1 })
	),
	http.get(`${origin}/api/teams`, () => HttpResponse.json({ teams: [team] })),
	http.get(`${origin}/api/assignments/assignable-teams`, () => {
		const existingMembers = new Set(
			assignments
				.filter((assignment) => assignment.courseId === publishedCourse.id)
				.map((assignment) => assignment.userId)
		);
		const pendingMembersCount = members.filter(
			(member) => member.status === 'active' && !existingMembers.has(member.id)
		).length;
		return HttpResponse.json({
			[publishedCourse.id]: pendingMembersCount
				? [
						{
							teamId: team.id,
							name: team.name,
							pendingMembersCount,
							hasCourse: false,
							dueAt: null
						}
					]
				: []
		});
	}),
	http.post(`${origin}/api/assignments`, async ({ request }) => {
		const input = await request.json();
		const existingMembers = new Set(
			assignments
				.filter((assignment) => assignment.courseId === input.courseId)
				.map((assignment) => assignment.userId)
		);
		const eligibleMembers = team.members.filter((member) => member.status === 'active');
		const newAssignments = eligibleMembers
			.filter((member) => !existingMembers.has(member.id))
			.map((member) => ({
				userId: member.id,
				assignmentId: `assignment-${member.id}`,
				courseId: publishedCourse.id,
				courseVersionId: 'course-version-1',
				title: publishedCourse.title,
				status: 'pending',
				startedAt: null,
				completedAt: null,
				dueAt: input.dueAt,
				progressPercentage: 0,
				accessState: 'active',
				canViewMaterials: true,
				canTakeEvaluation: true,
				completedOnTime: false
			}));
		assignments.push(...newAssignments);
		return HttpResponse.json(
			{
				createdAssignmentsCount: newAssignments.length,
				skippedAssignmentsCount: eligibleMembers.length - newAssignments.length
			},
			{ status: 201 }
		);
	}),
	http.get(`${origin}/api/me/assignments`, ({ request }) => {
		const currentRole = role(request);
		const userId =
			currentRole === 'collaborator-new' ? 'member-collaborator-2' : 'member-collaborator';
		return HttpResponse.json(assignedCourseFor(userId));
	}),
	http.get(`${origin}/api/courses/course-safety`, () =>
		HttpResponse.json({
			id: 'course-safety',
			name: 'Seguridad en el trabajo',
			description: 'Reconoce y previene riesgos comunes en el lugar de trabajo.',
			status: 'published',
			updatedAt: '2026-11-20',
			readiness: { ready: true, missing: [] }
		})
	),
	http.get(`${origin}/api/courses/course-safety/modules`, () =>
		HttpResponse.json([
			{
				id: 'module-1',
				courseId: 'course-safety',
				name: 'Identificar riesgos',
				position: 0,
				file: {
					name: 'riesgos.pdf',
					mimeType: 'application/pdf',
					size: 1024,
					url: '/riesgos.pdf',
					previewUrl: 'about:blank'
				}
			},
			{
				id: 'module-2',
				courseId: 'course-safety',
				name: 'Prevenir accidentes',
				position: 1,
				file: {
					name: 'prevencion.pdf',
					mimeType: 'application/pdf',
					size: 1024,
					url: '/prevencion.pdf',
					previewUrl: 'about:blank'
				}
			}
		])
	),
	http.get(`${origin}/api/courses/course-safety/evaluation`, () =>
		HttpResponse.json({ courseId: 'course-safety', maxAttempts: 3, passingScore: 80 })
	),
	http.get(`${origin}/api/courses/course-safety/questions`, () =>
		HttpResponse.json([
			{
				id: 'question-1',
				courseId: 'course-safety',
				prompt: '¿Qué acción reduce el riesgo de caída?',
				position: 0,
				options: [
					{ id: 'option-safe', content: 'Mantener las vías despejadas' },
					{ id: 'option-unsafe', content: 'Dejar cables en zonas de paso' }
				]
			}
		])
	),
	http.get(`${origin}/api/me/courses/course-safety/state`, () =>
		HttpResponse.json({
			currentModuleIndex: learner.currentModuleIndex,
			attemptsLeft: learner.attemptsLeft
		})
	),
	http.post(`${origin}/api/me/courses/course-safety/modules/:moduleId/open`, () =>
		HttpResponse.json({ opened: true })
	),
	http.post(`${origin}/api/me/courses/course-safety/modules/:moduleId/complete`, ({ params }) => {
		const moduleIndex = params.moduleId === 'module-1' ? 0 : 1;
		learner.completedModules.add(params.moduleId);
		learner.currentModuleIndex = Math.max(learner.currentModuleIndex, moduleIndex + 1);
		return HttpResponse.json({
			progressPercentage: Math.round((learner.completedModules.size / 2) * 100),
			courseCompleted: false
		});
	}),
	http.post(`${origin}/api/courses/course-safety/evaluation/attempts`, async ({ request }) => {
		const { answers } = await request.json();
		const passed = answers?.[0]?.optionId === 'option-safe';
		learner.attemptsLeft -= 1;
		learner.attemptsUsed += 1;
		if (passed) {
			learner.completed = true;
			const assignment = assignments.find((item) => item.userId === 'member-collaborator');
			if (assignment) {
				assignment.status = 'completed';
				assignment.progressPercentage = 100;
				assignment.completedAt = new Date().toISOString();
			}
		}
		return HttpResponse.json({
			attemptNumber: learner.attemptsUsed,
			attemptsLeft: learner.attemptsLeft,
			score: passed ? 100 : 50,
			passed,
			passingScore: 80
		});
	})
];

const server = createServer(...handlers);
server.listen(4174);
