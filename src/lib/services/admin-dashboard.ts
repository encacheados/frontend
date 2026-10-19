import type { AdminDashboardSummary, CourseDeadline } from '#lib/types/admin-dashboard.js';
import { adminDashboardSummaryMock, courseDeadlinesMock } from '#lib/mocks/admin-dashboard.js';

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary> {
	return { ...adminDashboardSummaryMock };
}

export async function getCourseDeadlines(): Promise<CourseDeadline[]> {
	return courseDeadlinesMock.map((deadline) => ({ ...deadline }));
}
