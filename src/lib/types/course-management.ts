export type CourseStatus = 'draft' | 'published' | 'retired';

export type CourseInstructor = {
	id: string;
	name: string;
	status: 'active' | 'inactive';
};

export type WorkspaceCourse = {
	id: string;
	title: string;
	status: CourseStatus;
	instructor: CourseInstructor | null;
};

export type WorkspaceCourseList = {
	courses: WorkspaceCourse[];
	total: number;
};

export type CreateCourseInput = {
	title: string;
	passingScore: number;
	maxAttempts?: number;
};

export type CreateCourseResponse = {
	id: string;
	title: string;
};
