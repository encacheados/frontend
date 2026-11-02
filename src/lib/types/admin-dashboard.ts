export type AdminDashboardSummary = {
	activeCourses: number;
	draftCourses: number;
	enrolledPeople: number;
	compliancePercentage: number | null;
};

export type CourseDeadline = {
	id: string;
	courseId: string;
	courseName: string;
	dueDate: string;
};

export type TeamCompliance = {
	teamId: string;
	teamName: string;
	compliancePercentage: number | null;
};
