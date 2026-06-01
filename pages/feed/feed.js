const api = require("../../utils/api");
const storage = require("../../utils/storage");
const {
  CATEGORY_OPTIONS,
  attachSavedStateToItems,
  isoSince
} = require("../../utils/format");

const WINDOW_OPTIONS = [
  { value: "24h", label: "24 小时", hours: 24 },
  { value: "3d", label: "3 天", hours: 72 },
  { value: "7d", label: "7 天", hours: 168 }
];

const MODE_OPTIONS = [
  { value: "selected", label: "精选" },
  { value: "all", label: "全量" }
];

Page({
  data: {
    loading: true,
    loadingMore: false,
    error: "",
    categories: CATEGORY_OPTIONS,
    windows: WINDOW_OPTIONS,
    modes: MODE_OPTIONS,
    activeCategory: "",
    activeWindow: "24h",
    mode: "selected",
    items: [],
    hasNext: false,
    nextCursor: ""
  },

  onLoad() {
    this.loadItems();
  },

  onShow() {
    this.refreshSavedState();
  },

  onPullDownRefresh() {
    this.loadItems().finally(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    this.loadMore();
  },

  currentWindow() {
    return WINDOW_OPTIONS.find((item) => item.value === this.data.activeWindow) || WINDOW_OPTIONS[0];
  },

  buildParams(extra) {
    const windowOption = this.currentWindow();
    return {
      mode: this.data.mode,
      take: 30,
      since: isoSince(windowOption.hours),
      category: this.data.activeCategory || undefined,
      ...(extra || {})
    };
  },

  async loadItems() {
    this.setData({ loading: true, error: "", nextCursor: "", hasNext: false });
    try {
      const response = await api.fetchItems(this.buildParams());
      this.setData({
        loading: false,
        items: attachSavedStateToItems(response.items, storage.favoriteMap()),
        hasNext: response.hasNext,
        nextCursor: response.nextCursor
      });
    } catch (error) {
      this.setData({ loading: false, error: error.message || "精选加载失败" });
    }
  },

  async loadMore() {
    if (!this.data.hasNext || this.data.loadingMore || !this.data.nextCursor) return;
    this.setData({ loadingMore: true });
    try {
      const response = await api.fetchItems(this.buildParams({ cursor: this.data.nextCursor }));
      const nextItems = attachSavedStateToItems(response.items, storage.favoriteMap());
      this.setData({
        loadingMore: false,
        items: this.data.items.concat(nextItems),
        hasNext: response.hasNext,
        nextCursor: response.nextCursor
      });
    } catch (error) {
      this.setData({ loadingMore: false });
      wx.showToast({ title: error.message || "加载更多失败", icon: "none" });
    }
  },

  changeCategory(event) {
    this.setData({ activeCategory: event.currentTarget.dataset.value || "" }, () => this.loadItems());
  },

  changeWindow(event) {
    this.setData({ activeWindow: event.currentTarget.dataset.value || "24h" }, () => this.loadItems());
  },

  changeMode(event) {
    this.setData({ mode: event.currentTarget.dataset.value || "selected" }, () => this.loadItems());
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
