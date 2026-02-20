const CURRENT_AFFAIRS_STORAGE_KEY = "aias_current_affairs";
const affairTypes = ["daily", "weekly", "monthly", "yearly"];
const adminOnlyAffairTypes = new Set(["monthly", "yearly"]);
const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

const defaultCurrentAffairs = {
  daily: [
    {
      id: "1",
      date: "16 Feb 2026",
      title: "Union Budget 2026: Key Highlights",
      content: "The Union Budget 2026 was presented with focus on infrastructure and education. Major allocations were made for renewable energy projects and digital transformation initiatives.",
      source: "Government of India"
    },
    {
      id: "2",
      date: "16 Feb 2026",
      title: "Supreme Court Issues Guidelines on Data Privacy",
      content: "The Supreme Court has issued new guidelines regarding personal data privacy, emphasizing the need for stricter regulations on digital data collection.",
      source: "Supreme Court of India"
    }
  ],
  weekly: [
    {
      id: "1",
      date: "Week of 10-16 Feb 2026",
      title: "G20 Summit Discussion on Climate Change",
      content: "The G20 summit this week focused on climate change mitigation strategies and agreed upon new carbon emission targets for member nations.",
      source: "International News"
    },
    {
      id: "2",
      date: "Week of 10-16 Feb 2026",
      title: "RBI Monetary Policy Review",
      content: "The Reserve Bank of India maintained the repo rate at 6.5% citing inflation concerns, while signaling readiness for rate cuts if inflation moderates.",
      source: "Economic Times"
    }
  ],
  monthly: [
    {
      id: "1",
      date: "February 2026",
      title: "Economic Growth Rate Analysis",
      content: "India's GDP growth rate for the fourth quarter stood at 6.2%, driven by strong performance in services and manufacturing sectors.",
      source: "Ministry of Statistics"
    },
    {
      id: "2",
      date: "February 2026",
      title: "Major Policy Reforms Announced",
      content: "The government announced comprehensive reforms in the education sector, including new guidelines for skill development and vocational training programs.",
      source: "PIB (Press Information Bureau)"
    }
  ],
  yearly: [
    {
      id: "1",
      date: "Year 2026",
      title: "India's Development Goals Progress",
      content: "India has made significant progress towards SDG targets with improvements in poverty reduction, education access, and healthcare delivery across rural areas.",
      source: "UN Sustainable Development Report"
    },
    {
      id: "2",
      date: "Year 2026",
      title: "Geopolitical Shifts and Regional Stability",
      content: "Major geopolitical developments in 2026 included renewed focus on regional cooperation, trade agreements, and strategic partnerships in Asia-Pacific region.",
      source: "International Relations Quarterly"
    }
  ]
};

function normalizeAffair(affair) {
  const parsedDate = Date.parse(typeof affair?.date === "string" ? affair.date : "");
  const parsedCreatedAt = Date.parse(typeof affair?.createdAt === "string" ? affair.createdAt : "");
  const safeCreatedAt = Number.isNaN(parsedCreatedAt)
    ? (Number.isNaN(parsedDate) ? new Date().toISOString() : new Date(parsedDate).toISOString())
    : new Date(parsedCreatedAt).toISOString();

  return {
    id: typeof affair?.id === "string" ? affair.id : Date.now().toString(),
    date: typeof affair?.date === "string" && affair.date.trim() ? affair.date : new Date().toISOString().split("T")[0],
    createdAt: safeCreatedAt,
    subject: typeof affair?.subject === "string" && affair.subject.trim() ? affair.subject : "General",
    title: typeof affair?.title === "string" && affair.title.trim() ? affair.title : "Untitled Current Affair",
    content:
      typeof affair?.content === "string" && affair.content.trim()
        ? affair.content
        : "No content provided for this current affairs post.",
    source: typeof affair?.source === "string" && affair.source.trim() ? affair.source : "Admin Desk",
    originalAffairId: typeof affair?.originalAffairId === "string" ? affair.originalAffairId : ""
  };
}

function isAdminSession() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem("aias_session_role") === "admin";
}

function normalizeAffairsShape(affairs) {
  const normalized = {};

  affairTypes.forEach((type) => {
    const list = Array.isArray(affairs?.[type]) ? affairs[type] : defaultCurrentAffairs[type] || [];
    normalized[type] = list.map(normalizeAffair);
  });

  return normalized;
}

