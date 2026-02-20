"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  addCareerOptionContent,
  careerOptionLabelBySlug,
  deleteCareerOptionContent,
  getCareerBranchBySlug,
  getCareerBranches,
  getStoredCareerOptionContent,
  toCareerBranchSlug
} from "@/data/career-content";

function createInitialForm() {
  return {
    title: "",
    summary: "",
    source: "Admin Desk",
    content: ""
  };
}

export default function AdminCareerOptionBranchPublisherPage() {
  const router = useRouter();
  const params = useParams();
  const [admin, setAdmin] = useState("");
  const [contentByCareer, setContentByCareer] = useState({});
  const [postForm, setPostForm] = useState(createInitialForm);
  const [publishError, setPublishError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const careerSlug = typeof params?.career === "string" ? params.career : "";
  const branchSlug = typeof params?.branch === "string" ? params.branch : "";
  const careerLabel = careerOptionLabelBySlug[careerSlug] ?? "";
  const branchLabel = careerLabel ? getCareerBranchBySlug(careerLabel, branchSlug) : "";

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

  const posts = useMemo(() => {
    if (!careerLabel || !branchLabel) {
      return [];
    }

    const postsForBranch = contentByCareer?.[careerLabel]?.[branchLabel];
    return Array.isArray(postsForBranch) ? postsForBranch : [];
  }, [careerLabel, branchLabel, contentByCareer]);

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

  const handlePublish = (event) => {
    event.preventDefault();

    const title = postForm.title.trim();
    const content = postForm.content.trim();
    if (!title || !content) {
      setPublishError("Title and content are required.");
      return;
    }

    addCareerOptionContent(careerLabel, branchLabel, {
      title,
      summary: postForm.summary.trim(),
      source: postForm.source.trim() || "Admin Desk",
      content
    });

    setContentByCareer(getStoredCareerOptionContent());
    setPostForm(createInitialForm());
    setPublishError("");
  };

  const handleDelete = (postId) => {
    setContentByCareer(deleteCareerOptionContent(careerLabel, branchLabel, postId));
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

  if (!careerLabel || !branchLabel) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Branch Not Found</h2>
          <p className="dashboard-subtitle">
            Please select one of the listed branches for this career option.
          </p>
          <div className="dashboard-header-actions">
            <Link className="ghost-btn" href={`/admin/dashboard/career-options/${careerSlug}?admin=admin`}>
              Back to Branches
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
          <p className="dashboard-tag">Career Branch Publisher</p>
          <h1>{branchLabel}</h1>
          <p className="dashboard-subtitle">
            Publish and manage content for {careerLabel} - {branchLabel}.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href={`/admin/dashboard/career-options/${careerSlug}?admin=admin`}>
            Back to Branches
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard/career-options?admin=admin">
            All Career Options
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-panel" aria-label={`${careerLabel} branch shortcuts`}>
        <h2>Switch Branch</h2>
        <div className="quick-actions">
          {branches.map((branch) => (
            <Link
              className="primary-btn"
              key={branch}
              href={`/admin/dashboard/career-options/${careerSlug}/${toCareerBranchSlug(branch)}?admin=admin`}
            >
              {branch}
            </Link>
          ))}
        </div>
      </section>

      <section className="notes-upload-section" aria-label={`${branchLabel} publishing form`}>
        <h2>Publish Content</h2>
        <form className="notes-upload-form" onSubmit={handlePublish}>
          <div className="form-section">
            <h3>Content Details</h3>
            <div className="form-row">
              <label className="form-group">
                <span className="label-text">Title</span>
                <input
                  type="text"
                  placeholder="Enter content title"
                  value={postForm.title}
                  onChange={(event) => setPostForm((prev) => ({ ...prev, title: event.target.value }))}
                  required
                />
              </label>
              <label className="form-group">
                <span className="label-text">Source</span>
                <input
                  type="text"
                  placeholder="e.g. Admin Desk"
                  value={postForm.source}
                  onChange={(event) => setPostForm((prev) => ({ ...prev, source: event.target.value }))}
                />
              </label>
            </div>
            <label className="form-group full-width">
              <span className="label-text">Summary</span>
              <textarea
                rows={3}
                placeholder="Short summary for listing"
                value={postForm.summary}
                onChange={(event) => setPostForm((prev) => ({ ...prev, summary: event.target.value }))}
              />
            </label>
            <label className="form-group full-width">
              <span className="label-text">Content</span>
              <textarea
                rows={8}
                placeholder="Write full content"
                value={postForm.content}
                onChange={(event) => setPostForm((prev) => ({ ...prev, content: event.target.value }))}
                required
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit">
              Publish Content
            </button>
          </div>
          {publishError && <p className="login-error">{publishError}</p>}
        </form>
      </section>

      <section className="dashboard-panel" aria-label={`Published content for ${branchLabel}`}>
        <h2>Published Content</h2>
        {posts.length > 0 ? (
          <div className="current-affairs-blog-list">
            {posts.map((post) => (
              <article className="current-affairs-blog-post" key={post.id}>
                <div className="current-affairs-blog-head">
                  <h3>{post.title}</h3>
                  <span>{post.createdOn}</span>
                </div>
                {post.summary && <p className="dashboard-subtitle">{post.summary}</p>}
                <p>{post.content}</p>
                <p className="dashboard-subtitle">
                  <strong>Source:</strong> {post.source}
                </p>
                <div className="note-footer-actions">
                  <button className="delete-btn" type="button" onClick={() => handleDelete(post.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No content published for this branch yet.</p>
        )}
      </section>
    </div>
  );
}
