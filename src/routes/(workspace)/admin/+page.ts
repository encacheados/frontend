import type { PageLoad } from './$types';
import {
	getAdminDashboardSummary,
	getCourseDeadlines,
	getTeamCompliance
} from '#lib/services/admin-dashboard.js';

export const load: PageLoad = async () => {
	const [summary, deadlines, teamCompliance] = await Promise.all([
		getAdminDashboardSummary(),
		getCourseDeadlines(),
		getTeamCompliance()
	]);

	return { summary, deadlines, teamCompliance };
};
