Component({
  properties: {
    item: {
      type: Object,
      value: {}
    },
    compact: {
      type: Boolean,
      value: false
    },
    showCategory: {
      type: Boolean,
      value: true
    }
  },
  methods: {
    onToggleSave() {
      this.triggerEvent("toggle-save", { item: this.data.item });
    },
    onCopyLink() {
      this.triggerEvent("copy-link", { item: this.data.item });
    }
  }
});
