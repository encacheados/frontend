import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { listWorkspacePages, workspaceLoadFailure } from '#lib/server/workspace-api.ts';
import type { AuditableCourse, AuditAuditor } from '#lib/types/audit-creation.ts';

export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'No tienes permisos para crear auditorías en este workspace.');
	try {
		const [courses, auditors] = await Promise.all([
			listWorkspacePages<AuditableCourse>(
				fetch,
				'courses?status=published&auditEligible=true',
				'courses'
			),
			listWorkspacePages<AuditAuditor>(
				fetch,
				'workspaces/members?role=auditor&status=active',
				'members'
			)
		]);
		return { courses, auditors };
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
