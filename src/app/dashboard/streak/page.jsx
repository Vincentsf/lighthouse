import StreakAnalysis from "./streak-view";

export default function StreakPage({ searchParams }) {
  const username = typeof searchParams?.student === "string" ? searchParams.student : "";
  return <StreakAnalysis username={username} />;
}
