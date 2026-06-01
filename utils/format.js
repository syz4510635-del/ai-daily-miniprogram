const CATEGORY_OPTIONS = [
  { value: "", label: "全部", shortLabel: "全部" },
  { value: "ai-models", label: "模型发布/更新", shortLabel: "模型" },
  { value: "ai-products", label: "产品发布/更新", shortLabel: "产品" },
  { value: "industry", label: "行业动态", shortLabel: "行业" },
  { value: "paper", label: "论文研究", shortLabel: "论文" },
  { value: "tip", label: "技巧与观点", shortLabel: "观点" }
];

const CATEGORY_BY_LABEL = CATEGORY_OPTIONS.reduce((memo, item) => {
  memo[item.label] = item;
  memo[item.value] = item;
  return memo;
}, {});

function pad(num) {
  return num < 10 ? "0" + num : "" + num;
}

function hashString(value) {
  const input = String(value || "");
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) - hash + input.charCodeAt(i)) | 0;
  }
  return "h" + Math.abs(hash);
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDateTime(value) {
  const date = parseDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatRelativeTime(value) {
  const date = parseDate(value);
  if (!date) return "";
  const diff = Date.now() - date.getTime();
  if (diff < 0) return formatDateTime(value);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return formatDate(value);
}

function isoSince(hours) {
  const date = new Date(Date.now() - hours * 60 * 60 * 1000);
  return date.toISOString();
}

function getCategoryInfo(valueOrLabel) {
  return CATEGORY_BY_LABEL[valueOrLabel] || { value: valueOrLabel || "", label: valueOrLabel || "未分类", shortLabel: valueOrLabel || "其他" };
}

function normalizeItem(raw, fallbackCategory) {
  const sourceUrl = raw.sourceUrl || raw.url || "";
  const sourceName = raw.sourceName || raw.source || "未知来源";
  const categoryValue = raw.category || fallbackCategory || "";
  const categoryInfo = getCategoryInfo(categoryValue);
  const title = raw.title || raw.titleZh || raw.title_en || "未命名动态";
  const summary = raw.summary || raw.summaryZh || raw.description || "";
  const id = raw.id || hashString([title, sourceUrl, sourceName].join("|"));

  return {
    id,
    title,
    summary,
    sourceName,
    sourceUrl,
    publishedAt: raw.publishedAt || raw.generatedAt || "",
    timeText: formatRelativeTime(raw.publishedAt || raw.generatedAt),
    fullTimeText: formatDateTime(raw.publishedAt || raw.generatedAt),
    category: categoryInfo.value || categoryValue,
    categoryLabel: categoryInfo.label,
    categoryShortLabel: categoryInfo.shortLabel,
    saved: false
  };
}

function normalizeDailyReport(report) {
  const sections = (report.sections || []).map((section) => {
    const categoryInfo = getCategoryInfo(section.label);
    const items = (section.items || []).map((item) => normalizeItem(item, categoryInfo.value));
    return {
      label: section.label || categoryInfo.label,
      category: categoryInfo.value,
      shortLabel: categoryInfo.shortLabel,
      count: items.length,
      items
    };
  });

  const totalCount = sections.reduce((sum, section) => sum + section.items.length, 0);

  return {
    date: report.date || "",
    dateText: report.date || "",
    generatedAt: report.generatedAt || "",
    generatedAtText: formatDateTime(report.generatedAt),
    windowStart: report.windowStart || "",
    windowEnd: report.windowEnd || "",
    lead: report.lead || null,
    sections,
    totalCount
  };
}

function normalizeItemsResponse(response) {
  const items = (response.items || []).map((item) => normalizeItem(item));
  return {
    items,
    count: response.count || items.length,
    hasNext: Boolean(response.hasNext),
    nextCursor: response.nextCursor || ""
  };
}

function attachSavedStateToItems(items, savedMap) {
  return (items || []).map((item) => ({
    ...item,
    saved: Boolean(savedMap[item.id])
  }));
}

function attachSavedStateToSections(sections, savedMap) {
  return (sections || []).map((section) => ({
    ...section,
    items: attachSavedStateToItems(section.items, savedMap)
  }));
}

function buildDailyMarkdown(report) {
  const lines = [`# AI 日报 ${report.dateText || ""}`, ""];
  report.sections.forEach((section) => {
    lines.push(`## ${section.label}`);
    section.items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.title}`);
      if (item.summary) lines.push(`   ${item.summary}`);
      if (item.sourceUrl) lines.push(`   来源：${item.sourceName} ${item.sourceUrl}`);
    });
    lines.push("");
  });
  lines.push("数据来源：AIHOT https://aihot.virxact.com");
  return lines.join("\n");
}

module.exports = {
  CATEGORY_OPTIONS,
  attachSavedStateToItems,
  attachSavedStateToSections,
  buildDailyMarkdown,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  getCategoryInfo,
  hashString,
  isoSince,
  normalizeDailyReport,
  normalizeItem,
  normalizeItemsResponse
};
