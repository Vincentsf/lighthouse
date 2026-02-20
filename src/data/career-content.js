import { getSpecializationOptionsForDegree } from "./academic-options";

const CAREER_CONTENT_STORAGE_KEY = "aias_career_option_content";
const FALLBACK_BRANCH_LABEL = "General";

export const careerOptionLabels = ["B.E/B.Tech", "B.A", "B.Sc", "B.com"];

export const careerOptionSlugByLabel = {
  "B.E/B.Tech": "be-btech",
  "B.A": "ba",
  "B.Sc": "bsc",
  "B.com": "bcom"
};

export const careerOptionLabelBySlug = {
  "be-btech": "B.E/B.Tech",
  ba: "B.A",
  bsc: "B.Sc",
  bcom: "B.com"
};

function normalizeCareerLabel(careerLabel) {
  const normalizedCareerLabel = String(careerLabel ?? "").trim();
  if (careerOptionLabels.includes(normalizedCareerLabel)) {
    return normalizedCareerLabel;
  }

  return "B.E/B.Tech";
}

export function getCareerBranches(careerLabel) {
  const safeCareerLabel = normalizeCareerLabel(careerLabel);
  const branches = getSpecializationOptionsForDegree(safeCareerLabel);
  if (Array.isArray(branches) && branches.length > 0) {
    return branches;
  }

  return [FALLBACK_BRANCH_LABEL];
}

export function toCareerBranchSlug(branchLabel) {
  return String(branchLabel ?? "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCareerBranchBySlug(careerLabel, branchSlug) {
  const safeBranchSlug = String(branchSlug ?? "").trim();
  const matchingBranch = getCareerBranches(careerLabel).find(
    (branch) => toCareerBranchSlug(branch) === safeBranchSlug
  );

  return matchingBranch ?? getCareerBranches(careerLabel)[0];
}

function normalizeCareerBranch(careerLabel, branchLabel) {
  const normalizedBranchLabel = String(branchLabel ?? "").trim();
  const branches = getCareerBranches(careerLabel);
  if (branches.includes(normalizedBranchLabel)) {
    return normalizedBranchLabel;
  }

  return branches[0];
}

function normalizeCareerPost(post, careerLabel, branchLabel) {
  const safeBranch = normalizeCareerBranch(careerLabel, branchLabel);

  return {
    id: typeof post?.id === "string" ? post.id : Date.now().toString(),
    career: normalizeCareerLabel(careerLabel),
    branch: safeBranch,
    title:
      typeof post?.title === "string" && post.title.trim()
        ? post.title.trim()
        : "Untitled Career Post",
    summary: typeof post?.summary === "string" ? post.summary.trim() : "",
    content:
      typeof post?.content === "string" && post.content.trim()
        ? post.content
        : "No content provided for this career option content.",
    source:
      typeof post?.source === "string" && post.source.trim()
        ? post.source.trim()
        : "Admin Desk",
    createdOn:
      typeof post?.createdOn === "string" && post.createdOn.trim()
        ? post.createdOn
        : new Date().toISOString().split("T")[0]
  };
}

function createDefaultCareerContentMap() {
  return careerOptionLabels.reduce((acc, careerLabel) => {
    acc[careerLabel] = getCareerBranches(careerLabel).reduce((branchAcc, branchLabel) => {
      branchAcc[branchLabel] = [];
      return branchAcc;
    }, {});
    return acc;
  }, {});
}

function normalizeCareerContentShape(storedContent) {
  const normalized = createDefaultCareerContentMap();

  careerOptionLabels.forEach((careerLabel) => {
    const contentForCareer = storedContent?.[careerLabel];

    if (Array.isArray(contentForCareer)) {
      const fallbackBranch = getCareerBranches(careerLabel)[0];
      normalized[careerLabel][fallbackBranch] = contentForCareer.map((post) =>
        normalizeCareerPost(post, careerLabel, fallbackBranch)
      );
      return;
    }

    if (!contentForCareer || typeof contentForCareer !== "object") {
      return;
    }

    Object.entries(contentForCareer).forEach(([branchLabel, posts]) => {
      const safeBranch = normalizeCareerBranch(careerLabel, branchLabel);
      if (!Array.isArray(posts)) {
        return;
      }

      normalized[careerLabel][safeBranch] = posts.map((post) =>
        normalizeCareerPost(post, careerLabel, safeBranch)
      );
    });
  });

  return normalized;
}

export function getStoredCareerOptionContent() {
  if (typeof window === "undefined") {
    return createDefaultCareerContentMap();
  }

  try {
    const raw = window.localStorage.getItem(CAREER_CONTENT_STORAGE_KEY);
    if (!raw) {
      return createDefaultCareerContentMap();
    }

    const parsed = JSON.parse(raw);
    return normalizeCareerContentShape(parsed);
  } catch {
    return createDefaultCareerContentMap();
  }
}

export function saveStoredCareerOptionContent(contentByCareer) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    CAREER_CONTENT_STORAGE_KEY,
    JSON.stringify(normalizeCareerContentShape(contentByCareer))
  );
}

export function addCareerOptionContent(careerLabel, branchLabel, postData) {
  const safeCareerLabel = normalizeCareerLabel(careerLabel);
  const safeBranchLabel = normalizeCareerBranch(safeCareerLabel, branchLabel);
  const current = getStoredCareerOptionContent();
  const newPost = normalizeCareerPost(
    {
      id: Date.now().toString(),
      ...postData,
      createdOn: new Date().toISOString().split("T")[0]
    },
    safeCareerLabel,
    safeBranchLabel
  );

  current[safeCareerLabel][safeBranchLabel] = [newPost, ...(current[safeCareerLabel][safeBranchLabel] || [])];
  saveStoredCareerOptionContent(current);
  return newPost;
}

export function deleteCareerOptionContent(careerLabel, branchLabel, postId) {
  const safeCareerLabel = normalizeCareerLabel(careerLabel);
  const safeBranchLabel = normalizeCareerBranch(safeCareerLabel, branchLabel);
  const current = getStoredCareerOptionContent();
  current[safeCareerLabel][safeBranchLabel] = (current[safeCareerLabel][safeBranchLabel] || []).filter(
    (post) => post.id !== postId
  );
  saveStoredCareerOptionContent(current);
  return current;
}

export function getCareerOptionPosts(careerLabel, branchLabel) {
  const safeCareerLabel = normalizeCareerLabel(careerLabel);
  const safeBranchLabel = normalizeCareerBranch(safeCareerLabel, branchLabel);
  const current = getStoredCareerOptionContent();
  return Array.isArray(current?.[safeCareerLabel]?.[safeBranchLabel])
    ? current[safeCareerLabel][safeBranchLabel]
    : [];
}

export function getCareerOptionPostsByCareer(careerLabel) {
  const safeCareerLabel = normalizeCareerLabel(careerLabel);
  const current = getStoredCareerOptionContent();
  const branchMap = current?.[safeCareerLabel];
  if (!branchMap || typeof branchMap !== "object") {
    return [];
  }

  return Object.values(branchMap).reduce((acc, posts) => {
    if (Array.isArray(posts)) {
      acc.push(...posts);
    }
    return acc;
  }, []);
}
