export const examDetailsByCode = {
  UPSC: {
    name: "UPSC Civil Services",
    conductingBody: "Union Public Service Commission",
    pattern: "Prelims, Mains, and Personality Test",
    eligibility: "Graduate degree from a recognized university",
    frequency: "Annual",
    focusAreas: ["Polity", "Economy", "History", "Geography", "Environment", "Current Affairs"],
    prelims: {
      papers: ["General Studies Paper I", "CSAT (Aptitude)"],
      focusAreas: ["Polity", "Economy", "History", "Geography", "Environment", "Current Affairs"]
    },
    mains: {
      papers: [
        "Essay",
        "General Studies Paper I",
        "General Studies Paper II",
        "General Studies Paper III",
        "General Studies Paper IV",
        "Optional Subject Paper I",
        "Optional Subject Paper II"
      ],
      focusAreas: ["Ethics, Integrity and Aptitude", "GS Paper topics", "Optional Subjects"]
    }
  },
  SSC: {
    name: "SSC CGL",
    conductingBody: "Staff Selection Commission",
    pattern: "Tier I, Tier II, and document verification",
    eligibility: "Bachelor's degree",
    frequency: "Annual",
    focusAreas: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"],
    syllabus: [
      "General Intelligence and Reasoning",
      "Quantitative Aptitude",
      "English Comprehension",
      "General Awareness",
      "Statistics (as applicable)",
      "Computer Knowledge Module"
    ]
  },
  TGPSC: {
    name: "TGPSC Group Exams",
    conductingBody: "Telangana Public Service Commission",
    pattern: "Prelims and Mains (role specific)",
    eligibility: "Varies by post notification",
    frequency: "As per recruitment cycle",
    focusAreas: ["Telangana History", "Telangana Economy", "General Studies", "Mental Ability"],
    syllabus: [
      "General Studies and Mental Ability",
      "Telangana Movement and State Formation",
      "Telangana Economy and Development",
      "Indian Constitution and Governance",
      "Science and Technology",
      "Current Affairs"
    ]
  },
  APPSC: {
    name: "APPSC Group Exams",
    conductingBody: "Andhra Pradesh Public Service Commission",
    pattern: "Screening Test, Mains, and Interview (where applicable)",
    eligibility: "Varies by post notification",
    frequency: "As per recruitment cycle",
    focusAreas: ["Andhra Pradesh History", "Indian Polity", "Economy", "Current Events"],
    syllabus: [
      "History and Culture of Andhra Pradesh",
      "Indian Polity and Public Administration",
      "Economy of India and Andhra Pradesh",
      "Science and Technology",
      "Geography and Environment",
      "Current Events of National and International Importance"
    ]
  }
};

export function getExamDetails(examCode) {
  return examDetailsByCode[examCode] ?? null;
}
