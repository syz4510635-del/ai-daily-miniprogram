const api = require("../../utils/api");
const CONFIG = require("../../utils/config");
const storage = require("../../utils/storage");

Page({
  data: {
    apiBaseUrl: CONFIG.apiBaseUrl,
    sourceHome: CONFIG.sourceHome,
    status: "未检测",
    checking: false,
    favoriteCount: 0,
    recentCount: 0
  },

  onShow() {
    this.refreshCounts();
  },

  refreshCounts() {
    this.setData({
      favoriteCount: storage.listFavorites().length,
      recentCount: storage.listRecentQueries().length
    });
  },

  async checkApi() {
    this.setData({ checking: true, status: "检测中" });
    try {
      const dailies = await api.fetchDailies(1);
      this.setData({
        checking: false,
        status: dailies.length ? `可用，最新日报 ${dailies[0].date || ""}` : "可用，暂无归档"
      });
    } catch (error) {
      this.setData({
        checking: false,
        status: error.message || "检测失败"
      });
    }
  },

  copyApiBase() {
    wx.setClipboardData({
      data: CONFIG.apiBaseUrl,
      success: () => wx.showToast({ title: "API 地址已复制", icon: "none" })
    });
  },

  copySourceHome() {
    wx.setClipboardData({
      data: CONFIG.sourceHome,
      success: () => wx.showToast({ title: "官网地址已复制", icon: "none" })
    });
  },

  clearLocalData() {
    wx.showModal({
      title: "清空本地数据",
      content: "将删除本机收藏和搜索记录，不影响线上数据。",
      confirmText: "清空",
      confirmColor: "#a2332d",
      success: (res) => {
        if (!res.confirm) return;
        storage.clearFavorites();
        storage.clearRecentQueries();
        this.refreshCounts();
        wx.showToast({ title: "本地数据已清空", icon: "none" });
      }
    });
  }
});
