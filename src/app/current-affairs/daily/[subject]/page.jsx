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

function toSlug(topic) {
  return topic
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function DailyCurrentAffairsSubjectPage() {
  const params = useParams();
  const [dailyAffairs, setDailyAffairs] = useState([]);

  useEffect(() => {
    const affairs = getStoredCurrentAffairs();
    setDailyAffairs(Array.isArray(affairs?.daily) ? affairs.daily : []);
  }, []);

  const subjectSlug = typeof params?.subject === "string" ? params.subject : "";
  const selectedTopic = useMemo(
    () => upscTopics.find((topic) => toSlug(topic) === subjectSlug) || "General",
    [subjectSlug]
  );

  const filteredPosts = useMemo(() => {
    return dailyAffairs.filter((affair) => {
      const topic = typeof affair?.subject === "string" && affair.subject.trim() ? affair.subject.trim() : "General";
      return topic === selectedTopic;
    });
  }, [dailyAffairs, selectedTopic]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Current Affairs Blog</p>
          <h1>{selectedTopic}</h1>
          <p className="dashboard-subtitle">Daily current affairs blog posts for {selectedTopic}.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/current-affairs/daily">
            Back to Topics
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label={`${selectedTopic} current affairs posts`}>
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
                  <Link className="secondary-btn" href={`/current-affairs/blog/daily/${encodeURIComponent(post.id)}`}>
                    Read Full Blog
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No daily current affairs blog posts available for this topic yet.</p>
        )}
      </section>
    </div>
  );
}
