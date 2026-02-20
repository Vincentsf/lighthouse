const STUDENT_ACCOUNTS_STORAGE_KEY = "aias_student_accounts";
const STUDENT_LEARNING_STATUS_OVERRIDES_KEY = "aias_student_learning_status_overrides";
const STUDENT_PROFILE_IMAGE_OVERRIDES_KEY = "aias_student_profile_image_overrides";

const students = [
  {
    username: "student1",
    studentId: "202600000000",
    password: "student123",
    fullName: "Demo Student",
    profileImageUrl: "",
    courses: [
      { name: "UPSC Foundation", progress: 35 },
      { name: "Career Skills", progress: 20 }
    ],
    mockTestsCompleted: 4,
    notesDownloaded: 9,
    streakDays: 3,
    todayTasks: [
      "Read one current affairs topic",
      "Revise polity short notes",
      "Practice 15 MCQs",
      "Plan tomorrow study slots"
    ],
    upcomingExams: [
      { exam: "UPSC Practice Test", date: "24 Feb 2026", status: "Scheduled" }
    ]
  },
  {
    username: "kali",
    studentId: "202600000001",
    password: "kali",
    fullName: "Kali Prasad",
    profileImageUrl: "",
    courses: [
      { name: "UPSC GS", progress: 68 },
      { name: "Cybersecurity", progress: 42 },
      { name: "VLSI", progress: 35 }
    ],
    mockTestsCompleted: 12,
    notesDownloaded: 28,
    streakDays: 9,
    todayTasks: [
      "Polity revision: Fundamental Rights",
      "Solve 25 economy MCQs",
      "Read current affairs for 30 minutes",
      "Write one mains answer (GS-2)"
    ],
    upcomingExams: [
      { exam: "UPSC Prelims Mock 5", date: "15 Feb 2026", status: "Scheduled" },
      { exam: "SSC Sectional Test", date: "18 Feb 2026", status: "Scheduled" },
      { exam: "TGPSC Practice Test", date: "21 Feb 2026", status: "Open" }
    ]
  }
];

const examCourseByCode = {
  UPSC: "UPSC Foundation",
  SSC: "SSC Complete Prep",
  TGPSC: "TGPSC Target Batch",
  APPSC: "APPSC Starter Program"
};

function normalizePhone(phone) {
  return String(phone ?? "").replace(/\D/g, "");
}

function normalizeDate(dateValue) {
  const value = String(dateValue ?? "").trim();
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return value;
}

function normalizeStudentId(studentId) {
  return String(studentId ?? "").replace(/\D/g, "");
}

function generateUniqueStudentId(existingStudentIds) {
  let nextId = "";

  do {
    const yearPrefix = String(new Date().getFullYear());
    const timeBlock = Date.now().toString().slice(-6);
    const randomBlock = String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
    nextId = `${yearPrefix}${timeBlock}${randomBlock}`;
  } while (existingStudentIds.has(nextId));

  existingStudentIds.add(nextId);
  return nextId;
}

