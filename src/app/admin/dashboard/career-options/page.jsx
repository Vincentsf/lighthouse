"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  careerOptionLabels,
  careerOptionSlugByLabel,
  getStoredCareerOptionContent
} from "@/data/career-content";

export default function AdminCareerOptionsPublisherHubPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState("");
  const [contentByCareer, setContentByCareer] = useState({});
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAdmin(params.get("admin") ?? "");
    setContentByCareer(getStoredCareerOptionContent());

    const syncCareerContent = () => setContentByCareer(getStoredCareerOptionContent());
    window.addEventListener("storage", syncCareerContent);
    return () => window.removeEventListener("storage", syncCareerContent);
  }, []);

  const contentCountByCareer = useMemo(() => {
    return careerOptionLabels.reduce((acc, label) => {
      const branchMap = contentByCareer?.[label];
      acc[label] =
        branchMap && typeof branchMap === "object"
          ? Object.values(branchMap).reduce(
              (sum, posts) => sum + (Array.isArray(posts) ? posts.length : 0),
              0
            )
          : 0;
      return acc;
    }, {});
  }, [contentByCareer]);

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

  if (admin !== "admin") {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">
            Please login with admin credentials to open the career options publisher page.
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
          <h1>Career Options Content Publisher</h1>
          <p className="dashboard-subtitle">
            Open a career option page to publish and manage its dedicated content.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/admin/dashboard?admin=admin">
            Back to Dashboard
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-panel" aria-label="Career options list">
        <h2>Career Options</h2>
        <div className="current-affairs-topics-grid">
          {careerOptionLabels.map((label) => {
            const slug = careerOptionSlugByLabel[label];

            return (
              <Link
                className="current-affairs-topic-card"
                key={label}
                href={`/admin/dashboard/career-options/${slug}?admin=admin`}
              >
                <h3>{label}</h3>
                <p>{contentCountByCareer[label]} published posts</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