function formatWeekLabel(startMs, endMs) {
  const formatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  return `Week of ${formatter.format(new Date(startMs))} - ${formatter.format(new Date(endMs))}`;
}

function promoteDailyToWeekly(affairs) {
  let dailyAffairs = [...affairs.daily];
  let weeklyAffairs = [...affairs.weekly];
  let didChange = false;

  while (dailyAffairs.length > 0) {
    const sortedByStartDate = [...dailyAffairs].sort(
      (left, right) => Date.parse(left.createdAt) - Date.parse(right.createdAt)
    );
    const windowStart = Date.parse(sortedByStartDate[0].createdAt);

    if (Number.isNaN(windowStart) || Date.now() - windowStart < WEEK_IN_MS) {
      break;
    }

    const windowEnd = windowStart + WEEK_IN_MS;
    const weekLabel = formatWeekLabel(windowStart, windowEnd - 1);
    const weeklyBatch = dailyAffairs.filter((affair) => {
      const createdAtMs = Date.parse(affair.createdAt);
      return !Number.isNaN(createdAtMs) && createdAtMs >= windowStart && createdAtMs < windowEnd;
    });

    if (weeklyBatch.length === 0) {
      break;
    }

    const migratedIds = new Set();
    const newWeeklyPosts = [];

    weeklyBatch.forEach((affair) => {
      const alreadyExists = weeklyAffairs.some(
        (weeklyAffair) => weeklyAffair.originalAffairId === affair.id || weeklyAffair.id === `weekly-${affair.id}`
      );

      if (!alreadyExists) {
        newWeeklyPosts.push(
          normalizeAffair({
            ...affair,
            id: `weekly-${affair.id}`,
            date: weekLabel,
            originalAffairId: affair.id
          })
        );
      }

      migratedIds.add(affair.id);
    });

    if (newWeeklyPosts.length > 0) {
      weeklyAffairs = [...newWeeklyPosts, ...weeklyAffairs];
      didChange = true;
    }

    dailyAffairs = dailyAffairs.filter((affair) => !migratedIds.has(affair.id));
    didChange = true;
  }

  return {
    didChange,
    affairs: {
      ...affairs,
      daily: dailyAffairs,
      weekly: weeklyAffairs
    }
  };
}

export function getStoredCurrentAffairs() {
  if (typeof window === "undefined") {
    return promoteDailyToWeekly(normalizeAffairsShape(defaultCurrentAffairs)).affairs;
  }

  try {
    const raw = window.localStorage.getItem(CURRENT_AFFAIRS_STORAGE_KEY);
    if (!raw) {
      const normalizedDefaults = normalizeAffairsShape(defaultCurrentAffairs);
      const promotedDefaults = promoteDailyToWeekly(normalizedDefaults);
      return promotedDefaults.affairs;
    }

    const parsed = JSON.parse(raw);
    const normalized = normalizeAffairsShape(parsed);
    const promoted = promoteDailyToWeekly(normalized);

    if (promoted.didChange) {
      window.localStorage.setItem(CURRENT_AFFAIRS_STORAGE_KEY, JSON.stringify(promoted.affairs));
    }

    return promoted.affairs;
  } catch {
    return promoteDailyToWeekly(normalizeAffairsShape(defaultCurrentAffairs)).affairs;
  }
}

export function saveStoredCurrentAffairs(affairs) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CURRENT_AFFAIRS_STORAGE_KEY, JSON.stringify(affairs));
}

export function addCurrentAffair(type, affair) {
  const affairs = getStoredCurrentAffairs();
  const safeType = affairTypes.includes(type) ? type : "daily";

  if (adminOnlyAffairTypes.has(safeType) && !isAdminSession()) {
    return null;
  }

  const newAffair = normalizeAffair({
    id: Date.now().toString(),
    ...affair,
    createdAt: new Date().toISOString()
  });

  affairs[safeType] = [newAffair, ...affairs[safeType]];
  saveStoredCurrentAffairs(affairs);
  return newAffair;
}

export function deleteCurrentAffair(type, affairId) {
  const affairs = getStoredCurrentAffairs();
  const safeType = affairTypes.includes(type) ? type : "daily";
  affairs[safeType] = affairs[safeType].filter((affair) => affair.id !== affairId);
  saveStoredCurrentAffairs(affairs);
  return affairs;
}
