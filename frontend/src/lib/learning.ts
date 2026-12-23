export type LessonProgress = {
  watchedSeconds: number;
  durationSeconds: number;
  completed: boolean;
  lastSeenAt?: string;
};
export type Lesson = {
  _id: string;
  title: string;
  url?: string;
  progress: LessonProgress | null;
};
export type LearningCourse = {
  _id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  schedule: string;
  image: string;
  price: number;
  category: string;
  enrolled: boolean;
  lessons: Lesson[];
};
export type LearningOverview = {
  student: { name: string; status: string; type: string; paymentStatus?: string };
  courses: LearningCourse[];
};
