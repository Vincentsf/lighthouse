"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getStoredCurrentAffairs } from "@/data/current-affairs";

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

export default function CurrentAffairsBlogDetailsPage() {
  const params = useParams();
  const [post, setPost] = useState(null);

  const affairType = typeof params?.type === "string" ? params.type : "daily";
  const affairId = typeof params?.id === "string" ? decodeURIComponent(params.id) : "";

  useEffect(() => {
    const affairs = getStoredCurrentAffairs();
    const list = Array.isArray(affairs?.[affairType]) ? affairs[affairType] : [];
    const selected = list.find((item) => String(item.id) === affairId) || null;
    setPost(selected);
  }, [affairType, affairId]);

  const typeTitle = useMemo(() => toDisplayType(affairType), [affairType]);

  if (!post) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Blog Not Found</h2>
          <p className="dashboard-subtitle">This current affairs blog post does not exist.</p>
          <div className="dashboard-header-actions">
            <Link className="ghost-btn" href="/">
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">{typeTitle} Current Affairs</p>
          <h1>{post.title}</h1>
          <p className="dashboard-subtitle">
            {post.date}
            {" | "}
            {post.subject || "General"}
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href={`/current-affairs/${affairType}`}>
            Back to Topics
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label="Current Affairs Blog Content">
        <h2>Blog</h2>
        <p>{post.content}</p>
        <p className="dashboard-subtitle">
          <strong>Source:</strong> {post.source}
        </p>
      </section>
    </div>
  );
}
