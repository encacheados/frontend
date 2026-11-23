import { createServer } from 'http';

const PORT = Number(process.env.PORT ?? 4174);

const initialMembers = () => [
	{ id: 'member-admin', name: 'Admin Usuario', rut: '12345678-5', role: 'admin', active: true },
	{
		id: 'member-instructor',
		name: 'Ana Instructor',
		rut: '87654321-4',
		role: 'instructor',
		active: true
	},
	{
		id: 'member-collaborator',
		name: 'Carlos Colaborador',
		rut: '22222222-2',
		role: 'collaborator',
		active: true
	},
	{
		id: 'member-collaborator-2',
		name: 'Pedro Nuevo',
		rut: '11111111-1',
		role: 'collaborator',
		active: true
	},
	{
		id: 'member-collaborator-3',
		name: 'Lucía Sin Equipo',
		rut: '33333333-3',
		role: 'collaborator',
		active: true
	},
	{
		id: 'member-auditor',
		name: 'Daniela Auditora',
		rut: '99999999-9',
		role: 'auditor',
		active: true
	}
];

const initialRegisteredPeople = () => [
	{ id: 'registered-tomas', name: 'Tomás Herrera', rut: '8765432-K' },
	{ id: 'registered-maria', name: 'María Registrada', rut: '20123456-5' }
];

const metricAssignedMemberIds = new Set(['member-collaborator', 'member-collaborator-2']);

const initialTeams = () => [
	{
		id: 'team-1',
		name: 'Operaciones',
		members: [{ id: 'member-collaborator', name: 'Carlos Colaborador', status: 'active' }]
	},
	{
		id: 'team-2',
		name: 'Zona Sur',
		members: [{ id: 'member-collaborator-2', name: 'Pedro Nuevo', status: 'active' }]
	},
	{
		id: 'team-3',
		name: 'Equipo sin cursos',
		members: []
	}
];

const initialCourses = () => [
	{ id: 'course-1', title: 'Inducción de seguridad', status: 'draft', instructor: null },
	{
		id: 'course-2',
		title: 'Prevención de riesgos',
		status: 'published',
		instructor: { id: 'member-instructor', name: 'Ana Instructor', status: 'active' }
	},
	{ id: 'course-3', title: 'Curso retirado', status: 'retired', instructor: null }
];

const initialAssignments = () => [
	{
		assignmentId: 'assignment-1',
		courseId: 'course-2',
		courseVersionId: 'v1',
		title: 'Prevención de riesgos',
		status: 'in_progress',
		startedAt: '2026-11-20T12:00:00Z',
		dueAt: '2026-11-25T12:00:00Z',
		progressPercentage: 50
	},
	{
		assignmentId: 'assignment-2',
		courseId: 'course-3',
		courseVersionId: 'v2',
		title: 'Curso pendiente',
		status: 'pending',
		startedAt: null,
		dueAt: null,
		progressPercentage: 0
	}
];

const initialCertificates = () =>
	Array.from({ length: 22 }, (_, index) => {
		const number = String(index + 1).padStart(2, '0');
		return {
			id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
			courseId: `11111111-1111-4111-8111-${String(index + 1).padStart(12, '0')}`,
			courseTitle: `Curso ${number}`,
			issuedAt: '2026-11-22T12:00:00.000Z',
			fileName: `curso-${number}.pdf`
		};
	});

const initialCourseDetails = () => [
	[
		'course-1',
		{
			id: 'course-1',
			name: 'Inducción de seguridad',
			description: 'Capacitación inicial.',
			status: 'draft',
			updatedAt: '2026-11-21',
			readiness: {
				ready: false,
				missing: ['Agrega al menos un módulo.', 'Agrega al menos una pregunta.']
			}
		}
	],
	[
		'course-2',
		{
			id: 'course-2',
			name: 'Prevención de riesgos',
			description: 'Curso publicado.',
			status: 'published',
			updatedAt: '2026-11-21',
			readiness: { ready: true, missing: [] }
		}
	],
	[
		'course-3',
		{
			id: 'course-3',
			name: 'Curso incompleto',
			description: null,
			status: 'draft',
			updatedAt: '2026-11-21',
			readiness: {
				ready: false,
				missing: ['Agrega al menos un módulo.', 'Agrega al menos una pregunta.']
			}
		}
	]
];

