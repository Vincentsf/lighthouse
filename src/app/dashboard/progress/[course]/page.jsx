"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getStudentByUsername } from "@/data/students";

function decodeCourseSlug(courseParam) {
  try {
    return decodeURIComponent(courseParam ?? "");
  } catch {
    return "";
  }
}

function getCourseRoadmap(courseName) {
  const normalized = courseName.toLowerCase();

  if (normalized.includes("cyber")) {
    return [
      "Networking Fundamentals",
      "Linux and Scripting Basics",
      "Web Security and OWASP",
      "Vulnerability Assessment Labs",
      "Mini Security Audit Project"
    ];
  }

  if (normalized.includes("upsc")) {
    return [
      "GS Foundation Revision",
      "Current Affairs Consolidation",
      "CSAT Practice",
      "Mains Answer Writing",
      "Mock Test Analysis"
    ];
  }

  return [
    "Concept Revision",
    "Guided Practice",
    "Sectional Assessments",
    "Doubt Clarification",
    "Final Mock and Review"
  ];
}

export default function CourseProgressDetailsPage() {
  const router = useRouter();
  const routeParams = useParams();
  const searchParams = useSearchParams();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const username = searchParams.get("student") ?? "";
  const student = getStudentByUsername(username);
  const courseName = decodeCourseSlug(typeof routeParams?.course === "string" ? routeParams.course : "");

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

  if (!student) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">Please login with valid student credentials to open course progress.</p>
          <div>
            <Link className="primary-btn" href="/">
              Go to Login
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const selectedCourse = student.courses.find((course) => course.name === courseName);

  if (!selectedCourse) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Course Not Found</h2>
          <p className="dashboard-subtitle">The selected course does not exist in your enrolled course list.</p>
          <div>
            <Link className="primary-btn" href={`/dashboard?student=${encodeURIComponent(student.username)}`}>
              Back to Dashboard
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const roadmap = getCourseRoadmap(selectedCourse.name);
  const completedModules = Math.round((selectedCourse.progress / 100) * roadmap.length);
  const completedCount = Math.min(Math.max(completedModules, 0), roadmap.length);
  const detailActions = [
    { label: "PDF Notes", resource: "pdf-notes" },
    { label: "Video Lectures", resource: "video-lectures" },
    { label: "Test Series", resource: "test-series" },
    { label: "Interact With Bot", resource: "interact-with-bot" },
    { label: "Mentorship", resource: "mentorship" },
    { label: "Overall Performance", resource: "overall-performance" }
  ];

  return (
    <div className={`dashboard-page${isLoggingOut ? " logging-out" : ""}`}>
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Course Progress</p>
          <h1>{selectedCourse.name}</h1>
          <p className="dashboard-subtitle">Detailed progress view for your selected learning track.</p>
        </div>
        <div className="dashboard-header-actions">
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Course Progress Stats">
        <article className="stat-card">
          <p>Overall Progress</p>
          <h3>{selectedCourse.progress}%</h3>
        </article>
        <article className="stat-card">
          <p>Modules Completed</p>
          <h3>
            {completedCount}/{roadmap.length}
          </h3>
        </article>
        <article className="stat-card">
          <p>Current Stage</p>
          <h3>{selectedCourse.progress >= 70 ? "Advanced" : selectedCourse.progress >= 40 ? "Intermediate" : "Foundation"}</h3>
        </article>
      </section>

      <section className="dashboard-panel" aria-label="Detailed Breakdown">
        <h2>Detailed Breakdown</h2>
        <div className="progress-track" aria-label={`${selectedCourse.name} detailed progress`}>
          <div className="progress-fill" style={{ width: `${selectedCourse.progress}%` }} />
        </div>
        <div className="module-list">
          {roadmap.map((item, index) => (
            <article className="module-item" key={item}>
              <div>
                <h3>{item}</h3>
                <p className="dashboard-subtitle">Module {index + 1}</p>
              </div>
              <span className={`module-status ${index < completedCount ? "done" : "pending"}`}>
                {index < completedCount ? "Completed" : "Pending"}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Course Resources">
        <h2>Learning Resources</h2>
        <div className="quick-actions">
          {detailActions.map((action) => (
            <Link
              key={action.resource}
              href={`/dashboard/resources/${action.resource}?student=${encodeURIComponent(student.username)}&course=${encodeURIComponent(selectedCourse.name)}`}
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
