"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { getStudentByUsername } from "@/data/students";

const examCourseKeywords = ["upsc", "ssc", "tgpsc", "appsc"];

export default function EnrolledCoursesAnalysis({ username }) {
  const router = useRouter();
  const student = getStudentByUsername(username);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const examCourses = useMemo(
    () =>
      student
        ? student.courses.filter((course) =>
            examCourseKeywords.some((keyword) => course.name.toLowerCase().includes(keyword))
          )
        : [],
    [student]
  );

  const secondaryCareerCourses = useMemo(
    () =>
      student
        ? student.courses.filter(
            (course) => !examCourseKeywords.some((keyword) => course.name.toLowerCase().includes(keyword))
          )
        : [],
    [student]
  );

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

  const totalProgress = student.courses.length > 0
    ? Math.round(student.courses.reduce((sum, c) => sum + c.progress, 0) / student.courses.length)
    : 0;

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
          <h1>Enrolled Courses Analysis</h1>
          <p className="dashboard-subtitle">
            Complete breakdown of all your enrolled courses and progress.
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
            <p className="summary-label">Total Courses</p>
            <h2 className="summary-value">{student.courses.length}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Exam Courses</p>
            <h2 className="summary-value">{examCourses.length}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Career Courses</p>
            <h2 className="summary-value">{secondaryCareerCourses.length}</h2>
          </div>
          <div className="summary-card">
            <p className="summary-label">Overall Progress</p>
            <h2 className="summary-value">{totalProgress}%</h2>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Exam Courses ({examCourses.length})</h2>
        {examCourses.length > 0 ? (
          <div className="courses-detail-grid">
            {examCourses.map((course) => (
              <div key={course.name} className="course-detail-card">
                <h3>{course.name}</h3>
                <div className="progress-info">
                  <p className="progress-label">Progress: {course.progress}%</p>
                  <div className="progress-track" aria-label={`${course.name} progress`}>
                    <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
                <div className="course-stats">
                  <span>Status: Active</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No exam courses enrolled yet.</p>
        )}
      </section>

      <section className="dashboard-panel">
        <h2>Career Courses ({secondaryCareerCourses.length})</h2>
        {secondaryCareerCourses.length > 0 ? (
          <div className="courses-detail-grid">
            {secondaryCareerCourses.map((course) => (
              <div key={course.name} className="course-detail-card">
                <h3>{course.name}</h3>
                <div className="progress-info">
                  <p className="progress-label">Progress: {course.progress}%</p>
                  <div className="progress-track" aria-label={`${course.name} progress`}>
                    <div className="progress-fill" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
                <div className="course-stats">
                  <span>Status: Active</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No career courses enrolled yet.</p>
        )}
      </section>

      <section className="dashboard-panel">
        <h2>Progress Breakdown</h2>
        <div className="progress-breakdown">
          {student.courses.map((course) => (
            <div key={course.name} className="breakdown-item">
              <span className="course-name">{course.name}</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${course.progress}%` }} />
              </div>
              <span className="progress-percentage">{course.progress}%</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
