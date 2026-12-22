// Мобильная правка образует один шаг в истории. Изменения накапливаются
// на обычном состоянии редактора, кадр и буферы просмотра не копируются.
window.TouchPreview = (() => {
  'use strict';
  let before = null;
  const rawKeys = ['rawEv','rawWb','rawHighlight','rawQuality','rawDenoise','rawRes'];
  const snapshot = () => JSON.parse(JSON.stringify(state));
  const field = id => document.getElementById(id);

  function begin() {
    if (before) return;
    closeTextEditSession();
    before = {
      settings: snapshot(),
      custom: activeCustomPresetId,
      raw: rawFile ? rawKeys.map(id => field(id).value) : null
    };
    before.settings.renderPending = false;
  }

  function restoreRaw(values) {
    if (!rawFile || !values) return;
    if (rawKeys.every((id,i) => field(id).value === values[i])) return;
    rawKeys.forEach((id,i) => { field(id).value = values[i]; });
    field('rawEvVal').textContent = Number(values[0]).toFixed(1);
    scheduleRaw();
  }

  function finish(apply) {
    if (!before) return;
    const saved = before;
    closeTextEditSession();
    sliderGestureSnap = null;
    before = null;
    const now = snapshot();
    now.renderPending = false;
    // Фильтр списка не влияет на фотографию.
    saved.settings.activeFilter = now.activeFilter;
    const changed = !snapshotsEqual(saved.settings, now);
    if (apply) {
      if (changed) pushHistoryEntry(saved.settings);
    } else {
      restoreRaw(saved.raw);
      if (changed || saved.custom !== activeCustomPresetId) {
        state = saved.settings;
        withControlWritesSuppressed(restoreStateToUI);
        activeCustomPresetId = saved.custom;
        if (saved.custom) renderPresetsList();
        window.FilmShelf?.sync();
        window.syncExperiment?.();
        if (sourceImg) {
          preparePreviewBuffer();
          requestRender();
        }
      }
    }
    updateUndoRedoButtons();
    saveToLocalStorage();
  }

  return {begin, finish, get pending() { return !!before; }};
})();
