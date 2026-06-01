const CONFIG = require("./config");
const { normalizeDailyReport, normalizeItemsResponse } = require("./format");

function buildUrl(path) {
  return `${CONFIG.apiBaseUrl}${CONFIG.apiPrefix}${path}`;
}

function cleanData(data) {
  return Object.keys(data || {}).reduce((memo, key) => {
    const value = data[key];
    if (value !== undefined && value !== null && value !== "") {
      memo[key] = value;
    }
    return memo;
  }, {});
}

function request(path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: buildUrl(path),
      method: "GET",
      data: cleanData(data),
      timeout: CONFIG.requestTimeout,
      header: {
        Accept: "application/json"
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data || {});
          return;
        }
        const message = (res.data && res.data.error) || `请求失败：${res.statusCode}`;
        reject(new Error(message));
      },
      fail(error) {
        reject(new Error(error.errMsg || "网络请求失败"));
      }
    });
  });
}

async function fetchDaily(date) {
  const path = date ? `/daily/${date}` : "/daily";
  const response = await request(path);
  return normalizeDailyReport(response);
}

async function fetchDailies(take) {
  const response = await request("/dailies", { take: take || 14 });
  return response.items || [];
}

async function fetchItems(params) {
  const response = await request("/items", {
    mode: "selected",
    take: CONFIG.defaultTake,
    ...(params || {})
  });
  return normalizeItemsResponse(response);
}

module.exports = {
  buildUrl,
  cleanData,
  fetchDaily,
  fetchDailies,
  fetchItems
};
