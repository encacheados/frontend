export type AuditableCourse = { id: string; title: string };

export type AuditTeamOption = {
	id: string;
	name: string;
	activeCollaboratorCount: number;
	dueAt: string | null;
};

export type AuditTeamsResponse = {
	course: AuditableCourse & { courseVersionId: string | null };
	teams: AuditTeamOption[];
};

export type AuditAuditor = { id: string; name: string };

export type CreatedAudit = {
	id: string;
	capturedAt: string;
	auditor: AuditAuditor;
	course: AuditableCourse & { courseVersionId: string };
	teams: { id: string; name: string }[];
};
