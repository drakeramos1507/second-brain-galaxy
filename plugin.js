/* ---------------- Obsidian plugin: Second Brain Galaxy ---------------- */
const obsidian = require('obsidian');
const { Plugin, ItemView, PluginSettingTab, Setting, TFile, Notice } = obsidian;

const VIEW_TYPE = 'second-brain-galaxy';
const ICON = 'sb-galaxy';
const ICON_SVG = '<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><circle cx="50" cy="50" r="13" fill="currentColor"/><ellipse cx="50" cy="50" rx="44" ry="15" transform="rotate(-18 50 50)"/><circle cx="82" cy="22" r="4" fill="currentColor" stroke="none"/><circle cx="16" cy="76" r="3" fill="currentColor" stroke="none"/></g>';
const DEFAULTS = { groupBy: 'folder', homeNote: '', showOrphans: true, autoRotate: true, quality: 'auto', bloom: 1, followActive: true, openIn: 'tab' };

class GalaxyView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.galaxy = null; }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'Second Brain'; }
  getIcon() { return ICON; }
  async onOpen() {
    const el = this.contentEl; el.empty(); el.addClass('sb-host');
    const s = this.plugin.settings;
    this.galaxy = new SecondBrain.Galaxy(el, {
      title: this.app.vault.getName(),
      subtitle: '',
      hint: obsidian.Platform.isMobile ? 'Tap a star to focus · double-tap to open the note' : 'Click a star to focus · double-click to open the note',
      font: 'var(--font-interface)',
      autoRotate: s.autoRotate, quality: s.quality, bloom: s.bloom,
      homeId: this.plugin.homePath(),
      onOpen: n => this.plugin.openNote(n.id),
      getPreview: n => this.plugin.preview(n.id),
    });
    this.refresh();
    const f = this.app.workspace.getActiveFile();
    if (f && s.followActive) setTimeout(() => this.galaxy && this.galaxy.focusId(f.path), 1800);
  }
  refresh() {
    if (!this.galaxy) return;
    this.galaxy.setOptions({ homeId: this.plugin.homePath() });
    const docs = this.plugin.collect();
    this.galaxy.setGraph(docs);
    this.galaxy.setOptions({ subtitle: docs.length + (docs.length === 1 ? ' note' : ' notes') });
  }
  applySettings() {
    if (!this.galaxy) return;
    const s = this.plugin.settings;
    this.galaxy.setOptions({ autoRotate: s.autoRotate, quality: s.quality, bloom: s.bloom });
  }
  onResize() { if (this.galaxy) this.galaxy.resize(); }
  async onClose() { if (this.galaxy) this.galaxy.destroy(); this.galaxy = null; }
}

class SecondBrainPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    SecondBrain.injectStyle();
    obsidian.addIcon(ICON, ICON_SVG);
    this.registerView(VIEW_TYPE, leaf => new GalaxyView(leaf, this));
    this.addRibbonIcon(ICON, 'Open Second Brain galaxy', () => this.activate());
    this.addCommand({ id: 'open', name: 'Open galaxy', callback: () => this.activate() });
    this.addCommand({
      id: 'reveal-active', name: 'Show current note in galaxy',
      checkCallback: checking => {
        const f = this.app.workspace.getActiveFile(); if (!f) return false;
        if (!checking) this.activate().then(v => v && v.galaxy && v.galaxy.focusId(f.path));
        return true;
      }
    });
    this.addSettingTab(new SecondBrainSettings(this.app, this));

    let timer = null;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => this.views().forEach(v => v.refresh()), 700); };
    this.register(() => clearTimeout(timer));
    this.registerEvent(this.app.metadataCache.on('resolved', schedule));
    this.registerEvent(this.app.vault.on('rename', schedule));
    this.registerEvent(this.app.vault.on('delete', schedule));
    this.registerEvent(this.app.workspace.on('file-open', f => {
      if (!f || !this.settings.followActive) return;
      this.views().forEach(v => { if (v.galaxy && (!v.galaxy.sel || v.galaxy.sel.id !== f.path)) v.galaxy.focusId(f.path); });
    }));
  }
  onunload() { SecondBrain.removeStyle(); }

  views() { return this.app.workspace.getLeavesOfType(VIEW_TYPE).map(l => l.view).filter(v => v instanceof GalaxyView); }
  async activate() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) { leaf = ws.getLeaf('tab'); await leaf.setViewState({ type: VIEW_TYPE, active: true }); }
    ws.revealLeaf(leaf);
    return leaf.view instanceof GalaxyView ? leaf.view : null;
  }
  homePath() {
    const h = (this.settings.homeNote || '').trim(); if (!h) return null;
    const f = this.app.metadataCache.getFirstLinkpathDest(h.replace(/\.md$/i, ''), '') || this.app.vault.getAbstractFileByPath(h);
    return f instanceof TFile ? f.path : null;
  }
  collect() {
    const files = this.app.vault.getMarkdownFiles();
    const known = new Set(files.map(f => f.path));
    const rl = this.app.metadataCache.resolvedLinks || {};
    const linked = new Set();
    for (const src of Object.keys(rl)) for (const dst of Object.keys(rl[src])) if (known.has(src) && known.has(dst) && src !== dst) { linked.add(src); linked.add(dst); }
    const home = this.homePath();
    const s = this.settings;
    return files.filter(f => s.showOrphans || linked.has(f.path) || f.path === home).map(f => {
      let cluster;
      if (s.groupBy === 'tag') {
        const c = this.app.metadataCache.getFileCache(f);
        const tags = c ? obsidian.getAllTags(c) : null;
        cluster = tags && tags.length ? tags[0].replace(/^#/, '').split('/')[0] : 'Untagged';
      } else {
        const parts = f.path.split('/'); cluster = parts.length > 1 ? parts[0] : 'Notes';
      }
      return { id: f.path, title: f.basename, cluster, links: Object.keys(rl[f.path] || {}).filter(p => known.has(p)) };
    });
  }
  async openNote(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) { new Notice('That note no longer exists.'); return; }
    await this.app.workspace.getLeaf(this.settings.openIn === 'tab' ? 'tab' : false).openFile(f);
  }
  async preview(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) return '';
    const raw = await this.app.vault.cachedRead(f);
    return raw.replace(/^---[\s\S]*?---/, '').replace(/!\[\[[^\]]*\]\]/g, '').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, a, b) => b || a)
      .replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 360);
  }
  async save() { await this.saveData(this.settings); }
}

class SecondBrainSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this; containerEl.empty();
    const p = this.plugin, s = p.settings;
    const rebuild = async () => { await p.save(); p.views().forEach(v => { if (v.galaxy) { v.galaxy.anchors = new Map(); v.galaxy.nodes = []; } v.refresh(); }); };
    const apply = async () => { await p.save(); p.views().forEach(v => v.applySettings()); };
    new Setting(containerEl).setName('Group notes by').setDesc('Each group becomes a cluster in the galaxy.')
      .addDropdown(d => d.addOption('folder', 'Top-level folder').addOption('tag', 'First tag').setValue(s.groupBy).onChange(async v => { s.groupBy = v; await rebuild(); }));
    new Setting(containerEl).setName('Home note').setDesc('This note sits at the black hole. Leave empty for none.')
      .addText(t => t.setPlaceholder('Home').setValue(s.homeNote).onChange(async v => { s.homeNote = v; await rebuild(); }));
    new Setting(containerEl).setName('Show unlinked notes')
      .addToggle(t => t.setValue(s.showOrphans).onChange(async v => { s.showOrphans = v; await rebuild(); }));
    new Setting(containerEl).setName('Fly to the note you open')
      .addToggle(t => t.setValue(s.followActive).onChange(async v => { s.followActive = v; await p.save(); }));
    new Setting(containerEl).setName('Open notes in')
      .addDropdown(d => d.addOption('tab', 'New tab').addOption('current', 'Current tab').setValue(s.openIn).onChange(async v => { s.openIn = v; await p.save(); }));
    new Setting(containerEl).setName('Slow orbit when idle')
      .addToggle(t => t.setValue(s.autoRotate).onChange(async v => { s.autoRotate = v; await apply(); }));
    new Setting(containerEl).setName('Render quality').setDesc('Auto lowers resolution only if the frame rate drops.')
      .addDropdown(d => d.addOption('auto', 'Auto').addOption('high', 'High').addOption('balanced', 'Balanced').addOption('low', 'Battery saver').setValue(s.quality).onChange(async v => { s.quality = v; await apply(); }));
    new Setting(containerEl).setName('Glow')
      .addSlider(sl => sl.setLimits(0, 2, .1).setValue(s.bloom).setDynamicTooltip().onChange(async v => { s.bloom = v; await apply(); }));
  }
}

module.exports = SecondBrainPlugin;