const initialEvaluations = () => [
	['course-1', { courseId: 'course-1', maxAttempts: null, passingScore: 70 }],
	['course-2', { courseId: 'course-2', maxAttempts: 3, passingScore: 80 }],
	['course-3', { courseId: 'course-3', maxAttempts: null, passingScore: 70 }]
];

const initialModules = () => [
	['course-1', []],
	[
		'course-2',
		[
			{
				id: 'module-1',
				courseId: 'course-2',
				name: 'Introducción',
				position: 0,
				file: {
					name: 'intro.pdf',
					mimeType: 'application/pdf',
					size: 1024,
					url: '/files/intro.pdf'
				}
			}
		]
	],
	['course-3', []]
];

const initialQuestions = () => [
	['course-1', []],
	[
		'course-2',
		[
			{
				id: 'question-1',
				courseId: 'course-2',
				prompt: '¿Cuál es segura?',
				position: 0,
				options: [
					{ id: 'option-1', content: 'Sí', isCorrect: true },
					{ id: 'option-2', content: 'No', isCorrect: false }
				]
			}
		]
	],
	['course-3', []]
];

let members;
let registeredPeople;
let teams;
let courses;
let assignments;
let certificates;
let certificateDownloadRequests;
let courseDetails;
let evaluations;
let modules;
let questions;
let auditTeamCourses;
let createdAudits;
let auditorAudits;

function resetState() {
	members = initialMembers();
	registeredPeople = initialRegisteredPeople();
	teams = initialTeams();
	courses = initialCourses();
	assignments = initialAssignments();
	certificates = initialCertificates();
	certificateDownloadRequests = [];
	courseDetails = new Map(initialCourseDetails());
	evaluations = new Map(initialEvaluations());
	modules = new Map(initialModules());
	questions = new Map(initialQuestions());
	auditTeamCourses = [
		{ courseId: 'course-2', teamId: 'team-1', dueAt: '2026-12-15T20:00:00.000Z' },
		{ courseId: 'course-2', teamId: 'team-2', dueAt: null }
	];
	createdAudits = [];
	auditorAudits = [];
}

resetState();

function json(res, status, body) {
	res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
	res.end(JSON.stringify(body));
}

async function readBody(req) {
	let body = '';
	for await (const chunk of req) body += chunk;
	return body ? JSON.parse(body) : null;
}

function role(req) {
	const token = req.headers.authorization ?? '';
	if (token.includes('auditor')) return 'auditor';
	if (token.includes('instructor-empty')) return 'instructor-empty';
	if (token.includes('collaborator-empty')) return 'collaborator-empty';
	if (token.includes('instructor')) return 'instructor';
	if (token.includes('collaborator')) return 'collaborator';
	if (token.includes('none')) return 'none';
	return 'admin';
}

function activeMemberByRut(rut) {
	return members.find((member) => member.active && member.rut === rut);
}

function activeAuditTeam(teamId) {
	const team = teams.find((item) => item.id === teamId);
	return team?.members.some(
		(member) =>
			member.status === 'active' &&
			members.some(
				(person) => person.id === member.id && person.role === 'collaborator' && person.active
			)
	)
		? team
		: null;
}

function addRegisteredMember(input) {
	const person = registeredPeople.find((item) => item.rut === input.rut);
	if (!person) return null;
	const member = { ...person, role: input.role, active: true };
	members.push(member);
	return member;
}

