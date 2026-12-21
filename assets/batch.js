/* СВЕМА LAB :: пакетная обработка
 *
 * Берёт ТЕКУЩИЕ настройки редактора (плёнка, зерно, рамка, штамп и т.д.) и прогоняет через них
 * пачку фото: каждое проходит тот же путь, что и обычный экспорт (preparePreviewBuffer →
 * renderFilmPipeline → encodeCanvas), результаты складываются в один ZIP.
 *
 * Модуль подключается ПОСЛЕ app.js и пользуется его глобальными функциями/переменными
 * (sourceImg, state, preparePreviewBuffer, renderFilmPipeline, encodeCanvas, exportPrefs, …).
 * Фото обрабатываются строго по одному — память на телефоне не раздувается — и кадр, который
 * был открыт в редакторе до запуска, после пакета возвращается на место.
 *
 * Кадрирование и поворот — свойства конкретного фото, поэтому в пакете не применяются.
 */
(function () {
  'use strict';

  // ───────────────────────────── ZIP (без сжатия) ─────────────────────────────
  // JPEG/PNG и так сжаты, так что режим «store» ничего не теряет и обходится без библиотек
  // (работает офлайн, как всё остальное приложение).
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function createZip() {
    const enc = new TextEncoder();
    const entries = [];
    return {
      // blob остаётся блобом (не копируется в память целиком) — читаем его только ради CRC.
      async add(name, blob) {
        const crc = crc32(new Uint8Array(await blob.arrayBuffer()));
        entries.push({ name: enc.encode(name), blob, crc, size: blob.size });
      },
      get count() { return entries.length; },
      build() {
        const d = new Date();
        const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
        const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
        const parts = [];
        const central = [];
        let offset = 0;
        for (const e of entries) {
          const lh = new DataView(new ArrayBuffer(30));
          lh.setUint32(0, 0x04034b50, true);
          lh.setUint16(4, 20, true);
          lh.setUint16(6, 0x0800, true);          // имена в UTF-8 (кириллица)
          lh.setUint16(8, 0, true);               // без сжатия
          lh.setUint16(10, dosTime, true);
          lh.setUint16(12, dosDate, true);
          lh.setUint32(14, e.crc, true);
          lh.setUint32(18, e.size, true);
          lh.setUint32(22, e.size, true);
          lh.setUint16(26, e.name.length, true);
          lh.setUint16(28, 0, true);
          parts.push(lh.buffer, e.name, e.blob);

          const ch = new DataView(new ArrayBuffer(46));
          ch.setUint32(0, 0x02014b50, true);
          ch.setUint16(4, 20, true);
          ch.setUint16(6, 20, true);
          ch.setUint16(8, 0x0800, true);
          ch.setUint16(10, 0, true);
          ch.setUint16(12, dosTime, true);
          ch.setUint16(14, dosDate, true);
          ch.setUint32(16, e.crc, true);
          ch.setUint32(20, e.size, true);
          ch.setUint32(24, e.size, true);
          ch.setUint16(28, e.name.length, true);
          ch.setUint32(42, offset, true);
          central.push(ch.buffer, e.name);

          offset += 30 + e.name.length + e.size;
        }
        const cdSize = central.reduce((s, p) => s + (p.byteLength !== undefined ? p.byteLength : p.length), 0);
        const eocd = new DataView(new ArrayBuffer(22));
        eocd.setUint32(0, 0x06054b50, true);
        eocd.setUint16(8, entries.length, true);
        eocd.setUint16(10, entries.length, true);
        eocd.setUint32(12, cdSize, true);
        eocd.setUint32(16, offset, true);
        return new Blob([...parts, ...central, eocd.buffer], { type: 'application/zip' });
      }
    };
  }

  // ───────────────────────────── вспомогательное ─────────────────────────────
  const isRaw = (f) => !!(window.SvemaRaw && SvemaRaw.isRawFile(f));
  const isImage = (f) => (f.type && f.type.startsWith('image/')) || isRaw(f) || /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i.test(f.name);
  const fmtMb = (b) => (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' МБ';
  const safeName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Декодирование одного файла БЕЗ побочных эффектов обычной загрузки: loadFileAsImage открывает
  // панель RAW, запоминает rawFile и ставит отложенную «доработку полного разрешения», которая
  // посреди пакета подменила бы sourceImg.
  async function decode(file) {
    if (isRaw(file)) {
      const st = readRawSettings();
      const mobile = window.matchMedia('(max-width: 900px)').matches;
      st.res = mobile ? 'half' : st.res==='auto'?'full':st.res; // на телефоне 16-бит полный кадр роняет вкладку
      try {
        const r = await SvemaRaw.develop(file, st);
        return { img: r.canvas, release() {} };
      } catch (e) {
        console.warn('Пакет: RAW не проявился, беру встроенный просмотр', e);
        const p = await SvemaRaw.extractPreview(file);
        if (p && p.img) return { img: p.img, release() {} };
        throw new Error('RAW не открылся');
      }
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('не удалось открыть как изображение'));
        im.src = url;
      });
      return { img, release() { URL.revokeObjectURL(url); } };
    } catch (e) { URL.revokeObjectURL(url); throw e; }
  }

  // ───────────────────────────── интерфейс ─────────────────────────────
  let overlay = null, files = [], running = false, stopFlag = false;
  const $ = (sel) => overlay.querySelector(sel);

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'save-preset-overlay batch-overlay';
    overlay.id = 'batchOverlay';
    overlay.innerHTML = `
      <div class="save-preset-card export-dialog batch-dialog">
        <div class="save-preset-title">Пакетная обработка</div>
        <p class="save-preset-hint">Ко всем фото применяются текущие настройки редактора: плёнка, зерно, рамка, штамп. Кадрирование и поворот в пакете не применяются, а рамка из окна кадрирования (если задана) ложится на все фото. Готовое складывается в один ZIP.</p>

        <div class="control-unit batch-sources">
          <button type="button" class="btn batch-pick" id="batchPick">${usePhotoGallery ? 'Из галереи' : 'Выбрать фото…'}</button>
          <button type="button" class="btn" id="batchPickRaw" ${usePhotoGallery ? '' : 'hidden'}>RAW</button>
          <input type="file" id="batchInput" multiple accept="image/*" hidden>
          <input type="file" id="batchRawInput" multiple hidden>
        </div>

        <div class="batch-list" id="batchList" hidden></div>
        <div class="batch-summary" id="batchSummary"></div>

        <div class="batch-settings" id="batchSettings">
          <div class="control-unit">
            <div class="control-head"><span>Формат</span></div>
            <div class="exp-seg" id="batchFormat" role="group" aria-label="Формат">
              <button type="button" class="exp-opt" data-v="png">PNG</button>
              <button type="button" class="exp-opt" data-v="jpeg">JPEG</button>
              <button type="button" class="exp-opt" data-v="tiff">TIFF</button><button class="exp-opt" data-v="webp">WebP</button>
            </div>
          </div>
          <div class="control-unit" id="batchQualityBox">
            <div class="control-head"><span>Качество JPEG</span><span class="control-val" id="batchQualityVal">92</span></div>
            <input type="range" id="batchQuality" min="60" max="100" step="1" value="92">
          </div>
          <div class="control-unit">
            <div class="control-head"><span>Размер (по длинной стороне)</span></div>
            <select id="batchSize" class="select-input">
              <option value="0">Исходный размер</option>
              <option value="3000">3000 px</option>
              <option value="2048">2048 px</option>
              <option value="1600">1600 px</option>
              <option value="1080">1080 px</option>
            </select>
          </div>
        </div>

        <div class="batch-progress" id="batchProgress" hidden>
          <div class="batch-progress-text" id="batchProgressText"></div>
          <div class="batch-track"><div class="batch-fill" id="batchFill"></div></div>
        </div>

        <div class="save-preset-actions">
          <button class="btn" id="batchCancel">Закрыть</button>
          <button class="btn btn-primary" id="batchRun" disabled>Обработать</button>
        </div>
      </div>`;
    (document.getElementById('editorPage') || document.body).appendChild(overlay);

    for (const [button, input, source] of [
      ['#batchPick', '#batchInput', 'fileUploader'],
      ['#batchPickRaw', '#batchRawInput', 'rawFileUploader']
    ]) {
      const picker = $(input);
      picker.accept = document.getElementById(source).accept;
      $(button).addEventListener('click', () => picker.click());
      picker.addEventListener('change', () => {
        if (!running) addFiles(Array.from(picker.files || []));
        picker.value = '';
      });
    }
    $('#batchCancel').addEventListener('click', () => { if (running) stopFlag = true; else close(); });
    $('#batchRun').addEventListener('click', run);
    overlay.addEventListener('click', (e) => { if (e.target === overlay && !running) close(); });
    overlay.addEventListener('dragover', (e) => { e.preventDefault(); });
    overlay.addEventListener('drop', (e) => {
      e.preventDefault();
      if (running) return;
      addFiles(Array.from((e.dataTransfer && e.dataTransfer.files) || []));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('visible') && !running) close();
    });

    $('#batchFormat').addEventListener('click', (e) => {
      const b = e.target.closest('.exp-opt');
      if (!b) return;
      exportPrefs.format = b.dataset.v; saveExportPrefs(); syncSettings();
    });
    $('#batchQuality').addEventListener('input', (e) => {
      exportPrefs.quality = parseInt(e.target.value, 10); saveExportPrefs(); syncSettings();
    });
    $('#batchSize').addEventListener('change', (e) => {
      exportPrefs.size = parseInt(e.target.value, 10); saveExportPrefs();
    });
  }

  // Формат/качество/размер общие с обычным экспортом (exportPrefs) — один раз выставил, везде то же.
  function syncSettings() {
    if(exportPrefs.format==='master')exportPrefs.format='tiff';
    overlay.querySelectorAll('#batchFormat .exp-opt').forEach((b) => b.classList.toggle('on', b.dataset.v === exportPrefs.format));
    $('#batchQualityBox').hidden = !['jpeg','webp'].includes(exportPrefs.format);
    $('#batchQuality').value = exportPrefs.quality;
    $('#batchQualityVal').textContent = exportPrefs.quality;
    $('#batchSize').value = String(exportPrefs.size);
  }

  function addFiles(list) {
    const known = new Set(files.map((f) => f.name + '|' + f.size + '|' + f.lastModified));
    let skipped = 0;
    for (const f of list) {
      if (!isImage(f)) { skipped++; continue; }
      const key = f.name + '|' + f.size + '|' + f.lastModified;
      if (known.has(key)) continue;
      known.add(key);
      files.push(f);
    }
    if (skipped && typeof showToast === 'function') showToast('Пропущено не-изображений: ' + skipped, 2500);
    renderList();
  }

  function renderList() {
    const list = $('#batchList');
    list.hidden = files.length === 0;
    list.innerHTML = '';
    files.forEach((f, i) => {
      const row = document.createElement('div');
      row.className = 'batch-row';
      row.dataset.i = i;
      row.innerHTML = '<span class="batch-name"></span><span class="batch-size"></span><span class="batch-state"></span>';
      row.querySelector('.batch-name').textContent = f.name;
      row.querySelector('.batch-size').textContent = fmtMb(f.size);
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'batch-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Убрать');
      x.addEventListener('click', () => { if (running) return; files.splice(i, 1); renderList(); });
      row.appendChild(x);
      list.appendChild(row);
    });
    const total = files.reduce((s, f) => s + f.size, 0);
    $('#batchSummary').textContent = files.length ? (files.length + ' фото · ' + fmtMb(total)) : '';
    $('#batchRun').disabled = running || files.length === 0;
  }

  function setRowState(i, text, cls) {
    const row = $('#batchList').children[i];
    if (!row) return;
    const st = row.querySelector('.batch-state');
    st.textContent = text; st.className = 'batch-state ' + (cls || '');
    if (cls === 'now') row.scrollIntoView({ block: 'nearest' });
  }

  function setBusy(on) {
    running = on;
    $('#batchSettings').hidden = on;
    $('#batchPick').disabled = $('#batchPickRaw').disabled = on;
    $('#batchProgress').hidden = !on;
    $('#batchRun').disabled = on || files.length === 0;
    $('#batchCancel').textContent = on ? 'Остановить' : 'Закрыть';
    overlay.querySelectorAll('.batch-x').forEach((b) => { b.hidden = on; });
  }

  function open() {
    if (!overlay) build();
    syncSettings();
    renderList();
    overlay.classList.add('visible');
  }
  function close() { if (overlay) overlay.classList.remove('visible'); }

  // ───────────────────────────── основной цикл ─────────────────────────────
  async function run() {
    if (running || !files.length) return;
    const fmt = EXPORT_FORMATS[exportPrefs.format] ? exportPrefs.format : 'png';
    const quality = exportPrefs.quality;
    const maxDim = exportPrefs.size > 0 ? exportPrefs.size : Infinity;
    const ext = EXPORT_FORMATS[fmt].ext;
    const queue = files.slice();
    const presetTag = safeName(state.preset || 'svema');

    // Что было открыто в редакторе — вернуть после пакета.
    const saved = { strokes:state.xStrokes,seed:state.defectSeed, src: sourceImg, crop: state.cropRect, rot: state.rotation };

    stopFlag = false;
    Studio.batch(true);setBusy(true);
    overlay.querySelectorAll('.batch-state').forEach((s) => { s.textContent = ''; s.className = 'batch-state'; });

    const zip = createZip();
    const used = new Set();
    let ok = 0, failed = 0;
    const errors = [];

    for (let i = 0; i < queue.length; i++) {
      if (stopFlag) break;
      const f = queue[i];
      $('#batchProgressText').textContent = (i + 1) + ' / ' + queue.length + ' — ' + f.name;
      $('#batchFill').style.width = (i / queue.length * 100) + '%';
      setRowState(i, '…', 'now');
      await nextPaint(); // дать браузеру отрисовать прогресс до тяжёлого синхронного рендера

      let dec = null;
      try {
        dec = await decode(f);
        if(!state.defectLock) state.defectSeed=newMarks();
          sourceImg = dec.img;
        state.xStrokes=[];state.cropRect = null;
        state.rotation = 0;
        // renderPending=true — preparePreviewBuffer не ставит лишний rAF-рендер (мы рендерим сами).
        state.renderPending = true;
        preparePreviewBuffer(maxDim);
        await Studio.frames(state.frame);
        renderFilmPipeline();
        const blob = await encodeCanvas(fmt, quality);
        if (!blob) throw new Error('кодирование не удалось');

        let base = safeName(f.name.replace(/\.[^.]+$/, '')) || 'photo';
        let name = base + '_svema-' + presetTag + '.' + ext, n = 2;
        while (used.has(name.toLowerCase())) name = base + '_svema-' + presetTag + '_' + (n++) + '.' + ext;
        used.add(name.toLowerCase());
        await zip.add(name, blob);
        ok++;
        setRowState(i, '✓', 'ok');
      } catch (e) {
        failed++;
        errors.push(f.name + ': ' + ((e && e.message) || e));
        console.warn('Пакет: ошибка на', f.name, e);
        setRowState(i, '✕', 'fail');
      } finally {
        if (dec) dec.release();
      }
      await wait(0); // отдать поток: GC и UI
    }

    Studio.batch(false);
    // Вернуть редактор в состояние до пакета.
    state.renderPending = false;
    if (saved.src) {
      sourceImg = saved.src;
      state.xStrokes=saved.strokes;state.defectSeed=saved.seed;state.cropRect = saved.crop;
      state.rotation = saved.rot;
      preparePreviewBuffer();
    }

    $('#batchFill').style.width = '100%';
    const stopped = stopFlag;
    setBusy(false);

    if (zip.count) {
      const blob = zip.build();
      const zname = 'SvemaLab_' + presetTag + '_' + zip.count + 'ph_' + Date.now() + '.zip';
      triggerDownload(blob, zname);
      const msg = 'Готово: ' + ok + ' фото (' + fmtMb(blob.size) + ')' + (failed ? ', ошибок: ' + failed : '') + (stopped ? ' — остановлено' : '');
      if (typeof showToast === 'function') showToast(msg, 5000);
    } else if (typeof showToast === 'function') {
      showToast(stopped ? 'Остановлено, ни одного кадра не готово' : 'Не удалось обработать ни одного фото', 4000);
    }
    if (errors.length) LabUI.notice('Не обработано:\n\n' + errors.slice(0, 8).join('\n') + (errors.length > 8 ? '\n… и ещё ' + (errors.length - 8) : ''));
  }

  window.SvemaBatch = { open, _zip: createZip, _crc32: crc32 };

  // Две точки входа: кнопка в шапке (десктоп) и пункт меню «⋯» (телефон — шапка там и так впритык).
  ['btnBatch', 'btnBatchMenu'].forEach((id) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', open);
  });
})();
