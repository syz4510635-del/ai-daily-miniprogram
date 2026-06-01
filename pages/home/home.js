const api = require("../../utils/api");
const storage = require("../../utils/storage");
const {
  CATEGORY_OPTIONS,
  attachSavedStateToSections,
  buildDailyMarkdown
} = require("../../utils/format");

Page({
  data: {
    loading: true,
    error: "",
    categories: CATEGORY_OPTIONS,
    activeCategory: "",
    report: null,
    sections: [],
    visibleSections: [],
    totalCount: 0
  },

  onLoad() {
    this.loadDaily();
  },

  onShow() {
    this.refreshSavedState();
  },

  onPullDownRefresh() {
    this.loadDaily(true).finally(() => wx.stopPullDownRefresh());
  },

  async loadDaily(silent) {
    if (!silent) {
      this.setData({ loading: true, error: "" });
    }
    try {
      const report = await api.fetchDaily();
      const sections = attachSavedStateToSections(report.sections, storage.favoriteMap());
      this.setData({
        loading: false,
        error: "",
        report,
        sections,
        totalCount: report.totalCount
      }, () => this.applyCategoryFilter());
    } catch (error) {
      this.setData({
        loading: false,
        error: error.message || "日报加载失败"
      });
    }
  },

  applyCategoryFilter() {
    const { activeCategory, sections } = this.data;
    const visibleSections = activeCategory
      ? sections.filter((section) => section.category === activeCategory)
      : sections;
    this.setData({ visibleSections });
  },

  changeCategory(event) {
    this.setData({ activeCategory: event.currentTarget.dataset.value || "" }, () => this.applyCategoryFilter());
  },

  refreshSavedState() {
    if (!this.data.sections.length) return;
    const sections = attachSavedStateToSections(this.data.sections, storage.favoriteMap());
    this.setData({ sections }, () => this.applyCategoryFilter());
  },

  onToggleSave(event) {
    const result = storage.toggleFavorite(event.detail.item);
    this.refreshSavedState();
    wx.showToast({
      title: result.saved ? "已收藏" : "已取消",
      icon: "none"
    });
  },

  onCopyLink(event) {
    const item = event.detail.item;
    if (!item.sourceUrl) return;
    wx.setClipboardData({
      data: item.sourceUrl,
      success: () => wx.showToast({ title: "来源已复制", icon: "none" })
    });
  },

  copyDaily() {
    if (!this.data.report) return;
    const report = {
      ...this.data.report,
      sections: this.data.sections
    };
    wx.setClipboardData({
      data: buildDailyMarkdown(report),
      success: () => wx.showToast({ title: "日报已复制", icon: "none" })
    });
  }
});