function toStoredStudent(rawStudent) {
  const username = String(rawStudent?.username ?? "").trim().toLowerCase();
  const studentId = normalizeStudentId(rawStudent?.studentId);
  const password = String(rawStudent?.password ?? "");
  const fullName = String(rawStudent?.fullName ?? "").trim();
  const profileImageUrl = String(rawStudent?.profileImageUrl ?? "").trim();
  const fatherName = String(rawStudent?.fatherName ?? "").trim();
  const motherName = String(rawStudent?.motherName ?? "").trim();
  const dob = normalizeDate(rawStudent?.dob);
  const degreeBackground = String(rawStudent?.degreeBackground ?? "").trim();
  const specificDegree = String(rawStudent?.specificDegree ?? "").trim();
  const specialization = String(rawStudent?.specialization ?? "").trim();
  const universityName = String(rawStudent?.universityName ?? "").trim();
  const cgpaPercentage = String(rawStudent?.cgpaPercentage ?? "").trim();
  const email = String(rawStudent?.email ?? "").trim().toLowerCase();
  const phone = normalizePhone(rawStudent?.phone);
  const examCode = String(rawStudent?.examCode ?? "").trim().toUpperCase();
  const attempts = String(rawStudent?.attempts ?? "").trim();
  const idProof = String(rawStudent?.idProof ?? "").trim();
  const idProofDetails = String(rawStudent?.idProofDetails ?? "").trim();
  const registeredOn = String(rawStudent?.registeredOn ?? "").trim() || new Date().toISOString().split("T")[0];
  const learningEnabled = typeof rawStudent?.learningEnabled === "boolean" ? rawStudent.learningEnabled : true;

  if (!username || !password || !fullName || !email || !phone) {
    return null;
  }

  return {
    username,
    studentId,
    password,
    fullName,
    profileImageUrl,
    fatherName,
    motherName,
    dob,
    degreeBackground,
    specificDegree,
    specialization,
    universityName,
    cgpaPercentage,
    email,
    phone,
    examCode,
    attempts,
    idProof,
    idProofDetails,
    registeredOn,
    learningEnabled,
    courses: [
      { name: examCourseByCode[examCode] ?? "General Foundation", progress: 0 },
      { name: "Career Skills", progress: 0 }
    ],
    mockTestsCompleted: Number(rawStudent?.mockTestsCompleted ?? 0),
    notesDownloaded: Number(rawStudent?.notesDownloaded ?? 0),
    streakDays: Number(rawStudent?.streakDays ?? 0),
    todayTasks: Array.isArray(rawStudent?.todayTasks)
      ? rawStudent.todayTasks
      : [
          "Complete profile setup",
          "Open your first learning module",
          "Read orientation notes",
          "Plan your week"
        ],
    upcomingExams: Array.isArray(rawStudent?.upcomingExams) ? rawStudent.upcomingExams : []
  };
}

function getProfileImageOverrides() {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STUDENT_PROFILE_IMAGE_OVERRIDES_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return Object.entries(parsed).reduce((acc, [username, profileImageUrl]) => {
      const usernameKey = String(username).trim().toLowerCase();
      const safeProfileImageUrl = typeof profileImageUrl === "string" ? profileImageUrl : "";
      if (usernameKey) {
        acc[usernameKey] = safeProfileImageUrl;
      }
      return acc;
    }, {});
  } catch {
    return {};
  }
}

function saveProfileImageOverrides(overrides) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(STUDENT_PROFILE_IMAGE_OVERRIDES_KEY, JSON.stringify(overrides));
    return true;
  } catch {
    return false;
  }
}

function getLearningStatusOverrides() {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STUDENT_LEARNING_STATUS_OVERRIDES_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return Object.entries(parsed).reduce((acc, [username, value]) => {
      acc[String(username).trim().toLowerCase()] = Boolean(value);
      return acc;
    }, {});
  } catch {
    return {};
  }
}

function saveLearningStatusOverrides(overrides) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STUDENT_LEARNING_STATUS_OVERRIDES_KEY, JSON.stringify(overrides));
}

function applyLearningStatusOverrides(studentList) {
  const overrides = getLearningStatusOverrides();

  return studentList.map((student) => {
    const usernameKey = String(student?.username ?? "").trim().toLowerCase();
    const overrideValue = overrides[usernameKey];
    const defaultLearningEnabled = typeof student?.learningEnabled === "boolean" ? student.learningEnabled : true;

    return {
      ...student,
      learningEnabled: typeof overrideValue === "boolean" ? overrideValue : defaultLearningEnabled
    };
  });
}

function applyProfileImageOverrides(studentList) {
  const profileImageOverrides = getProfileImageOverrides();

  return studentList.map((student) => {
    const usernameKey = String(student?.username ?? "").trim().toLowerCase();
    const overrideProfileImage = profileImageOverrides[usernameKey];
    const defaultProfileImage = typeof student?.profileImageUrl === "string" ? student.profileImageUrl : "";

    return {
      ...student,
      profileImageUrl: typeof overrideProfileImage === "string" ? overrideProfileImage : defaultProfileImage
    };
  });
}

