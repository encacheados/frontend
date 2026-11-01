import { normalizeRut } from '#lib/services/workspace-members.ts';
import type {
	AssignInstructorInput,
	AssignInstructorResponse
} from '#lib/types/course-assignment.ts';
import type { WorkspaceCourse } from '#lib/types/course-management.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
import type {
	AssignCourseToTeamInput,
	AssignCourseToTeamResponse
} from '#lib/types/course-assignment.ts';
import type { WorkspaceTeam } from '#lib/types/team-management.ts';

type AssignInstructorResult =
	| { status: 'assigned'; assignment: AssignInstructorResponse }
	| { status: 'not_found'; message: string }
	| { status: 'invalid_instructor'; message: string }
	| { status: 'already_assigned'; message: string }
	| { status: 'unavailable_course'; message: string };

export async function assignCourseInstructor(
	courseId: string,
	input: AssignInstructorInput,
	courses: WorkspaceCourse[],
	members: WorkspaceMember[]
): Promise<AssignInstructorResult> {
	const course = courses.find((item) => item.id === courseId);

	if (!course) {
		return {
			status: 'not_found',
			message: 'El curso seleccionado no está disponible.'
		};
	}

	if (course.status === 'retired') {
		return {
			status: 'unavailable_course',
			message: 'No puedes asignar un instructor a un curso retirado.'
		};
	}

	if (course.instructor) {
		return {
			status: 'already_assigned',
			message: 'Este curso ya tiene un instructor asignado.'
		};
	}

	const instructor = members.find(
		(member) => normalizeRut(member.rut) === normalizeRut(input.instructorRut)
	);

	if (!instructor || !instructor.active || instructor.role !== 'instructor') {
		return {
			status: 'invalid_instructor',
			message: 'Selecciona un instructor activo de este workspace.'
		};
	}

	return {
		status: 'assigned',
		assignment: {
			courseId: course.id,
			instructor: {
				id: instructor.id,
				name: instructor.name
			}
		}
	};
}

// Temporary records for the mock flow, which uses one published version per course.
export type MockCourseAssignment = {
	courseId: string;
	userId: string;
};

type AssignTeamResult =
	| {
			status: 'assigned';
			assignment: AssignCourseToTeamResponse;
			createdUserIds: string[];
	  }
	| {
			status: 'invalid_input' | 'not_found' | 'unpublished_course' | 'empty_team';
			message: string;
	  };

export async function assignCourseToTeam(
	input: AssignCourseToTeamInput,
	courses: WorkspaceCourse[],
	teams: WorkspaceTeam[],
	members: WorkspaceMember[],
	previousAssignments: MockCourseAssignment[]
): Promise<AssignTeamResult> {
	const course = courses.find((item) => item.id === input.courseId);
	const team = teams.find((item) => item.id === input.teamId);

	if (!course || !team) {
		return {
			status: 'not_found',
			message: 'El curso o equipo seleccionado no está disponible.'
		};
	}

	if (course.status !== 'published') {
		return {
			status: 'unpublished_course',
			message: 'Solo puedes asignar cursos publicados a los colaboradores.'
		};
	}

	let dueAt: string | null = null;

	if (input.dueAt !== undefined) {
		const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(input.dueAt);
		const timestamp = Date.parse(input.dueAt);

		if (!hasTimezone || !Number.isFinite(timestamp) || timestamp <= Date.now()) {
			return {
				status: 'invalid_input',
				message: 'El plazo debe ser una fecha futura con zona horaria.'
			};
		}

		dueAt = new Date(timestamp).toISOString();
	}

	const eligibleIds = [
		...new Set(
			team.members
				.filter(
					(teamMember) =>
						teamMember.status === 'active' &&
						members.some(
							(member) =>
								member.id === teamMember.id && member.active && member.role === 'collaborator'
						)
				)
				.map((member) => member.id)
		)
	];

	if (eligibleIds.length === 0) {
		return {
			status: 'empty_team',
			message: 'El equipo no tiene colaboradores activos para recibir el curso.'
		};
	}

	const alreadyAssignedIds = new Set(
		previousAssignments
			.filter((assignment) => assignment.courseId === course.id)
			.map((assignment) => assignment.userId)
	);

	const createdUserIds = eligibleIds.filter((id) => !alreadyAssignedIds.has(id));

	return {
		status: 'assigned',
		assignment: {
			courseId: course.id,
			teamId: team.id,
			dueAt,
			createdAssignmentsCount: createdUserIds.length,
			skippedAssignmentsCount: eligibleIds.length - createdUserIds.length
		},
		createdUserIds
	};
}
