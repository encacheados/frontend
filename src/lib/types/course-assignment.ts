export type AssignInstructorInput = {
	instructorRut: string;
};

export type AssignInstructorResponse = {
	courseId: string;
	instructor: {
		id: string;
		name: string;
	};
};

export type AssignCourseToTeamInput = {
	courseId: string;
	teamId: string;
	dueAt?: string;
};

export type AssignCourseToTeamResponse = {
	courseId: string;
	teamId: string;
	dueAt: string | null;
	createdAssignmentsCount: number;
	skippedAssignmentsCount: number;
};

export type AssignableTeam = {
	teamId: string;
	name: string;
	pendingMembersCount: number;
	hasCourse: boolean;
	dueAt: string | null;
};

export type AssignableTeamsByCourse = Record<string, AssignableTeam[]>;
