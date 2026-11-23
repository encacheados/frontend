export type AuditCounts = {
	assigned: number;
	completedOnTime: number;
	completedLate: number;
	overdueIncomplete: number;
	active: number;
};

export type AuditListItem = {
	id: string;
	capturedAt: string;
	courses: { id: string; title: string }[];
	teams: { id: string; name: string }[];
};

export type AuditDetail = {
	id: string;
	capturedAt: string;
	aggregate: {
		uniqueMemberCount: number;
		summary: AuditCounts;
		compliancePercentage: number | null;
	};
	targets: {
		team: { id: string; name: string };
		course: { id: string; title: string; courseVersionId: string };
		dueAt: string | null;
		summary: AuditCounts;
		compliancePercentage: number | null;
	}[];
};
