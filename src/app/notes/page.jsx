"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getStoredNotes } from "@/data/notes";
import { getStudentByUsername } from "@/data/students";

const examOptions = ["UPSC", "SSC", "TGPSC", "APPSC"];
const subjectOptionsByExam = {
  UPSC: [
    "Polity",
    "Economy",
    "Geography",
    "History",
    "Science & Technology",
    "International Relations",
    "Environment",
    "Governance",
    "General"
  ],
  SSC: [
    "Quantitative Aptitude",
    "Reasoning",
    "English",
    "General Awareness",
    "Current Affairs",
    "General"
  ],
  TGPSC: [
    "Polity",
    "Economy",
    "History",
    "Geography",
    "Current Affairs",
    "General Science",
    "General"
  ],
  APPSC: [
    "Polity",
    "Economy",
    "History",
    "Geography",
    "Current Affairs",
    "General Science",
    "General"
  ]
};

function isValidExam(exam) {
  return examOptions.includes(String(exam ?? "").trim().toUpperCase());
}

function normalizeSubjectLabel(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export default function NotesDownloadPage() {
  const [notes, setNotes] = useState([]);
  const [queryStudent, setQueryStudent] = useState("");
  const [queryExam, setQueryExam] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [studentUsername, setStudentUsername] = useState("");
  const [studentName, setStudentName] = useState("");
  const [lockedExam, setLockedExam] = useState("");

  useEffect(() => {
    setNotes(getStoredNotes());

    const syncNotes = () => setNotes(getStoredNotes());
    window.addEventListener("storage", syncNotes);
    return () => window.removeEventListener("storage", syncNotes);
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextStudent = String(params.get("student") ?? "").trim();
      const nextExamRaw = String(params.get("exam") ?? "").trim().toUpperCase();
      const nextExam = isValidExam(nextExamRaw) ? nextExamRaw : "";
      setQueryStudent(nextStudent);
      setQueryExam(nextExam);
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    let resolvedStudent = null;
    if (queryStudent) {
      resolvedStudent = getStudentByUsername(queryStudent);
    }

    if (!resolvedStudent) {
      const role = window.localStorage.getItem("aias_session_role");
      const sessionStudentUsername = window.localStorage.getItem("aias_session_student") ?? "";
      if (role === "student" && sessionStudentUsername) {
        resolvedStudent = getStudentByUsername(sessionStudentUsername);
      }
    }

    if (resolvedStudent) {
      const studentExam = String(resolvedStudent.examCode ?? "").trim().toUpperCase();
      const safeStudentExam = isValidExam(studentExam) ? studentExam : "";
      setStudentUsername(resolvedStudent.username);
      setStudentName(resolvedStudent.fullName);
      setLockedExam(safeStudentExam);
      setSelectedExam(safeStudentExam || queryExam || "");
      setSelectedSubject("");
      return;
    }

    setStudentUsername("");
    setStudentName("");
    setLockedExam("");
    setSelectedExam(queryExam || "");
    setSelectedSubject("");
  }, [queryExam, queryStudent]);

  const notesForSelectedExam = useMemo(() => {
    if (!selectedExam) {
      return [];
    }

    return notes.filter((note) => {
      const noteExam = String(note?.exam ?? "").trim().toUpperCase();
      return noteExam === selectedExam || noteExam === "GENERAL";
    });
  }, [notes, selectedExam]);

  const subjectOptions = useMemo(() => {
    if (!selectedExam) {
      return [];
    }

    return subjectOptionsByExam[selectedExam] || ["General"];
  }, [selectedExam]);

  useEffect(() => {
    if (selectedSubject && !subjectOptions.includes(selectedSubject)) {
      setSelectedSubject("");
    }
  }, [selectedSubject, subjectOptions]);

  const filteredNotes = useMemo(() => {
    if (!selectedSubject) {
      return [];
    }

    const normalizedSelectedSubject = normalizeSubjectLabel(selectedSubject);
    return notesForSelectedExam.filter((note) => {
      const noteSubjectRaw = String(note?.subject ?? "").trim() || "General";
      const normalizedNoteSubject = normalizeSubjectLabel(noteSubjectRaw);
      if (normalizedNoteSubject === normalizedSelectedSubject) {
        return true;
      }

      const noteSubjectTokens = noteSubjectRaw
        .split(/[,/|]+/)
        .map((token) => normalizeSubjectLabel(token))
        .filter(Boolean);
      return (
        noteSubjectTokens.includes(normalizedSelectedSubject) ||
        normalizedNoteSubject.includes(normalizedSelectedSubject)
      );
    });
  }, [notesForSelectedExam, selectedSubject]);
  const hideExamSelection = Boolean(lockedExam || queryExam);

  const getFallbackNoteHref = (note) => {
    const content = [
      `Title: ${note.title}`,
      `Exam: ${note.exam}`,
      `Subject: ${note.subject}`,
      `Type: ${note.fileType}`,
      `Uploaded On: ${note.uploadedOn}`,
      "",
      note.description
    ].join("\n");

    return `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
  };

  const getDownloadFileName = (note) =>
    `${note.title.replace(/[^a-z0-9]/gi, "-").replace(/-+/g, "-").toLowerCase() || "study-note"}.txt`;

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Free Notes</p>
          <h1>{selectedExam ? `${selectedExam} Study Notes` : "Download Free Study Notes"}</h1>
          <p className="dashboard-subtitle">
            {selectedExam
              ? "Select your subject to access free notes and download materials."
              : "Select your exam and subject to access free notes and download materials."}
          </p>
          {selectedExam && (
            <p className="dashboard-subtitle">
              <strong>Selected Exam:</strong> {selectedExam}
            </p>
          )}
          {studentName && (
            <p className="dashboard-subtitle">
              Logged in as <strong>{studentName}</strong>
            </p>
          )}
        </div>
        <div className="dashboard-header-actions">
          {studentUsername ? (
            <Link className="ghost-btn" href={`/dashboard?student=${encodeURIComponent(studentUsername)}`}>
              Back to Dashboard
            </Link>
          ) : (
            <Link className="ghost-btn" href="/">
              Back to Home
            </Link>
          )}
        </div>
      </header>

      {!hideExamSelection && (
        <section className="dashboard-panel" aria-label="Exam selection">
          <h2>Select Exam</h2>
          <div className="notes-grid">
            {examOptions.map((exam) => (
              <button
                key={exam}
                type="button"
                onClick={() => {
                  setSelectedExam(exam);
                  setSelectedSubject("");
                }}
              >
                {exam}
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedExam && (
        <section className="dashboard-panel" aria-label="Subject selection">
          <h2>Select Subject</h2>
          <div className="notes-grid">
            {subjectOptions.map((subject) => (
              <button key={subject} type="button" onClick={() => setSelectedSubject(subject)}>
                {subject}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="dashboard-panel" aria-label="Free notes list">
        <h2>Available Free Notes</h2>
        {!selectedExam ? (
          <p className="no-data">Please select an exam to see notes.</p>
        ) : !selectedSubject ? (
          <p className="no-data">Please select a subject to view notes for {selectedExam}.</p>
        ) : filteredNotes.length > 0 ? (
          <div className="current-affairs-blog-list">
            {filteredNotes.map((note) => (
              <article className="current-affairs-blog-post" key={note.id}>
                <div className="current-affairs-blog-head">
                  <h3>{note.title}</h3>
                  <span>{note.uploadedOn}</span>
                </div>
                <p className="dashboard-subtitle">
                  <strong>Exam:</strong> {note.exam}
                  {" | "}
                  <strong>Subject:</strong> {note.subject}
                  {" | "}
                  <strong>Type:</strong> {note.fileType}
                </p>
                <p>{note.description}</p>
                <div className="note-footer-actions">
                  <a
                    className="secondary-btn"
                    href={note.fileUrl || getFallbackNoteHref(note)}
                    target={note.fileUrl ? "_blank" : undefined}
                    rel={note.fileUrl ? "noreferrer" : undefined}
                    download={note.fileUrl ? undefined : getDownloadFileName(note)}
                  >
                    Download (Free)
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No notes available for {selectedExam} - {selectedSubject} right now.</p>
        )}
      </section>
    </div>
  );
}
