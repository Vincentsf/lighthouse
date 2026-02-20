"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getStoredCurrentAffairs } from "@/data/current-affairs";

const upscTopics = [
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

const validTypes = ["daily", "weekly", "monthly", "yearly"];

function toSlug(topic) {
  return topic
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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

export default function CurrentAffairsSubjectPage() {
  const params = useParams();
  const [affairsByType, setAffairsByType] = useState({});
  const currentType = typeof params?.type === "string" ? params.type : "daily";
  const subjectSlug = typeof params?.subject === "string" ? params.subject : "";

  useEffect(() => {
    setAffairsByType(getStoredCurrentAffairs());
  }, []);

  if (!validTypes.includes(currentType)) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Current Affairs Type Not Found</h2>
          <p className="dashboard-subtitle">Please choose one of daily, weekly, monthly, or yearly current affairs.</p>
          <div className="dashboard-header-actions">
            <Link className="ghost-btn" href="/">
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const selectedTopic = useMemo(
    () => upscTopics.find((topic) => toSlug(topic) === subjectSlug) || "General",
    [subjectSlug]
  );
  const postsForType = Array.isArray(affairsByType[currentType]) ? affairsByType[currentType] : [];
  const filteredPosts = postsForType.filter((affair) => {
    const topic = typeof affair?.subject === "string" && affair.subject.trim() ? affair.subject.trim() : "General";
    return topic === selectedTopic;
  });
  const typeLabel = useMemo(() => toDisplayType(currentType), [currentType]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">{typeLabel} Current Affairs</p>
          <h1>{selectedTopic}</h1>
          <p className="dashboard-subtitle">{typeLabel} current affairs blog posts for {selectedTopic}.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href={`/current-affairs/${currentType}`}>
            Back to Topics
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label={`${typeLabel} ${selectedTopic} current affairs posts`}>
        <h2>Blog Posts</h2>
        {filteredPosts.length > 0 ? (
          <div className="current-affairs-blog-list">
            {filteredPosts.map((post) => (
              <article className="current-affairs-blog-post" key={post.id}>
                <div className="current-affairs-blog-head">
                  <h3>{post.title}</h3>
                  <span>{post.date}</span>
                </div>
                <p className="dashboard-subtitle">
                  <strong>Source:</strong> {post.source}
                </p>
                <div className="note-footer-actions">
                  <Link className="secondary-btn" href={`/current-affairs/blog/${currentType}/${encodeURIComponent(post.id)}`}>
                    Read Full Blog
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No {typeLabel.toLowerCase()} current affairs blog posts available for this topic yet.</p>
        )}
      </section>
    </div>
  );
}
