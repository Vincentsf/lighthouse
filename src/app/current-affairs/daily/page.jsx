"use client";

import Link from "next/link";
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

export default function DailyCurrentAffairsTopicsPage() {
  const [dailyAffairs, setDailyAffairs] = useState([]);

  useEffect(() => {
    const affairs = getStoredCurrentAffairs();
    setDailyAffairs(Array.isArray(affairs?.daily) ? affairs.daily : []);
  }, []);

  const countByTopic = useMemo(() => {
    return dailyAffairs.reduce((acc, affair) => {
      const topic = typeof affair?.subject === "string" && affair.subject.trim() ? affair.subject.trim() : "General";
      acc[topic] = (acc[topic] || 0) + 1;
      return acc;
    }, {});
  }, [dailyAffairs]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Current Affairs</p>
          <h1>Daily UPSC Topics</h1>
          <p className="dashboard-subtitle">Choose a subject to open its current affairs blog page.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/">
            Back to Home
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label="Daily Current Affairs Topics">
        <h2>Subjects</h2>
        <div className="current-affairs-topics-grid">
          {upscTopics.map((topic) => (
            <Link className="current-affairs-topic-card" key={topic} href={`/current-affairs/daily/${toSlug(topic)}`}>
              <h3>{topic}</h3>
              <p>{countByTopic[topic] || 0} posts</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