function getStoredStudents() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STUDENT_ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const existingStudentIds = new Set(
      students.map((student) => normalizeStudentId(student?.studentId)).filter(Boolean)
    );
    let didUpdateStudentIds = false;

    const parsedWithStudentIds = parsed.map((rawStudent) => {
      const rawStudentId = String(rawStudent?.studentId ?? "").trim();
      const normalizedStudentId = normalizeStudentId(rawStudentId);

      if (normalizedStudentId) {
        existingStudentIds.add(normalizedStudentId);
        if (normalizedStudentId !== rawStudentId) {
          didUpdateStudentIds = true;
        }

        return { ...rawStudent, studentId: normalizedStudentId };
      }

      didUpdateStudentIds = true;
      return {
        ...rawStudent,
        studentId: generateUniqueStudentId(existingStudentIds)
      };
    });

    const storedStudents = parsedWithStudentIds.map(toStoredStudent).filter(Boolean);
    if (didUpdateStudentIds) {
      saveStoredStudents(storedStudents);
    }

    return storedStudents;
  } catch {
    return [];
  }
}

function saveStoredStudents(storedStudents) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STUDENT_ACCOUNTS_STORAGE_KEY, JSON.stringify(storedStudents));
}

function getAllStudents() {
  return applyProfileImageOverrides(applyLearningStatusOverrides([...students, ...getStoredStudents()]));
}

export function isEmailAlreadyRegistered(email) {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail) {
    return false;
  }

  return getAllStudents().some((student) => String(student.email ?? "").trim().toLowerCase() === normalizedEmail);
}

export function isPhoneAlreadyRegistered(phone) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    return false;
  }

  return getAllStudents().some((student) => normalizePhone(student.phone) === normalizedPhone);
}

export function isUsernameAlreadyRegistered(username) {
  const normalizedUsername = String(username ?? "").trim().toLowerCase();
  if (!normalizedUsername) {
    return false;
  }

  return getAllStudents().some((student) => student.username === normalizedUsername);
}

