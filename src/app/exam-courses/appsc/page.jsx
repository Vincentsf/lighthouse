import ExamCoursesView from "../exam-courses-view";
import { defaultCourses } from "@/data/courses";
import { getExamDetails } from "@/data/exams";

const exam = "APPSC";

export default function APPSCExamCoursesPage() {
  const examInfo = getExamDetails(exam);
  const fallbackActiveCourses = defaultCourses.filter(
    (course) => course.status === "Active" && course.exam.trim().toUpperCase() === exam
  );

  return <ExamCoursesView exam={exam} examInfo={examInfo} fallbackActiveCourses={fallbackActiveCourses} />;
}
