export const careerDetailsByCode = {
  "B.E/B.Tech": {
    name: "B.E/B.Tech",
    description: "Engineering pathway with a strong foundation in mathematics, computing, and applied sciences.",
    syllabus: [
      "Engineering Mathematics",
      "Programming Fundamentals",
      "Data Structures and Algorithms",
      "Digital Systems and Electronics Basics",
      "Core Branch Subjects",
      "Project Work and Internships"
    ],
    relatedExams: ["UPSC", "SSC", "TGPSC", "APPSC"]
  },
  "B.A": {
    name: "B.A",
    description: "Humanities and social sciences pathway focused on analytical writing and public affairs understanding.",
    syllabus: [
      "History and Culture",
      "Political Science",
      "Economics Fundamentals",
      "Sociology and Society",
      "Public Administration Basics",
      "Communication and Essay Writing"
    ],
    relatedExams: ["UPSC", "SSC", "TGPSC", "APPSC"]
  },
  "B.Sc": {
    name: "B.Sc",
    description: "Science pathway emphasizing conceptual clarity, quantitative reasoning, and practical lab exposure.",
    syllabus: [
      "Mathematics and Statistics",
      "Physics/Chemistry/Life Science Core",
      "Scientific Reasoning and Analysis",
      "Laboratory Methods",
      "Environmental Science",
      "Research Fundamentals"
    ],
    relatedExams: ["UPSC", "SSC", "TGPSC", "APPSC"]
  },
  "B.com": {
    name: "B.com",
    description: "Commerce pathway with focus on accounting, taxation, business law, and financial management.",
    syllabus: [
      "Financial Accounting",
      "Business Economics",
      "Corporate Law",
      "Income Tax and GST Basics",
      "Auditing Principles",
      "Banking and Financial Management"
    ],
    relatedExams: ["SSC", "UPSC", "TGPSC", "APPSC"]
  }
};

export function getCareerDetails(careerCode) {
  return careerDetailsByCode[careerCode] ?? null;
}
