// Формируем обычные элементы до запуска обработчиков проявки.
(() => {
  'use strict';
  const byId = new Map(DeskControls.map(field => [field.id, field]));
  const root = document.getElementById('section-right-controls');
  const nodes = root.querySelectorAll('template[data-desk-field]');
  const attributes = (element, data) => {
    for (const [key, value] of Object.entries(data)) {
      if (value === true) element.setAttribute(key, '');
      else if (value !== false) element.setAttribute(key, String(value));
    }
  };
  for (const node of nodes) {
    const item = byId.get(node.dataset.deskField);
    const {type, options = [], ...attrs} = item.element;
    const select = type === 'select';
    const field = document.createElement(select ? 'select' : 'input');
    if (!select) field.type = type;
    field.id = item.id;
    attributes(field, attrs);
    for (const {label, ...values} of options) {
      const option = document.createElement('option');
      attributes(option, values);
      option.textContent = label;
      field.append(option);
    }
    field.setAttribute('aria-label', item.label);
    field.setAttribute('aria-description', item.hint);
    node.replaceWith(field);
  }
})();
