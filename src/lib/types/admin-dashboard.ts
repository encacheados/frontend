export type AdminDashboardSummary = {
	activeCourses: number;
	draftCourses: number;
	enrolledPeople: number;
	compliancePercentage: number;
};

export type CourseDeadline = {
	id: string;
	courseId: string;
	courseName: string;
	dueDate: string;
};
