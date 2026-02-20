"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { addNote, deleteNote, getStoredNotes } from "@/data/notes";

const examOptions = ["UPSC", "SSC", "TGPSC", "APPSC", "Railway", "Banking", "General"];
const fileTypeOptions = ["PDF", "Document"];

function createInitialForm() {
  return {
    title: "",
    exam: "UPSC",
    subject: "General",
    fileType: "PDF",
    description: "",
    blogContent: "",
    fileUrl: ""
  };
}

export default function AdminContentPublisherPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState("");
  const [notes, setNotes] = useState([]);
  const [noteForm, setNoteForm] = useState(createInitialForm);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAdmin(params.get("admin") ?? "");
    setNotes(getStoredNotes());

    const syncNotes = () => setNotes(getStoredNotes());
    window.addEventListener("storage", syncNotes);
    return () => window.removeEventListener("storage", syncNotes);
  }, []);

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedNoteId) ?? null,
    [notes, selectedNoteId]
  );

  const handleLogout = () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    window.setTimeout(() => {
      window.localStorage.removeItem("aias_session_role");
      window.localStorage.removeItem("aias_session_student");
      router.push("/");
    }, 520);
  };

  const handlePublishNote = (event) => {
    event.preventDefault();

    if (!noteForm.title.trim()) {
      return;
    }

    addNote({
      title: noteForm.title.trim(),
      exam: noteForm.exam,
      subject: noteForm.subject.trim() || "General",
      fileType: noteForm.fileType,
      description: noteForm.description.trim() || "Notes uploaded by admin.",
      blogContent: noteForm.blogContent.trim() || noteForm.description.trim() || "Notes uploaded by admin.",
      fileUrl: noteForm.fileUrl.trim()
    });

    setNotes(getStoredNotes());
    setNoteForm(createInitialForm());
  };

  const handleDeleteNote = (noteId) => {
    setNotes(deleteNote(noteId));

    if (selectedNoteId === noteId) {
      setSelectedNoteId("");
    }
  };

  if (admin !== "admin") {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">
            Please login with admin credentials to open the content publisher page.
          </p>
          <div className="dashboard-header-actions">
            <Link className="primary-btn" href="/">
              Go to Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={`dashboard-page${isLoggingOut ? " logging-out" : ""}`}>
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Admin Publisher</p>
          <h1>Content Publisher</h1>
          <p className="dashboard-subtitle">Create and manage notes blogs visible to students.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/admin/dashboard?admin=admin">
            Back to Dashboard
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard/current-affairs?admin=admin">
            Current Affairs Publisher
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard/career-options?admin=admin">
            Career Options Publisher
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="notes-upload-section" aria-label="Notes publishing form">
        <h2>Publish Study Content</h2>
        <form className="notes-upload-form" onSubmit={handlePublishNote}>
          <div className="form-section">
            <h3>Notes Details</h3>
            <div className="form-row">
              <label className="form-group">
                <span className="label-text">Title</span>
                <input
                  type="text"
                  placeholder="Enter note title"
                  value={noteForm.title}
                  onChange={(event) => setNoteForm((prev) => ({ ...prev, title: event.target.value }))}
                  required
                />
              </label>
              <label className="form-group">
                <span className="label-text">Exam</span>
                <select
                  value={noteForm.exam}
                  onChange={(event) => setNoteForm((prev) => ({ ...prev, exam: event.target.value }))}
                >
                  {examOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label className="form-group">
                <span className="label-text">Subject</span>
                <input
                  type="text"
                  placeholder="e.g. Polity"
                  value={noteForm.subject}
                  onChange={(event) => setNoteForm((prev) => ({ ...prev, subject: event.target.value }))}
                />
              </label>
              <label className="form-group">
                <span className="label-text">File Type</span>
                <select
                  value={noteForm.fileType}
                  onChange={(event) => setNoteForm((prev) => ({ ...prev, fileType: event.target.value }))}
                >
                  {fileTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-group">
              <span className="label-text">File URL (Optional)</span>
              <input
                type="url"
                placeholder="https://example.com/notes.pdf"
                value={noteForm.fileUrl}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, fileUrl: event.target.value }))}
              />
            </label>
            <label className="form-group full-width">
              <span className="label-text">Short Description</span>
              <textarea
                rows={3}
                placeholder="Brief summary for note listing"
                value={noteForm.description}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, description: event.target.value }))}
              />
            </label>
            <label className="form-group full-width">
              <span className="label-text">Blog Content</span>
              <textarea
                rows={7}
                placeholder="Write the full notes blog content"
                value={noteForm.blogContent}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, blogContent: event.target.value }))}
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit">
              Publish Notes Blog
            </button>
          </div>
        </form>
      </section>

      <section className="dashboard-panel notes-list-section" aria-label="Published notes">
        <h2>Published Notes</h2>
        {notes.length > 0 ? (
          <div className="notes-table-wrap">
            <table className="notes-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Uploaded On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((note) => (
                  <tr key={note.id}>
                    <td>{note.title}</td>
                    <td>{note.exam}</td>
                    <td>{note.subject}</td>
                    <td>{note.fileType}</td>
                    <td>{note.uploadedOn}</td>
                    <td>
                      <div className="note-footer-actions">
                        <button
                          className="secondary-btn"
                          type="button"
                          onClick={() => setSelectedNoteId(note.id)}
                        >
                          {selectedNoteId === note.id ? "Viewing" : "Read Blog"}
                        </button>
                        <button
                          className="delete-btn"
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-data">No notes blogs published yet.</p>
        )}
      </section>

      {selectedNote && (
        <section className="dashboard-panel" aria-label="Selected note blog preview">
          <h2>{selectedNote.title}</h2>
          <p className="dashboard-subtitle">
            {selectedNote.exam} | {selectedNote.subject} | Uploaded on {selectedNote.uploadedOn}
          </p>
          <p>{selectedNote.blogContent || selectedNote.description}</p>
        </section>
      )}
    </div>
  );
}
