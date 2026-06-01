const api = require("../../utils/api");
const storage = require("../../utils/storage");
const {
  CATEGORY_OPTIONS,
  attachSavedStateToItems
} = require("../../utils/format");

const SUGGESTIONS = ["OpenAI", "Claude", "Sora", "Agent", "RAG", "Gemini", "GitHub", "DeepSeek"];

Page({
  data: {
    query: "",
    loading: false,
    searched: false,
    error: "",
    items: [],
    suggestions: SUGGESTIONS,
    recentQueries: [],
    categories: CATEGORY_OPTIONS,
    activeCategory: ""
  },

  onLoad() {
    this.setData({ recentQueries: storage.listRecentQueries() });
  },

  onShow() {
    this.refreshSavedState();
    this.setData({ recentQueries: storage.listRecentQueries() });
  },

  onInput(event) {
    this.setData({ query: event.detail.value });
  },

  useSuggestion(event) {
    this.setData({ query: event.currentTarget.dataset.value || "" }, () => this.search());
  },

  changeCategory(event) {
    this.setData({ activeCategory: event.currentTarget.dataset.value || "" }, () => {
      if (this.data.query.trim().length >= 2) this.search();
    });
  },

  clearQuery() {
    this.setData({ query: "", searched: false, items: [], error: "" });
  },

  async search() {
    const query = this.data.query.trim();
    if (query.length < 2) {
      wx.showToast({ title: "至少输入 2 个字符", icon: "none" });
      return;
    }
    this.setData({ loading: true, searched: true, error: "" });
    try {
      const response = await api.fetchItems({
        q: query,
        mode: "selected",
        category: this.data.activeCategory || undefined,
        take: 50
      });
      storage.saveRecentQuery(query);
      this.setData({
        loading: false,
        items: attachSavedStateToItems(response.items, storage.favoriteMap()),
        recentQueries: storage.listRecentQueries()
      });
    } catch (error) {
      this.setData({ loading: false, error: error.message || "搜索失败" });
    }
  },

  refreshSavedState() {
    if (!this.data.items.length) return;
    this.setData({ items: attachSavedStateToItems(this.data.items, storage.favoriteMap()) });
  },

  onToggleSave(event) {
    const result = storage.toggleFavorite(event.detail.item);
    this.refreshSavedState();
    wx.showToast({ title: result.saved ? "已收藏" : "已取消", icon: "none" });
  },

  onCopyLink(event) {
    const item = event.detail.item;
    if (!item.sourceUrl) return;
    wx.setClipboardData({
      data: item.sourceUrl,
      success: () => wx.showToast({ title: "来源已复制", icon: "none" })
    });
  }
});
