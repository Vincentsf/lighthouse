import NotesAnalysis from "./notes-view";

export default function NotesPage({ searchParams }) {
  const username = typeof searchParams?.student === "string" ? searchParams.student : "";
  return <NotesAnalysis username={username} />;
}
