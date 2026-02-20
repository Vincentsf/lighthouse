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

export default function CurrentAffairsTopicsPage() {
  const params = useParams();
  const [affairsByType, setAffairsByType] = useState({});
  const currentType = typeof params?.type === "string" ? params.type : "daily";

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

  const postsForType = Array.isArray(affairsByType[currentType]) ? affairsByType[currentType] : [];
  const countByTopic = postsForType.reduce((acc, affair) => {
    const topic = typeof affair?.subject === "string" && affair.subject.trim() ? affair.subject.trim() : "General";
    acc[topic] = (acc[topic] || 0) + 1;
    return acc;
  }, {});
  const typeLabel = useMemo(() => toDisplayType(currentType), [currentType]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Current Affairs</p>
          <h1>{typeLabel} UPSC Topics</h1>
          <p className="dashboard-subtitle">Choose a subject to open its {typeLabel.toLowerCase()} current affairs blogs.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/">
            Back to Home
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label={`${typeLabel} current affairs topics`}>
        <h2>Subjects</h2>
        <div className="current-affairs-topics-grid">
          {upscTopics.map((topic) => (
            <Link
              className="current-affairs-topic-card"
              key={topic}
              href={`/current-affairs/${currentType}/${toSlug(topic)}`}
            >
              <h3>{topic}</h3>
              <p>{countByTopic[topic] || 0} posts</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
