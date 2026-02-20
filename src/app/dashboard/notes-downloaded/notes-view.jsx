"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getStudentByUsername } from "@/data/students";

export default function NotesAnalysis({ username }) {
  const router = useRouter();
  const student = getStudentByUsername(username);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!student) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">Please login with valid student credentials.</p>
          <Link className="primary-btn" href="/">
            Go to Login
          </Link>
        </section>
      </div>
    );
  }

  const subjects = [
    { name: "General Studies", downloads: 0 },
    { name: "Quantitative Aptitude", downloads: 0 },
    { name: "Reasoning", downloads: 0 },
    { name: "English", downloads: 0 },
    { name: "Current Affairs", downloads: 0 },
    { name: "Polity", downloads: 0 }
  ];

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

  return (
    <div className={`dashboard-page${isLoggingOut ? " logging-out" : ""}`}>
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Analysis</p>
          <h1>Notes Downloaded Analysis</h1>
          <p className="dashboard-subtitle">
            Track your study materials and notes collection.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-panel">
        <div className="analysis-summary">
          <div className="summary-card">
            <p className="summary-label">Total Downloads</p>
            <h2 className="summary-value">{student.notesDownloaded}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Unique Subjects</p>
            <h2 className="summary-value">{subjects.length}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Avg Downloads/Week</p>
            <h2 className="summary-value">{Math.ceil(student.notesDownloaded / 4)}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Storage Used</p>
            <h2 className="summary-value">--</h2>
            <p className="summary-note">To be calculated</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Downloads by Subject</h2>
        <div className="subject-download-grid">
          {subjects.map((subject) => (
            <div key={subject.name} className="subject-card">
              <h3>{subject.name}</h3>
              <p className="download-count">{subject.downloads} files downloaded</p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${subject.downloads > 0 ? 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Download Statistics</h2>
        <div className="statistics-table">
          <div className="stat-row">
            <span className="stat-label">Total Notes Downloaded</span>
            <strong className="stat-value">{student.notesDownloaded}</strong>
          </div>
          <div className="stat-row">
            <span className="stat-label">Average Downloads per Week</span>
            <strong className="stat-value">{Math.ceil(student.notesDownloaded / 4)}</strong>
          </div>
          <div className="stat-row">
            <span className="stat-label">Most Downloaded Subject</span>
            <strong className="stat-value">--</strong>
          </div>
          <div className="stat-row">
            <span className="stat-label">Last Download</span>
            <strong className="stat-value">--</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Study Material Categories</h2>
        <div className="category-list">
          <div className="category-item">
            <h4>📖 Theory Notes</h4>
            <p>Complete conceptual notes for all subjects</p>
          </div>
          <div className="category-item">
            <h4>🔢 Problem Sets</h4>
            <p>Practice problems with solutions</p>
          </div>
          <div className="category-item">
            <h4>📝 Summary Notes</h4>
            <p>Quick revision and summary sheets</p>
          </div>
          <div className="category-item">
            <h4>🧪 Sample Tests</h4>
            <p>Previous year questions and practice sets</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Download Tips</h2>
        <div className="tips-list">
          <div className="tip-item">
            <span className="tip-number">1</span>
            <p>Organize your downloaded notes by subject and topic for easy access.</p>
          </div>
          <div className="tip-item">
            <span className="tip-number">2</span>
            <p>Review notes regularly to reinforce your learning and retention.</p>
          </div>
          <div className="tip-item">
            <span className="tip-number">3</span>
            <p>Use the search function to quickly find specific topics in your downloaded files.</p>
          </div>
          <div className="tip-item">
            <span className="tip-number">4</span>
            <p>Keep updating your notes with new concepts and important points from classes.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
