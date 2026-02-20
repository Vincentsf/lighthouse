"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  addCurrentAffair,
  deleteCurrentAffair,
  getStoredCurrentAffairs
} from "@/data/current-affairs";

const affairTypeOptions = ["daily", "weekly", "monthly", "yearly"];
const subjectOptions = [
  "Polity",
  "Economy",
  "Geography",
  "History",
  "Science & Technology",
  "International Relations",
  "Environment",
  "Governance",
  "General"
];

function toDisplayType(type) {
  if (type === "daily") {
    return "Daily";
  }
  if (type === "weekly") {
    return "Weekly";
  }
  if (type === "monthly") {
    return "Monthly";
  }
  if (type === "yearly") {
    return "Yearly";
  }
  return "Current Affairs";
}

function getDefaultDateLabel(type) {
  const now = new Date();
  if (type === "daily") {
    return now.toISOString().split("T")[0];
  }
  if (type === "weekly") {
    return `Week of ${now.toISOString().split("T")[0]}`;
  }
  if (type === "monthly") {
    return now.toLocaleString("en-IN", { month: "long", year: "numeric" });
  }
  if (type === "yearly") {
    return `Year ${now.getFullYear()}`;
  }
  return now.toISOString().split("T")[0];
}

function createInitialForm(type = "daily") {
  return {
    type,
    subject: "General",
    title: "",
    date: getDefaultDateLabel(type),
    source: "Admin Desk",
    content: ""
  };
}

export default function AdminCurrentAffairsPublisherPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState("");
  const [affairsByType, setAffairsByType] = useState({});
  const [currentAffairForm, setCurrentAffairForm] = useState(createInitialForm);
  const [selectedType, setSelectedType] = useState("daily");
  const [publishError, setPublishError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAdmin(params.get("admin") ?? "");
    setAffairsByType(getStoredCurrentAffairs());

    const syncAffairs = () => setAffairsByType(getStoredCurrentAffairs());
    window.addEventListener("storage", syncAffairs);
    return () => window.removeEventListener("storage", syncAffairs);
  }, []);

  const countByType = useMemo(() => {
    return affairTypeOptions.reduce((acc, type) => {
      acc[type] = Array.isArray(affairsByType?.[type]) ? affairsByType[type].length : 0;
      return acc;
    }, {});
  }, [affairsByType]);

  const postsForSelectedType = useMemo(() => {
    return Array.isArray(affairsByType?.[selectedType]) ? affairsByType[selectedType] : [];
  }, [affairsByType, selectedType]);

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

  const handleTypeChange = (nextType) => {
    setCurrentAffairForm((prev) => ({
      ...prev,
      type: nextType,
      date: getDefaultDateLabel(nextType)
    }));
    setSelectedType(nextType);
  };

  const handlePublishCurrentAffair = (event) => {
    event.preventDefault();

    const title = currentAffairForm.title.trim();
    const content = currentAffairForm.content.trim();

    if (!title || !content) {
      setPublishError("Title and blog content are required.");
      return;
    }

    const created = addCurrentAffair(currentAffairForm.type, {
      subject: currentAffairForm.subject,
      title,
      date: currentAffairForm.date.trim() || getDefaultDateLabel(currentAffairForm.type),
      content,
      source: currentAffairForm.source.trim() || "Admin Desk"
    });

    if (!created) {
      setPublishError("This current affairs type is restricted to admin sessions.");
      return;
    }

    setAffairsByType(getStoredCurrentAffairs());
    setCurrentAffairForm(createInitialForm(currentAffairForm.type));
    setSelectedType(currentAffairForm.type);
    setPublishError("");
  };

  const handleDeleteCurrentAffair = (type, affairId) => {
    setAffairsByType(deleteCurrentAffair(type, affairId));
  };

  if (admin !== "admin") {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">
            Please login with admin credentials to open the current affairs publisher page.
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
          <h1>Current Affairs Publisher</h1>
          <p className="dashboard-subtitle">Publish and manage daily, weekly, monthly, and yearly current affairs.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/admin/dashboard?admin=admin">
            Back to Dashboard
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard/content-publisher?admin=admin">
            Content Publisher
          </Link>
          <Link className="ghost-btn" href="/admin/dashboard/career-options?admin=admin">
            Career Options Publisher
          </Link>
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Current affairs by type">
        {affairTypeOptions.map((type) => (
          <article className="stat-card" key={type}>
            <p>{toDisplayType(type)}</p>
            <h3>{countByType[type]}</h3>
          </article>
        ))}
      </section>

      <section className="notes-upload-section" aria-label="Current affairs publishing form">
        <h2>Publish Current Affairs Blog</h2>
        <form className="notes-upload-form" onSubmit={handlePublishCurrentAffair}>
          <div className="form-section">
            <h3>Blog Details</h3>
            <div className="form-row">
              <label className="form-group">
                <span className="label-text">Type</span>
                <select
                  value={currentAffairForm.type}
                  onChange={(event) => handleTypeChange(event.target.value)}
                >
                  {affairTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {toDisplayType(type)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-group">
                <span className="label-text">Subject</span>
                <select
                  value={currentAffairForm.subject}
                  onChange={(event) =>
                    setCurrentAffairForm((prev) => ({ ...prev, subject: event.target.value }))
                  }
                >
                  {subjectOptions.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label className="form-group">
                <span className="label-text">Title</span>
                <input
                  type="text"
                  placeholder="Enter current affairs headline"
                  value={currentAffairForm.title}
                  onChange={(event) =>
                    setCurrentAffairForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  required
                />
              </label>
              <label className="form-group">
                <span className="label-text">Date Label</span>
                <input
                  type="text"
                  placeholder="e.g. 2026-02-17 or February 2026"
                  value={currentAffairForm.date}
                  onChange={(event) =>
                    setCurrentAffairForm((prev) => ({ ...prev, date: event.target.value }))
                  }
                />
              </label>
            </div>
            <label className="form-group">
              <span className="label-text">Source</span>
              <input
                type="text"
                placeholder="e.g. PIB, The Hindu"
                value={currentAffairForm.source}
                onChange={(event) =>
                  setCurrentAffairForm((prev) => ({ ...prev, source: event.target.value }))
                }
              />
            </label>
            <label className="form-group full-width">
              <span className="label-text">Blog Content</span>
              <textarea
                rows={8}
                placeholder="Write full current affairs blog content"
                value={currentAffairForm.content}
                onChange={(event) =>
                  setCurrentAffairForm((prev) => ({ ...prev, content: event.target.value }))
                }
                required
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit">
              Publish Current Affair
            </button>
          </div>
          {publishError && <p className="login-error">{publishError}</p>}
        </form>
      </section>

      <section className="dashboard-panel" aria-label="Published current affairs blogs">
        <h2>Published Blogs</h2>
        <p className="dashboard-subtitle">Filter by type and manage published entries.</p>

        <div className="dashboard-header-actions">
          {affairTypeOptions.map((type) => (
            <button
              className={selectedType === type ? "primary-btn" : "ghost-btn"}
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
            >
              {toDisplayType(type)} ({countByType[type]})
            </button>
          ))}
        </div>

        {postsForSelectedType.length > 0 ? (
          <div className="current-affairs-blog-list">
            {postsForSelectedType.map((post) => (
              <article className="current-affairs-blog-post" key={post.id}>
                <div className="current-affairs-blog-head">
                  <h3>{post.title}</h3>
                  <span>{post.date}</span>
                </div>
                <p className="dashboard-subtitle">
                  <strong>Subject:</strong> {post.subject || "General"}
                  {" | "}
                  <strong>Source:</strong> {post.source}
                </p>
                <p>{post.content}</p>
                <div className="note-footer-actions">
                  <Link className="secondary-btn" href={`/current-affairs/blog/${selectedType}/${encodeURIComponent(post.id)}`}>
                    Open Public Blog
                  </Link>
                  <button
                    className="delete-btn"
                    type="button"
                    onClick={() => handleDeleteCurrentAffair(selectedType, post.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No {toDisplayType(selectedType).toLowerCase()} current affairs blogs published yet.</p>
        )}
      </section>
    </div>
  );
}
