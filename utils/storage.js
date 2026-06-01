const FAVORITES_KEY = "ai_daily_favorites_v1";
const RECENT_QUERIES_KEY = "ai_daily_recent_queries_v1";

function safeGet(key, fallback) {
  try {
    return wx.getStorageSync(key) || fallback;
  } catch (error) {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (error) {
    // Storage failures should not block reading news.
  }
}

function listFavorites() {
  return safeGet(FAVORITES_KEY, []);
}

function favoriteMap() {
  return listFavorites().reduce((memo, item) => {
    memo[item.id] = item;
    return memo;
  }, {});
}

function isFavorite(id) {
  return Boolean(favoriteMap()[id]);
}

function toggleFavorite(item) {
  const list = listFavorites();
  const index = list.findIndex((entry) => entry.id === item.id);
  if (index >= 0) {
    list.splice(index, 1);
    safeSet(FAVORITES_KEY, list);
    return { saved: false, favorites: list };
  }
  const savedItem = {
    ...item,
    savedAt: new Date().toISOString()
  };
  list.unshift(savedItem);
  safeSet(FAVORITES_KEY, list.slice(0, 200));
  return { saved: true, favorites: listFavorites() };
}

function removeFavorite(id) {
  const list = listFavorites().filter((item) => item.id !== id);
  safeSet(FAVORITES_KEY, list);
  return list;
}

function clearFavorites() {
  safeSet(FAVORITES_KEY, []);
}

function listRecentQueries() {
  return safeGet(RECENT_QUERIES_KEY, []);
}

function saveRecentQuery(query) {
  const value = String(query || "").trim();
  if (!value) return listRecentQueries();
  const list = listRecentQueries().filter((item) => item !== value);
  list.unshift(value);
  safeSet(RECENT_QUERIES_KEY, list.slice(0, 8));
  return listRecentQueries();
}

function clearRecentQueries() {
  safeSet(RECENT_QUERIES_KEY, []);
}

module.exports = {
  clearFavorites,
  clearRecentQueries,
  favoriteMap,
  isFavorite,
  listFavorites,
  listRecentQueries,
  removeFavorite,
  saveRecentQuery,
  toggleFavorite
};
