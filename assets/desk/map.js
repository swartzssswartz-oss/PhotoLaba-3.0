// Рабочие разделы. Вложенные вкладки принадлежат модулям обработки.
const DeskGroups = [
  {
    "id": "films",
    "short": "Плёнки",
    "label": "Каталог",
    "icon": "film",
    "keywords": [
      "Свема",
      "плёнка",
      "плёночный",
      "рецепты",
      "пресеты",
      "профиль",
      "избранное",
      "недавние"
    ]
  },
  {
    "id": "exposure",
    "short": "Свет",
    "label": "Свет и тон",
    "icon": "sun",
    "keywords": [
      "базовые",
      "яркость",
      "динамический диапазон",
      "кривые",
      "экспозиция"
    ]
  },
  {
    "id": "color",
    "short": "Цвет",
    "label": "Цвет",
    "icon": "color",
    "keywords": [
      "температура",
      "насыщенность",
      "баланс белого",
      "hsl",
      "тона",
      "оттенок"
    ]
  },
  {
    "id": "optical",
    "short": "Оптика",
    "label": "Оптика",
    "icon": "lens",
    "keywords": [
      "резкость",
      "коррекция",
      "геометрия",
      "объектив",
      "фокус"
    ]
  },
  {
    "id": "texture",
    "short": "Фактура",
    "label": "Фактура",
    "icon": "texture",
    "keywords": [
      "зерно",
      "плёнка",
      "пыль",
      "потёртости",
      "текстура",
      "царапины"
    ]
  },
  {
    "id": "process",
    "short": "Проявка",
    "label": "Проявка",
    "icon": "flask",
    "keywords": [
      "эмульсия",
      "негатив",
      "реактивы",
      "проявитель",
      "печать"
    ]
  },
  {
    "id": "effects",
    "short": "Опыт",
    "label": "Эксперимент",
    "icon": "orbit",
    "keywords": [
      "лаборатория",
      "эксперименты",
      "локальная",
      "маска",
      "коллаж",
      "скан"
    ]
  },
  {
    "id": "frame",
    "short": "Кадр",
    "label": "Оформление",
    "icon": "frame",
    "keywords": [
      "рамка",
      "подпись",
      "штамп",
      "паспорт",
      "поворот",
      "пропорции"
    ]
  },
  {
    "id": "pins",
    "short": "Мои",
    "label": "Под рукой",
    "icon": "pin",
    "keywords": [
      "закреплённые",
      "инструменты",
      "моё",
      "частые",
      "избранное"
    ]
  }
];

