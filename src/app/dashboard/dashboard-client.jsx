"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { getStudentByUsername, updateStudentProfileImage } from "@/data/students";
import { defaultCourses, getStoredCourses } from "@/data/courses";

const examCourseKeywords = ["upsc", "ssc", "tgpsc", "appsc"];

export default function DashboardClient({ username }) {
  const router = useRouter();
  const student = getStudentByUsername(username);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [availableCourses, setAvailableCourses] = useState(defaultCourses);
  const [selectedAvailableCourse, setSelectedAvailableCourse] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState(student?.profileImageUrl ?? "");
  const [profileImageError, setProfileImageError] = useState("");
  const profileImageInputRef = useRef(null);

  const examCourses = useMemo(
    () =>
      student
        ? student.courses.filter((course) =>
            examCourseKeywords.some((keyword) => course.name.toLowerCase().includes(keyword))
          )
        : [],
    [student]
  );
  const secondaryCareerCourses = useMemo(
    () =>
      student
        ? student.courses.filter(
            (course) => !examCourseKeywords.some((keyword) => course.name.toLowerCase().includes(keyword))
          )
        : [],
    [student]
  );

  useEffect(() => {
    setAvailableCourses(getStoredCourses());

    function syncFromStorage() {
      setAvailableCourses(getStoredCourses());
    }

    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  useEffect(() => {
    setProfileImageUrl(student?.profileImageUrl ?? "");
  }, [student?.username, student?.profileImageUrl]);

  const publishedCourses = availableCourses.filter((course) => course.status === "Active");

  const handleBuyCourse = (course) => {
    router.push(
      `/payment?student=${encodeURIComponent(student.username)}&course=${encodeURIComponent(course.name)}&fee=${encodeURIComponent(course.fee)}&exam=${encodeURIComponent(course.exam)}`
    );
  };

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

  const handleProfileImageUpload = (event) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";

    if (!selectedFile || !student) {
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setProfileImageError("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }

    const maxImageSize = 2 * 1024 * 1024;
    if (selectedFile.size > maxImageSize) {
      setProfileImageError("Profile image size should be 2 MB or less.");
      return;
    }

    const fileReader = new FileReader();
    fileReader.onload = () => {
      const imageData = typeof fileReader.result === "string" ? fileReader.result : "";
      if (!imageData) {
        setProfileImageError("Unable to read the selected image. Please try again.");
        return;
      }

      const isUpdated = updateStudentProfileImage(student.username, imageData);
      if (!isUpdated) {
        setProfileImageError("Unable to update profile image right now.");
        return;
      }

      setProfileImageUrl(imageData);
      setProfileImageError("");
    };
    fileReader.onerror = () => setProfileImageError("Unable to read the selected image. Please try again.");
    fileReader.readAsDataURL(selectedFile);
  };

  const clearProfileImage = () => {
    if (!student) {
      return;
    }

    const isUpdated = updateStudentProfileImage(student.username, "");
    if (!isUpdated) {
      setProfileImageError("Unable to remove profile image right now.");
      return;
    }

    setProfileImageUrl("");
    setProfileImageError("");
  };

  if (!student) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">Please login with valid student credentials to open the dashboard.</p>
          <div>
            <Link className="primary-btn" href="/">
              Go to Login
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const statCards = [
    { label: "Enrolled Courses", value: String(student.courses.length) },
    { label: "Mock Tests Completed", value: String(student.mockTestsCompleted) },
    { label: "Notes Downloaded", value: String(student.notesDownloaded) },
    { label: "Current Streak", value: `${student.streakDays} Days` }
  ];
  const careerStudyPlan = [
    "Review OWASP Top 10 summary for 25 minutes",
    "Practice Linux commands for file permissions and networking",
    "Complete one lab on basic vulnerability scanning",
    "Document key findings and mitigation steps"
  ];
  const studentInitials = student.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "ST";

  return (
    <div className={`dashboard-page${isLoggingOut ? " logging-out" : ""}`}>
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Student Dashboard</p>
          <h1>Welcome back, {student.fullName}</h1>
          <p className="dashboard-subtitle">
            <strong>Student ID:</strong> {student.studentId || "-"}
          </p>
          <p className="dashboard-subtitle">
            Track your preparation and continue from where you left off.
          </p>
        </div>

        <div className="student-profile-block">
          <div className="student-profile-preview" aria-label="Student Profile Preview">
            {profileImageUrl ? (
              <img src={profileImageUrl} alt={`${student.fullName} profile`} />
            ) : (
              <span>{studentInitials}</span>
            )}
          </div>

          <input
            ref={profileImageInputRef}
            className="hidden-input"
            type="file"
            accept="image/*"
            onChange={handleProfileImageUpload}
          />

          <div className="dashboard-header-actions">
            <button className="ghost-btn" type="button" onClick={() => profileImageInputRef.current?.click()}>
              Upload Profile Pic
            </button>
            {profileImageUrl && (
              <button className="ghost-btn" type="button" onClick={clearProfileImage}>
                Remove Pic
              </button>
            )}
            <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
              {isLoggingOut ? "Logging Out..." : "Logout"}
            </button>
          </div>
          {profileImageError && <p className="login-error">{profileImageError}</p>}
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Dashboard Stats">
        {statCards.map((card) => (
          <Link
            className="stat-card stat-card-link"
            key={card.label}
            href={
              card.label === "Enrolled Courses"
                ? `/dashboard/enrolled-courses?student=${encodeURIComponent(username)}`
                : card.label === "Mock Tests Completed"
                ? `/dashboard/mock-tests?student=${encodeURIComponent(username)}`
                : card.label === "Notes Downloaded"
                ? `/dashboard/notes-downloaded?student=${encodeURIComponent(username)}`
                : `/dashboard/streak?student=${encodeURIComponent(username)}`
            }
          >
            <p>{card.label}</p>
            <h3>{card.value}</h3>
          </Link>
        ))}
      </section>

      <section className="dashboard-panel" aria-label="Course Progress">
        <h2>Enrolled Courses</h2>
        <div className="enrolled-course-buttons">
          {student.courses.map((course) => (
            <button
              type="button"
              className={`enrolled-course-btn${selectedCourse === course.name ? " active" : ""}`}
              key={course.name}
              onClick={() => setSelectedCourse(course.name)}
            >
              {course.name}
            </button>
          ))}
        </div>

        {selectedCourse && (
          <div className="enrollment-breakdown" aria-label="Enrolled Course Breakdown">
            <p className="dashboard-subtitle">
              Showing all enrolled courses for <strong>{student.fullName}</strong> after selecting{" "}
              <strong>{selectedCourse}</strong>.
            </p>
            <div className="enrollment-groups">
              <article className="enrollment-group">
                <h3>Exam Courses</h3>
                <ul className="task-list">
                  {examCourses.length === 0 && <li>No exam courses enrolled.</li>}
                  {examCourses.map((course) => (
                    <li key={course.name}>
                      {course.name} ({course.progress}%)
                    </li>
                  ))}
                </ul>
              </article>
              <article className="enrollment-group">
                <h3>Secondary Career Courses</h3>
                <ul className="task-list">
                  {secondaryCareerCourses.length === 0 && <li>No secondary career courses enrolled.</li>}
                  {secondaryCareerCourses.map((course) => (
                    <li key={course.name}>
                      {course.name} ({course.progress}%)
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        )}

        <h2>Course Progress</h2>
        <div className="course-progress-grid">
          {student.courses.map((course) => (
            <Link
              className="course-progress-card course-progress-link"
              key={course.name}
              href={`/dashboard/progress/${encodeURIComponent(course.name)}?student=${encodeURIComponent(student.username)}`}
            >
              <div className="course-progress-head">
                <h3>{course.name}</h3>
                <span>{course.progress}%</span>
              </div>
              <div className="progress-track" aria-label={`${course.name} progress`}>
                <div className="progress-fill" style={{ width: `${course.progress}%` }} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel">
          <h2>Today&apos;s Study Plan</h2>
          <ul className="task-list">
            {student.todayTasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        </article>

        <article className="dashboard-panel">
          <h2>Quick Actions</h2>
            <div className="quick-actions">
              <Link className="primary-btn" href={`/notes?student=${encodeURIComponent(username)}`}>
                Download Free Notes
              </Link>
              <Link className="primary-btn" href={`/test?student=${encodeURIComponent(username)}`}>
                Start Mock Test
              </Link>
              <button type="button">Open Current Affairs</button>
              <button type="button">Ask Mentor</button>
            </div>
        </article>

        <article className="dashboard-panel">
          <h2>Today&apos;s Career Study Plan: Cyber Security</h2>
          <ul className="task-list">
            {careerStudyPlan.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="dashboard-panel" aria-label="Upcoming Exams">
        <h2>Upcoming Exams</h2>
        <div className="exam-table-wrap">
          <table className="exam-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {student.upcomingExams.map((item) => (
                <tr key={item.exam}>
                  <td>{item.exam}</td>
                  <td>{item.date}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="available-courses" aria-label="Courses Available">
        <h2>Courses Available</h2>
        <div className="available-courses-grid">
          {publishedCourses.map((course) => (
            <button
              className="available-course-btn"
              key={`${course.name}-${course.instructor}`}
              type="button"
              onClick={() => setSelectedAvailableCourse(course)}
            >
              <h3>{course.name}</h3>
              <p>{course.exam}</p>
              <span>Instructor: {course.instructor}</span>
            </button>
          ))}
        </div>
      </section>

      {selectedAvailableCourse && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <header>
              <h2>{selectedAvailableCourse.name}</h2>
              <button className="close-btn" type="button" onClick={() => setSelectedAvailableCourse(null)}>
                x
              </button>
            </header>
            <div className="course-details-grid">
              <p>
                <strong>Exam:</strong> {selectedAvailableCourse.exam}
              </p>
              <p>
                <strong>Instructor:</strong> {selectedAvailableCourse.instructor}
              </p>
              <p>
                <strong>Duration:</strong> {selectedAvailableCourse.duration}
              </p>
              <p>
                <strong>Fee:</strong> Rs {selectedAvailableCourse.fee}
              </p>
            </div>
            <div className="course-about">
              <h3>About The Course</h3>
              <p>{selectedAvailableCourse.about}</p>
            </div>
            <div className="modal-actions">
              <button
                className="primary-btn"
                type="button"
                onClick={() => handleBuyCourse(selectedAvailableCourse)}
              >
                Buy Course
              </button>
              <button className="primary-btn" type="button" onClick={() => setSelectedAvailableCourse(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
