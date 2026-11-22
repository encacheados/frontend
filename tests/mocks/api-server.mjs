import { createServer } from 'http';

const PORT = 4174;

let members = [
	{ id: 'member-admin', name: 'Admin Usuario', rut: '12345678-5', role: 'admin', active: true },
	{
		id: 'member-instructor',
		name: 'Ana Instructor',
		rut: '87654321-7',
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
		id: 'registered-person',
		name: 'Pedro Nuevo',
		rut: '11111111-1',
		role: 'collaborator',
		active: true
	}
];

let teams = [
	{
		id: 'team-1',
		name: 'Operaciones',
		members: [{ id: 'member-collaborator', name: 'Carlos Colaborador', status: 'active' }]
	}
];

let courses = [
	{ id: 'course-1', title: 'Inducción de seguridad', status: 'draft', instructor: null },
	{
		id: 'course-2',
		title: 'Prevención de riesgos',
		status: 'published',
		instructor: { id: 'member-instructor', name: 'Ana Instructor', status: 'active' }
	},
	{ id: 'course-3', title: 'Curso retirado', status: 'retired', instructor: null }
];

let assignments = [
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

const courseDetails = new Map([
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
]);

const evaluations = new Map([
	['course-1', { courseId: 'course-1', maxAttempts: null, passingScore: 70 }],
	['course-2', { courseId: 'course-2', maxAttempts: 3, passingScore: 80 }],
	['course-3', { courseId: 'course-3', maxAttempts: null, passingScore: 70 }]
]);

const modules = new Map([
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
]);

const questions = new Map([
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
]);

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
	if (token.includes('instructor-empty')) return 'instructor-empty';
	if (token.includes('collaborator-empty')) return 'collaborator-empty';
	if (token.includes('instructor')) return 'instructor';
	if (token.includes('collaborator')) return 'collaborator';
	if (token.includes('none')) return 'none';
	return 'admin';
}

const server = createServer(async (req, res) => {
	res.setHeader('Access-Control-Allow-Origin', '*');
	res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Workspace-Id');
	res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
	if (req.method === 'OPTIONS') return json(res, 204, {});

	const url = new URL(req.url, `http://${req.headers.host}`);
	const path = url.pathname;
	if (path === '/health') return json(res, 200, { status: 'ok' });

	if (path === '/api/auth/login' && req.method === 'POST') {
		const input = await readBody(req);
		if (input?.email === 'wrong@example.com' || input?.password === 'wrongpassword') {
			return json(res, 401, { error: 'Invalid credentials' });
		}
		const selectedRole = input?.email?.includes('instructor')
			? 'instructor'
			: input?.email?.includes('collaborator')
				? 'collaborator'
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
				members: 3,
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
					selectedRole === 'instructor'
						? 'Ana Instructor'
						: selectedRole === 'collaborator'
							? 'Carlos Colaborador'
							: 'Admin Usuario'
			},
			workspace: { id: 'workspace-1', name: 'Espacio Principal' }
		});
	}

	if (path === '/api/dashboard/summary') {
		return json(res, 200, {
			activeCourses: 1,
			draftCourses: 1,
			enrolledPeople: 3,
			compliancePercentage: 75
		});
	}
	if (path === '/api/dashboard/team-compliance') {
		return json(res, 200, [
			{ teamId: 'team-1', teamName: 'Operaciones', compliancePercentage: 75 }
		]);
	}
	if (path === '/api/dashboard/deadlines') {
		return json(res, 200, {
			events: [
				{
					id: 'deadline-1',
					courseId: 'course-2',
					courseName: 'Prevención de riesgos',
					dueAt: '2026-11-25T12:00:00Z'
				}
			]
		});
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

	if (path === '/api/courses' && req.method === 'GET') {
		return json(res, 200, { courses, total: courses.length });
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
			maxAttempts: null,
			passingScore: input.passingScore
		});
		modules.set(course.id, []);
		questions.set(course.id, []);
		return json(res, 201, { id: course.id, title: course.title });
	}

	if (path === '/api/workspaces/members' && req.method === 'GET') {
		return json(res, 200, {
			members: members.map(({ active, role: memberRole, ...member }) => ({
				...member,
				role: memberRole,
				status: active ? 'active' : 'inactive'
			})),
			total: members.length
		});
	}
	if (path === '/api/workspaces/members' && req.method === 'POST') {
		const input = await readBody(req);
		const registered = members.find((member) => member.rut === input.rut);
		if (!registered) return json(res, 404, { message: 'No hay una persona registrada.' });
		registered.role = input.role;
		registered.active = true;
		return json(res, 201, registered);
	}
	if (path.startsWith('/api/workspaces/members/lookup')) {
		const rut = url.searchParams.get('rut');
		const registered = members.find((member) => member.rut === rut);
		return registered?.active
			? json(res, 409, { message: 'La persona ya pertenece al workspace.' })
			: registered
				? json(res, 200, { id: registered.id, name: registered.name, rut: registered.rut })
				: json(res, 404, { message: 'No hay una persona registrada con este RUT.' });
	}
	if (path === '/api/teams') {
		if (req.method === 'GET') return json(res, 200, { teams });
		if (req.method === 'POST') {
			const input = await readBody(req);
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

	const courseMatch = path.match(/^\/api\/courses\/([^/]+)(.*)$/);
	if (courseMatch) {
		const courseId = courseMatch[1];
		const suffix = courseMatch[2];
		const detail = courseDetails.get(courseId);
		if (!detail) return json(res, 404, { message: 'Curso no encontrado.' });
		if (suffix === '' && req.method === 'GET') return json(res, 200, detail);
		if (suffix === '' && req.method === 'PATCH') {
			const input = await readBody(req);
			if (input.name !== undefined) detail.name = input.name;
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
	}

	if (path === '/api/teams' && req.method === 'POST') {
		const input = await readBody(req);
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
	if (/^\/api\/courses\/[^/]+\/instructor$/.test(path) && req.method === 'POST') {
		const courseId = path.split('/')[3];
		const course = courses.find((item) => item.id === courseId);
		if (course)
			course.instructor = { id: 'member-instructor', name: 'Ana Instructor', status: 'active' };
		return json(res, 201, { courseId, instructor: course?.instructor });
	}
	if (path === '/signed-upload' && req.method === 'PUT') {
		return json(res, 200, { uploaded: true });
	}

	json(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
	console.log(`Mock API server running on http://127.0.0.1:${PORT}`);
});
