"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { defaultCourses, getStoredCourses } from "@/data/courses";
import { validateStudentLogin } from "@/data/students";

const examOptions = ["UPSC", "SSC", "TGPSC", "APPSC"];
const careerOptions = ["B.E/B.Tech", "B.A", "B.Sc", "B.com"];

const examRouteByCode = {
  UPSC: "/exam-courses/upsc",
  SSC: "/exam-courses/ssc",
  TGPSC: "/exam-courses/tgpsc",
  APPSC: "/exam-courses/appsc"
};

const careerRouteByCode = {
  "B.E/B.Tech": "/career-options/be-btech",
  "B.A": "/career-options/ba",
  "B.Sc": "/career-options/bsc",
  "B.com": "/career-options/bcom"
};
export default function HomePage() {
  const router = useRouter();
  const [examOpen, setExamOpen] = useState(false);
  const [careerOpen, setCareerOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginErrorPulse, setLoginErrorPulse] = useState(false);
  const [soldierIntervene, setSoldierIntervene] = useState(false);
  const [soldierWelcome, setSoldierWelcome] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");
  const [availableCourses, setAvailableCourses] = useState(defaultCourses);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [homeLogoHref, setHomeLogoHref] = useState("/");

  const examRef = useRef(null);
  const careerRef = useRef(null);
  const loginUsernameRef = useRef(null);
  const loginPasswordRef = useRef(null);
  const loginButtonRef = useRef(null);
  const loginSuccessTimeoutRef = useRef(null);
  const adminUsernameRef = useRef(null);
  const adminPasswordRef = useRef(null);
  const adminLoginButtonRef = useRef(null);

  useEffect(() => {
    function handleClick(event) {
      if (examRef.current && !examRef.current.contains(event.target)) {
        setExamOpen(false);
      }
      if (careerRef.current && !careerRef.current.contains(event.target)) {
        setCareerOpen(false);
      }
    }

    function handleKey(event) {
      if (event.key === "Escape") {
        setExamOpen(false);
        setCareerOpen(false);
        setShowLogin(false);
        setShowAdminLogin(false);
        setSelectedCourse(null);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    setAvailableCourses(getStoredCourses());

    function syncCoursesFromStorage() {
      setAvailableCourses(getStoredCourses());
    }

    window.addEventListener("storage", syncCoursesFromStorage);
    return () => window.removeEventListener("storage", syncCoursesFromStorage);
  }, []);

  useEffect(() => {
    const role = window.localStorage.getItem("aias_session_role");
    if (role === "admin") {
      setHomeLogoHref("/admin/dashboard?admin=admin");
      return;
    }

    if (role === "student") {
      const username = window.localStorage.getItem("aias_session_student") ?? "";
      if (username) {
        setHomeLogoHref(`/dashboard?student=${encodeURIComponent(username)}`);
        return;
      }
    }

    setHomeLogoHref("/");
  }, []);

  useEffect(() => {
    if (!loginErrorPulse) {
      return;
    }

    const timeoutId = window.setTimeout(() => setLoginErrorPulse(false), 550);
    return () => window.clearTimeout(timeoutId);
  }, [loginErrorPulse]);

  useEffect(() => {
    return () => {
      if (loginSuccessTimeoutRef.current) {
        window.clearTimeout(loginSuccessTimeoutRef.current);
      }
    };
  }, []);

  const openLogin = () => {
    setLoginError("");
    setLoginErrorPulse(false);
    setSoldierIntervene(false);
    setSoldierWelcome(false);
    setShowAdminLogin(false);
    setShowLogin(true);
  };

  const openAdminLogin = () => {
    setAdminLoginError("");
    setShowLogin(false);
    setShowAdminLogin(true);
  };

  const goToDashboard = () => {
    const student = validateStudentLogin(loginUsername, loginPassword);
    if (!student) {
      setLoginError("Incorrect username or password. Please try again.");
      setLoginPassword("");
      setLoginErrorPulse(false);
      window.requestAnimationFrame(() => setLoginErrorPulse(true));
      setSoldierIntervene(true);
      setSoldierWelcome(false);
      loginPasswordRef.current?.focus();
      return;
    }

    if (student.blocked) {
      setLoginError("Learning access has been disabled for this account. Please contact admin.");
      setLoginPassword("");
      setLoginErrorPulse(false);
      window.requestAnimationFrame(() => setLoginErrorPulse(true));
      setSoldierIntervene(true);
      setSoldierWelcome(false);
      loginPasswordRef.current?.focus();
      return;
    }

    setLoginError("");
    setSoldierIntervene(false);
    setSoldierWelcome(true);

    if (loginSuccessTimeoutRef.current) {
      window.clearTimeout(loginSuccessTimeoutRef.current);
    }

    loginSuccessTimeoutRef.current = window.setTimeout(() => {
      setShowLogin(false);
      setLoginUsername("");
      setLoginPassword("");
      setSoldierWelcome(false);
      window.localStorage.setItem("aias_session_role", "student");
      window.localStorage.setItem("aias_session_student", student.username);
      router.push(`/dashboard?student=${encodeURIComponent(student.username)}`);
    }, 2000);
  };

  const goToAdminDashboard = () => {
    if (adminUsername !== "admin" || adminPassword !== "admin") {
      setAdminLoginError("Invalid admin credentials. Use username 'admin' and password 'admin'.");
      return;
    }

    setShowAdminLogin(false);
    setAdminUsername("");
    setAdminPassword("");
    setAdminLoginError("");
    window.localStorage.setItem("aias_session_role", "admin");
    window.localStorage.removeItem("aias_session_student");
    router.push(`/admin/dashboard?admin=${encodeURIComponent(adminUsername)}`);
  };

  const focusNextOnEnter = (event, nextRef) => {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    nextRef.current?.focus();
  };

  const publishedCourses = availableCourses.filter((course) => course.status === "Active");

  const handleHomeBuyCourse = (course) => {
    router.push(
      `/register?redirect=payment&course=${encodeURIComponent(course.name)}&fee=${encodeURIComponent(course.fee)}&exam=${encodeURIComponent(course.exam)}`
    );
  };

  return (
    <div className="page">
      <header className="header">
        <Link className="brand" href={homeLogoHref}>
          <span className="lighthouse-icon" aria-hidden>
            <svg viewBox="0 0 64 64" width="26" height="26" fill="none">
              <path
                d="M18 56h28l-4-30H22l-4 30Z"
                fill="rgba(15,23,42,0.7)"
                stroke="#f8fafc"
                strokeWidth="1.5"
              />
              <path
                d="M24 26 32 8l8 18"
                stroke="#f8fafc"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="27" y="32" width="10" height="14" fill="#f59e0b" opacity="0.7" />
              <path
                d="M32 12 8 20m24-8 24 8"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>AIAs</span>
        </Link>

        <div className="header-actions">
          <Link
            className="primary-btn"
            href={homeLogoHref.startsWith("/dashboard?student=") ? homeLogoHref : "/login?role=student"}
          >
            Student Dashboard
          </Link>
          <Link className="ghost-btn admin-login-btn" href="/register">
            Register Courses
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-card">
          <h1>Navigate every exam with clarity.</h1>
          <p>
            A focused learning hub for civil services, state commissions, and career pathways. Structured
            notes, authentic mentorship, and a clean path from preparation to success.
          </p>
        </div>
        <div className="hero-card">
          <h1>Guidance built on proof.</h1>
          <p>
            Every registration field aligns with matriculation records, keeping student data consistent,
            verified, and exam-ready from day one.
          </p>
        </div>
      </section>

      <section className="notes-banner" aria-label="Notes Banner">
        <p className="banner-tag">Banner</p>
        <img
          className="notes-banner-image"
          src="/students-cover-photo.png"
          alt="Cover photo of graduates"
        />
        <h2>Daily Notes & Exam Updates</h2>
        <p>Use this space for announcements, topper tips, or highlighted course updates.</p>
      </section>

      <section className="notes-panel">
        <h2>Download Notes</h2>
        <p className="dashboard-subtitle">Free content: choose your exam, then select subject on the next page.</p>
        <div className="notes-grid">
          <button type="button" onClick={() => router.push("/notes?exam=UPSC")}>UPSC Notes</button>
          <button type="button" onClick={() => router.push("/notes?exam=SSC")}>SSC Notes</button>
          <button type="button" onClick={() => router.push("/notes?exam=TGPSC")}>TGPSC Notes</button>
          <button type="button" onClick={() => router.push("/notes?exam=APPSC")}>APPSC Notes</button>
        </div>
      </section>

      <section className="current-affairs-panel">
        <h2>Current Affairs</h2>
        <div className="affairs-grid">
          <button type="button" onClick={() => router.push("/current-affairs/daily")}>Daily Current Affairs</button>
          <button type="button" onClick={() => router.push("/current-affairs/weekly")}>Weekly Current Affairs</button>
          <button type="button" onClick={() => router.push("/current-affairs/monthly")}>Monthly Current Affairs</button>
          <button type="button" onClick={() => router.push("/current-affairs/yearly")}>Yearly Current Affairs</button>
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
              onClick={() => setSelectedCourse(course)}
            >
              <h3>{course.name}</h3>
              <p>{course.exam}</p>
              <span>Instructor: {course.instructor}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Exam and Career Navigation">
        <h2>Explore</h2>
        <nav className="nav">
          <div
            className="nav-item"
            ref={examRef}
            onMouseEnter={() => setExamOpen(true)}
            onMouseLeave={() => setExamOpen(false)}
          >
            <button
              className="nav-button"
              onClick={() => setExamOpen((prev) => !prev)}
              aria-expanded={examOpen}
              type="button"
            >
              Exam Courses
            </button>
            {examOpen && (
              <div className="dropdown">
                {examOptions.map((course) => (
                  <button
                    type="button"
                    key={course}
                    onClick={() => {
                      setExamOpen(false);
                      router.push(examRouteByCode[course]);
                    }}
                  >
                    {course}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="nav-item"
            ref={careerRef}
            onMouseEnter={() => setCareerOpen(true)}
            onMouseLeave={() => setCareerOpen(false)}
          >
            <button
              className="nav-button"
              onClick={() => setCareerOpen((prev) => !prev)}
              aria-expanded={careerOpen}
              type="button"
            >
              Career Options
            </button>
            {careerOpen && (
              <div className="dropdown">
                {careerOptions.map((course) => (
                  <button
                    type="button"
                    key={course}
                    onClick={() => {
                      setCareerOpen(false);
                      router.push(careerRouteByCode[course]);
                    }}
                  >
                    {course}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
      </section>

      <section className="sections">
        <div className="section-card">
          <h3>About Us</h3>
          <p>
            AIAs is a student-first platform built for focused exam preparation. We curate
            resources, build discipline with guided schedules, and ensure every learner understands the
            logic behind success.
          </p>
        </div>
        <div className="section-card">
          <h3>Our Vision</h3>
          <p>
            To become the most trusted exam companion in India by creating confident candidates who can
            serve with integrity, skill, and clarity.
          </p>
        </div>
        <div className="section-card">
          <h3>Director&apos;s Message</h3>
          <p>
            Preparation is not about memorizing more but understanding deeper. Our mission is to light
            the way with the right resources, honest feedback, and steady guidance.
          </p>
        </div>
      </section>

      {showLogin && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal modal-login-epic">
            <div
              className={`roman-scene login-scene${soldierIntervene ? " login-scene-intervene" : ""}${
                soldierWelcome ? " login-scene-welcome" : ""
              }`}
            >
              <div className="roman-caption">
                <p>Legion Login</p>
                <h3>The legionary pulls your login cart into position.</h3>
              </div>
              <div className="scene-layer">
                {soldierIntervene && <span className="guard-stop-bar" aria-hidden />}
              </div>
              <div className="avatar3d login-soldier-2d" aria-hidden>
                <span className="avatar-shadow" />
                <span className="avatar-cape" />
                <span className="avatar-torso" />
                <span className="avatar-head" />
                <span className="avatar-helmet" />
                <span className="avatar-spear" />
                <span className="avatar-arm avatar-arm-left" />
                <span className="avatar-arm avatar-arm-right" />
                <span className="avatar-leg avatar-leg-left" />
                <span className="avatar-leg avatar-leg-right" />
                <span className="avatar-shield" />
              </div>
              {soldierIntervene && (
                <p className="guard-halt-badge" role="alert" aria-live="assertive">
                  Halt! Invalid credentials.
                </p>
              )}
              {soldierWelcome && (
                <p className="guard-welcome-badge" role="status" aria-live="polite">
                  Welcome, Legion grants entry.
                </p>
              )}
              <div className="login-cart">
                <span className="cart-deck" aria-hidden />
                <span className="cart-wheel cart-wheel-left" aria-hidden />
                <span className="cart-wheel cart-wheel-right" aria-hidden />
                <div className={`login-form-panel${loginErrorPulse ? " login-form-panel-error" : ""}`}>
                  <header>
                    <h2>Login</h2>
                    <button
                      className="close-btn"
                      type="button"
                      onClick={() => {
                        if (loginSuccessTimeoutRef.current) {
                          window.clearTimeout(loginSuccessTimeoutRef.current);
                          loginSuccessTimeoutRef.current = null;
                        }
                        setShowLogin(false);
                        setLoginError("");
                        setSoldierWelcome(false);
                      }}
                    >
                      x
                    </button>
                  </header>
                  <div className="form-grid">
                    <label className="field">
                      Username
                      <input
                        ref={loginUsernameRef}
                        type="text"
                        placeholder="Enter username"
                        value={loginUsername}
                        onChange={(event) => {
                          setLoginUsername(event.target.value);
                          if (loginError) {
                            setLoginError("");
                          }
                          if (soldierIntervene) {
                            setSoldierIntervene(false);
                          }
                          if (soldierWelcome) {
                            setSoldierWelcome(false);
                          }
                        }}
                        onKeyDown={(event) => focusNextOnEnter(event, loginPasswordRef)}
                      />
                    </label>
                    <label className="field">
                      Password
                      <input
                        ref={loginPasswordRef}
                        type="password"
                        placeholder="Enter password"
                        value={loginPassword}
                        onChange={(event) => {
                          setLoginPassword(event.target.value);
                          if (loginError) {
                            setLoginError("");
                          }
                          if (soldierIntervene) {
                            setSoldierIntervene(false);
                          }
                          if (soldierWelcome) {
                            setSoldierWelcome(false);
                          }
                        }}
                        onKeyDown={(event) => focusNextOnEnter(event, loginButtonRef)}
                      />
                    </label>
                  </div>
                  <p className="login-help">Demo login: username kali and password kali</p>
                  {loginError && (
                    <p className="login-error" role="alert" aria-live="assertive">
                      {loginError}
                    </p>
                  )}
                  <div className="modal-actions modal-actions-single">
                    <button
                      className="login-btn"
                      type="button"
                      onClick={goToDashboard}
                      ref={loginButtonRef}
                      disabled={soldierWelcome}
                    >
                      {soldierWelcome ? "Welcoming..." : "Login"}
                    </button>
                  </div>
                  <div className="modal-footer">
                    <Link href="/forgot-password" onClick={() => setShowLogin(false)}>
                      Forgot password?
                    </Link>
                    <Link href="/register" onClick={() => setShowLogin(false)}>
                      Register here
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAdminLogin && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <header>
              <h2>Admin Login</h2>
              <button
                className="close-btn"
                type="button"
                onClick={() => {
                  setShowAdminLogin(false);
                  setAdminLoginError("");
                }}
              >
                x
              </button>
            </header>
            <div className="form-grid">
              <label className="field">
                Username
                <input
                  ref={adminUsernameRef}
                  type="text"
                  placeholder="Enter admin username"
                  value={adminUsername}
                  onChange={(event) => setAdminUsername(event.target.value)}
                  onKeyDown={(event) => focusNextOnEnter(event, adminPasswordRef)}
                />
              </label>
              <label className="field">
                Password
                <input
                  ref={adminPasswordRef}
                  type="password"
                  placeholder="Enter admin password"
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  onKeyDown={(event) => focusNextOnEnter(event, adminLoginButtonRef)}
                />
              </label>
            </div>
            <p className="login-help">Demo admin: username admin and password admin</p>
            {adminLoginError && <p className="login-error">{adminLoginError}</p>}
            <div className="modal-actions modal-actions-single">
              <button
                className="login-btn"
                type="button"
                onClick={goToAdminDashboard}
                ref={adminLoginButtonRef}
              >
                Login as Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedCourse && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <header>
              <h2>{selectedCourse.name}</h2>
              <button className="close-btn" type="button" onClick={() => setSelectedCourse(null)}>
                x
              </button>
            </header>
            <div className="course-details-grid">
              <p>
                <strong>Exam:</strong> {selectedCourse.exam}
              </p>
              <p>
                <strong>Instructor:</strong> {selectedCourse.instructor}
              </p>
              <p>
                <strong>Duration:</strong> {selectedCourse.duration}
              </p>
              <p>
                <strong>Fee:</strong> Rs {selectedCourse.fee}
              </p>
            </div>
            <div className="course-about">
              <h3>About The Course</h3>
              <p>{selectedCourse.about}</p>
            </div>
            <div className="modal-actions">
              <button className="primary-btn" type="button" onClick={() => handleHomeBuyCourse(selectedCourse)}>
                Buy Course
              </button>
              <button className="primary-btn" type="button" onClick={() => setSelectedCourse(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
