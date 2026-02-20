"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getStudentByUsername } from "@/data/students";

const resourceConfig = {
  "pdf-notes": {
    title: "PDF Notes",
    description: "Download and review your subject-wise notes and revision material.",
    ctaLabel: "Open Notes",
    getHref: (username) => `/dashboard/notes-downloaded?student=${encodeURIComponent(username)}`
  },
  "video-lectures": {
    title: "Video Lectures",
    description: "Open your dashboard to continue with available course content and video sessions.",
    ctaLabel: "Open Dashboard",
    getHref: (username) => `/dashboard?student=${encodeURIComponent(username)}`
  },
  "test-series": {
    title: "Test Series",
    description: "Start a mock test and track your exam readiness.",
    ctaLabel: "Start Mock Test",
    getHref: (username) => `/test?student=${encodeURIComponent(username)}`
  },
  "interact-with-bot": {
    title: "Interact With Bot",
    description: "Use quick actions from your dashboard to continue AI-assisted learning support.",
    ctaLabel: "Open Dashboard",
    getHref: (username) => `/dashboard?student=${encodeURIComponent(username)}`
  },
  mentorship: {
    title: "Mentorship",
    description: "Review your streak and progress details before your next mentorship check-in.",
    ctaLabel: "Open Streak Analysis",
    getHref: (username) => `/dashboard/streak?student=${encodeURIComponent(username)}`
  },
  "overall-performance": {
    title: "Overall Performance",
    description: "View detailed enrolled-course analytics and your complete performance breakdown.",
    ctaLabel: "Open Performance",
    getHref: (username) => `/dashboard/enrolled-courses?student=${encodeURIComponent(username)}`
  }
};

function decodeValue(value) {
  try {
    return decodeURIComponent(value ?? "");
  } catch {
    return "";
  }
}

export default function ResourcePage() {
  const router = useRouter();
  const routeParams = useParams();
  const searchParams = useSearchParams();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const username = searchParams.get("student") ?? "";
  const student = getStudentByUsername(username);
  const resourceSlug = typeof routeParams?.resource === "string" ? routeParams.resource : "";
  const selectedCourse = decodeValue(searchParams.get("course") ?? "");
  const resource = resourceConfig[resourceSlug];
  const backToCourseHref = selectedCourse
    ? `/dashboard/progress/${encodeURIComponent(selectedCourse)}?student=${encodeURIComponent(student?.username ?? "")}`
    : `/dashboard?student=${encodeURIComponent(student?.username ?? "")}`;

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
          <p className="dashboard-subtitle">Please login with valid student credentials to open learning resources.</p>
          <div>
            <Link className="primary-btn" href="/">
              Go to Login
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Resource Not Found</h2>
          <p className="dashboard-subtitle">The selected learning resource does not exist.</p>
          <div>
            <Link className="primary-btn" href={`/dashboard?student=${encodeURIComponent(student.username)}`}>
              Back to Dashboard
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
          <p className="dashboard-tag">Learning Resource</p>
          <h1>{resource.title}</h1>
          <p className="dashboard-subtitle">{resource.description}</p>
          {selectedCourse && (
            <p className="dashboard-subtitle">
              Selected Course: <strong>{selectedCourse}</strong>
            </p>
          )}
        </div>
        <div className="dashboard-header-actions">
          <Link
            className="ghost-btn"
            href={backToCourseHref}
          >
            Back to Course
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-panel">
        <h2>Continue Learning</h2>
        <div className="quick-actions">
          <Link href={resource.getHref(student.username)}>{resource.ctaLabel}</Link>
        </div>
      </section>
    </div>
  );
}
