export const COURSE_STORAGE_KEY = "aias_admin_courses";

export const defaultCourses = [
  {
    name: "UPSC Foundation Batch",
    exam: "UPSC",
    instructor: "Ravi Kumar",
    status: "Active",
    about: "Complete GS + CSAT foundation with mentorship and test discussions.",
    duration: "8 Months",
    fee: "2999"
  },
  {
    name: "SSC CGL Crash Course",
    exam: "SSC",
    instructor: "Madhavi",
    status: "Draft",
    about: "Fast-track revision for Quant, Reasoning, English, and GK.",
    duration: "4 Months",
    fee: "1799"
  }
];

function normalizeCourse(course) {
  return {
    name: typeof course?.name === "string" ? course.name : "Untitled Course",
    exam: typeof course?.exam === "string" ? course.exam : "General",
    instructor: typeof course?.instructor === "string" ? course.instructor : "TBA",
    status: course?.status === "Draft" ? "Draft" : "Active",
    about:
      typeof course?.about === "string" && course.about.trim()
        ? course.about
        : "Course details will be updated by admin.",
    duration:
      typeof course?.duration === "string" && course.duration.trim() ? course.duration : "Duration not set",
    fee: typeof course?.fee === "string" && course.fee.trim() ? course.fee : "0"
  };
}

export function getStoredCourses() {
  if (typeof window === "undefined") {
    return defaultCourses;
  }

  try {
    const raw = window.localStorage.getItem(COURSE_STORAGE_KEY);
    if (!raw) {
      return defaultCourses;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return defaultCourses;
    }

    return parsed.map(normalizeCourse);
  } catch {
    return defaultCourses;
  }
}

export function saveStoredCourses(courses) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(courses.map(normalizeCourse)));
}
