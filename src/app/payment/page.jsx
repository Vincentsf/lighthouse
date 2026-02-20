"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PaymentPage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resolvedStudent, setResolvedStudent] = useState("");
  const [course, setCourse] = useState("Selected Course");
  const [exam, setExam] = useState("General");
  const [fee, setFee] = useState("0");

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const studentFromQuery = queryParams.get("student") ?? "";
    const courseFromQuery = queryParams.get("course") ?? "Selected Course";
    const examFromQuery = queryParams.get("exam") ?? "General";
    const feeFromQuery = queryParams.get("fee") ?? "0";

    setCourse(courseFromQuery);
    setExam(examFromQuery);
    setFee(feeFromQuery);

    if (studentFromQuery) {
      setResolvedStudent(studentFromQuery);
      return;
    }

    const sessionStudent = window.localStorage.getItem("aias_session_student") ?? "";
    setResolvedStudent(sessionStudent);
  }, []);

  const handlePayNow = () => {
    if (isProcessing || isSuccess) {
      return;
    }

    setIsProcessing(true);
    window.setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 1200);
  };

  const handleContinue = () => {
    if (resolvedStudent) {
      router.push(`/dashboard?student=${encodeURIComponent(resolvedStudent)}`);
      return;
    }

    router.push("/");
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Payment Gateway</p>
          <h1>Complete Your Course Purchase</h1>
          <p className="dashboard-subtitle">Review details and continue with secure payment.</p>
        </div>
        <div className="dashboard-header-actions">
          <Link className="ghost-btn" href="/">
            Home
          </Link>
        </div>
      </header>

      <section className="dashboard-panel">
        <h2>Order Summary</h2>
        <div className="course-details-grid">
          <p>
            <strong>Student:</strong> {resolvedStudent || "Guest"}
          </p>
          <p>
            <strong>Course:</strong> {course}
          </p>
          <p>
            <strong>Exam:</strong> {exam}
          </p>
          <p>
            <strong>Amount:</strong> Rs {fee}
          </p>
        </div>
        {!isSuccess ? (
          <div className="modal-actions">
            <button className="primary-btn" type="button" onClick={handlePayNow} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Pay Now"}
            </button>
            <Link className="ghost-btn" href="/">
              Cancel
            </Link>
          </div>
        ) : (
          <div className="modal-actions">
            <button className="primary-btn" type="button" onClick={handleContinue}>
              Payment Successful - Continue
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
