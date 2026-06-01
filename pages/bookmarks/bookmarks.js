const storage = require("../../utils/storage");
const { attachSavedStateToItems } = require("../../utils/format");

Page({
  data: {
    items: []
  },

  onShow() {
    this.loadFavorites();
  },

  loadFavorites() {
    const items = attachSavedStateToItems(storage.listFavorites(), storage.favoriteMap());
    this.setData({ items });
  },

  onToggleSave(event) {
    storage.toggleFavorite(event.detail.item);
    this.loadFavorites();
    wx.showToast({ title: "已移除", icon: "none" });
  },

  onCopyLink(event) {
    const item = event.detail.item;
    if (!item.sourceUrl) return;
    wx.setClipboardData({
      data: item.sourceUrl,
      success: () => wx.showToast({ title: "来源已复制", icon: "none" })
    });
  },

  copyFavorites() {
    if (!this.data.items.length) return;
    const lines = ["# AI 日报收藏", ""].concat(
      this.data.items.map((item, index) => {
        const source = item.sourceUrl ? `\n   来源：${item.sourceName} ${item.sourceUrl}` : "";
        return `${index + 1}. ${item.title}\n   ${item.summary || ""}${source}`;
      })
    );
    wx.setClipboardData({
      data: lines.join("\n\n"),
      success: () => wx.showToast({ title: "收藏已复制", icon: "none" })
    });
  }
});
