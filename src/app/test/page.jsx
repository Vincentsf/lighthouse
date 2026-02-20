"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getStudentByUsername } from "@/data/students";
import { examDetailsByCode } from "@/data/exams";

export default function TestStartPage() {
  const router = useRouter();
  const search = useSearchParams();
  const queryStudent = search?.get("student") ?? "";
  const [username, setUsername] = useState(queryStudent);
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const student = useMemo(() => {
    if (!username) {
      try {
        const stored = window.localStorage.getItem("aias_session_student");
        return stored ? getStudentByUsername(stored) : null;
      } catch {
        return null;
      }
    }

    return getStudentByUsername(username);
  }, [username]);

  useEffect(() => {
    if (!username) {
      const stored = window.localStorage.getItem("aias_session_student");
      if (stored) setUsername(stored);
    }
  }, [username]);

  const examCourseKeywords = ["upsc", "ssc", "tgpsc", "appsc"];

  const availableExamCodes = useMemo(() => {
    if (!student) return [];
    const codes = [];
    student.courses.forEach((course) => {
      const low = course.name.toLowerCase();
      if (low.includes("upsc") && !codes.includes("UPSC")) codes.push("UPSC");
      if (low.includes("ssc") && !codes.includes("SSC")) codes.push("SSC");
      if (low.includes("tgpsc") || low.includes("tgpsc") || low.includes("tgpsc") /* keep for keywords */) {
        if (!codes.includes("TGPSC") && (low.includes("tgpsc") || low.includes("tgpsc"))) codes.push("TGPSC");
      }
      if (low.includes("appsc") && !codes.includes("APPSC")) codes.push("APPSC");
      // fallback: if course name contains an exam keyword
      examCourseKeywords.forEach((kw) => {
        if (low.includes(kw) && !codes.includes(kw.toUpperCase())) codes.push(kw.toUpperCase());
      });
    });

    return codes;
  }, [student]);

  const subjectOptions = useMemo(() => {
    if (!selectedExam) return [];
    const details = examDetailsByCode[selectedExam];
    if (!details) return [];
    return details.focusAreas || details.syllabus || [];
  }, [selectedExam]);

  const handleStart = () => {
    if (!selectedExam || !selectedSubject) return;
    router.push(`/test/attempt?student=${encodeURIComponent(username)}&exam=${encodeURIComponent(selectedExam)}&subject=${encodeURIComponent(selectedSubject)}`);
  };

  if (!student) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Access Denied</h2>
          <p className="dashboard-subtitle">Please login with valid student credentials to start a test.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Test Center</p>
          <h1>Start Mock Test</h1>
          <p className="dashboard-subtitle">Choose exam and subject to begin your timed mock.</p>
        </div>
      </header>

      <section className="dashboard-panel">
        <div className="form-grid">
          <label className="field">
            Exam Course
            <select value={selectedExam} onChange={(e) => { setSelectedExam(e.target.value); setSelectedSubject(""); }}>
              <option value="">Select exam</option>
              {availableExamCodes.map((code) => (
                <option key={code} value={code}>
                  {examDetailsByCode[code]?.name ?? code}
                </option>
              ))}
            </select>
          </label>

          {selectedExam && (
            <label className="field">
              Subject / Section
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                <option value="">Select subject</option>
                {subjectOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="modal-actions">
          <button className="ghost-btn" type="button" onClick={() => window.history.back()}>
            Cancel
          </button>
          <button className="primary-btn" type="button" disabled={!selectedExam || !selectedSubject} onClick={handleStart}>
            Start Test
          </button>
        </div>

        <p className="small-note">
          Note: The test page will request fullscreen and attempt to restrict navigation and common shortcuts during the test. Some OS/browser level switching cannot be blocked by web pages; for strict lockdown use a kiosk or proctored environment.
        </p>
      </section>
    </div>
  );
}
