import type {
	AdminDashboardSummary,
	CourseDeadline,
	TeamCompliance
} from '#lib/types/admin-dashboard.js';
import {
	adminDashboardSummaryMock,
	courseDeadlinesMock,
	teamComplianceMock
} from '#lib/mocks/admin-dashboard.js';

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary> {
	return { ...adminDashboardSummaryMock };
}

export async function getCourseDeadlines(): Promise<CourseDeadline[]> {
	return courseDeadlinesMock.map((deadline) => ({ ...deadline }));
}

export async function getTeamCompliance(): Promise<TeamCompliance[]> {
	return teamComplianceMock.map((team) => ({ ...team }));
}
