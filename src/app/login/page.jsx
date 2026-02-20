"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { validateStudentLogin } from "@/data/students";

const roleOptions = ["student", "admin"];

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleFromQuery = searchParams.get("role");
  const roleLockedToStudent = roleFromQuery === "student";
  const roleLockedToAdmin = roleFromQuery === "admin";
  const [selectedRole, setSelectedRole] = useState("student");
  const [studentUsername, setStudentUsername] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [studentError, setStudentError] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    const sessionRole = window.localStorage.getItem("aias_session_role");
    const sessionStudent = window.localStorage.getItem("aias_session_student") ?? "";

    if (sessionRole === "admin") {
      router.replace("/admin/dashboard?admin=admin");
      return;
    }

    if (sessionRole === "student" && sessionStudent) {
      router.replace(`/dashboard?student=${encodeURIComponent(sessionStudent)}`);
      return;
    }

    if (roleOptions.includes(roleFromQuery)) {
      setSelectedRole(roleFromQuery);
    }
  }, [router, searchParams]);

  const handleStudentLogin = (event) => {
    event.preventDefault();
    const student = validateStudentLogin(studentUsername, studentPassword);

    if (!student) {
      setStudentError("Invalid student credentials.");
      return;
    }

    if (student.blocked) {
      setStudentError("Learning access has been disabled for this account.");
      return;
    }

    window.localStorage.setItem("aias_session_role", "student");
    window.localStorage.setItem("aias_session_student", student.username);
    setStudentError("");
    router.push(`/dashboard?student=${encodeURIComponent(student.username)}`);
  };

  const handleAdminLogin = (event) => {
    event.preventDefault();

    if (adminUsername !== "admin" || adminPassword !== "admin") {
      setAdminError("Invalid admin credentials.");
      return;
    }

    window.localStorage.setItem("aias_session_role", "admin");
    window.localStorage.removeItem("aias_session_student");
    setAdminError("");
    router.push("/admin/dashboard?admin=admin");
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <p className="dashboard-tag">Portal Login</p>
          <h1>Choose Access</h1>
          <p className="dashboard-subtitle">Separate login for students and admins before entering dashboard.</p>
        </div>

      <section className="auth-role-switch" aria-label="Login role selector">
        {!roleLockedToStudent && !roleLockedToAdmin && (
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab-btn${selectedRole === "student" ? " is-active" : ""}`}
              onClick={() => setSelectedRole("student")}
              aria-pressed={selectedRole === "student"}
            >
              Student Login
            </button>
            <button
              type="button"
              className={`auth-tab-btn auth-tab-btn-admin${selectedRole === "admin" ? " is-active" : ""}`}
              onClick={() => setSelectedRole("admin")}
              aria-pressed={selectedRole === "admin"}
            >
              Admin Login
            </button>
          </div>
        )}
      </section>

      {(selectedRole === "student" || roleLockedToStudent) && !roleLockedToAdmin ? (
        <section className="auth-form-wrap" aria-label="Student login">
          <h2>Student Login</h2>
          <form className="admin-form auth-form" onSubmit={handleStudentLogin}>
            <label className="field">
              Username
              <input
                type="text"
                value={studentUsername}
                onChange={(event) => {
                  setStudentUsername(event.target.value);
                  if (studentError) {
                    setStudentError("");
                  }
                }}
                placeholder="Enter username"
                required
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                value={studentPassword}
                onChange={(event) => {
                  setStudentPassword(event.target.value);
                  if (studentError) {
                    setStudentError("");
                  }
                }}
                placeholder="Enter password"
                required
              />
            </label>
            <p className="login-help">Dummy student login: student1 / student123</p>
            {studentError && <p className="login-error">{studentError}</p>}
            <div className="form-actions">
              <button className="primary-btn auth-submit-btn" type="submit">
                Login as Student
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="auth-form-wrap" aria-label="Admin login">
          <h2>Admin Login</h2>
          <form className="admin-form auth-form" onSubmit={handleAdminLogin}>
            <label className="field">
              Username
              <input
                type="text"
                value={adminUsername}
                onChange={(event) => {
                  setAdminUsername(event.target.value);
                  if (adminError) {
                    setAdminError("");
                  }
                }}
                placeholder="Enter admin username"
                required
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                value={adminPassword}
                onChange={(event) => {
                  setAdminPassword(event.target.value);
                  if (adminError) {
                    setAdminError("");
                  }
                }}
                placeholder="Enter admin password"
                required
              />
            </label>
            <p className="login-help">Demo admin login: `admin` / `admin`</p>
            {adminError && <p className="login-error">{adminError}</p>}
            <div className="form-actions">
              <button className="primary-btn auth-submit-btn" type="submit">
                Login as Admin
              </button>
            </div>
          </form>
        </section>
      )}
      </section>
    </div>
  );
}
