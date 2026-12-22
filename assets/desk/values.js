// Числовое поле работает в единицах, которые видит фотограф.
// Изменение применяется один раз, когда пользователь подтверждает ввод.
((desk) => {
  'use strict';

  const {resolve, root, by, q, element, button, shot, controls, fields, on, send} = desk;
  const related = new Map();
  const registrations = new WeakMap();
  const dialog = element('dialog', 'fd-modal fd-number-dialog', root);
  dialog.id = 'desk-value';
  dialog.setAttribute('aria-labelledby', 'fd-value-name');
  const bar = element('div', 'fd-modal-header', dialog);
  const heading = element('h2', '', bar);
  heading.id = 'fd-value-name';
  button(bar, 'close', 'Закрыть без изменений', () => dialog.close());
  const description = element('p', 'fd-description', dialog);
  description.id = 'fd-value-description';
  const form = element('form', 'fd-exact-form', dialog);
  form.noValidate = true;
  const numberRow = element('div', 'fd-numeric', form);
  const down = button(numberRow, 'minus', 'Уменьшить на шаг', () => bump(-1));
  const editor = element('input', 'fd-digit', numberRow);
  editor.type = 'text';
  editor.inputMode = 'decimal';
  editor.autocomplete = 'off';
  editor.spellcheck = false;
  editor.setAttribute('aria-labelledby', heading.id);
  editor.setAttribute('aria-describedby', 'fd-value-range fd-number-error');
  const up = button(numberRow, 'plus', 'Увеличить на шаг', () => bump(1));
  const line = element('div', 'fd-limits', form);
  line.id = 'fd-value-range';
  const left = element('span', '', line);
  const mid = element('span', '', line);
  const right = element('span', '', line);
  const complaint = element('p', 'fd-input-error', form);
  complaint.id = 'fd-number-error';
  complaint.setAttribute('role', 'status');
  const actions = element('div', 'fd-number-actions', form);
  const initial = button(actions, 'reset', 'Вернуть', () => display(original), true);
  const cancel = button(actions, '', 'Отмена', () => dialog.close(), true);
  const submit = button(actions, 'check', 'Применить', null, true, 'fd-primary');
  submit.type = 'submit';

  const more = element('div', 'fd-number-related', dialog);
  let open = null;
  let original;
  const precision = n => Number(n.toFixed(6));
  const format = n => String(precision(n)).replace('.', ',');
  function parsed() {
    const text = editor.value.trim().replace(',', '.').replace('−', '-');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return NaN;
    return Number(text);
  }

  function check(reject = false) {
    if (!open) return false;
    const n = parsed();
    const {min, max} = open;
    const valid = Number.isFinite(n) && n >= min && n <= max;
    down.disabled = valid && n <= min;
    up.disabled = valid && n >= max;
    editor.setAttribute('aria-invalid', String(!valid && reject));
    complaint.textContent = !valid && reject ? 'Введи число от ' + format(min) + ' до ' + format(max) : '';
    return valid;
  }

  function bump(sign) {
    if (!open) return;
    const value = check() ? parsed() : original;
    const {min, max, step} = open;
    display(desk.clamp(value + sign * step, min, max));
  }

  function display(value) {
    editor.value = format(value);
    check();
    editor.focus({preventScroll: true});
    editor.select();
  }

  function commit() {
    if (!open || !check(true)) return;
    const {node, divisor, step, min, max} = open;
    const rounded = desk.clamp(min + Math.round((parsed() - min) / step) * step, min, max);
    const next = precision(rounded * divisor);
    if (node.valueAsNumber !== next && !node.disabled) {
      // Обычные ползунки хранят снимок состояния в общем стеке, а HSL,
      // кромки и сила плёнки сами фиксируют начало и конец редактирования.
      if (node.id.startsWith('param') && !node.closest('.dr-controls')) {
        sliderGestureSnap = structuredClone(state);
      }
      node.value = next;
      node.dispatchEvent(new Event('input', {bubbles:true}));
      node.dispatchEvent(new Event('change', {bubbles:true}));
      if (node.id.startsWith('raw')) sliderGestureSnap = null;
    }
    dialog.close();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    commit();
  });
  editor.addEventListener('input', () => check());
  editor.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      bump((event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1));
    }
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => open = null);
  dialog.addEventListener('keydown', e => e.stopPropagation());

  function precise(item, node) {
    if (dialog.open || node.disabled) return;
    const divisor = item.divisor || 1;
    const min = precision(Number(node.min || 0) / divisor);
    const max = precision(Number(node.max || 100) / divisor);
    const step = precision((Number(node.step) || 1) / divisor);
    original = precision(node.valueAsNumber / divisor);
    open = {item, node, min, max, step, divisor};
    heading.textContent = item.label;
    description.textContent = item.hint;
    left.textContent = format(min);
    right.textContent = format(max);
    mid.textContent = 'Шаг ' + format(step);
    initial.title = 'Вернуть ' + format(original);
    more.replaceChildren();
    const links = item.related.map(id => fields.get(id)).filter(Boolean);
    more.hidden = links.length === 0;
    if (links.length) {
      element('span', 'fd-overline', more, 'Рядом');
      for (const entry of links) {
        const link = button(more, 'next', entry.label, () => {
          dialog.close();
          desk.gotoField(entry.id);
        }, true, 'fd-next-setting');
        link.title = entry.hint;
      }
    }
    dialog.showModal();
    display(original);
  }

  function connect(item, input) {
    if (!input) return;
    input.setAttribute('aria-label', item.label);
    input.setAttribute('aria-description', item.hint);
    registrations.set(input, item);
    if (input.type !== 'range') return;
    const unit = input.closest('.control-unit,.dr-unit,.stock-strength');
    if (!unit) return;
    const readout = q('.control-val,output', unit);
    const name = q('.control-head > span:first-child', unit);
    if (name && !name.classList.contains('control-val')) {
      name.title = item.hint;
      name.addEventListener('dblclick', () => precise(item, input));
    }
    if (+input.min < 0 && +input.max > 0) {
      input.dataset.bipolar = '';
      input.style.setProperty('--fd-origin', 100 * (-input.min) / (input.max - input.min) + '%');
    }
    if (!readout) return;
    related.set(input, readout);
    readout.setAttribute('role', 'button');
    readout.setAttribute('tabindex', '0');
    readout.setAttribute('aria-haspopup', 'dialog');
    readout.setAttribute('aria-label', 'Ввести значение · ' + item.label);
    readout.title = 'Точный ввод · ' + item.hint;
    readout.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      precise(item, input);
    });
    readout.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        precise(item, input);
      }
    });
    input.addEventListener('input', () => {
      const value = readout.textContent.trim();
      if (value) input.setAttribute('aria-valuetext', value);
    });
  }

  for (const item of fields.values()) connect(item, resolve(item));
  const filmAmount = q('#stock-tools input[type=range]');
  if (filmAmount) {
    connect({
      label: 'Сила плёнки',
      hint: '100% соответствует рецепту. Сравни слабый эффект с полной силой.',
      related: ['paramGrain','paramContrast','paramSat']
    }, filmAmount);
  }

  const liveName = element('span', '', shot);
  const liveValue = element('b', '', shot);
  let timer;
  let current;
  let frame = 0;
  function clear() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    current?.closest('.control-unit,.dr-unit')?.classList.remove('fd-live');
    current = null;
    shot.hidden = true;
  }

  function paint() {
    frame = 0;
    if (!current) return;
    const item = registrations.get(current);
    liveName.textContent = item.label;
    liveValue.textContent = related.get(current)?.textContent || current.value;
    shot.hidden = false;
  }

  // Положение холста не меняется во время жеста. Число появляется поверх
  // фотографии, поэтому на телефоне его не закрывает палец.
  root.addEventListener('input', e => {
    const input = e.target;
    if (!e.isTrusted || input.type !== 'range' || !registrations.has(input)) return;
    if (current && current !== input) clear();
    current = input;
    input.closest('.control-unit,.dr-unit')?.classList.add('fd-live');
    clearTimeout(timer);
    if (!frame) frame = requestAnimationFrame(paint);
    timer = setTimeout(clear, 1300);
  });
  root.addEventListener('change', e => {
    if (!current || e.target !== current) return;
    clearTimeout(timer);
    timer = setTimeout(clear, 470);
  });
  on('tool', clear);
  on('file', clear);
  window.addEventListener('blur', clear);

  for (const tool of desk.tools.values()) {
    if (!tool.node) continue;
    const title = q('.panel-title', tool.node);
    const names = {
      raw:'Проявка RAW',
      hsl:'Выборочный цвет',
      light:'Световые фильтры',
      print:'Экспериментальная печать',
      experiment:'Методы обработки',
      tone:'Экспозиция и контраст',
      curve:'Тоновая кривая',
      falloff:'Равномерность света',
      filters:'Баланс цвета',
      rgb:'Отклик RGB',
      lut:'Таблица цвета',
      lens:'Оптика и детализация',
      vignette:'Объектив и виньетка',
      grain:'Зерно плёнки',
      damage:'Следы на плёнке',
      age:'Хранение',
      developer:'Проявитель',
      emulsion:'Эмуляция плёнки',
      push:'Push / Pull',
      halo:'Цветной ореол',
      bloom:'Рассеянный свет',
      paper:'Бумага и печать',
      passport:'Оформление кадра',
      crop:'Кадрирование и поворот'
    };
    if (title) {
      title.textContent = names[tool.id] || tool.label;
      title.title = tool.description;
    }
  }
  const labels = ['Красный','Зелёный','Синий'];
  desk.all('.channel-col-label').forEach((label,i) => {
    if (i < labels.length) label.textContent = labels[i] + ' · ' + label.textContent;
  });
})(PhotoDesk);
