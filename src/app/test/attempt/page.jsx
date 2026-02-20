"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { examDetailsByCode } from "@/data/exams";

export default function TestAttemptPage() {
  const search = useSearchParams();
  const router = useRouter();
  const student = search?.get("student") ?? "";
  const exam = search?.get("exam") ?? "";
  const subject = search?.get("subject") ?? "";

  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60 * 30); // default 30 minutes
  const [paused, setPaused] = useState(false);
  const [focusLossCount, setFocusLossCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      cleanupListeners();
      clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onVisibilityChange() {
    if (document.hidden) {
      setPaused(true);
      setFocusLossCount((c) => c + 1);
    } else {
      setPaused(false);
    }
  }

  function onBlur() {
    setPaused(true);
    setFocusLossCount((c) => c + 1);
  }

  function onKeyDown(e) {
    // Block common navigation/refresh shortcuts where possible
    if ((e.ctrlKey || e.metaKey) && ["t", "n", "w", "r"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (e.key === "F5" || e.key === "F11") {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function installListeners() {
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("beforeunload", beforeUnloadHandler);
  }

  function cleanupListeners() {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("blur", onBlur);
    window.removeEventListener("keydown", onKeyDown, true);
    document.removeEventListener("contextmenu", onContextMenu);
    window.removeEventListener("beforeunload", beforeUnloadHandler);
  }

  function beforeUnloadHandler(e) {
    e.preventDefault();
    e.returnValue = "Are you sure you want to leave the test?";
  }

  const beginTest = async () => {
    try {
      // Request fullscreen - must be a user gesture
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      // ignore
    }

    setStarted(true);
    setPaused(false);
    installListeners();

    // start timer
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          finishTest();
          return 0;
        }
        if (paused) return t;
        return t - 1;
      });
    }, 1000);
  };

  const finishTest = async () => {
    cleanupListeners();
    clearInterval(timerRef.current);
    setStarted(false);

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      // ignore
    }

    // For now, just navigate back to dashboard after ending test
    router.push(`/dashboard?student=${encodeURIComponent(student)}`);
  };

  const formattedTime = () => {
    const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const ss = String(timeLeft % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  return (
    <div className="test-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Exam: {exam}</p>
          <h1>{subject || "Section"}</h1>
          <p className="dashboard-subtitle">Student: {student}</p>
        </div>
      </header>

      <section className="dashboard-panel">
        {!started ? (
          <>
            <p className="register-step-note">Ready to start your test. Click below to enter fullscreen and begin.</p>
            <div className="modal-actions">
              <button className="ghost-btn" type="button" onClick={() => router.back()}>
                Cancel
              </button>
              <button className="primary-btn" type="button" onClick={beginTest}>
                Enter Fullscreen & Begin
              </button>
            </div>
            <p className="small-note">The test will attempt to restrict right-click and common shortcuts during the attempt. Some OS/browser switching cannot be fully disabled by a webpage.</p>
          </>
        ) : (
          <>
            <div className="test-controls">
              <div className="timer">Time Left: <strong>{formattedTime()}</strong></div>
              <div className="focus-count">Focus losses: {focusLossCount}</div>
            </div>

            {paused && (
              <div className="test-overlay">
                <div className="test-overlay-inner">
                  <h3>Test Paused</h3>
                  <p>The test is paused because the window lost focus or the tab became hidden. Please return to the test.</p>
                </div>
              </div>
            )}

            <div className="test-body">
              <p>This is a placeholder for questions. Implement question rendering and answer collection here.</p>
            </div>

            <div className="modal-actions">
              <button className="ghost-btn" type="button" onClick={finishTest}>
                End Test
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
