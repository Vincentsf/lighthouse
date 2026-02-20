import MockTestsAnalysis from "./mock-tests-view";

export default function MockTestsPage({ searchParams }) {
  const username = typeof searchParams?.student === "string" ? searchParams.student : "";
  return <MockTestsAnalysis username={username} />;
}
