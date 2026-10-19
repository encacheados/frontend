import type { PageLoad } from './$types';
import { getAdminDashboardSummary, getCourseDeadlines } from '#lib/services/admin-dashboard.js';

export const load: PageLoad = async () => {
	const [summary, deadlines] = await Promise.all([
		getAdminDashboardSummary(),
		getCourseDeadlines()
	]);

	return { summary, deadlines };
};
