"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getStudentByUsername } from "@/data/students";

export default function StreakAnalysis({ username }) {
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

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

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
          <h1>Your Learning Streak</h1>
          <p className="dashboard-subtitle">
            Track your consistency and maintain your learning momentum.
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
          <div className="summary-card highlight">
            <p className="summary-label">Current Streak</p>
            <h2 className="summary-value">{student.streakDays} Days</h2>
            <p className="summary-note">🔥 Keep it up!</p>
          </div>
          <div className="summary-card">
            <p className="summary-label">Longest Streak</p>
            <h2 className="summary-value">{student.streakDays} Days</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Total Active Days</p>
            <h2 className="summary-value">{student.streakDays} Days</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Consistency Rate</p>
            <h2 className="summary-value">100%</h2>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Weekly Activity Pattern</h2>
        <div className="activity-grid">
          {daysOfWeek.map((day) => (
            <div key={day} className="activity-day-card">
              <p className="day-name">{day}</p>
              <div className="activity-status active">✓</div>
              <p className="status-text">Active</p>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Streak Performance Breakdown</h2>
        <div className="performance-breakdown">
          <div className="performance-item">
            <h4>🎯 Focus & Dedication</h4>
            <p>Excellent consistency in maintaining your daily learning routine.</p>
            <div className="rating">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
          </div>
          <div className="performance-item">
            <h4>💪 Motivation Level</h4>
            <p>Your {student.streakDays}-day streak shows exceptional commitment to your goals.</p>
            <div className="rating">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
          </div>
          <div className="performance-item">
            <h4>📈 Progress Trend</h4>
            <p>Maintaining consistent progress with disciplined study habits.</p>
            <div className="rating">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Streak Milestones</h2>
        <div className="milestones-list">
          <div className={`milestone-item ${student.streakDays >= 7 ? "achieved" : ""}`}>
            <span className="milestone-badge">7</span>
            <p className="milestone-name">One Week Warrior</p>
            <p className="milestone-status">{student.streakDays >= 7 ? "✓ Achieved" : "In Progress"}</p>
          </div>
          <div className={`milestone-item ${student.streakDays >= 14 ? "achieved" : ""}`}>
            <span className="milestone-badge">14</span>
            <p className="milestone-name">Two Weeks Champion</p>
            <p className="milestone-status">{student.streakDays >= 14 ? "✓ Achieved" : "In Progress"}</p>
          </div>
          <div className={`milestone-item ${student.streakDays >= 30 ? "achieved" : ""}`}>
            <span className="milestone-badge">30</span>
            <p className="milestone-name">Monthly Master</p>
            <p className="milestone-status">{student.streakDays >= 30 ? "✓ Achieved" : "In Progress"}</p>
          </div>
          <div className={`milestone-item ${student.streakDays >= 100 ? "achieved" : ""}`}>
            <span className="milestone-badge">100</span>
            <p className="milestone-name">Century Scholar</p>
            <p className="milestone-status">{student.streakDays >= 100 ? "✓ Achieved" : "In Progress"}</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Maintaining Your Streak</h2>
        <div className="tips-list">
          <div className="tip-item">
            <span className="tip-icon">⏰</span>
            <div className="tip-content">
              <h4>Set a Fixed Study Time</h4>
              <p>Study at the same time daily to build a consistent habit.</p>
            </div>
          </div>
          <div className="tip-item">
            <span className="tip-icon">📅</span>
            <div className="tip-content">
              <h4>Track Your Progress</h4>
              <p>Keep a log of what you study each day to stay motivated.</p>
            </div>
          </div>
          <div className="tip-item">
            <span className="tip-icon">🎯</span>
            <div className="tip-content">
              <h4>Set Clear Goals</h4>
              <p>Define daily or weekly study goals to maintain focus and direction.</p>
            </div>
          </div>
          <div className="tip-item">
            <span className="tip-icon">🚀</span>
            <div className="tip-content">
              <h4>Celebrate Milestones</h4>
              <p>Reward yourself at streak milestones to maintain enthusiasm.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
