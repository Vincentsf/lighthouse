"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  careerOptionLabelBySlug,
  getCareerBranches,
  getStoredCareerOptionContent,
  toCareerBranchSlug
} from "@/data/career-content";

export default function AdminCareerOptionBranchesPage() {
  const router = useRouter();
  const params = useParams();
  const [admin, setAdmin] = useState("");
  const [contentByCareer, setContentByCareer] = useState({});
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const careerSlug = typeof params?.career === "string" ? params.career : "";
  const careerLabel = careerOptionLabelBySlug[careerSlug] ?? "";

  useEffect(() => {
    const paramsFromUrl = new URLSearchParams(window.location.search);
    setAdmin(paramsFromUrl.get("admin") ?? "");
    setContentByCareer(getStoredCareerOptionContent());

    const syncCareerContent = () => setContentByCareer(getStoredCareerOptionContent());
    window.addEventListener("storage", syncCareerContent);
    return () => window.removeEventListener("storage", syncCareerContent);
  }, []);

  const branches = useMemo(() => {
    if (!careerLabel) {
      return [];
    }

    return getCareerBranches(careerLabel);
  }, [careerLabel]);

  const branchPostCounts = useMemo(() => {
    if (!careerLabel) {
      return {};
    }

    return branches.reduce((acc, branchLabel) => {
      const posts = contentByCareer?.[careerLabel]?.[branchLabel];
      acc[branchLabel] = Array.isArray(posts) ? posts.length : 0;
      return acc;
    }, {});
  }, [careerLabel, branches, contentByCareer]);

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
            Please login with admin credentials to open the career option publisher page.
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

  if (!careerLabel) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Career Option Not Found</h2>
          <p className="dashboard-subtitle">Please select one of the configured career option pages.</p>
          <div className="dashboard-header-actions">
            <Link className="ghost-btn" href="/admin/dashboard/career-options?admin=admin">
              Back to Career Publisher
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
          <p className="dashboard-tag">Career Option Publisher</p>
          <h1>{careerLabel}</h1>
          <p className="dashboard-subtitle">
            Choose a branch to publish and manage branch-level career content.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/admin/dashboard/career-options?admin=admin">
            All Career Options
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard?admin=admin">
            Admin Dashboard
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-panel" aria-label={`${careerLabel} branch list`}>
        <h2>{careerLabel} Branches</h2>
        <div className="current-affairs-topics-grid">
          {branches.map((branchLabel) => (
            <Link
              className="current-affairs-topic-card"
              key={branchLabel}
              href={`/admin/dashboard/career-options/${careerSlug}/${toCareerBranchSlug(branchLabel)}?admin=admin`}
            >
              <h3>{branchLabel}</h3>
              <p>{branchPostCounts[branchLabel] || 0} published posts</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
