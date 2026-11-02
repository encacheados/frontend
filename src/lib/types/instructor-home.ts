export type InstructorCourse = {
	id: string;
	title: string;
	status: 'draft' | 'published';
};

export type InstructorHomeData = {
	user: {
		id: string;
		name: string;
	};
	workspace: {
		id: string;
		name: string;
	};
	courses: InstructorCourse[];
};