const DeskTools = [
  {
    "id": "tone",
    "group": "exposure",
    "label": "Тон",
    "icon": "sun",
    "anchor": "#paramExp",
    "description": "Общий свет, контраст и детали по краям диапазона.",
    "keywords": [
      "общая коррекция",
      "базовые",
      "экспозиция",
      "света",
      "тени",
      "яркость"
    ],
    "kind": "panel"
  },
  {
    "id": "curve",
    "group": "exposure",
    "label": "Кривая",
    "icon": "curve",
    "anchor": "#curveSvg",
    "description": "Перетащи две точки на кривой. Нижняя меняет тени, верхняя меняет света.",
    "keywords": [
      "кривые",
      "мастер",
      "график",
      "контраст",
      "яркость",
      "тональная кривая"
    ],
    "kind": "panel"
  },
  {
    "id": "falloff",
    "group": "exposure",
    "label": "Перепады",
    "icon": "levels",
    "anchor": "#paramUniformH",
    "description": "Мягкий градиент экспозиции по полю кадра.",
    "keywords": [
      "равномерность",
      "градиент",
      "затемнить небо",
      "uniformity"
    ],
    "kind": "panel"
  },
  {
    "id": "raw",
    "group": "exposure",
    "label": "RAW",
    "icon": "raw",
    "anchor": "#rawPanel",
    "description": "Параметры исходного сенсорного файла. Доступны при проявке RAW.",
    "keywords": [
      "файл",
      "исходник",
      "фуджи",
      "raf",
      "cr2",
      "nef",
      "arw",
      "dng"
    ],
    "kind": "panel"
  },
  {
    "id": "filters",
    "group": "color",
    "label": "Баланс",
    "icon": "color",
    "anchor": "#paramTemp",
    "description": "Общая температура кадра, насыщенность, фильтры и окраска теней.",
    "keywords": [
      "баланс",
      "цветокоррекция",
      "светофильтры",
      "синие тени",
      "сепия"
    ],
    "kind": "panel"
  },
  {
    "id": "hsl",
    "group": "color",
    "label": "HSL",
    "icon": "drop",
    "anchor": "[data-m-group=\"style\"] [data-dr=\"center\"]",
    "description": "Локальная работа с оттенками и защита нейтральных тонов.",
    "keywords": [
      "выборочный цвет",
      "оттенки",
      "пипетка",
      "цветовой диапазон",
      "яркость",
      "листва"
    ],
    "tabs": [
      "Диапазоны",
      "Нейтрали"
    ],
    "kind": "details"
  },
  {
    "id": "rgb",
    "group": "color",
    "label": "Каналы",
    "icon": "rgb",
    "anchor": "#paramFrBlackPoint",
    "description": "Точки чёрного и белого, поканальная гамма и микшер.",
    "keywords": [
      "rgb",
      "отклик",
      "film response",
      "лифт",
      "микшер"
    ],
    "kind": "panel"
  },
  {
    "id": "lut",
    "group": "color",
    "label": "LUT",
    "icon": "cube",
    "anchor": "#paramLutMode",
    "description": "Таблицы преобразования цвета и загрузка файлов .cube.",
    "keywords": [
      "профиль",
      "импорт",
      "cube",
      "внешний",
      "загрузить",
      "сохранить"
    ],
    "kind": "panel"
  },
  {
    "id": "lens",
    "group": "optical",
    "label": "Объектив",
    "icon": "lens",
    "anchor": "#adv-lens",
    "description": "Детализация, резкость, шум, перспектива и диффузия.",
    "keywords": [
      "clarity",
      "перспектива",
      "удаление дымки",
      "шарп",
      "смягчение",
      "шумодав"
    ],
    "tabs": [
      "Детали",
      "Резкость",
      "Геометрия",
      "Свет"
    ],
    "kind": "panel"
  },
  {
    "id": "vignette",
    "group": "optical",
    "label": "Края",
    "icon": "iris",
    "anchor": "#paramChroma",
    "description": "Виньетирование и цветные контуры по краю кадра.",
    "keywords": [
      "объектив",
      "виньетка",
      "аберрации",
      "форма",
      "центр"
    ],
    "kind": "panel"
  },
  {
    "id": "light",
    "group": "optical",
    "label": "Фильтры",
    "icon": "rays",
    "anchor": "[data-m-group=\"style\"] [data-dr=\"roll\"]",
    "description": "Фотографический свет, рассеивание, оптические фильтры и направленные блики.",
    "keywords": [
      "свечение",
      "мист",
      "туман",
      "неон",
      "фильтры",
      "блики",
      "линза"
    ],
    "tabs": [
      "Свечение",
      "Фильтры",
      "Блики"
    ],
    "kind": "details"
  },
  {
    "id": "grain",
    "group": "texture",
    "label": "Зерно",
    "icon": "texture",
    "anchor": "#paramGrain",
    "description": "Сила, характер и размер частиц в разных участках кадра.",
    "keywords": [
      "grain engine",
      "плёнка",
      "текстура",
      "чувствительность",
      "зернистость"
    ],
    "kind": "panel"
  },
  {
    "id": "damage",
    "group": "texture",
    "label": "Следы",
    "icon": "scratch",
    "anchor": "#paramDust",
    "description": "Следы протяжки, пыль, пятна и дефекты эмульсии.",
    "keywords": [
      "повреждения",
      "пыль",
      "царапины",
      "дефекты",
      "нарушение проявки",
      "засветка"
    ],
    "kind": "panel"
  },
  {
    "id": "age",
    "group": "texture",
    "label": "Возраст",
    "icon": "clock",
    "anchor": "#paramFoundYear",
    "description": "Как хранился и выцветал материал.",
    "keywords": [
      "старение",
      "выцветание",
      "хранение",
      "выдержка",
      "просроченная"
    ],
    "kind": "panel"
  },
  {
    "id": "developer",
    "group": "process",
    "label": "Проявитель",
    "icon": "flask",
    "anchor": "#paramDevType",
    "description": "Выбор раствора, температура, время и режим перемешивания.",
    "keywords": [
      "раствор",
      "проявка",
      "тип",
      "developer",
      "микрофен",
      "ст-2"
    ],
    "kind": "panel"
  },
  {
    "id": "emulsion",
    "group": "process",
    "label": "Эмульсия",
    "icon": "layers",
    "anchor": "#adv-emulsion",
    "description": "Отклик материала, спектральная чувствительность и взаимодействие слоёв.",
    "keywords": [
      "сенситометрия",
      "эмуляция плёнки",
      "характеристика",
      "химия",
      "слои"
    ],
    "tabs": [
      "Кривая",
      "Спектр",
      "Слои",
      "Химия"
    ],
    "kind": "panel"
  },
  {
    "id": "push",
    "group": "process",
    "label": "Push / Pull",
    "icon": "levels",
    "anchor": "#paramPush",
    "description": "Сдвиг экспозиционного индекса относительно номинала.",
    "keywords": [
      "пуш",
      "пулл",
      "ступени",
      "недодержка",
      "пересвет"
    ],
    "kind": "panel"
  },
  {
    "id": "halo",
    "group": "process",
    "label": "Ореолы",
    "icon": "orbit",
    "anchor": "#paramHalation",
    "description": "Цветное свечение вокруг ярких участков плёнки.",
    "keywords": [
      "галяция",
      "халейшн",
      "halation",
      "подложка",
      "свет"
    ],
    "kind": "panel"
  },
  {
    "id": "bloom",
    "group": "process",
    "label": "Bloom",
    "icon": "rays",
    "anchor": "#paramBloom",
    "description": "Мягкое рассеивание ярких источников света.",
    "keywords": [
      "свечение",
      "блум",
      "сияние",
      "туман"
    ],
    "kind": "panel"
  },
  {
    "id": "paper",
    "group": "process",
    "label": "Бумага",
    "icon": "paper",
    "anchor": "#paramPaper",
    "description": "Основа, поверхность бумаги, контраст и тонирование отпечатка.",
    "keywords": [
      "позитив",
      "бумага и печать",
      "отпечаток",
      "тонирование"
    ],
    "kind": "panel"
  },
  {
    "id": "experiment",
    "group": "effects",
    "label": "Методы",
    "icon": "orbit",
    "anchor": "#xp",
    "description": "Сканирование, поканальные кривые, локальная проявка, печатные процессы и деформация.",
    "keywords": [
      "эксперимент",
      "кисть",
      "сканер",
      "выборочная проявка",
      "фотопечать",
      "соляризация"
    ],
    "tabs": [
      "Сканер",
      "Кривые",
      "Локальная проявка",
      "Фотокопия",
      "Фотопечать",
      "Соляризация",
      "Деформация"
    ],
    "kind": "experiment"
  },
  {
    "id": "print",
    "group": "effects",
    "label": "Оттиск",
    "icon": "layers",
    "anchor": "[data-m-group=\"experiment\"] [data-dr=\"repeat\"]",
    "description": "Наложение второго кадра, химия и фактура оттиска.",
    "keywords": [
      "экспериментальная печать",
      "дважды",
      "мультиэкспозиция",
      "совмещение",
      "наложение"
    ],
    "tabs": [
      "Область",
      "Химия",
      "Оттиск"
    ],
    "kind": "details"
  },
  {
    "id": "passport",
    "group": "frame",
    "label": "Рамки",
    "icon": "frame",
    "anchor": "#passport",
    "description": "Рамка для фотографии, надпись, штамп и паспорт.",
    "keywords": [
      "поля",
      "перфорация",
      "серия",
      "штамп",
      "паспорт",
      "подпись",
      "выбрать"
    ],
    "tabs": [
      "Рамка",
      "Штамп",
      "Паспорт"
    ],
    "kind": "passport"
  },
  {
    "id": "crop",
    "group": "frame",
    "label": "Поворот",
    "icon": "crop",
    "anchor": "#btnOpenCrop",
    "description": "Обрезка, выравнивание горизонта и поворот фотографии.",
    "keywords": [
      "кадрировать",
      "кадрирование",
      "формат",
      "16:9",
      "размер",
      "горизонт",
      "поворот"
    ],
    "kind": "panel"
  }
];
