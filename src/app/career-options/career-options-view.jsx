"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCareerOptionPostsByCareer } from "@/data/career-content";
import { getStoredCourses } from "@/data/courses";

export default function CareerOptionsView({ career, careerInfo, fallbackActiveCourses }) {
  const [activeCourses, setActiveCourses] = useState(fallbackActiveCourses);
  const [publishedCareerContent, setPublishedCareerContent] = useState([]);

  useEffect(() => {
    const relatedExamSet = new Set(careerInfo.relatedExams.map((exam) => exam.toUpperCase()));
    const courses = getStoredCourses().filter((course) => {
      if (course.status !== "Active") {
        return false;
      }

      return relatedExamSet.has(course.exam.trim().toUpperCase());
    });

    setActiveCourses(courses);
  }, [careerInfo]);

  useEffect(() => {
    setPublishedCareerContent(getCareerOptionPostsByCareer(career));

    const syncPublishedCareerContent = () => setPublishedCareerContent(getCareerOptionPostsByCareer(career));
    window.addEventListener("storage", syncPublishedCareerContent);
    return () => window.removeEventListener("storage", syncPublishedCareerContent);
  }, [career]);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Selected Career Option</p>
          <h1>{careerInfo.name}</h1>
          <p className="dashboard-subtitle">{careerInfo.description}</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/">
            Back to Home
          </Link>
          <Link className="primary-btn" href="/register">
            Register Now
          </Link>
        </div>
      </header>

      <section className="dashboard-panel" aria-label="Career Syllabus">
        <h2>Syllabus</h2>
        <article className="enrollment-group">
          <h3>{career} Curriculum Topics</h3>
          <ul className="task-list">
            {careerInfo.syllabus.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="dashboard-panel" aria-label="Published Career Content">
        <h2>Published Career Content</h2>
        {publishedCareerContent.length > 0 ? (
          <div className="current-affairs-blog-list">
            {publishedCareerContent.map((post) => (
              <article className="current-affairs-blog-post" key={post.id}>
                <div className="current-affairs-blog-head">
                  <h3>{post.title}</h3>
                  <span>{post.createdOn}</span>
                </div>
                <p className="dashboard-subtitle">
                  <strong>Branch:</strong> {post.branch || career}
                </p>
                {post.summary && <p className="dashboard-subtitle">{post.summary}</p>}
                <p>{post.content}</p>
                <p className="dashboard-subtitle">
                  <strong>Source:</strong> {post.source}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-data">No career content published for {career} yet.</p>
        )}
      </section>

      <section className="dashboard-panel" aria-label="Courses Available For Career Option">
        <h2>Courses Available on Website for {career}</h2>
        {activeCourses.length === 0 ? (
          <p className="dashboard-subtitle">No active courses are available right now for this career option.</p>
        ) : (
          <div className="course-progress-grid">
            {activeCourses.map((course) => (
              <article className="course-progress-card" key={`${course.name}-${course.exam}`}>
                <div className="course-progress-head">
                  <h3>{course.name}</h3>
                  <span>{course.exam}</span>
                </div>
                <p>{course.about}</p>
                <p>
                  <strong>Instructor:</strong> {course.instructor}
                </p>
                <p>
                  <strong>Fee:</strong> Rs. {course.fee}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
