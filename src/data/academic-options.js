export const degreeOptions = ["B.E/B.Tech", "B.Sc", "B.com", "B.A", "Others"];

export const specializationOptionsByDegree = {
  "B.E/B.Tech": [
    "Civil Engineering",
    "Mechanical Engineering",
    "Electrical & Electronics Engineering (EEE)",
    "Electronics & Communication Engineering (ECE)",
    "Chemical Engineering",
    "Metallurgical / Materials Engineering",
    "Mining Engineering",
    "Petroleum Engineering",
    "Robotics & Mechatronics",
    "Artificial Intelligence & Machine Learning Engineering",
    "Data Science & Analytics Engineering",
    "Internet of Things (IoT) Engineering",
    "Renewable / Alternate Energy Engineering (Solar, Wind, etc.)",
    "Environmental Engineering / Sustainable Engineering",
    "Biomedical / Biomedical Instrumentation / Bioengineering",
    "Biotechnology Engineering (engineering stream)",
    "Nanotechnology / Material Science specializations",
    "Automotive / Automobile Engineering",
    "Aerospace (Avionics, Space Systems)",
    "Aerospace / Aeronautical Engineering",
    "Agricultural Engineering / Food Process Engineering",
    "Textile & Leather Technology",
    "Marine Engineering / Naval Architecture",
    "Aircraft Maintenance Engineering (specialized diploma/degree paths)",
    "Integrated B.Tech course and M.Tech approved by AICTE",
    "Computer / IT family (widely offered)",
    "Computer Science & Engineering (CSE)",
    "Information Technology (IT)",
    "Computer Science (AI & ML) / CSE (AI)",
    "CSE (Data Science / Big Data / Cloud Computing)",
    "Cybersecurity / Information Security"
  ],
  "B.Sc": [
    "B.Sc Physics (Hons)",
    "B.Sc Chemistry (Hons)",
    "B.Sc Mathematics / Statistics (Hons)",
    "B.Sc Biology streams: Botany, Zoology, Microbiology, Biochemistry",
    "B.Sc Computer Science / B.Sc Information Technology",
    "B.Sc Nursing (professional)",
    "B.Sc Agriculture / Horticulture / Forestry",
    "B.Sc Biotechnology / Biochemistry / Genetics / Molecular Biology",
    "B.Sc Environmental Science / Ecology / Climate Science",
    "B.Sc Food Technology / Nutrition / Dietetics",
    "B.Sc Forensic Science / Forensic Technology",
    "B.Sc Fisheries / Animal Husbandry / Veterinary-related allied degrees (BVSc is separate professional degree)",
    "B.Sc Data Science / B.Sc AI & ML / B.Sc Cyber Science / B.Sc Drone Technology / B.Sc Remote Sensing & GIS",
    "B.Sc Multimedia & Animation / B.Sc Game Design (vocational tech integrations)",
    "B.Sc Drone Technology, Cyber Science, and other skill-based B.Sc"
  ],
  "B.com": [
    "B.Com (General)",
    "B.Com (Honours) - Accounting & Finance focus",
    "B.Com Accounting & Finance / B.Com (Taxation) / B.Com (Banking & Insurance)",
    "B.Com (Corporate Secretaryship) / B.Com (Business Analytics)",
    "B.Com (E-Commerce) / B.Com (Actuarial Studies pathways)",
    "B.Com + Professional integrations: CA-foundation pathway, CMA, ACCA preparatory courses often combined with B.Com."
  ],
  "B.A": [
    "BA History",
    "BA English (Literature & Language)",
    "BA Political Science / International Relations",
    "BA Sociology",
    "BA Philosophy",
    "BA Economics (many universities offer BA (Hons) in Economics)",
    "BA Psychology (now a large and popular honours stream)",
    "BA Geography (can be BA or BSc depending on university)",
    "BA Journalism & Mass Communication / Media Studies / Digital Media",
    "BA Public Policy / Governance / Development Studies",
    "BA Anthropology / Archaeology",
    "BA Languages (Hindi, Sanskrit, regional languages, foreign languages)",
    "BA Fine Arts / Performing Arts / Theatre & Drama / Direction (creative stream)",
    "BA (Honours) with interdisciplinary minors (NEP pushes multidisciplinary UG degrees - e.g., BA + minor in Data Science, Business, etc.)."
  ]
};

export function getSpecializationOptionsForDegree(degree) {
  return specializationOptionsByDegree[String(degree ?? "").trim()] || [];
}
