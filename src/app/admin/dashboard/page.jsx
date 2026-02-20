"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { defaultCourses, getStoredCourses, saveStoredCourses } from "@/data/courses";
import { getAllStudentsForAdmin, setStudentLearningEnabled } from "@/data/students";

const examOptions = ["UPSC", "SSC", "TGPSC", "APPSC", "Railway", "Banking"];
const careerOptionTypes = ["B.E/B.Tech", "B.A", "B.Sc", "B.com", "BBA", "BCA"];

const initialMaterials = [];

const initialPayments = [
  {
    id: "PAY-1001",
    student: "Kali",
    exam: "UPSC",
    amount: 2999,
    date: "2026-02-10",
    method: "UPI",
    status: "Received"
  },
  {
    id: "PAY-1002",
    student: "Sita",
    exam: "SSC",
    amount: 1799,
    date: "2026-02-11",
    method: "Card",
    status: "Received"
  },
  {
    id: "PAY-1003",
    student: "Rahul",
    exam: "APPSC",
    amount: 1999,
    date: "2026-02-11",
    method: "NetBanking",
    status: "Pending"
  }
];

const STUDENT_RECORDS_ACCESS_PASSWORD_KEY = "aias_admin_student_records_access_password";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState("");
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [courses, setCourses] = useState(defaultCourses);
  const [materials, setMaterials] = useState(initialMaterials);
  const [payments] = useState(initialPayments);
  const [studentsData, setStudentsData] = useState([]);
  const [studentRecordsPasswordConfigured, setStudentRecordsPasswordConfigured] = useState(false);
  const [studentRecordsUnlocked, setStudentRecordsUnlocked] = useState(false);
  const [studentRecordsSetupPassword, setStudentRecordsSetupPassword] = useState("");
  const [studentRecordsSetupConfirmPassword, setStudentRecordsSetupConfirmPassword] = useState("");
  const [studentRecordsUnlockPassword, setStudentRecordsUnlockPassword] = useState("");
  const [studentRecordsAccessError, setStudentRecordsAccessError] = useState("");

  const [courseForm, setCourseForm] = useState({
    name: "",
    exam: "UPSC",
    instructor: "",
    status: "Active",
    about: "",
    duration: "",
    fee: ""
  });
  const [careerCourseForm, setCareerCourseForm] = useState({
    name: "",
    careerType: "B.E/B.Tech",
    instructor: "",
    status: "Active",
    about: "",
    duration: "",
    fee: ""
  });
  const [materialForm, setMaterialForm] = useState({ title: "", exam: "UPSC", type: "PDF" });
  const [careerMaterialForm, setCareerMaterialForm] = useState({
    title: "",
    careerType: "B.E/B.Tech",
    type: "Notes"
  });

  useEffect(() => {
    const sessionRole = window.localStorage.getItem("aias_session_role");
    if (sessionRole !== "admin") {
      router.replace("/login?role=admin");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const adminParam = params.get("admin") ?? "";
    if (adminParam !== "admin") {
      router.replace("/admin/dashboard?admin=admin");
      return;
    }

    setAdmin("admin");
    setCourses(getStoredCourses());
    setStudentsData(getAllStudentsForAdmin());

    const existingStudentRecordsPassword =
      window.localStorage.getItem(STUDENT_RECORDS_ACCESS_PASSWORD_KEY) ?? "";
    setStudentRecordsPasswordConfigured(Boolean(existingStudentRecordsPassword));

    const syncStudents = () => setStudentsData(getAllStudentsForAdmin());
    window.addEventListener("storage", syncStudents);
    setIsSessionChecked(true);

    return () => window.removeEventListener("storage", syncStudents);
  }, [router]);

  const paymentSummary = useMemo(() => {
    const received = payments.filter((payment) => payment.status === "Received");
    const totalReceived = received.reduce((sum, payment) => sum + payment.amount, 0);

    return {
      totalTransactions: payments.length,
      receivedTransactions: received.length,
      totalReceived
    };
  }, [payments]);

  const handleLogout = () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    window.setTimeout(() => {
      window.localStorage.removeItem("aias_session_role");
      window.localStorage.removeItem("aias_session_student");
      router.push("/login?role=admin");
    }, 520);
  };

  if (!isSessionChecked) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-panel">
          <h2>Checking session</h2>
        </section>
      </div>
    );
  }

  if (admin !== "admin") {
    return null;
  }

  const addCourse = (event) => {
    event.preventDefault();

    if (!courseForm.name.trim() || !courseForm.instructor.trim()) {
      return;
    }

    setCourses((prev) => {
      const updatedCourses = [
        {
          name: courseForm.name.trim(),
          exam: courseForm.exam,
          instructor: courseForm.instructor.trim(),
          status: courseForm.status,
          about: courseForm.about.trim() || "Course details will be updated by admin.",
          duration: courseForm.duration.trim() || "Duration not set",
          fee: courseForm.fee.trim() || "0"
        },
        ...prev
      ];

      saveStoredCourses(updatedCourses);
      return updatedCourses;
    });

    setCourseForm({
      name: "",
      exam: "UPSC",
      instructor: "",
      status: "Active",
      about: "",
      duration: "",
      fee: ""
    });
  };

  const addMaterial = (event) => {
    event.preventDefault();

    if (!materialForm.title.trim()) {
      return;
    }

    setMaterials((prev) => [
      {
        title: materialForm.title.trim(),
        exam: materialForm.exam,
        type: materialForm.type,
        uploadedOn: new Date().toISOString().slice(0, 10)
      },
      ...prev
    ]);

    setMaterialForm({ title: "", exam: "UPSC", type: "PDF" });
  };

  const addCareerMaterial = (event) => {
    event.preventDefault();

    if (!careerMaterialForm.title.trim()) {
      return;
    }

    setMaterials((prev) => [
      {
        title: careerMaterialForm.title.trim(),
        exam: `Career - ${careerMaterialForm.careerType}`,
        type: careerMaterialForm.type,
        uploadedOn: new Date().toISOString().slice(0, 10)
      },
      ...prev
    ]);

    setCareerMaterialForm({ title: "", careerType: "B.E/B.Tech", type: "Notes" });
  };

  const addCareerCourse = (event) => {
    event.preventDefault();

    if (!careerCourseForm.name.trim() || !careerCourseForm.instructor.trim()) {
      return;
    }

    setCourses((prev) => {
      const updatedCourses = [
        {
          name: careerCourseForm.name.trim(),
          exam: `Career - ${careerCourseForm.careerType}`,
          instructor: careerCourseForm.instructor.trim(),
          status: careerCourseForm.status,
          about: careerCourseForm.about.trim() || "Course details will be updated by admin.",
          duration: careerCourseForm.duration.trim() || "Duration not set",
          fee: careerCourseForm.fee.trim() || "0"
        },
        ...prev
      ];

      saveStoredCourses(updatedCourses);
      return updatedCourses;
    });

    setCareerCourseForm({
      name: "",
      careerType: "B.E/B.Tech",
      instructor: "",
      status: "Active",
      about: "",
      duration: "",
      fee: ""
    });
  };

  const toggleCourseStatus = (courseIndex) => {
    setCourses((prev) => {
      const updatedCourses = prev.map((course, index) => {
        if (index !== courseIndex) {
          return course;
        }

        return {
          ...course,
          status: course.status === "Active" ? "Draft" : "Active"
        };
      });

      saveStoredCourses(updatedCourses);
      return updatedCourses;
    });
  };

  const deleteCourse = (courseIndex) => {
    setCourses((prev) => {
      const updatedCourses = prev.filter((_, index) => index !== courseIndex);
      saveStoredCourses(updatedCourses);
      return updatedCourses;
    });
  };

  const handleSetupStudentRecordsPassword = (event) => {
    event.preventDefault();

    const nextPassword = studentRecordsSetupPassword.trim();
    const confirmPassword = studentRecordsSetupConfirmPassword.trim();

    if (!nextPassword || nextPassword.length < 4) {
      setStudentRecordsAccessError("Access password must be at least 4 characters.");
      return;
    }

    if (nextPassword !== confirmPassword) {
      setStudentRecordsAccessError("Access passwords do not match.");
      return;
    }

    window.localStorage.setItem(STUDENT_RECORDS_ACCESS_PASSWORD_KEY, nextPassword);
    setStudentRecordsPasswordConfigured(true);
    setStudentRecordsUnlocked(true);
    setStudentRecordsAccessError("");
    setStudentRecordsSetupPassword("");
    setStudentRecordsSetupConfirmPassword("");
    setStudentRecordsUnlockPassword("");
  };

  const handleUnlockStudentRecords = (event) => {
    event.preventDefault();

    const storedPassword = window.localStorage.getItem(STUDENT_RECORDS_ACCESS_PASSWORD_KEY) ?? "";
    if (!storedPassword) {
      setStudentRecordsPasswordConfigured(false);
      setStudentRecordsAccessError("Set up an access password first.");
      return;
    }

    if (studentRecordsUnlockPassword.trim() !== storedPassword) {
      setStudentRecordsAccessError("Incorrect access password.");
      return;
    }

    setStudentRecordsUnlocked(true);
    setStudentRecordsAccessError("");
    setStudentRecordsUnlockPassword("");
  };

  const handleLockStudentRecords = () => {
    setStudentRecordsUnlocked(false);
    setStudentRecordsUnlockPassword("");
  };

  const handleToggleStudentLearning = (username, nextLearningStatus) => {
    const updated = setStudentLearningEnabled(username, nextLearningStatus);
    if (!updated) {
      return;
    }

    setStudentsData(getAllStudentsForAdmin());
  };

  const studentsForAdminTable = [...studentsData].sort((left, right) => {
    const leftDate = Date.parse(left?.registeredOn ?? "");
    const rightDate = Date.parse(right?.registeredOn ?? "");
    const safeLeft = Number.isNaN(leftDate) ? 0 : leftDate;
    const safeRight = Number.isNaN(rightDate) ? 0 : rightDate;
    return safeRight - safeLeft;
  });

  return (
    <div className={`dashboard-page${isLoggingOut ? " logging-out" : ""}`}>
      <header className="dashboard-header">
        <div>
          <p className="dashboard-tag">Admin Dashboard</p>
          <h1>Welcome, Admin</h1>
          <p className="dashboard-subtitle">
            Manage courses and materials for all competitive exams, and monitor payment collections.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <button className="ghost-btn" type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Admin Stats">
        <article className="stat-card">
          <p>Total Courses</p>
          <h3>{courses.length}</h3>
        </article>
        <article className="stat-card">
          <p>Total Materials</p>
          <h3>{materials.length}</h3>
        </article>
        <article className="stat-card">
          <p>Payments Received</p>
          <h3>{paymentSummary.receivedTransactions}</h3>
        </article>
        <article className="stat-card">
          <p>Total Amount Received</p>
          <h3>Rs {paymentSummary.totalReceived}</h3>
        </article>
      </section>

      <section className="dashboard-grid">
        <div className="admin-form-stack">
          <article className="dashboard-panel admin-form-panel">
            <h2>Add New Course</h2>
            <form className="admin-form" onSubmit={addCourse}>
              <label className="field">
                Course Name
                <input
                  type="text"
                  placeholder="Enter course name"
                  value={courseForm.name}
                  onChange={(event) => setCourseForm((prev) => ({ ...prev, name: event.target.value }))}
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Exam
                  <select
                    value={courseForm.exam}
                    onChange={(event) => setCourseForm((prev) => ({ ...prev, exam: event.target.value }))}
                  >
                    {examOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Status
                  <select
                    value={courseForm.status}
                    onChange={(event) => setCourseForm((prev) => ({ ...prev, status: event.target.value }))}
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </label>
              </div>
              <label className="field">
                Instructor Name
                <input
                  type="text"
                  placeholder="Enter instructor name"
                  value={courseForm.instructor}
                  onChange={(event) => setCourseForm((prev) => ({ ...prev, instructor: event.target.value }))}
                />
              </label>
              <label className="field">
                About Course
                <textarea
                  placeholder="Short course description"
                  value={courseForm.about}
                  onChange={(event) => setCourseForm((prev) => ({ ...prev, about: event.target.value }))}
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Duration
                  <input
                    type="text"
                    placeholder="e.g. 6 Months"
                    value={courseForm.duration}
                    onChange={(event) => setCourseForm((prev) => ({ ...prev, duration: event.target.value }))}
                  />
                </label>
                <label className="field">
                  Fee (Rs)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 2999"
                    value={courseForm.fee}
                    onChange={(event) => setCourseForm((prev) => ({ ...prev, fee: event.target.value }))}
                  />
                </label>
              </div>
              <button className="primary-btn" type="submit">
                Add Course
              </button>
            </form>
          </article>

          <article className="dashboard-panel admin-form-panel">
            <h2>Add Career Options Course</h2>
            <form className="admin-form" onSubmit={addCareerCourse}>
              <label className="field">
                Course Name
                <input
                  type="text"
                  placeholder="Enter career course name"
                  value={careerCourseForm.name}
                  onChange={(event) =>
                    setCareerCourseForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Career Option
                  <select
                    value={careerCourseForm.careerType}
                    onChange={(event) =>
                      setCareerCourseForm((prev) => ({ ...prev, careerType: event.target.value }))
                    }
                  >
                    {careerOptionTypes.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Status
                  <select
                    value={careerCourseForm.status}
                    onChange={(event) =>
                      setCareerCourseForm((prev) => ({ ...prev, status: event.target.value }))
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </label>
              </div>
              <label className="field">
                Instructor Name
                <input
                  type="text"
                  placeholder="Enter instructor name"
                  value={careerCourseForm.instructor}
                  onChange={(event) =>
                    setCareerCourseForm((prev) => ({ ...prev, instructor: event.target.value }))
                  }
                />
              </label>
              <label className="field">
                About Course
                <textarea
                  placeholder="Short course description"
                  value={careerCourseForm.about}
                  onChange={(event) =>
                    setCareerCourseForm((prev) => ({ ...prev, about: event.target.value }))
                  }
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Duration
                  <input
                    type="text"
                    placeholder="e.g. 6 Months"
                    value={careerCourseForm.duration}
                    onChange={(event) =>
                      setCareerCourseForm((prev) => ({ ...prev, duration: event.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  Fee (Rs)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 2999"
                    value={careerCourseForm.fee}
                    onChange={(event) =>
                      setCareerCourseForm((prev) => ({ ...prev, fee: event.target.value }))
                    }
                  />
                </label>
              </div>
              <button className="primary-btn" type="submit">
                Add Career Course
              </button>
            </form>
          </article>
        </div>

        <div className="admin-form-stack">
          <article className="dashboard-panel admin-form-panel">
            <h2>Add New Material</h2>
            <form className="admin-form" onSubmit={addMaterial}>
              <label className="field">
                Material Title
                <input
                  type="text"
                  placeholder="Enter material title"
                  value={materialForm.title}
                  onChange={(event) => setMaterialForm((prev) => ({ ...prev, title: event.target.value }))}
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Exam
                  <select
                    value={materialForm.exam}
                    onChange={(event) => setMaterialForm((prev) => ({ ...prev, exam: event.target.value }))}
                  >
                    {examOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Type
                  <select
                    value={materialForm.type}
                    onChange={(event) => setMaterialForm((prev) => ({ ...prev, type: event.target.value }))}
                  >
                    <option value="PDF">PDF</option>
                    <option value="Video">Video</option>
                    <option value="Worksheet">Worksheet</option>
                    <option value="Notes">Notes</option>
                  </select>
                </label>
              </div>
              <button className="primary-btn" type="submit">
                Add Material
              </button>
            </form>
          </article>

          <article className="dashboard-panel admin-form-panel">
            <h2>Add Career Course Material</h2>
            <form className="admin-form" onSubmit={addCareerMaterial}>
              <label className="field">
                Material Title
                <input
                  type="text"
                  placeholder="Enter career material title"
                  value={careerMaterialForm.title}
                  onChange={(event) =>
                    setCareerMaterialForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                />
              </label>
              <div className="input-row">
                <label className="field">
                  Career Option
                  <select
                    value={careerMaterialForm.careerType}
                    onChange={(event) =>
                      setCareerMaterialForm((prev) => ({ ...prev, careerType: event.target.value }))
                    }
                  >
                    {careerOptionTypes.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Type
                  <select
                    value={careerMaterialForm.type}
                    onChange={(event) =>
                      setCareerMaterialForm((prev) => ({ ...prev, type: event.target.value }))
                    }
                  >
                    <option value="Notes">Notes</option>
                    <option value="PDF">PDF</option>
                    <option value="Video">Video</option>
                    <option value="Worksheet">Worksheet</option>
                  </select>
                </label>
              </div>
              <button className="primary-btn" type="submit">
                Add Career Material
              </button>
            </form>
          </article>
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Courses List">
        <h2>Course Catalog</h2>
        <div className="exam-table-wrap">
          <table className="exam-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Exam</th>
                <th>Instructor</th>
                <th>Duration</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course, index) => (
                <tr key={`${course.name}-${course.instructor}`}>
                  <td>{course.name}</td>
                  <td>{course.exam}</td>
                  <td>{course.instructor}</td>
                  <td>{course.duration}</td>
                  <td>Rs {course.fee}</td>
                  <td>
                    <span
                      className={`course-status-badge ${
                        course.status === "Active" ? "course-status-active" : "course-status-draft"
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                  <td>
                    <div className="course-action-group">
                      <button
                        type="button"
                        className="course-toggle-btn"
                        onClick={() => toggleCourseStatus(index)}
                      >
                        {course.status === "Active" ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        className="course-delete-btn"
                        onClick={() => deleteCourse(index)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Materials List">
        <h2>Study Materials</h2>
        <div className="exam-table-wrap">
          <table className="exam-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Exam</th>
                <th>Type</th>
                <th>Uploaded On</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((material) => (
                <tr key={`${material.title}-${material.uploadedOn}`}>
                  <td>{material.title}</td>
                  <td>{material.exam}</td>
                  <td>{material.type}</td>
                  <td>{material.uploadedOn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Content Publishing">
        <h2>Content Publishing</h2>
        <p className="dashboard-subtitle">
          Use these actions to open dedicated publish pages for notes, current affairs blogs, and career options.
        </p>
        <div className="quick-actions">
          <Link className="primary-btn" href="/admin/dashboard/content-publisher?admin=admin">
            Open Content Publisher
          </Link>
          <Link className="primary-btn" href="/admin/dashboard/current-affairs?admin=admin">
            Open Current Affairs Publisher
          </Link>
          <Link className="primary-btn" href="/admin/dashboard/career-options?admin=admin">
            Open Career Options Publisher
          </Link>
        </div>
      </section>

      <section className="dashboard-panel" aria-label="Student Registration Records">
        <h2>Student Registration Records</h2>
        <p className="dashboard-subtitle">
          Access full registration details and control student learning enable/disable status.
        </p>

        {!studentRecordsPasswordConfigured && (
          <form className="admin-form" onSubmit={handleSetupStudentRecordsPassword}>
            <label className="field">
              Set Records Access Password
              <input
                type="password"
                placeholder="Create password"
                value={studentRecordsSetupPassword}
                onChange={(event) => setStudentRecordsSetupPassword(event.target.value)}
              />
            </label>
            <label className="field">
              Confirm Records Access Password
              <input
                type="password"
                placeholder="Confirm password"
                value={studentRecordsSetupConfirmPassword}
                onChange={(event) => setStudentRecordsSetupConfirmPassword(event.target.value)}
              />
            </label>
            <div className="form-actions">
              <button className="primary-btn" type="submit">
                Save Access Password
              </button>
            </div>
            {studentRecordsAccessError && <p className="login-error">{studentRecordsAccessError}</p>}
          </form>
        )}

        {studentRecordsPasswordConfigured && !studentRecordsUnlocked && (
          <form className="admin-form" onSubmit={handleUnlockStudentRecords}>
            <label className="field">
              Enter Records Access Password
              <input
                type="password"
                placeholder="Enter password to unlock"
                value={studentRecordsUnlockPassword}
                onChange={(event) => setStudentRecordsUnlockPassword(event.target.value)}
              />
            </label>
            <div className="form-actions">
              <button className="primary-btn" type="submit">
                Unlock Student Records
              </button>
            </div>
            {studentRecordsAccessError && <p className="login-error">{studentRecordsAccessError}</p>}
          </form>
        )}

        {studentRecordsPasswordConfigured && studentRecordsUnlocked && (
          <>
            <div className="dashboard-header-actions">
              <button className="ghost-btn" type="button" onClick={handleLockStudentRecords}>
                Lock Records
              </button>
            </div>
            <div className="exam-table-wrap">
              <table className="exam-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Username</th>
                    <th>Full Name</th>
                    <th>Father</th>
                    <th>Mother</th>
                    <th>DOB</th>
                    <th>Degree</th>
                    <th>Specific Degree</th>
                    <th>Specialization</th>
                    <th>University</th>
                    <th>CGPA/%</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Exam</th>
                    <th>Attempts</th>
                    <th>ID Proof</th>
                    <th>ID Number</th>
                    <th>Registered On</th>
                    <th>Learning</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {studentsForAdminTable.map((student) => (
                    <tr key={student.username}>
                      <td>{student.studentId || "-"}</td>
                      <td>{student.username}</td>
                      <td>{student.fullName || "-"}</td>
                      <td>{student.fatherName || "-"}</td>
                      <td>{student.motherName || "-"}</td>
                      <td>{student.dob || "-"}</td>
                      <td>{student.degreeBackground || "-"}</td>
                      <td>{student.specificDegree || "-"}</td>
                      <td>{student.specialization || "-"}</td>
                      <td>{student.universityName || "-"}</td>
                      <td>{student.cgpaPercentage || "-"}</td>
                      <td>{student.email || "-"}</td>
                      <td>{student.phone || "-"}</td>
                      <td>{student.examCode || "-"}</td>
                      <td>{student.attempts || "-"}</td>
                      <td>{student.idProof || "-"}</td>
                      <td>{student.idProofDetails || "-"}</td>
                      <td>{student.registeredOn || "-"}</td>
                      <td>{student.learningEnabled ? "Enabled" : "Disabled"}</td>
                      <td>
                        <button
                          type="button"
                          className="course-toggle-btn"
                          onClick={() => handleToggleStudentLearning(student.username, !student.learningEnabled)}
                        >
                          {student.learningEnabled ? "Disable Learning" : "Enable Learning"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="dashboard-panel" aria-label="Payments Monitor">
        <h2>Payment Monitor</h2>
        <p className="dashboard-subtitle">Track fees collected from enrolled students.</p>
        <div className="exam-table-wrap">
          <table className="exam-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Student</th>
                <th>Exam</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.id}</td>
                  <td>{payment.student}</td>
                  <td>{payment.exam}</td>
                  <td>Rs {payment.amount}</td>
                  <td>{payment.date}</td>
                  <td>{payment.method}</td>
                  <td>{payment.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
