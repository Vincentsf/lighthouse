"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getStudentByUsername } from "@/data/students";

export default function MockTestsAnalysis({ username }) {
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

  const mockTestsByExam = {
    UPSC: 0,
    SSC: 0,
    TGPSC: 0,
    APPSC: 0
  };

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
          <h1>Mock Tests Analysis</h1>
          <p className="dashboard-subtitle">
            Complete statistics of your mock test performance.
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
            <p className="summary-label">Total Tests</p>
            <h2 className="summary-value">{student.mockTestsCompleted}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Average Score</p>
            <h2 className="summary-value">--</h2>
            <p className="summary-note">To be calculated</p>
          </div>
          <div className="summary-card">
            <p className="summary-label">Highest Score</p>
            <h2 className="summary-value">--</h2>
            <p className="summary-note">To be calculated</p>
          </div>
          <div className="summary-card">
            <p className="summary-label">Accuracy Rate</p>
            <h2 className="summary-value">--</h2>
            <p className="summary-note">To be calculated</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Tests by Exam Category</h2>
        <div className="exam-category-grid">
          <div className="category-card">
            <h3>UPSC Mock Tests</h3>
            <p className="category-count">{mockTestsByExam.UPSC} completed</p>
            <div className="category-progress">
              <div className="progress-fill" style={{ width: "0%" }} />
            </div>
          </div>
          <div className="category-card">
            <h3>SSC Mock Tests</h3>
            <p className="category-count">{mockTestsByExam.SSC} completed</p>
            <div className="category-progress">
              <div className="progress-fill" style={{ width: "0%" }} />
            </div>
          </div>
          <div className="category-card">
            <h3>TGPSC Mock Tests</h3>
            <p className="category-count">{mockTestsByExam.TGPSC} completed</p>
            <div className="category-progress">
              <div className="progress-fill" style={{ width: "0%" }} />
            </div>
          </div>
          <div className="category-card">
            <h3>APPSC Mock Tests</h3>
            <p className="category-count">{mockTestsByExam.APPSC} completed</p>
            <div className="category-progress">
              <div className="progress-fill" style={{ width: "0%" }} />
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Performance Metrics</h2>
        <div className="metrics-grid">
          <div className="metric-item">
            <p className="metric-label">Total Questions Attempted</p>
            <p className="metric-value">--</p>
          </div>
          <div className="metric-item">
            <p className="metric-label">Correct Answers</p>
            <p className="metric-value">--</p>
          </div>
          <div className="metric-item">
            <p className="metric-label">Incorrect Answers</p>
            <p className="metric-value">--</p>
          </div>
          <div className="metric-item">
            <p className="metric-label">Unattempted Questions</p>
            <p className="metric-value">--</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Recommendations</h2>
        <div className="recommendations-list">
          <div className="recommendation-item">
            <span className="rec-icon">💡</span>
            <p>Take more mock tests to improve your exam readiness and identify weak areas.</p>
          </div>
          <div className="recommendation-item">
            <span className="rec-icon">📊</span>
            <p>Analyze your performance patterns to focus on subjects that need improvement.</p>
          </div>
          <div className="recommendation-item">
            <span className="rec-icon">⏱️</span>
            <p>Work on time management by tracking how long you spend on each section.</p>
          </div>
          <div className="recommendation-item">
            <span className="rec-icon">🎯</span>
            <p>Review your incorrect answers to understand the concepts and avoid similar mistakes.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
