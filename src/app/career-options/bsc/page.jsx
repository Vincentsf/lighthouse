import CareerOptionsView from "../career-options-view";
import { defaultCourses } from "@/data/courses";
import { getCareerDetails } from "@/data/careers";

const career = "B.Sc";

export default function CareerBScPage() {
  const careerInfo = getCareerDetails(career);
  const relatedExamSet = new Set(careerInfo.relatedExams.map((exam) => exam.toUpperCase()));
  const fallbackActiveCourses = defaultCourses.filter(
    (course) => course.status === "Active" && relatedExamSet.has(course.exam.trim().toUpperCase())
  );

  return <CareerOptionsView career={career} careerInfo={careerInfo} fallbackActiveCourses={fallbackActiveCourses} />;
}
