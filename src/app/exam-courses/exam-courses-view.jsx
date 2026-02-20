"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStoredCourses } from "@/data/courses";
import { getStoredNotes } from "@/data/notes";

export default function ExamCoursesView({ exam, examInfo, fallbackActiveCourses }) {
  const [activeCourses, setActiveCourses] = useState(fallbackActiveCourses);
  const [availableNotes, setAvailableNotes] = useState([]);

  useEffect(() => {
    const filteredCourses = getStoredCourses().filter(
      (course) => course.status === "Active" && course.exam.trim().toUpperCase() === exam
    );
    setActiveCourses(filteredCourses);
  }, [exam]);

  useEffect(() => {
    const syncNotes = () => {
      setAvailableNotes(getStoredNotes());
    };

    syncNotes();
    window.addEventListener("storage", syncNotes);
    return () => window.removeEventListener("storage", syncNotes);
  }, []);

  const notesForExam = availableNotes.filter((note) => note.exam === exam || note.exam === "General");

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Selected Exam</p>
          <h1>{examInfo.name}</h1>
          <p className="dashboard-subtitle">
            Exam: <strong>{exam}</strong>. Details and currently active courses are shown below.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/">
            Back to Home
          </Link>
          <Link className="primary-btn" href="/register">
            Register Now
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label="Exam Details">
        <h2>Exam Details</h2>
        <div className="exam-details-grid">
          <article className="course-progress-card">
            <h3>Conducting Body</h3>
            <p>{examInfo.conductingBody}</p>
          </article>
          <article className="course-progress-card">
            <h3>Pattern</h3>
            <p>{examInfo.pattern}</p>
          </article>
          <article className="course-progress-card">
            <h3>Eligibility</h3>
            <p>{examInfo.eligibility}</p>
          </article>
          <article className="course-progress-card">
            <h3>Frequency</h3>
            <p>{examInfo.frequency}</p>
          </article>
        </div>
        <article className="enrollment-group">
          <h3>Syllabus</h3>
          <ul className="task-list">
            {(examInfo.syllabus ?? examInfo.focusAreas).map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="dashboard-panel" aria-label="Active Courses For Exam">
        <h2>Courses Available on Website for {exam}</h2>
        {activeCourses.length === 0 ? (
          <p className="dashboard-subtitle">No active courses are available right now for this exam.</p>
        ) : (
          <div className="course-progress-grid">
            {activeCourses.map((course) => (
              <article className="course-progress-card" key={course.name}>
                <div className="course-progress-head">
                  <h3>{course.name}</h3>
                  <span>{course.duration}</span>
                </div>
                <p>{course.about}</p>
                <p>
                  <strong>Instructor:</strong> {course.instructor}
                </p>
                <p>
                  <strong>Fee:</strong> Rs. {course.fee}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-panel" aria-label={`Download Notes for ${exam}`}>
        <h2>Download Notes for {exam}</h2>
        {notesForExam.length === 0 ? (
          <p className="dashboard-subtitle">No notes available for this exam yet.</p>
        ) : (
          <div className="notes-list">
            {notesForExam.map((note) => (
              <article key={note.id} className="note-card">
                <div className="note-header">
                  <h3>{note.title}</h3>
                  <span className="note-badge">{note.fileType}</span>
                </div>
                <p className="note-subject">
                  <strong>Subject:</strong> {note.subject}
                </p>
                <p className="note-description">{note.description}</p>
                <div className="note-footer">
                  <span className="note-date">Uploaded: {note.uploadedOn}</span>
                  {note.fileUrl ? (
                    <a className="secondary-btn" href={note.fileUrl} target="_blank" rel="noreferrer" download>
                      Download
                    </a>
                  ) : (
                    <button className="secondary-btn" type="button" disabled>
                      File Not Added
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