const server = createServer(async (req, res) => {
	res.setHeader('Access-Control-Allow-Origin', '*');
	res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Workspace-Id');
	res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
	if (req.method === 'OPTIONS') return json(res, 204, {});

	const url = new URL(req.url, `http://${req.headers.host}`);
	const path = url.pathname;
	if (path === '/health') return json(res, 200, { status: 'ok' });
	if ((path === '/reset' || path === '/__reset') && req.method === 'POST') {
		resetState();
		return json(res, 200, { reset: true });
	}
	if (path === '/__audits' && req.method === 'GET') {
		return json(res, 200, { audits: createdAudits });
	}
	if (path === '/__audits/seed' && req.method === 'POST') {
		auditorAudits = [
			{
				id: '00000000-0000-4000-8000-000000000002',
				capturedAt: '2026-11-22T12:00:00.000Z',
				courses: [{ id: 'course-2', title: 'Prevención de riesgos' }],
				teams: [
					{ id: 'team-1', name: 'Operaciones' },
					{ id: 'team-2', name: 'Zona Sur' }
				],
				aggregate: {
					uniqueMemberCount: 3,
					summary: {
						assigned: 4,
						completedOnTime: 2,
						completedLate: 1,
						overdueIncomplete: 1,
						active: 0
					},
					compliancePercentage: 50
				},
				targets: [
					{
						team: { id: 'team-1', name: 'Operaciones' },
						course: {
							id: 'course-2',
							title: 'Prevención de riesgos',
							courseVersionId: 'version-1'
						},
						dueAt: '2026-11-20T12:00:00.000Z',
						summary: {
							assigned: 2,
							completedOnTime: 1,
							completedLate: 1,
							overdueIncomplete: 0,
							active: 0
						},
						compliancePercentage: 50
					},
					{
						team: { id: 'team-2', name: 'Zona Sur' },
						course: {
							id: 'course-2',
							title: 'Prevención de riesgos',
							courseVersionId: 'version-1'
						},
						dueAt: null,
						summary: {
							assigned: 2,
							completedOnTime: 1,
							completedLate: 0,
							overdueIncomplete: 1,
							active: 0
						},
						compliancePercentage: 50
					}
				]
			},
			{
				id: '00000000-0000-4000-8000-000000000001',
				capturedAt: '2026-11-10T12:00:00.000Z',
				courses: [{ id: 'course-2', title: 'Prevención de riesgos' }],
				teams: [{ id: 'team-1', name: 'Operaciones' }],
				aggregate: {
					uniqueMemberCount: 2,
					summary: {
						assigned: 2,
						completedOnTime: 1,
						completedLate: 0,
						overdueIncomplete: 0,
						active: 1
					},
					compliancePercentage: 50
				},
				targets: [
					{
						team: { id: 'team-1', name: 'Operaciones' },
						course: {
							id: 'course-2',
							title: 'Prevención de riesgos',
							courseVersionId: 'version-1'
						},
						dueAt: '2026-11-30T12:00:00.000Z',
						summary: {
							assigned: 2,
							completedOnTime: 1,
							completedLate: 0,
							overdueIncomplete: 0,
							active: 1
						},
						compliancePercentage: 50
					}
				]
			}
		];
		return json(res, 200, { seeded: auditorAudits.length });
	}
	if (path === '/__audits/revoke-team' && req.method === 'POST') {
		const { teamId } = await readBody(req);
		auditTeamCourses = auditTeamCourses.filter((assignment) => assignment.teamId !== teamId);
		return json(res, 200, { revoked: true });
	}
	if (path === '/__certificates/downloads' && req.method === 'GET') {
		return json(res, 200, { requests: certificateDownloadRequests });
	}

	if (path === '/api/auth/login' && req.method === 'POST') {
		const input = await readBody(req);
		if (input?.email === 'wrong@example.com' || input?.password === 'wrongpassword') {
			return json(res, 401, { error: 'Invalid credentials' });
		}
		const selectedRole = input?.email?.includes('instructor')
			? 'instructor'
			: input?.email?.includes('collaborator')
				? 'collaborator'
				: input?.email?.includes('auditor')
					? 'auditor'
					: 'admin';
		return json(res, 200, { accessToken: `${selectedRole}-token` });
	}

	if (path === '/api/auth/signup' && req.method === 'POST') {
		const input = await readBody(req);
		if (!input?.name || !input?.rut || !input?.email || !input?.password) {
			return json(res, 400, { error: 'Missing fields' });
		}
		if (input.email === 'existing@example.com' || input.rut === '12345678-9') {
			return json(res, 409, { error: 'User already exists' });
		}
		return json(res, 200, { accessToken: 'admin-token' });
	}

	if (path === '/api/me/workspaces' && req.method === 'GET') {
		const selectedRole = role(req);
		if (selectedRole === 'none') return json(res, 200, []);
		const workspaceRole =
			selectedRole === 'instructor-empty'
				? 'instructor'
				: selectedRole === 'collaborator-empty'
					? 'collaborator'
					: selectedRole;
		return json(res, 200, [
			{
				id: 'workspace-1',
				name: 'Espacio Principal',
				companyName: 'Empresa Trace',
				members: members.length,
				role: workspaceRole,
				createdAt: '21 nov 2026'
			}
		]);
	}

	if (path === '/api/workspaces/context' && req.method === 'GET') {
		const selectedRole = role(req);
		return json(res, 200, {
			user: {
				id: 'user-1',
				name:
					selectedRole === 'instructor' || selectedRole === 'instructor-empty'
						? 'Ana Instructor'
						: selectedRole === 'collaborator' || selectedRole === 'collaborator-empty'
							? 'Carlos Colaborador'
							: selectedRole === 'auditor'
								? 'Daniela Auditora'
								: 'Admin Usuario'
			},
			workspace: { id: 'workspace-1', name: 'Espacio Principal' }
		});
	}
	if (path === '/api/me/audits' && req.method === 'GET') {
		if (role(req) !== 'auditor') return json(res, 403, { message: 'Acceso denegado.' });
		const skip = Number(url.searchParams.get('skip') ?? 0);
		const take = Number(url.searchParams.get('take') ?? 20);
		return json(res, 200, {
			audits: auditorAudits
				.slice(skip, skip + take)
				.map(({ id, capturedAt, courses, teams }) => ({ id, capturedAt, courses, teams })),
			total: auditorAudits.length
		});
	}
	const auditorAuditMatch = path.match(/^\/api\/me\/audits\/([^/]+)$/);
	if (auditorAuditMatch && req.method === 'GET') {
		if (role(req) !== 'auditor') return json(res, 403, { message: 'Acceso denegado.' });
		const audit = auditorAudits.find((item) => item.id === auditorAuditMatch[1]);
		if (!audit) return json(res, 404, { message: 'Auditoría no encontrada.' });
		const { id, capturedAt, aggregate, targets } = audit;
		return json(res, 200, { id, capturedAt, aggregate, targets });
	}

	if (path === '/api/dashboard/summary') {
		return json(res, 200, {
			activeCourses: courses.filter((course) => course.status === 'published').length,
			draftCourses: courses.filter((course) => course.status === 'draft').length,
			enrolledPeople: members.filter((member) => member.active).length,
			compliancePercentage: 75
		});
	}
	if (path === '/api/dashboard/team-compliance') {
		return json(res, 200, [
			{ teamId: 'team-1', teamName: 'Operaciones', compliancePercentage: 75 }
		]);
	}
	const collaboratorMetricsMatch = path.match(/^\/api\/metrics\/collaborators\/([^/]+)$/);
	if (collaboratorMetricsMatch && req.method === 'GET') {
		if (role(req) !== 'admin') return json(res, 403, { message: 'Acceso denegado.' });
		const member = members.find(
			(person) => person.id === collaboratorMetricsMatch[1] && person.role === 'collaborator'
		);
		if (!member) return json(res, 404, { message: 'Colaborador no encontrado.' });
		return json(res, 200, {
			member: {
				id: member.id,
				name: member.name,
				status: member.active ? 'active' : 'inactive',
				teams: teams
					.filter((team) => team.members.some((person) => person.id === member.id))
					.map(({ id, name }) => ({ id, name }))
			},
			summary: { assigned: 2, completed: 1, active: 1, overdueIncomplete: 0 },
			courses: [
				{
					courseId: 'course-2',
					courseVersionId: 'v1',
					assignmentId: 'assignment-metric-1',
					title: 'Prevención de riesgos',
					state: 'active',
					completedModules: 1,
					totalModules: 2,
					progressPercentage: 50,
					dueAt: '2026-12-15T20:00:00.000Z'
				},
				{
					courseId: 'course-3',
					courseVersionId: 'v1',
					assignmentId: 'assignment-metric-2',
					title: 'Seguridad completada',
					state: 'completed',
					completedModules: 2,
					totalModules: 2,
					progressPercentage: 100,
					dueAt: null
				}
			]
		});
	}
	const teamMetricsMatch = path.match(/^\/api\/metrics\/teams\/([^/]+)$/);
	if (teamMetricsMatch && req.method === 'GET') {
		if (role(req) !== 'admin') return json(res, 403, { message: 'Acceso denegado.' });
		const team = teams.find((item) => item.id === teamMetricsMatch[1]);
		if (!team) return json(res, 404, { message: 'Equipo no encontrado.' });
		const teamMembers = team.members.filter(
			(person) =>
				person.status === 'active' &&
				members.some(
					(member) => member.id === person.id && member.active && member.role === 'collaborator'
				)
		);
		return json(res, 200, {
			team: { id: team.id, name: team.name },
			summary: { assigned: 2, completed: 1, active: 1, overdueIncomplete: 0 },
			courses: [
				{
					courseId: 'course-2',
					title: 'Prevención de riesgos',
					assigned: 2,
					completed: 1,
					active: 1,
					overdueIncomplete: 0,
					completedModules: 3,
					totalModules: 4
				}
			],
			members: teamMembers.map(({ id, name }) => ({
				id,
				name,
				status: 'active',
				summary: { assigned: 2, completed: 1, active: 1, overdueIncomplete: 0 }
			}))
		});
	}
	if (path === '/api/dashboard/deadlines') {
		const from = url.searchParams.get('from');
		const to = url.searchParams.get('to');
		const events = [];
		if (from && to) {
			const start = new Date(from);
			const dueAt = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 25, 12));
			if (dueAt >= new Date(from) && dueAt < new Date(to)) {
				events.push({
					id: `deadline-${start.getUTCFullYear()}-${start.getUTCMonth() + 1}`,
					courseId: 'course-2',
					courseName: 'Prevención de riesgos',
					dueAt: dueAt.toISOString()
				});
			}
		}
		return json(res, 200, { events });
	}
	if (path === '/api/me/courses') {
		const selectedRole = role(req);
		if (selectedRole === 'instructor-empty') return json(res, 200, { courses: [] });
		return json(res, 200, {
			courses:
				selectedRole === 'instructor'
					? courses
							.filter((course) => course.status !== 'retired')
							.map(({ id, title, status }) => ({ id, title, status }))
					: []
		});
	}
	if (path === '/api/me/assignments') {
		if (role(req) === 'collaborator-empty') return json(res, 200, []);
		return json(res, 200, assignments);
	}
	if (path === '/api/me/certificates' && req.method === 'GET') {
		const skip = Number(url.searchParams.get('skip') ?? 0);
		const take = Number(url.searchParams.get('take') ?? 20);
		return json(res, 200, {
			certificates: certificates.slice(skip, skip + take),
			total: certificates.length
		});
	}
	if (path === '/api/me/certificates/download' && req.method === 'POST') {
		const body = await readBody(req);
		certificateDownloadRequests.push({ kind: 'zip', certificateIds: body?.certificateIds });
		res.writeHead(200, {
			'Content-Type': 'application/zip',
			'Content-Disposition': 'attachment; filename="certificados.zip"'
		});
		return res.end(Buffer.from('UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==', 'base64'));
	}
	const certificateDownloadMatch = path.match(/^\/api\/me\/certificates\/([^/]+)\/download$/);
	if (certificateDownloadMatch && req.method === 'GET') {
		const certificate = certificates.find((item) => item.id === certificateDownloadMatch[1]);
		if (!certificate) return json(res, 404, { message: 'Certificado no encontrado.' });
		certificateDownloadRequests.push({ kind: 'pdf', certificateId: certificate.id });
		res.writeHead(200, {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `attachment; filename="${certificate.fileName}"`
		});
		return res.end(Buffer.from('%PDF-1.4\n% Trace certificate mock\n%%EOF\n'));
	}

	if (path === '/api/courses' && req.method === 'GET') {
		const status = url.searchParams.get('status');
		const auditEligible = url.searchParams.get('auditEligible') === 'true';
		const filteredCourses = courses.filter(
			(course) =>
				(!status || course.status === status) &&
				(!auditEligible ||
					auditTeamCourses.some(
						(assignment) => assignment.courseId === course.id && activeAuditTeam(assignment.teamId)
					))
		);
		const skip = Number(url.searchParams.get('skip') ?? 0);
		const take = Number(url.searchParams.get('take') ?? filteredCourses.length);
		return json(res, 200, {
			courses: filteredCourses.slice(skip, skip + take),
			total: filteredCourses.length
		});
	}
	if (path === '/api/courses' && req.method === 'POST') {
		const input = await readBody(req);
		if (courses.some((course) => course.title.toLowerCase() === input.title.toLowerCase())) {
			return json(res, 409, { message: 'Ya existe un curso con ese título.' });
		}
		const course = {
			id: `course-${courses.length + 1}`,
			title: input.title,
			status: 'draft',
			instructor: null
		};
		courses.push(course);
		courseDetails.set(course.id, {
			id: course.id,
			name: course.title,
			description: null,
			status: 'draft',
			updatedAt: '2026-11-21',
			readiness: {
				ready: false,
				missing: ['Agrega al menos un módulo.', 'Agrega al menos una pregunta.']
			}
		});
		evaluations.set(course.id, {
			courseId: course.id,
			maxAttempts: input.maxAttempts ?? null,
			passingScore: input.passingScore
		});
		modules.set(course.id, []);
		questions.set(course.id, []);
		return json(res, 201, { id: course.id, title: course.title });
	}

	if (path === '/api/workspaces/members' && req.method === 'GET') {
		const filteredMembers = members.filter(
			(member) =>
				(!url.searchParams.has('role') || member.role === url.searchParams.get('role')) &&
				(url.searchParams.get('hasAssignments') !== 'true' ||
					metricAssignedMemberIds.has(member.id)) &&
				(!url.searchParams.has('status') ||
					(member.active ? 'active' : 'inactive') === url.searchParams.get('status'))
		);
		const skip = Number(url.searchParams.get('skip') ?? 0);
		const take = Number(url.searchParams.get('take') ?? filteredMembers.length);
		return json(res, 200, {
			members: filteredMembers
				.slice(skip, skip + take)
				.map(({ active, role: memberRole, ...member }) => ({
					...member,
					role: memberRole,
					status: active ? 'active' : 'inactive'
				})),
			total: filteredMembers.length
		});
	}
	if (path === '/api/workspaces/members' && req.method === 'POST') {
		const input = await readBody(req);
		if (activeMemberByRut(input.rut)) {
			return json(res, 409, { message: 'La persona ya pertenece al workspace.' });
		}
		const member = addRegisteredMember(input);
		if (!member) return json(res, 404, { message: 'No hay una persona registrada.' });
		return json(res, 201, member);
	}
	if (path.startsWith('/api/workspaces/members/lookup')) {
		const rut = url.searchParams.get('rut');
		const registered = activeMemberByRut(rut);
		if (registered) return json(res, 409, { message: 'La persona ya pertenece al workspace.' });
		const person = registeredPeople.find((item) => item.rut === rut);
		return person
			? json(res, 200, { id: person.id, name: person.name, rut: person.rut })
			: json(res, 404, { message: 'No hay una persona registrada con este RUT.' });
	}
	if (path === '/api/teams') {
		if (req.method === 'GET')
			return json(res, 200, {
				teams:
					url.searchParams.get('hasAssignments') === 'true'
						? teams.filter((team) =>
								auditTeamCourses.some((assignment) => assignment.teamId === team.id)
							)
						: teams
			});
		if (req.method === 'POST') {
			const input = await readBody(req);
			if (teams.some((team) => team.name.toLowerCase() === input.name.toLowerCase())) {
				return json(res, 409, { message: 'Ya existe un equipo con ese nombre.' });
			}
			const team = {
				id: `team-${teams.length + 1}`,
				name: input.name,
				members: (input.membersIds ?? []).map((id) => ({
					id,
					name: members.find((member) => member.id === id)?.name ?? id,
					status: 'active'
				}))
			};
			teams.push(team);
			return json(res, 201, { id: team.id, name: team.name, members: input.membersIds });
		}
	}
	if (path === '/api/teams/assign-members' && req.method === 'PATCH') {
		const input = await readBody(req);
		const team = teams.find((item) => item.id === input.teamId);
		if (!team) return json(res, 404, { message: 'Equipo no encontrado.' });
		for (const memberId of input.membersIds ?? []) {
			const member = members.find((item) => item.id === memberId);
			if (member && !team.members.some((existing) => existing.id === memberId)) {
				team.members.push({ id: member.id, name: member.name, status: 'active' });
			}
		}
		return json(res, 200, { success: true });
	}
	if (path === '/api/assignments/assignable-teams' && req.method === 'GET') {
		const assignableTeams = Object.fromEntries(
			courses
				.filter((course) => course.status === 'published')
				.map((course) => [
					course.id,
					teams
						.map((team) => {
							const pendingMembersCount = team.members.filter(
								(member) =>
									member.status === 'active' &&
									!assignments.some(
										(assignment) =>
											assignment.courseId === course.id &&
											assignment.assignmentId.endsWith(member.id)
									)
							).length;
							return {
								teamId: team.id,
								name: team.name,
								pendingMembersCount,
								hasCourse: false,
								dueAt: null
							};
						})
						.filter((team) => team.pendingMembersCount > 0)
				])
		);
		return json(res, 200, assignableTeams);
	}
	const auditTeamsMatch = path.match(/^\/api\/courses\/([^/]+)\/audit-teams$/);
	if (auditTeamsMatch && req.method === 'GET') {
		const course = courses.find((item) => item.id === auditTeamsMatch[1]);
		if (!course) return json(res, 404, { message: 'Curso no encontrado.' });
		return json(res, 200, {
			course: { id: course.id, title: course.title, courseVersionId: 'version-1' },
			teams: auditTeamCourses
				.filter((assignment) => assignment.courseId === course.id)
				.map((assignment) => {
					const team = activeAuditTeam(assignment.teamId);
					return (
						team && {
							id: team.id,
							name: team.name,
							activeCollaboratorCount: team.members.filter((member) => member.status === 'active')
								.length,
							dueAt: assignment.dueAt
						}
					);
				})
				.filter(Boolean)
		});
	}
	if (path === '/api/audits' && req.method === 'POST') {
		const input = await readBody(req);
		const course = courses.find((item) => item.id === input.courseId);
		const auditor = members.find(
			(member) => member.id === input.auditorId && member.role === 'auditor' && member.active
		);
		if (
			!course ||
			course.status !== 'published' ||
			!auditor ||
			!Array.isArray(input.teamIds) ||
			input.teamIds.length === 0 ||
			input.teamIds.some(
				(teamId) =>
					!auditTeamCourses.some(
						(assignment) => assignment.courseId === course.id && assignment.teamId === teamId
					) || !activeAuditTeam(teamId)
			)
		) {
			return json(res, 409, { message: 'La selección ya no está disponible.' });
		}
		const audit = {
			id: `audit-${createdAudits.length + 1}`,
			capturedAt: new Date().toISOString(),
			auditor: { id: auditor.id, name: auditor.name },
			course: { id: course.id, title: course.title, courseVersionId: 'version-1' },
			teams: input.teamIds.map((teamId) => {
				const team = teams.find((item) => item.id === teamId);
				return { id: team.id, name: team.name };
			})
		};
		createdAudits.push(audit);
		return json(res, 201, audit);
	}

	const courseMatch = path.match(/^\/api\/courses\/([^/]+)(.*)$/);
	if (courseMatch) {
		const courseId = courseMatch[1];
		const suffix = courseMatch[2];
		const detail = courseDetails.get(courseId);
		if (!detail) return json(res, 404, { message: 'Curso no encontrado.' });
		if (suffix === '' && req.method === 'GET') return json(res, 200, detail);
		if (suffix === '' && req.method === 'PATCH') {
			const input = await readBody(req);
			if (input.name !== undefined) {
				detail.name = input.name;
				const course = courses.find((item) => item.id === courseId);
				if (course) course.title = input.name;
			}
			if (input.description !== undefined) detail.description = input.description;
			if (input.passingScore !== undefined)
				evaluations.get(courseId).passingScore = input.passingScore;
			if (input.maxAttempts !== undefined)
				evaluations.get(courseId).maxAttempts = input.maxAttempts;
			return json(res, 200, detail);
		}
		if (suffix === '/modules' && req.method === 'GET')
			return json(res, 200, modules.get(courseId) ?? []);
		if (suffix === '/modules' && req.method === 'POST') {
			const input = await readBody(req);
			const list = modules.get(courseId) ?? [];
			const module = {
				id: `module-${list.length + 1}`,
				courseId,
				name: input.name,
				position: list.length,
				file: null
			};
			list.push(module);
			modules.set(courseId, list);
			if ((questions.get(courseId) ?? []).length > 0)
				detail.readiness = { ready: true, missing: [] };
			return json(res, 201, module);
		}
		if (/^\/modules\/[^/]+\/file$/.test(suffix) && req.method === 'POST') {
			const input = await readBody(req);
			const moduleId = suffix.split('/')[2];
			const list = modules.get(courseId) ?? [];
			const module = list.find((item) => item.id === moduleId);
			if (module)
				module.file = {
					name: input.fileName,
					mimeType: input.mimeType,
					size: input.sizeBytes,
					url: '/files/' + input.fileName
				};
			return json(res, 200, {
				upload: {
					url: `http://127.0.0.1:${PORT}/signed-upload`,
					method: 'PUT',
					headers: { 'Content-Type': input.mimeType }
				}
			});
		}
		if (/^\/modules\/[^/]+\/file\/confirm$/.test(suffix) && req.method === 'POST') {
			return json(res, 200, { confirmed: true });
		}
		if (suffix === '/evaluation') return json(res, 200, evaluations.get(courseId));
		if (suffix === '/questions' && req.method === 'GET')
			return json(res, 200, questions.get(courseId) ?? []);
		if (suffix === '/questions' && req.method === 'POST') {
			const input = await readBody(req);
			const list = questions.get(courseId) ?? [];
			const question = {
				id: `question-${list.length + 1}`,
				courseId,
				prompt: input.prompt,
				position: list.length,
				options: input.options.map((option, index) => ({ id: `option-${index + 1}`, ...option }))
			};
			list.push(question);
			questions.set(courseId, list);
			detail.readiness = { ready: true, missing: [] };
			return json(res, 201, question);
		}
		if (/^\/modules\/[^/]+$/.test(suffix) && req.method === 'PATCH') {
			const input = await readBody(req);
			const id = suffix.split('/').pop();
			const module = (modules.get(courseId) ?? []).find((item) => item.id === id);
			if (module && input.name !== undefined) module.name = input.name;
			return json(res, 200, module);
		}
		if (/^\/modules\/[^/]+$/.test(suffix) && req.method === 'DELETE') {
			const id = suffix.split('/').pop();
			modules.set(
				courseId,
				(modules.get(courseId) ?? []).filter((module) => module.id !== id)
			);
			return json(res, 200, { deleted: true });
		}
		if (/^\/questions\/[^/]+$/.test(suffix) && req.method === 'DELETE') {
			const id = suffix.split('/').pop();
			questions.set(
				courseId,
				(questions.get(courseId) ?? []).filter((question) => question.id !== id)
			);
			return json(res, 200, { deleted: true });
		}
		if (suffix === '/publish' && req.method === 'POST') {
			detail.status = 'published';
			const course = courses.find((item) => item.id === courseId);
			if (course) course.status = 'published';
			return json(res, 200, { published: true });
		}
		if (suffix === '/instructor' && req.method === 'POST') {
			const input = await readBody(req);
			const instructor =
				members.find((member) => member.rut === input.instructorRut) ??
				members.find((member) => member.id === 'member-instructor');
			const course = courses.find((item) => item.id === courseId);
			if (course && instructor)
				course.instructor = {
					id: instructor.id,
					name: instructor.name,
					status: 'active'
				};
			return json(res, 201, { courseId, instructor: course?.instructor });
		}
	}

	if (path === '/api/assignments' && req.method === 'POST') {
		const input = await readBody(req);
		const course = courses.find((item) => item.id === input.courseId);
		const team = teams.find((item) => item.id === input.teamId);
		const teamMembers = team?.members.filter((member) => member.status === 'active') ?? [];
		let created = 0;
		for (const member of teamMembers) {
			const exists = assignments.some(
				(item) => item.courseId === input.courseId && item.assignmentId.endsWith(member.id)
			);
			if (!exists) {
				created += 1;
				assignments.push({
					assignmentId: `assignment-${input.courseId}-${member.id}`,
					courseId: input.courseId,
					courseVersionId: 'lifecycle-v1',
					title: course?.title ?? 'Curso asignado',
					status: 'pending',
					startedAt: null,
					dueAt: input.dueAt ?? null,
					progressPercentage: 0
				});
			}
		}
		return json(res, 201, {
			createdAssignmentsCount: created,
			skippedAssignmentsCount: teamMembers.length - created
		});
	}
	if (path === '/signed-upload' && req.method === 'PUT') {
		return json(res, 200, { uploaded: true });
	}

	json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
	console.log(`Mock API server running on http://127.0.0.1:${PORT}`);
});