export function registerStudentAccount({
  username,
  password,
  fullName,
  fatherName,
  motherName,
  dob,
  degreeBackground,
  specificDegree,
  specialization,
  universityName,
  cgpaPercentage,
  email,
  phone,
  examCode,
  attempts,
  idProof,
  idProofDetails
}) {
  const normalizedUsername = String(username ?? "").trim().toLowerCase();
  const normalizedPassword = String(password ?? "");
  const normalizedFullName = String(fullName ?? "").trim();
  const normalizedFatherName = String(fatherName ?? "").trim();
  const normalizedMotherName = String(motherName ?? "").trim();
  const normalizedDob = normalizeDate(dob);
  const normalizedDegreeBackground = String(degreeBackground ?? "").trim();
  const normalizedSpecificDegree = String(specificDegree ?? "").trim();
  const normalizedSpecialization = String(specialization ?? "").trim();
  const normalizedUniversityName = String(universityName ?? "").trim();
  const normalizedCgpaPercentage = String(cgpaPercentage ?? "").trim();
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone);
  const normalizedExamCode = String(examCode ?? "").trim().toUpperCase();
  const normalizedAttempts = String(attempts ?? "").trim();
  const normalizedIdProof = String(idProof ?? "").trim();
  const normalizedIdProofDetails = String(idProofDetails ?? "").trim();

  const requiresSpecialization = normalizedDegreeBackground !== "Others";

  if (
    !normalizedUsername ||
    !normalizedPassword ||
    !normalizedFullName ||
    !normalizedFatherName ||
    !normalizedMotherName ||
    !normalizedDob ||
    !normalizedDegreeBackground ||
    (requiresSpecialization && !normalizedSpecialization) ||
    (normalizedDegreeBackground === "Others" && !normalizedSpecificDegree) ||
    !normalizedUniversityName ||
    !normalizedCgpaPercentage ||
    !normalizedEmail ||
    !normalizedPhone ||
    !normalizedIdProof ||
    !normalizedIdProofDetails
  ) {
    return { ok: false, error: "Please fill all required fields." };
  }

  if (isUsernameAlreadyRegistered(normalizedUsername)) {
    return { ok: false, error: "This username is already registered." };
  }

  if (isEmailAlreadyRegistered(normalizedEmail)) {
    return { ok: false, error: "This email has already been registered." };
  }

  if (isPhoneAlreadyRegistered(normalizedPhone)) {
    return { ok: false, error: "This mobile number has already been registered." };
  }

  const existingStudentIds = new Set(
    getAllStudents()
      .map((student) => normalizeStudentId(student?.studentId))
      .filter(Boolean)
  );
  const assignedStudentId = generateUniqueStudentId(existingStudentIds);

  const nextStudent = toStoredStudent({
    username: normalizedUsername,
    studentId: assignedStudentId,
    password: normalizedPassword,
    fullName: normalizedFullName,
    fatherName: normalizedFatherName,
    motherName: normalizedMotherName,
    dob: normalizedDob,
    degreeBackground: normalizedDegreeBackground,
    specificDegree: normalizedSpecificDegree,
    specialization: normalizedSpecialization,
    universityName: normalizedUniversityName,
    cgpaPercentage: normalizedCgpaPercentage,
    email: normalizedEmail,
    phone: normalizedPhone,
    examCode: normalizedExamCode,
    attempts: normalizedAttempts,
    idProof: normalizedIdProof,
    idProofDetails: normalizedIdProofDetails,
    registeredOn: new Date().toISOString().split("T")[0],
    profileImageUrl: ""
  });

  if (!nextStudent) {
    return { ok: false, error: "Unable to register account." };
  }

  const storedStudents = getStoredStudents();
  storedStudents.push(nextStudent);
  saveStoredStudents(storedStudents);
  return { ok: true, student: nextStudent };
}

export function validateStudentLogin(username, password) {
  const normalizedUsername = username.trim().toLowerCase();
  const student = getAllStudents().find((item) => item.username === normalizedUsername);

  if (!student) {
    return null;
  }

  if (!student.learningEnabled) {
    return { ...student, blocked: true };
  }

  if (student.password !== password) {
    return null;
  }

  return student;
}

export function getStudentByUsername(username) {
  const normalizedUsername = username.trim().toLowerCase();
  const student = getAllStudents().find((item) => item.username === normalizedUsername) ?? null;
  if (!student || !student.learningEnabled) {
    return null;
  }

  return student;
}

export function getRegisteredStudents() {
  return applyProfileImageOverrides(applyLearningStatusOverrides(getStoredStudents()));
}

export function getAllStudentsForAdmin() {
  return getAllStudents();
}

export function setStudentLearningEnabled(username, learningEnabled) {
  const usernameKey = String(username ?? "").trim().toLowerCase();
  if (!usernameKey) {
    return false;
  }

  const overrides = getLearningStatusOverrides();
  overrides[usernameKey] = Boolean(learningEnabled);
  saveLearningStatusOverrides(overrides);
  return true;
}

export function updateStudentProfileImage(username, profileImageUrl) {
  const usernameKey = String(username ?? "").trim().toLowerCase();
  if (!usernameKey) {
    return false;
  }

  const normalizedProfileImageUrl = typeof profileImageUrl === "string" ? profileImageUrl.trim() : "";
  const overrides = getProfileImageOverrides();

  if (normalizedProfileImageUrl) {
    overrides[usernameKey] = normalizedProfileImageUrl;
  } else {
    delete overrides[usernameKey];
  }

  return saveProfileImageOverrides(overrides);
}
