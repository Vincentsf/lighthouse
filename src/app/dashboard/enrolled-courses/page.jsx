import EnrolledCoursesAnalysis from "./enrolled-courses-view";

export default function EnrolledCoursesPage({ searchParams }) {
  const username = typeof searchParams?.student === "string" ? searchParams.student : "";
  return <EnrolledCoursesAnalysis username={username} />;
}
