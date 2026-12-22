// Реестр полей редактора. Единицы движка хранятся отдельно от масштаба ввода.
const DeskControls = [
  {
    "id": "paramExp",
    "tool": "tone",
    "label": "Экспозиция",
    "keywords": [
      "яркость",
      "свет",
      "ev",
      "темнее",
      "exposure"
    ],
    "hint": "Ориентируйся на главный объект. Края диапазона проверь по гистограмме.",
    "related": [
      "paramHighlights",
      "paramShadows",
      "paramContrast"
    ],
    "divisor": 50,
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramContrast",
    "tool": "tone",
    "label": "Контраст",
    "keywords": [
      "контрастность",
      "объём",
      "contrast"
    ],
    "hint": "Разводит тени и света. Проверь, остались ли детали в тёмной одежде.",
    "related": [
      "paramFrMasterGamma",
      "paramShadows",
      "paramHighlights"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramHighlights",
    "tool": "tone",
    "label": "Света",
    "keywords": [
      "блики",
      "пересвет",
      "небо",
      "highlights"
    ],
    "hint": "Смотри на облака и белые стены. В полностью выбитых местах фактура может отсутствовать.",
    "related": [
      "paramExp",
      "paramFrWhitePoint",
      "light-roll"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramShadows",
    "tool": "tone",
    "label": "Тени",
    "keywords": [
      "темнота",
      "поднять чёрный",
      "shadows"
    ],
    "hint": "После осветления проверь шум и глубину чёрного в тенях.",
    "related": [
      "paramFrBlackPoint",
      "paramExp",
      "paramLensNoise"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "rawEv",
    "tool": "raw",
    "label": "Экспозиция RAW",
    "keywords": [
      "негатив",
      "ev",
      "raf"
    ],
    "hint": "Яркость при проявке исходного файла. Дождись обновления превью.",
    "related": [
      "rawHighlight",
      "rawWb",
      "paramExp"
    ],
    "element": {
      "type": "range",
      "min": "-2",
      "max": "3",
      "step": "0.1",
      "value": "0"
    }
  },
  {
    "id": "rawWb",
    "tool": "raw",
    "label": "Баланс белого RAW",
    "keywords": [
      "бб",
      "wb",
      "температура"
    ],
    "hint": "Сравни настройку камеры с автоматической по серым и белым участкам.",
    "related": [
      "paramTemp",
      "rawEv",
      "rawHighlight"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "camera",
          "label": "Как снято (камера)"
        },
        {
          "value": "auto",
          "label": "Авто"
        }
      ]
    }
  },
  {
    "id": "rawHighlight",
    "tool": "raw",
    "label": "Света RAW",
    "keywords": [
      "восстановление",
      "пересвет",
      "небо"
    ],
    "hint": "Выбери способ обработки самых светлых участков при чтении файла.",
    "related": [
      "rawEv",
      "rawQuality",
      "paramHighlights"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "0",
          "label": "Обрезать"
        },
        {
          "value": "2",
          "label": "Смешать (мягко)"
        },
        {
          "value": "5",
          "label": "Восстановить"
        }
      ]
    }
  },
  {
    "id": "rawQuality",
    "tool": "raw",
    "label": "Демозаика",
    "keywords": [
      "детализация",
      "интерполяция",
      "качество"
    ],
    "hint": "Способ восстановления цвета влияет на рисунок ткани и листвы.",
    "related": [
      "rawRes",
      "rawDenoise",
      "paramLensSharp"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "auto",
          "selected": true,
          "label": "Авто (Fuji — быстрый)"
        },
        {
          "value": "2",
          "label": "Быстрый (PPG; X-Trans 1 проход)"
        },
        {
          "value": "3",
          "label": "Точный (AHD; X-Trans 3 прохода, медленно)"
        },
        {
          "value": "4",
          "label": "DCB"
        }
      ]
    }
  },
  {
    "id": "rawDenoise",
    "tool": "raw",
    "label": "Шумоподавление RAW",
    "keywords": [
      "шум",
      "noise",
      "очистка"
    ],
    "hint": "Проверь тени и линии при увеличении. Высокая сила сглаживает детали.",
    "related": [
      "paramLensNoise",
      "paramLensColorNoise",
      "rawQuality"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "0",
          "label": "Нет"
        },
        {
          "value": "1",
          "label": "Лёгкое"
        },
        {
          "value": "2",
          "label": "Сильное"
        }
      ]
    }
  },
  {
    "id": "rawRes",
    "tool": "raw",
    "label": "Разрешение RAW",
    "keywords": [
      "полный размер",
      "скорость",
      "половина"
    ],
    "hint": "Половинное разрешение ускоряет работу. Перед крупной печатью проверь выбранный режим.",
    "related": [
      "rawQuality",
      "rawDenoise",
      "paramLensTexture"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "auto",
          "label": "Авто (сначала быстро, потом полное)"
        },
        {
          "value": "full",
          "label": "Полное сразу"
        },
        {
          "value": "half",
          "label": "Только половина"
        }
      ]
    }
  },
  {
    "id": "paramFrBlackPoint",
    "tool": "rgb",
    "label": "Точка чёрного",
    "keywords": [
      "black",
      "глубина",
      "уровни"
    ],
    "hint": "Задаёт нижнюю границу тонов. Следи за левым краем гистограммы.",
    "related": [
      "paramFrWhitePoint",
      "paramShadows",
      "paramFrMasterGamma"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "80",
      "value": "0"
    }
  },
  {
    "id": "paramFrWhitePoint",
    "tool": "rgb",
    "label": "Точка белого",
    "keywords": [
      "white",
      "уровни",
      "света"
    ],
    "hint": "Задаёт верхнюю границу диапазона. Проверь детали в облаках и бликах на коже.",
    "related": [
      "paramFrBlackPoint",
      "paramHighlights",
      "paramFrMasterGamma"
    ],
    "element": {
      "type": "range",
      "min": "175",
      "max": "255",
      "value": "255"
    }
  },
  {
    "id": "paramFrMasterGamma",
    "tool": "rgb",
    "label": "Общая гамма",
    "keywords": [
      "середина",
      "gamma",
      "яркость"
    ],
    "hint": "Передвигает средние тона между точками чёрного и белого.",
    "related": [
      "paramFrBlackPoint",
      "paramFrWhitePoint",
      "paramContrast"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "40",
      "max": "250",
      "value": "100"
    }
  },
  {
    "id": "paramFrLiftR",
    "tool": "rgb",
    "label": "Тени · R",
    "keywords": [
      "красный",
      "red",
      "cyan",
      "lift"
    ],
    "hint": "Красная составляющая теней. Отрицательная поправка уводит их к голубому.",
    "related": [
      "paramFrGammaR",
      "paramFrGainR",
      "paramFrLiftB"
    ],
    "element": {
      "type": "range",
      "min": "-30",
      "max": "30",
      "value": "0"
    }
  },
  {
    "id": "paramFrGammaR",
    "tool": "rgb",
    "label": "Полутона · R",
    "keywords": [
      "красный",
      "red",
      "середина"
    ],
    "hint": "Задаёт красную составляющую полутонов. Сравни оттенок кожи и серых стен.",
    "related": [
      "paramFrLiftR",
      "paramFrGainR",
      "paramFrGammaG"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "40",
      "max": "250",
      "value": "100"
    }
  },
  {
    "id": "paramFrGainR",
    "tool": "rgb",
    "label": "Света · R",
    "keywords": [
      "красный",
      "red",
      "gain"
    ],
    "hint": "Меняет красный в светлых плоскостях. Проверь белые предметы.",
    "related": [
      "paramFrGammaR",
      "paramFrGainG",
      "paramFrGainB"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "50",
      "max": "150",
      "value": "100"
    }
  },
  {
    "id": "paramFrLiftG",
    "tool": "rgb",
    "label": "Тени · G",
    "keywords": [
      "зелёный",
      "green",
      "пурпур",
      "lift"
    ],
    "hint": "Уменьшение помогает убрать зеленоватую вуаль в тенях.",
    "related": [
      "paramFrGammaG",
      "paramFrLiftR",
      "paramFrLiftB"
    ],
    "element": {
      "type": "range",
      "min": "-30",
      "max": "30",
      "value": "0"
    }
  },
  {
    "id": "paramFrGammaG",
    "tool": "rgb",
    "label": "Полутона · G",
    "keywords": [
      "зелёный",
      "green",
      "середина"
    ],
    "hint": "Проверяй зелёный канал по нейтральным предметам при смешанном освещении.",
    "related": [
      "paramFrLiftG",
      "paramFrGainG",
      "paramFrGammaB"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "40",
      "max": "250",
      "value": "100"
    }
  },
  {
    "id": "paramFrGainG",
    "tool": "rgb",
    "label": "Света · G",
    "keywords": [
      "зелёный",
      "green",
      "gain"
    ],
    "hint": "Зелёная составляющая светлых участков. Смотри на блики и светлые поверхности.",
    "related": [
      "paramFrGammaG",
      "paramFrGainR",
      "paramFrGainB"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "50",
      "max": "150",
      "value": "100"
    }
  },
  {
    "id": "paramFrLiftB",
    "tool": "rgb",
    "label": "Тени · B",
    "keywords": [
      "синий",
      "blue",
      "жёлтый",
      "lift"
    ],
    "hint": "Прибавь синего для прохладных теней. Отрицательная поправка согревает их.",
    "related": [
      "paramFrGammaB",
      "paramFrLiftR",
      "paramSplitShadow"
    ],
    "element": {
      "type": "range",
      "min": "-30",
      "max": "30",
      "value": "0"
    }
  },
  {
    "id": "paramFrGammaB",
    "tool": "rgb",
    "label": "Полутона · B",
    "keywords": [
      "синий",
      "blue",
      "середина"
    ],
    "hint": "Подстраивает синий в полутонах. Сравни тёплые и холодные поверхности.",
    "related": [
      "paramFrLiftB",
      "paramFrGainB",
      "paramTemp"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "40",
      "max": "250",
      "value": "100"
    }
  },
  {
    "id": "paramFrGainB",
    "tool": "rgb",
    "label": "Света · B",
    "keywords": [
      "синий",
      "blue",
      "gain"
    ],
    "hint": "Регулирует синий в светах. Проверь, остались ли нейтральными снег и облака.",
    "related": [
      "paramFrGammaB",
      "paramFrGainR",
      "paramFrGainG"
    ],
    "divisor": 100,
    "element": {
      "type": "range",
      "min": "50",
      "max": "150",
      "value": "100"
    }
  },
  {
    "id": "paramFrMixRG",
    "tool": "rgb",
    "label": "Красный ↔ зелёный",
    "keywords": [
      "микшер",
      "rg",
      "каналы"
    ],
    "hint": "Меняет отклик красного и зелёного каналов. Особенно заметно на коже и листве.",
    "related": [
      "paramFrMixRB",
      "paramFrMixGB",
      "paramEmLayers"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramFrMixRB",
    "tool": "rgb",
    "label": "Красный ↔ синий",
    "keywords": [
      "микшер",
      "rb",
      "каналы"
    ],
    "hint": "Связывает красный и синий. Сравни тёплые источники с холодными отражениями.",
    "related": [
      "paramFrMixRG",
      "paramFrMixGB",
      "paramEmCross"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramFrMixGB",
    "tool": "rgb",
    "label": "Зелёный ↔ синий",
    "keywords": [
      "микшер",
      "gb",
      "каналы"
    ],
    "hint": "Меняет соотношение зелёного и синего. Смотри на тени и цвет неба.",
    "related": [
      "paramFrMixRG",
      "paramFrMixRB",
      "paramEmLayers"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramDevType",
    "tool": "developer",
    "label": "Проявитель",
    "keywords": [
      "раствор",
      "рецепт",
      "developer"
    ],
    "hint": "Выбери характер проявки перед тонкой настройкой времени и температуры.",
    "related": [
      "paramDevTemp",
      "paramDevTime",
      "paramDevDilution"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "st2",
          "label": "СТ-2 / D-76 (Стандарт)"
        },
        {
          "value": "rodinal",
          "label": "Родинал / R-09 (Острое зерно)"
        },
        {
          "value": "hydro",
          "label": "Гидрохиноновый Д-19 (Графика)"
        },
        {
          "value": "micro",
          "label": "Microdol-X (Мелкозернистый)"
        }
      ]
    }
  },
  {
    "id": "paramDevTemp",
    "tool": "developer",
    "label": "Температура проявителя",
    "keywords": [
      "нагрев",
      "химия",
      "градусы"
    ],
    "hint": "Меняет температуру раствора в модели проявки. Для оттенка снимка открой «Баланс».",
    "related": [
      "paramDevTime",
      "paramEmDrift",
      "paramTemp"
    ],
    "element": {
      "type": "range",
      "min": "15",
      "max": "30",
      "value": "20"
    }
  },
  {
    "id": "paramDevTime",
    "tool": "developer",
    "label": "Время проявки",
    "keywords": [
      "длительность",
      "время",
      "процесс"
    ],
    "hint": "Длительность относительно рецепта. Сверь плотность светлых и тёмных деталей.",
    "related": [
      "paramDevTemp",
      "paramDevAgitation",
      "paramDevContrast"
    ],
    "element": {
      "type": "range",
      "min": "40",
      "max": "220",
      "value": "100"
    }
  },
  {
    "id": "paramDevDilution",
    "tool": "developer",
    "label": "Разбавление",
    "keywords": [
      "концентрация",
      "раствор",
      "химия"
    ],
    "hint": "Определяет разведение проявителя. Сравни переход от тёмной поверхности к свету.",
    "related": [
      "paramDevTime",
      "paramDevType",
      "paramDevFog"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramDevAgitation",
    "tool": "developer",
    "label": "Перемешивание",
    "keywords": [
      "ажитация",
      "встряхивание",
      "agitation"
    ],
    "hint": "Меняет интенсивность перемешивания раствора в модели проявки.",
    "related": [
      "paramDevTime",
      "paramDevContrast",
      "paramBromide"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "50"
    }
  },
  {
    "id": "paramDevContrast",
    "tool": "developer",
    "label": "Контраст проявки",
    "keywords": [
      "жёсткость",
      "химия",
      "градация"
    ],
    "hint": "Контраст внутри проявки. Для всего изображения есть общий контраст.",
    "related": [
      "paramDevTime",
      "paramDevFog",
      "paramContrast"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramDevFog",
    "tool": "developer",
    "label": "Вуаль",
    "keywords": [
      "подложка",
      "засветка",
      "fog"
    ],
    "hint": "Добавляет плотность основы. Следи, насколько ещё различаются глубокие тени.",
    "related": [
      "paramDevDilution",
      "paramEmMin",
      "paramFrBlackPoint"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "50",
      "value": "8"
    }
  },
  {
    "id": "paramCrossProcess",
    "tool": "developer",
    "label": "Кросс-процесс",
    "keywords": [
      "сдвиг цветов",
      "cross",
      "химия"
    ],
    "hint": "Имитирует нетипичную обработку. Смотри на расхождение оттенков.",
    "related": [
      "paramDevType",
      "paramEmCross",
      "paramEmDrift"
    ],
    "element": {
      "type": "checkbox"
    }
  },
  {
    "id": "paramPush",
    "tool": "push",
    "label": "Push / Pull",
    "keywords": [
      "пуш",
      "пул",
      "ступени",
      "экспонирование"
    ],
    "hint": "Сдвиг относительно номинала плёнки. Сравни плотность теней и заметность зерна.",
    "related": [
      "paramDevTime",
      "paramExp",
      "paramGrain"
    ],
    "element": {
      "type": "range",
      "min": "-2",
      "max": "3",
      "value": "0",
      "step": "1"
    }
  },
  {
    "id": "paramFilterR",
    "tool": "filters",
    "label": "Красный фильтр",
    "keywords": [
      "фильтрация",
      "красный",
      "red"
    ],
    "hint": "Меняет вклад красного. Проверь кожу, кирпич и тёплые вывески.",
    "related": [
      "paramFilterG",
      "paramFilterB",
      "paramEmSensR"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramFilterG",
    "tool": "filters",
    "label": "Зелёный фильтр",
    "keywords": [
      "фильтрация",
      "зелёный",
      "green"
    ],
    "hint": "Регулирует зелёную составляющую. На снимках с листвой сравни яркость разных планов.",
    "related": [
      "paramFilterR",
      "paramFilterB",
      "paramEmSensG"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramFilterB",
    "tool": "filters",
    "label": "Синий фильтр",
    "keywords": [
      "фильтрация",
      "синий",
      "blue"
    ],
    "hint": "Регулирует синюю составляющую. Смотри на небо и открытую тень.",
    "related": [
      "paramFilterR",
      "paramFilterG",
      "paramEmSensB"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramTemp",
    "tool": "filters",
    "label": "Температура",
    "keywords": [
      "холоднее",
      "теплее",
      "баланс белого",
      "бб"
    ],
    "hint": "Сдвигает баланс между холодными и тёплыми оттенками. Ориентиром может быть серый асфальт.",
    "related": [
      "paramSat",
      "paramFrGainB",
      "hsl-yellow"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramSat",
    "tool": "filters",
    "label": "Насыщенность",
    "keywords": [
      "сочность",
      "обесцветить",
      "saturation"
    ],
    "hint": "Меняет интенсивность всех цветов. Для одного оттенка открой выборочный цвет.",
    "related": [
      "paramTemp",
      "hsl-s",
      "hsl-guard"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "200",
      "value": "100"
    }
  },
  {
    "id": "paramSplitShadow",
    "tool": "filters",
    "label": "Тонирование теней",
    "keywords": [
      "раздельное тонирование",
      "split",
      "холодные тени"
    ],
    "hint": "Придаёт оттенок тёмным участкам. Сверь его с цветом светлой части снимка.",
    "related": [
      "paramFrLiftB",
      "paramTemp",
      "paramToner"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramGrain",
    "tool": "grain",
    "label": "Зерно",
    "keywords": [
      "интенсивность",
      "grain",
      "гранулы"
    ],
    "hint": "Оцени фактуру в полутонах при увеличении. Затем верни весь кадр.",
    "related": [
      "paramGrainSize",
      "paramGrainContrast",
      "paramGrainDensity"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "30"
    }
  },
  {
    "id": "paramGrainSize",
    "tool": "grain",
    "label": "Размер зерна",
    "keywords": [
      "масштаб",
      "крупность",
      "частицы"
    ],
    "hint": "Подбери размер частиц под конечный размер фотографии.",
    "related": [
      "paramGrain",
      "paramGrainDensity",
      "paramGrainLock"
    ],
    "divisor": 10,
    "element": {
      "type": "range",
      "min": "10",
      "max": "30",
      "value": "10"
    }
  },
  {
    "id": "paramGrainDensity",
    "tool": "grain",
    "label": "Плотность зерна",
    "keywords": [
      "частота",
      "структура",
      "заполнение"
    ],
    "hint": "Определяет, насколько тесно расположены частицы. Проще заметить на ровной стене.",
    "related": [
      "paramGrain",
      "paramGrainSize",
      "paramGrainContrast"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "50"
    }
  },
  {
    "id": "paramGrainContrast",
    "tool": "grain",
    "label": "Контраст зерна",
    "keywords": [
      "резкость",
      "микроконтраст",
      "рисунок"
    ],
    "hint": "Усиливает различия между светлыми и тёмными частицами.",
    "related": [
      "paramGrainDensity",
      "paramGrainSize",
      "paramGrainColor"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "50"
    }
  },
  {
    "id": "paramGrainColor",
    "tool": "grain",
    "label": "Цветное зерно",
    "keywords": [
      "монохром",
      "цветной шум",
      "chroma"
    ],
    "hint": "Управляет цветовой составляющей зерна. Сравни нейтральные участки в тени.",
    "related": [
      "paramGrain",
      "paramLensColorNoise",
      "paramGrainContrast"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "8"
    }
  },
  {
    "id": "paramGrainExposureDep",
    "tool": "grain",
    "label": "Зависимость от света",
    "keywords": [
      "экспозиция",
      "распределение",
      "света"
    ],
    "hint": "Меняет реакцию зерна на яркость участка. Сравни небо и тени.",
    "related": [
      "paramGrain",
      "paramGrainDensity",
      "paramGrainLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "35"
    }
  },
  {
    "id": "paramGrainLock",
    "tool": "grain",
    "label": "Фиксация зерна",
    "keywords": [
      "замок",
      "рисунок",
      "случайность"
    ],
    "hint": "Закрепляет рисунок зерна для сравнения соседних настроек.",
    "related": [
      "paramGrain",
      "paramDefectLock",
      "paramGrainSize"
    ],
    "element": {
      "type": "checkbox"
    }
  },
  {
    "id": "paramHalation",
    "tool": "halo",
    "label": "Ореолы",
    "keywords": [
      "галяция",
      "халяция",
      "halation",
      "подложка"
    ],
    "hint": "Добавляет цветной ореол на границе яркого источника и тёмного фона.",
    "related": [
      "paramHalationThreshold",
      "paramHalationRadius",
      "paramHalationR"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "15"
    }
  },
  {
    "id": "paramHalationThreshold",
    "tool": "halo",
    "label": "Порог ореолов",
    "keywords": [
      "источники",
      "порог света",
      "выделение"
    ],
    "hint": "Повысь порог, если ореол появился на обычных светлых поверхностях.",
    "related": [
      "paramHalation",
      "paramHalationDecay",
      "paramBloomThreshold"
    ],
    "element": {
      "type": "range",
      "min": "80",
      "max": "250",
      "value": "180"
    }
  },
  {
    "id": "paramHalationRadius",
    "tool": "halo",
    "label": "Радиус ореолов",
    "keywords": [
      "размер",
      "рассеивание",
      "ширина"
    ],
    "hint": "Задаёт, как далеко ореол распространяется вокруг источника.",
    "related": [
      "paramHalation",
      "paramHalationDecay",
      "paramHalationStreak"
    ],
    "element": {
      "type": "range",
      "min": "2",
      "max": "60",
      "value": "14"
    }
  },
  {
    "id": "paramHalationDecay",
    "tool": "halo",
    "label": "Затухание",
    "keywords": [
      "спад",
      "край",
      "переход"
    ],
    "hint": "Меняет переход от яркой кромки ореола к окружающей тени.",
    "related": [
      "paramHalationRadius",
      "paramHalationThreshold",
      "paramHalation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "50"
    }
  },
  {
    "id": "paramHalationStreak",
    "tool": "halo",
    "label": "Шлейф",
    "keywords": [
      "полоса",
      "растяжение",
      "луч"
    ],
    "hint": "Вытягивает свечение. Проверь на одиночном фонаре.",
    "related": [
      "paramHalationRadius",
      "light-flare",
      "light-angle"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramHalationR",
    "tool": "halo",
    "label": "Красный ореол",
    "keywords": [
      "цвет свечения",
      "канал r",
      "halation"
    ],
    "hint": "Управляет долей красного в ореоле. Ориентируйся на границу светлого окна.",
    "related": [
      "paramHalationG",
      "paramHalationB",
      "paramHalation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "100"
    }
  },
  {
    "id": "paramHalationG",
    "tool": "halo",
    "label": "Зелёный ореол",
    "keywords": [
      "цвет свечения",
      "канал g",
      "halation"
    ],
    "hint": "Смешивается с красным и синим. Проверь оттенок на белом источнике.",
    "related": [
      "paramHalationR",
      "paramHalationB",
      "paramHalation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "20"
    }
  },
  {
    "id": "paramHalationB",
    "tool": "halo",
    "label": "Синий ореол",
    "keywords": [
      "цвет свечения",
      "канал b",
      "halation"
    ],
    "hint": "Добавляет холодную составляющую вокруг ярких объектов.",
    "related": [
      "paramHalationR",
      "paramHalationG",
      "paramHalation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramBloom",
    "tool": "bloom",
    "label": "Свечение",
    "keywords": [
      "bloom",
      "сияние",
      "диффузия"
    ],
    "hint": "Рассеивает свет вокруг ярких областей. Проверь фактуру кожи.",
    "related": [
      "paramBloomRadius",
      "paramBloomThreshold",
      "paramHalation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramBloomThreshold",
    "tool": "bloom",
    "label": "Порог свечения",
    "keywords": [
      "выделение",
      "света",
      "bloom"
    ],
    "hint": "Повысь порог, чтобы оставить свечение только на бликах.",
    "related": [
      "paramBloom",
      "paramBloomRadius",
      "paramHalationThreshold"
    ],
    "element": {
      "type": "range",
      "min": "80",
      "max": "250",
      "value": "190"
    }
  },
  {
    "id": "paramBloomRadius",
    "tool": "bloom",
    "label": "Радиус свечения",
    "keywords": [
      "ширина",
      "рассеивание",
      "bloom"
    ],
    "hint": "Расширяет зону свечения. Сверь границы окна и тёмную стену рядом.",
    "related": [
      "paramBloom",
      "paramBloomThreshold",
      "paramLensDiffusion"
    ],
    "element": {
      "type": "range",
      "min": "5",
      "max": "120",
      "value": "40"
    }
  },
  {
    "id": "paramDust",
    "tool": "damage",
    "label": "Пыль",
    "keywords": [
      "пылинки",
      "мусор",
      "dust"
    ],
    "hint": "На ровном небе легче оценить количество точек.",
    "related": [
      "paramSpots",
      "paramScratches",
      "paramDefectLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramScratches",
    "tool": "damage",
    "label": "Царапины",
    "keywords": [
      "полосы",
      "вертикали",
      "scratches"
    ],
    "hint": "Проверь, не пересекает ли царапина главный объект.",
    "related": [
      "paramDamage",
      "paramDust",
      "paramDefectLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramDamage",
    "tool": "damage",
    "label": "Повреждения",
    "keywords": [
      "эмульсия",
      "износ",
      "дефекты"
    ],
    "hint": "Меняет выраженность механических следов.",
    "related": [
      "paramScratches",
      "paramReticulation",
      "paramEdgeWear"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramSpots",
    "tool": "damage",
    "label": "Пятна",
    "keywords": [
      "капли",
      "осадок",
      "разводы"
    ],
    "hint": "Добавляет локальные следы обработки на плёнке.",
    "related": [
      "paramDust",
      "paramUnevenDensity",
      "paramDefectLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramUnevenDensity",
    "tool": "damage",
    "label": "Пятнистость эмульсии",
    "keywords": [
      "разводы",
      "плотность",
      "проявка"
    ],
    "hint": "Имитирует разную плотность по кадру. Проверь небо и гладкие стены.",
    "related": [
      "paramUniformRandom",
      "paramUniformScale",
      "paramBromide"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramLeak",
    "tool": "damage",
    "label": "Засветка",
    "keywords": [
      "утечка света",
      "light leak",
      "прожог"
    ],
    "hint": "Добавляет паразитный свет. Сверь цвет у края изображения.",
    "related": [
      "paramHalation",
      "paramFxPower",
      "paramUniformRadial"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramBromide",
    "tool": "damage",
    "label": "Бромидные потёки",
    "keywords": [
      "потёки",
      "проявитель",
      "полосы"
    ],
    "hint": "Имитирует химические следы проявки.",
    "related": [
      "paramDevAgitation",
      "paramUnevenDensity",
      "paramReticulation"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramReticulation",
    "tool": "damage",
    "label": "Ретикуляция",
    "keywords": [
      "трещины",
      "сетка",
      "эмульсия"
    ],
    "hint": "Создаёт сетчатый рисунок повреждённой эмульсии.",
    "related": [
      "paramDamage",
      "paramGrainSize",
      "paramDefectLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramDefectLock",
    "tool": "damage",
    "label": "Фиксация дефектов",
    "keywords": [
      "замок",
      "перемешать",
      "раскладка"
    ],
    "hint": "Закрепляет расположение следов при изменении других параметров.",
    "related": [
      "paramDust",
      "paramScratches",
      "paramGrainLock"
    ],
    "element": {
      "type": "checkbox"
    }
  },
  {
    "id": "paramUniformH",
    "tool": "falloff",
    "label": "Горизонтальный перепад",
    "keywords": [
      "по ширине",
      "градиент",
      "слева"
    ],
    "hint": "Создаёт разницу яркости между левой и правой частью.",
    "related": [
      "paramUniformV",
      "paramUniformRadial",
      "paramVignetteX"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramUniformV",
    "tool": "falloff",
    "label": "Вертикальный перепад",
    "keywords": [
      "по высоте",
      "градиент",
      "снизу"
    ],
    "hint": "Задаёт разницу между верхом и низом. Попробуй на кадре с небом.",
    "related": [
      "paramUniformH",
      "paramUniformRadial",
      "paramVignetteY"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramUniformRadial",
    "tool": "falloff",
    "label": "Радиальный перепад",
    "keywords": [
      "круг",
      "равномерность",
      "центр"
    ],
    "hint": "Меняет соотношение яркости центра и периферии.",
    "related": [
      "paramUniformH",
      "paramUniformV",
      "paramVignette"
    ],
    "element": {
      "type": "range",
      "min": "-100",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramUniformRandom",
    "tool": "falloff",
    "label": "Неравномерность",
    "keywords": [
      "случайные пятна",
      "разнобой",
      "равномерность"
    ],
    "hint": "Добавляет нерегулярные отклонения экспозиции.",
    "related": [
      "paramUniformScale",
      "paramUnevenDensity",
      "paramDefectLock"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramUniformScale",
    "tool": "falloff",
    "label": "Масштаб перепадов",
    "keywords": [
      "размер пятен",
      "шаг",
      "неравномерность"
    ],
    "hint": "Подстраивает размер неоднородных участков. Сначала добавь неравномерность.",
    "related": [
      "paramUniformRandom",
      "paramUniformH",
      "paramUnevenDensity"
    ],
    "element": {
      "type": "range",
      "min": "10",
      "max": "200",
      "value": "100"
    }
  },
  {
    "id": "paramFoundYear",
    "tool": "age",
    "label": "Год плёнки",
    "keywords": [
      "возраст",
      "просрочка",
      "архив"
    ],
    "hint": "Меняет возраст материала. Сравни с разными условиями хранения.",
    "related": [
      "paramCondition",
      "paramDyeFade",
      "paramDevFog"
    ],
    "element": {
      "type": "range",
      "min": "1980",
      "max": "2026",
      "value": "2026"
    }
  },
  {
    "id": "paramCondition",
    "tool": "age",
    "label": "Хранение",
    "keywords": [
      "температура",
      "сохранность",
      "старение"
    ],
    "hint": "Выбери сценарий хранения и сравни цвет, плотность и вуаль.",
    "related": [
      "paramFoundYear",
      "paramDyeFade",
      "paramReciprocity"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "fresh",
          "label": "Свежая / холодильник"
        },
        {
          "value": "drawer",
          "label": "Ящик 1990-х"
        },
        {
          "value": "attic",
          "label": "Чердак / жара"
        },
        {
          "value": "camera",
          "label": "Найдена в камере"
        }
      ]
    }
  },
  {
    "id": "paramDyeFade",
    "tool": "age",
    "label": "Выцветание",
    "keywords": [
      "краситель",
      "потеря цвета",
      "старение"
    ],
    "hint": "Ослабляет красители. Сверь чистые цвета и переходы в нейтральных участках.",
    "related": [
      "paramFoundYear",
      "paramCondition",
      "paramSat"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramReciprocity",
    "tool": "age",
    "label": "Нарушение взаимозаместимости",
    "keywords": [
      "длинная выдержка",
      "шварцшильд",
      "ночь"
    ],
    "hint": "Имитирует изменение отклика при длинной выдержке. Проверь цвет теней.",
    "related": [
      "paramPush",
      "paramEmToe",
      "paramFrLiftB"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramLutMode",
    "tool": "lut",
    "label": "Профиль LUT",
    "keywords": [
      "таблица",
      "профиль",
      "cube"
    ],
    "hint": "Выбери цветовое преобразование. Внешний файл можно открыть в этой панели.",
    "related": [
      "paramLutStrength",
      "paramLutEngine",
      "paramSat"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "engine",
          "label": "Движок СВЕМА (запечён в LUT)"
        },
        {
          "value": "external",
          "label": "Только внешний .cube"
        },
        {
          "value": "both",
          "label": "Движок, затем .cube"
        }
      ]
    }
  },
  {
    "id": "paramLutStrength",
    "tool": "lut",
    "label": "Сила LUT",
    "keywords": [
      "смешивание",
      "интенсивность",
      "cube"
    ],
    "hint": "Подмешивает результат преобразования. Оцени тон кожи и красные области.",
    "related": [
      "paramLutMode",
      "paramLutEngine",
      "paramSat"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "100"
    }
  },
  {
    "id": "paramLutEngine",
    "tool": "lut",
    "label": "Расчёт через LUT",
    "keywords": [
      "движок",
      "таблица",
      "ускорение"
    ],
    "hint": "Ускоряет расчёт цвета с помощью таблицы. Проверь плавные переходы.",
    "related": [
      "paramLutMode",
      "paramLutStrength",
      "paramFrMasterGamma"
    ],
    "element": {
      "type": "checkbox",
      "checked": true
    }
  },
  {
    "id": "paramPaper",
    "tool": "paper",
    "label": "Фотобумага",
    "keywords": [
      "бумага",
      "печать",
      "отпечаток"
    ],
    "hint": "Меняет характер основы. Сравни светлый участок и плотность чёрного.",
    "related": [
      "paramPaperSurface",
      "paramPaperGrade",
      "paramToner"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "rc",
          "label": "RC (Пластиковая, холодная)"
        },
        {
          "value": "baryta",
          "label": "Baryta (Баритовая, теплая)"
        }
      ]
    }
  },
  {
    "id": "paramPaperSurface",
    "tool": "paper",
    "label": "Поверхность",
    "keywords": [
      "глянец",
      "матовая",
      "фактура"
    ],
    "hint": "Смотри на блики и глубину теней при выборе поверхности.",
    "related": [
      "paramPaper",
      "paramPaperGrade",
      "paramToner"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "glossy",
          "label": "Глянец (Glossy)"
        },
        {
          "value": "pearl",
          "label": "Перламутр (Pearl)"
        },
        {
          "value": "matte",
          "label": "Мат (Matte)"
        }
      ]
    }
  },
  {
    "id": "paramPaperGrade",
    "tool": "paper",
    "label": "Контраст бумаги",
    "keywords": [
      "градация",
      "grade",
      "жёсткость"
    ],
    "hint": "Меняет контраст при печати. Проверь разделение деталей в тенях.",
    "related": [
      "paramPaper",
      "paramContrast",
      "paramDevContrast"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "5",
      "step": "1",
      "value": "2"
    }
  },
  {
    "id": "paramToner",
    "tool": "paper",
    "label": "Тонер",
    "keywords": [
      "тонирование",
      "оттенок",
      "вирирование"
    ],
    "hint": "Добавляет цвет отпечатку. Для тонирования теней открой «Баланс».",
    "related": [
      "paramPaper",
      "paramSplitShadow",
      "paramTemp"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "none",
          "label": "Без тонирования"
        },
        {
          "value": "sepia",
          "label": "Сепия (Warm Brown)"
        },
        {
          "value": "selenium",
          "label": "Селен (Cold Blue)"
        },
        {
          "value": "cyanotype",
          "label": "Цианотип"
        }
      ]
    }
  },
  {
    "id": "paramChroma",
    "tool": "vignette",
    "label": "Хроматические аберрации",
    "keywords": [
      "бахрома",
      "окантовка",
      "оптика"
    ],
    "hint": "Создаёт расхождение контуров к краям. Увеличь ветку на фоне неба.",
    "related": [
      "paramVignette",
      "paramLensDistortion",
      "paramLensSharp"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "20",
      "value": "0"
    }
  },
  {
    "id": "paramVignette",
    "tool": "vignette",
    "label": "Виньетирование",
    "keywords": [
      "виньетка",
      "затемнение",
      "края"
    ],
    "hint": "Управляет светом по краям. Для героя сбоку смести центр виньетки.",
    "related": [
      "paramVignetteShape",
      "paramVignetteX",
      "paramVignetteY"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "20"
    }
  },
  {
    "id": "paramVignetteShape",
    "tool": "vignette",
    "label": "Форма виньетки",
    "keywords": [
      "овал",
      "круг",
      "виньетирование"
    ],
    "hint": "Подбери форму затемнения по композиции и пропорциям.",
    "related": [
      "paramVignette",
      "paramVignetteX",
      "paramVignetteY"
    ],
    "element": {
      "type": "select",
      "class": "select-input",
      "options": [
        {
          "value": "round",
          "label": "Круглая"
        },
        {
          "value": "oval",
          "label": "Овальная (по кадру)"
        }
      ]
    }
  },
  {
    "id": "paramVignetteX",
    "tool": "vignette",
    "label": "Центр виньетки по X",
    "keywords": [
      "слева",
      "справа",
      "смещение"
    ],
    "hint": "Перемещает центр виньетки вдоль горизонтальной оси.",
    "related": [
      "paramVignetteY",
      "paramVignette",
      "paramVignetteShape"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramVignetteY",
    "tool": "vignette",
    "label": "Центр виньетки по Y",
    "keywords": [
      "сверху",
      "снизу",
      "смещение"
    ],
    "hint": "Перемещает центр виньетки по высоте кадра.",
    "related": [
      "paramVignetteX",
      "paramVignette",
      "paramVignetteShape"
    ],
    "element": {
      "type": "range",
      "min": "-50",
      "max": "50",
      "value": "0"
    }
  },
  {
    "id": "paramRotation",
    "tool": "crop",
    "label": "Поворот",
    "keywords": [
      "угол",
      "горизонт",
      "вращение"
    ],
    "hint": "Для изменения пропорций открой кадрирование.",
    "related": [
      "paramLensVertical",
      "paramLensHorizontal",
      "paramLensDistortion"
    ],
    "element": {
      "type": "range",
      "min": "-180",
      "max": "180",
      "value": "0"
    }
  },
  {
    "id": "paramXScanAmount",
    "tool": "experiment",
    "tab": "0",
    "label": "Сила сканирования",
    "keywords": [
      "профиль",
      "сканер",
      "скан"
    ],
    "hint": "Сравни исходный кадр с профилем на средних тонах.",
    "related": [
      "paramLutStrength",
      "paramLensSharp",
      "paramTemp"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "70"
    }
  },
  {
    "id": "paramXThreshold",
    "tool": "experiment",
    "tab": "3",
    "label": "Порог фотокопии",
    "keywords": [
      "ксерокс",
      "чёрный",
      "белый"
    ],
    "hint": "Задаёт границу между светлыми и тёмными фрагментами.",
    "related": [
      "paramXToner",
      "paramXCopyAmount",
      "paramContrast"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "49"
    }
  },
  {
    "id": "paramXToner",
    "tool": "experiment",
    "tab": "3",
    "label": "Тонер фотокопии",
    "keywords": [
      "порошок",
      "фотокопия",
      "ксерокс"
    ],
    "hint": "Меняет характер покрытия в тёмных частях копии.",
    "related": [
      "paramXThreshold",
      "paramXCopyAmount",
      "paramGrain"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "38"
    }
  },
  {
    "id": "paramXCopyAmount",
    "tool": "experiment",
    "tab": "3",
    "label": "Сила фотокопии",
    "keywords": [
      "ксерокс",
      "тираж",
      "оттиск"
    ],
    "hint": "Смешивает копию с исходным изображением.",
    "related": [
      "paramXThreshold",
      "paramXToner",
      "paramPaperGrade"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "100"
    }
  },
  {
    "id": "paramXDensity",
    "tool": "experiment",
    "tab": "4",
    "label": "Плотность печати",
    "keywords": [
      "цианотипия",
      "эксперимент",
      "серебро"
    ],
    "hint": "Смотри, как меняется основа в светах.",
    "related": [
      "paramXContrast",
      "paramPaper",
      "paramToner"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "90"
    }
  },
  {
    "id": "paramXContrast",
    "tool": "experiment",
    "tab": "4",
    "label": "Контраст печати",
    "keywords": [
      "цианотипия",
      "печать",
      "эксперимент"
    ],
    "hint": "Управляет разделением тонов в отпечатке.",
    "related": [
      "paramXDensity",
      "paramPaperGrade",
      "paramFrBlackPoint"
    ],
    "element": {
      "type": "range",
      "min": "-80",
      "max": "80",
      "value": "12"
    }
  },
  {
    "id": "paramSabattier",
    "tool": "experiment",
    "tab": "5",
    "label": "Эффект Сабатье",
    "keywords": [
      "соляризация",
      "инверсия",
      "негатив"
    ],
    "hint": "Добавляет частичное обращение тонов.",
    "related": [
      "paramXSolarLimit",
      "paramContrast",
      "print-solar"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "0"
    }
  },
  {
    "id": "paramXSolarLimit",
    "tool": "experiment",
    "tab": "5",
    "label": "Порог соляризации",
    "keywords": [
      "соляризация",
      "сабатье",
      "переход"
    ],
    "hint": "Смещает область обращения по диапазону яркости.",
    "related": [
      "paramSabattier",
      "print-limit",
      "paramFrMasterGamma"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "250",
      "value": "145"
    }
  },
  {
    "id": "paramFrame",
    "tool": "passport",
    "tab": "edge",
    "label": "Рамка",
    "keywords": [
      "край",
      "бордюр",
      "плёнка",
      "подложка"
    ],
    "hint": "Дополнительные настройки зависят от материала и типа рамки.",
    "related": [
      "paramEdgeSize",
      "paramMatSize",
      "paramImprintStyle"
    ],
    "element": {
      "type": "select",
      "hidden": true
    }
  },
  {
    "id": "paramEdgeSize",
    "tool": "passport",
    "tab": "edge",
    "label": "Ширина кромки",
    "keywords": [
      "толщина",
      "поле",
      "рамка"
    ],
    "hint": "На тесном портрете проверь отступы от лица.",
    "related": [
      "paramFrame",
      "paramEdgeWear",
      "paramHoleTone"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "thin",
          "label": "Узкая"
        },
        {
          "value": "normal",
          "label": "Средняя"
        },
        {
          "value": "wide",
          "label": "Широкая"
        }
      ]
    }
  },
  {
    "id": "paramRollRatio",
    "tool": "passport",
    "tab": "edge",
    "label": "Формат негатива",
    "keywords": [
      "пропорции",
      "задник",
      "ролик"
    ],
    "hint": "Задаёт пропорции окна рулонной рамки.",
    "related": [
      "paramFrame",
      "paramOpenGate",
      "paramRotation"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "keep",
          "label": "Целиком"
        },
        {
          "value": "r645",
          "label": "6×4,5"
        },
        {
          "value": "r66",
          "label": "6×6"
        },
        {
          "value": "r67",
          "label": "6×7"
        },
        {
          "value": "r69",
          "label": "6×9"
        }
      ]
    }
  },
  {
    "id": "paramMonoBorder",
    "tool": "passport",
    "tab": "edge",
    "label": "Чёрно-белый край",
    "keywords": [
      "монохром",
      "поля",
      "подложка"
    ],
    "hint": "Убирает цвет кромки у совместимых рамок.",
    "related": [
      "paramFrame",
      "paramMonoFx",
      "paramEdgeWear"
    ],
    "element": {
      "type": "checkbox"
    }
  },
  {
    "id": "paramMonoFx",
    "tool": "passport",
    "tab": "edge",
    "label": "Чёрно-белый эффект",
    "keywords": [
      "монохром",
      "засветка",
      "поля"
    ],
    "hint": "Убирает цвет у эффекта рамки.",
    "related": [
      "paramFrame",
      "paramMonoBorder",
      "paramFxPower"
    ],
    "element": {
      "type": "checkbox"
    }
  },
  {
    "id": "paramOpenGate",
    "tool": "passport",
    "tab": "edge",
    "label": "Полный скан",
    "keywords": [
      "перфорация",
      "35 мм",
      "открытая рамка"
    ],
    "hint": "Показывает перфорацию и края плёнки.",
    "related": [
      "paramFrame",
      "paramFrameNumber",
      "paramHoleTone"
    ],
    "element": {
      "type": "checkbox",
      "checked": true
    }
  },
  {
    "id": "paramFxPower",
    "tool": "passport",
    "tab": "edge",
    "label": "Сила засветки",
    "keywords": [
      "плёнка",
      "свема",
      "засветка"
    ],
    "hint": "Меняет интенсивность светового следа на рамке.",
    "related": [
      "paramFrame",
      "paramLeak",
      "paramBurnCorner"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "value": "55"
    }
  },
  {
    "id": "paramBurnCorner",
    "tool": "passport",
    "tab": "edge",
    "label": "Угол прожога",
    "keywords": [
      "плёнка",
      "свет",
      "прожог"
    ],
    "hint": "Расположи прожог подальше от важной детали в углу.",
    "related": [
      "paramFrame",
      "paramFxPower",
      "paramLeak"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "tl",
          "label": "↖"
        },
        {
          "value": "tr",
          "label": "↗"
        },
        {
          "value": "bl",
          "label": "↙"
        },
        {
          "value": "br",
          "label": "↘"
        }
      ]
    }
  },
  {
    "id": "paramHoleTone",
    "tool": "passport",
    "tab": "edge",
    "label": "Перфорация",
    "keywords": [
      "отверстия",
      "край",
      "зубцы"
    ],
    "hint": "Сравни тон отверстий с яркостью фона публикации.",
    "related": [
      "paramFrame",
      "paramEdgeSize",
      "paramOpenGate"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "auto",
          "label": "Авто"
        },
        {
          "value": "light",
          "label": "Светлая"
        },
        {
          "value": "dark",
          "label": "Тёмная"
        }
      ]
    }
  },
  {
    "id": "paramEdgeWear",
    "tool": "passport",
    "tab": "edge",
    "label": "Износ кромки",
    "keywords": [
      "потёртость",
      "архив",
      "рамка"
    ],
    "hint": "Добавляет следы обращения по краю материала.",
    "related": [
      "paramFrame",
      "paramEdgePrint",
      "paramDamage"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "step": "1",
      "value": "42"
    }
  },
  {
    "id": "paramEdgePrint",
    "tool": "passport",
    "tab": "edge",
    "label": "Маркировка кромки",
    "keywords": [
      "типографика",
      "полоса",
      "надпись"
    ],
    "hint": "Показывает печать на совместимой кромке.",
    "related": [
      "paramFrame",
      "paramFrameNumber",
      "paramFrameText"
    ],
    "element": {
      "type": "checkbox",
      "checked": true
    }
  },
  {
    "id": "paramMatSize",
    "tool": "passport",
    "tab": "edge",
    "label": "Ширина полей",
    "keywords": [
      "паспарту",
      "поле",
      "отступы"
    ],
    "hint": "Меняет размер отступа в рамках с полями.",
    "related": [
      "paramFrame",
      "paramFrameText",
      "paramEdgeSize"
    ],
    "element": {
      "type": "range",
      "min": "1",
      "max": "16",
      "value": "6"
    }
  },
  {
    "id": "paramFrameText",
    "tool": "passport",
    "tab": "edge",
    "label": "Подпись на рамке",
    "keywords": [
      "текст",
      "подпись",
      "надпись"
    ],
    "hint": "На узкой рамке лучше оставить одну короткую строку.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "paramImprintText"
    ],
    "element": {
      "type": "text",
      "maxlength": "100",
      "placeholder": "Название плёнки"
    }
  },
  {
    "id": "paramImprintStyle",
    "tool": "passport",
    "tab": "print",
    "label": "Вид штампа",
    "keywords": [
      "печать",
      "дата",
      "марка"
    ],
    "hint": "Выбери рисунок, затем задай текст и позицию.",
    "related": [
      "paramImprintText",
      "paramStampPlace",
      "paramStampSize"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "quartz",
          "label": "Quartz Date"
        },
        {
          "value": "archive",
          "label": "Фотоархив"
        },
        {
          "value": "oval",
          "label": "Лаборатория"
        },
        {
          "value": "lab",
          "label": "Минилаб"
        },
        {
          "value": "proof",
          "label": "Проба"
        },
        {
          "value": "counter",
          "label": "Счётчик"
        },
        {
          "value": "minimal",
          "label": "Белый"
        },
        {
          "value": "ink",
          "label": "Чёрный"
        },
        {
          "value": "classic",
          "label": "Дата"
        },
        {
          "value": "stamp",
          "label": "Печать"
        },
        {
          "value": "kodak",
          "label": "Этикетка"
        },
        {
          "value": "cobalt",
          "label": "Кобальт"
        }
      ]
    }
  },
  {
    "id": "paramImprintText",
    "tool": "passport",
    "tab": "print",
    "label": "Текст штампа",
    "keywords": [
      "надпись",
      "дата",
      "номер"
    ],
    "hint": "Проверь длину строки на реальном фоне.",
    "related": [
      "paramImprintStyle",
      "paramStampPlace",
      "paramFrameText"
    ],
    "element": {
      "type": "text",
      "maxlength": "120",
      "placeholder": "Автоматически"
    }
  },
  {
    "id": "paramStampPlace",
    "tool": "passport",
    "tab": "print",
    "label": "Положение штампа",
    "keywords": [
      "угол",
      "позиция",
      "расположение"
    ],
    "hint": "Выбери свободный угол без важных деталей.",
    "related": [
      "paramStampSize",
      "paramStampTurn",
      "paramStampAlpha"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "auto",
          "label": "Авто"
        },
        {
          "value": "tl",
          "label": "↖"
        },
        {
          "value": "tr",
          "label": "↗"
        },
        {
          "value": "bl",
          "label": "↙"
        },
        {
          "value": "br",
          "label": "↘"
        }
      ]
    }
  },
  {
    "id": "paramStampSize",
    "tool": "passport",
    "tab": "print",
    "label": "Размер штампа",
    "keywords": [
      "масштаб",
      "кегль",
      "шрифт"
    ],
    "hint": "Подбирай размер по итоговой ширине снимка.",
    "related": [
      "paramStampAlpha",
      "paramStampPlace",
      "paramImprintStyle"
    ],
    "element": {
      "type": "range",
      "min": "55",
      "max": "200",
      "step": "5",
      "value": "100"
    }
  },
  {
    "id": "paramStampAlpha",
    "tool": "passport",
    "tab": "print",
    "label": "Непрозрачность штампа",
    "keywords": [
      "сила",
      "прозрачность",
      "чернила"
    ],
    "hint": "Подстрой плотность, сохранив читаемость мелких надписей.",
    "related": [
      "paramInkWear",
      "paramStampSize",
      "paramImprintText"
    ],
    "element": {
      "type": "range",
      "min": "15",
      "max": "100",
      "value": "95"
    }
  },
  {
    "id": "paramStampTurn",
    "tool": "passport",
    "tab": "print",
    "label": "Наклон штампа",
    "keywords": [
      "поворот",
      "угол",
      "ориентация"
    ],
    "hint": "Проверь отступы после поворота.",
    "related": [
      "paramStampPlace",
      "paramStampSize",
      "paramImprintStyle"
    ],
    "element": {
      "type": "range",
      "min": "-25",
      "max": "25",
      "step": "1",
      "value": "0"
    }
  },
  {
    "id": "paramInkWear",
    "tool": "passport",
    "tab": "print",
    "label": "Износ краски",
    "keywords": [
      "чернила",
      "оттиск",
      "потёртость"
    ],
    "hint": "Нарушает сплошность краски. На мелком шрифте достаточно слабого эффекта.",
    "related": [
      "paramStampAlpha",
      "paramStampSize",
      "paramImprintStyle"
    ],
    "element": {
      "type": "range",
      "min": "0",
      "max": "100",
      "step": "1",
      "value": "55"
    }
  },
  {
    "id": "paramFrameNumber",
    "tool": "passport",
    "tab": "record",
    "label": "Номер кадра",
    "keywords": [
      "номер",
      "паспорт",
      "нумерация"
    ],
    "hint": "Задай номер для подписи и паспорта.",
    "related": [
      "paramFrameFormat",
      "paramRecipe",
      "paramOpenGate"
    ],
    "element": {
      "type": "text",
      "value": "24A",
      "maxlength": "12",
      "placeholder": "Без номера"
    }
  },
  {
    "id": "paramFrameFormat",
    "tool": "passport",
    "tab": "record",
    "label": "Формат кадра",
    "keywords": [
      "негатив",
      "паспорт",
      "размер"
    ],
    "hint": "Укажи носитель для паспорта. Пропорции снимка задаются при кадрировании.",
    "related": [
      "paramFrameNumber",
      "paramRecipe",
      "paramRollRatio"
    ],
    "element": {
      "type": "select",
      "hidden": true,
      "options": [
        {
          "value": "35",
          "label": "35 мм"
        },
        {
          "value": "6x6",
          "label": "6×6"
        },
        {
          "value": "6x7",
          "label": "6×7"
        },
        {
          "value": "4x5",
          "label": "4×5"
        }
      ]
    }
  },
  {
    "id": "paramRecipe",
    "tool": "passport",
    "tab": "record",
    "label": "Рецепт",
    "keywords": [
      "данные",
      "паспорт",
      "проявка"
    ],
    "hint": "Перенеси данные в штамп кнопкой под паспортом.",
    "related": [
      "paramFrameNumber",
      "paramFrameFormat",
      "paramImprintText"
    ],
    "element": {
      "type": "select",
      "aria-label": "Рецепт проявки",
      "options": [
        {
          "value": "manual",
          "label": "Ручной"
        },
        {
          "value": "d76",
          "label": "СТ-2 / D-76"
        },
        {
          "value": "rodinal",
          "label": "Родинал / R-09"
        },
        {
          "value": "stand",
          "label": "Стоячая проявка"
        }
      ]
    }
  },
  {
    "id": "paramLensClarity",
    "tool": "lens",
    "tab": "0",
    "label": "Микроконтраст",
    "keywords": [
      "чёткость",
      "объём",
      "clarity"
    ],
    "hint": "Усиливает различия на средних деталях. Проверь лицо и границы ярких объектов.",
    "related": [
      "paramLensTexture",
      "paramLensDehaze",
      "paramLensSharp"
    ]
  },
  {
    "id": "paramLensTexture",
    "tool": "lens",
    "tab": "0",
    "label": "Текстура",
    "keywords": [
      "мелкие детали",
      "фактура",
      "texture"
    ],
    "hint": "Проявляет или смягчает мелкий рисунок. Оцени на волосах и ткани.",
    "related": [
      "paramLensClarity",
      "paramLensSharp",
      "paramLensNoise"
    ]
  },
  {
    "id": "paramLensDehaze",
    "tool": "lens",
    "tab": "0",
    "label": "Удаление дымки",
    "keywords": [
      "туман",
      "воздух",
      "dehaze"
    ],
    "hint": "Углубляет дальние планы. Сохрани часть дымки для передачи расстояния.",
    "related": [
      "paramLensClarity",
      "paramContrast",
      "light-whiteMist"
    ]
  },
  {
    "id": "paramLensSharp",
    "tool": "lens",
    "tab": "1",
    "label": "Резкость",
    "keywords": [
      "детали",
      "шарп",
      "sharp"
    ],
    "hint": "Снизь силу, если на контуре появилась светлая кайма.",
    "related": [
      "paramLensRadius",
      "paramLensMask",
      "paramLensNoise"
    ]
  },
  {
    "id": "paramLensRadius",
    "tool": "lens",
    "tab": "1",
    "label": "Радиус резкости",
    "keywords": [
      "ширина",
      "шарп",
      "контур"
    ],
    "hint": "Определяет ширину подчёркнутого контура при включённой резкости.",
    "related": [
      "paramLensSharp",
      "paramLensMask",
      "paramLensTexture"
    ]
  },
  {
    "id": "paramLensMask",
    "tool": "lens",
    "tab": "1",
    "label": "Маскирование",
    "keywords": [
      "защита кожи",
      "детали",
      "маска"
    ],
    "hint": "Защищает гладкие участки от усиления резкости.",
    "related": [
      "paramLensSharp",
      "paramLensNoise",
      "paramLensRadius"
    ]
  },
  {
    "id": "paramLensNoise",
    "tool": "lens",
    "tab": "1",
    "label": "Яркостный шум",
    "keywords": [
      "шумодав",
      "зернистость",
      "luma"
    ],
    "hint": "Сглаживает перепады яркости. Сравни тени с текстурой волос.",
    "related": [
      "paramLensColorNoise",
      "paramLensTexture",
      "paramLensSharp"
    ]
  },
  {
    "id": "paramLensColorNoise",
    "tool": "lens",
    "tab": "1",
    "label": "Цветной шум",
    "keywords": [
      "шумодав",
      "chroma",
      "пятна"
    ],
    "hint": "Ослабляет мелкие цветные пятна в тенях.",
    "related": [
      "paramLensNoise",
      "paramGrainColor",
      "paramLensMask"
    ]
  },
  {
    "id": "paramLensDistortion",
    "tool": "lens",
    "tab": "2",
    "label": "Дисторсия",
    "keywords": [
      "бочка",
      "изгиб",
      "объектив"
    ],
    "hint": "Выпрямляет изогнутые линии. Следи за обрезкой по краям.",
    "related": [
      "paramLensVertical",
      "paramLensHorizontal",
      "paramRotation"
    ]
  },
  {
    "id": "paramLensVertical",
    "tool": "lens",
    "tab": "2",
    "label": "Вертикали",
    "keywords": [
      "перспектива",
      "архитектура",
      "завал"
    ],
    "hint": "Выравнивает сходящиеся вертикальные линии. Смотри на углы домов.",
    "related": [
      "paramLensHorizontal",
      "paramLensDistortion",
      "paramRotation"
    ]
  },
  {
    "id": "paramLensHorizontal",
    "tool": "lens",
    "tab": "2",
    "label": "Горизонтали",
    "keywords": [
      "перспектива",
      "фасад",
      "завал"
    ],
    "hint": "Исправляет боковую перспективу. Сверь верх и низ фасада.",
    "related": [
      "paramLensVertical",
      "paramLensDistortion",
      "paramRotation"
    ]
  },
  {
    "id": "paramLensSoft",
    "tool": "lens",
    "tab": "3",
    "label": "Мягкий фокус",
    "keywords": [
      "размытие",
      "soft",
      "портрет"
    ],
    "hint": "Смягчает весь кадр. На портрете следи за деталями глаз.",
    "related": [
      "paramLensDiffusion",
      "paramLensTexture",
      "light-blackMist"
    ]
  },
  {
    "id": "paramLensDiffusion",
    "tool": "lens",
    "tab": "3",
    "label": "Диффузия",
    "keywords": [
      "рассеяние",
      "мягкий свет",
      "свечение"
    ],
    "hint": "Рассеивает свет вокруг ярких деталей.",
    "related": [
      "paramLensSpread",
      "paramLensSoft",
      "paramBloom"
    ]
  },
  {
    "id": "paramLensSpread",
    "tool": "lens",
    "tab": "3",
    "label": "Радиус рассеяния",
    "keywords": [
      "диффузия",
      "охват",
      "ширина"
    ],
    "hint": "Определяет охват диффузии. Сначала добавь рассеивание света.",
    "related": [
      "paramLensDiffusion",
      "paramBloomRadius",
      "paramHalationRadius"
    ]
  },
  {
    "id": "paramEmMin",
    "tool": "emulsion",
    "tab": "0",
    "label": "Плотность основы",
    "keywords": [
      "d-min",
      "вуаль",
      "минимум"
    ],
    "hint": "Влияет на самый светлый тон отпечатка.",
    "related": [
      "paramEmMax",
      "paramDevFog",
      "paramEmShoulder"
    ]
  },
  {
    "id": "paramEmMax",
    "tool": "emulsion",
    "tab": "0",
    "label": "Плотность теней",
    "keywords": [
      "d-max",
      "чёрный",
      "максимум"
    ],
    "hint": "Проверь предельную плотность в глубоких тенях.",
    "related": [
      "paramEmMin",
      "paramEmToe",
      "paramFrBlackPoint"
    ]
  },
  {
    "id": "paramEmToe",
    "tool": "emulsion",
    "tab": "0",
    "label": "Переход в тенях",
    "keywords": [
      "toe",
      "кривая",
      "носок"
    ],
    "hint": "Формирует нижний изгиб кривой. Проверь фактуру тёмной ткани.",
    "related": [
      "paramEmMax",
      "paramEmShoulder",
      "paramShadows"
    ]
  },
  {
    "id": "paramEmShoulder",
    "tool": "emulsion",
    "tab": "0",
    "label": "Переход в светах",
    "keywords": [
      "shoulder",
      "плечо",
      "небо"
    ],
    "hint": "Меняет поведение тонов около белого.",
    "related": [
      "paramEmToe",
      "paramEmMin",
      "paramHighlights"
    ]
  },
  {
    "id": "paramEmSensR",
    "tool": "emulsion",
    "tab": "1",
    "label": "Чувствительность к красному",
    "keywords": [
      "спектр",
      "красный",
      "кожа"
    ],
    "hint": "На монохроме меняет яркость красных предметов.",
    "related": [
      "paramEmSensG",
      "paramEmSensB",
      "paramFilterR"
    ]
  },
  {
    "id": "paramEmSensG",
    "tool": "emulsion",
    "tab": "1",
    "label": "Чувствительность к зелёному",
    "keywords": [
      "спектр",
      "зелёный",
      "листва"
    ],
    "hint": "Оцени разделение листвы и окружающих деталей.",
    "related": [
      "paramEmSensR",
      "paramEmSensB",
      "paramFilterG"
    ]
  },
  {
    "id": "paramEmSensB",
    "tool": "emulsion",
    "tab": "1",
    "label": "Чувствительность к синему",
    "keywords": [
      "спектр",
      "синий",
      "небо"
    ],
    "hint": "Сравни небо с облаками до и после изменения.",
    "related": [
      "paramEmSensR",
      "paramEmSensG",
      "paramFilterB"
    ]
  },
  {
    "id": "paramEmDensityR",
    "tool": "emulsion",
    "tab": "2",
    "label": "Плотность R",
    "keywords": [
      "слой",
      "красный",
      "эмульсия"
    ],
    "hint": "Меняет отклик красного слоя. Сравни кирпич и кожу.",
    "related": [
      "paramEmDensityG",
      "paramEmDensityB",
      "paramEmLayers"
    ]
  },
  {
    "id": "paramEmDensityG",
    "tool": "emulsion",
    "tab": "2",
    "label": "Плотность G",
    "keywords": [
      "слой",
      "зелёный",
      "эмульсия"
    ],
    "hint": "Проверь связь оттенков зелени и нейтральных стен.",
    "related": [
      "paramEmDensityR",
      "paramEmDensityB",
      "paramEmLayers"
    ]
  },
  {
    "id": "paramEmDensityB",
    "tool": "emulsion",
    "tab": "2",
    "label": "Плотность B",
    "keywords": [
      "слой",
      "синий",
      "эмульсия"
    ],
    "hint": "Оцени цвет теней и холодных отражений.",
    "related": [
      "paramEmDensityR",
      "paramEmDensityG",
      "paramEmLayers"
    ]
  },
  {
    "id": "paramEmLayers",
    "tool": "emulsion",
    "tab": "2",
    "label": "Влияние слоёв",
    "keywords": [
      "связь",
      "перекрытие",
      "эмульсия"
    ],
    "hint": "Подстраивает взаимодействие цветовых слоёв.",
    "related": [
      "paramEmCross",
      "paramEmDensityB",
      "paramEmDensityR"
    ]
  },
  {
    "id": "paramEmCross",
    "tool": "emulsion",
    "tab": "2",
    "label": "Цветовой кроссовер",
    "keywords": [
      "расхождение",
      "тонирование",
      "цвет"
    ],
    "hint": "Разводит оттенки светов и теней на цветной плёнке.",
    "related": [
      "paramEmLayers",
      "paramCrossProcess",
      "paramSplitShadow"
    ]
  },
  {
    "id": "paramEmCallier",
    "tool": "emulsion",
    "tab": "3",
    "label": "Эффект Каллье",
    "keywords": [
      "контраст",
      "плотность",
      "рассеяние"
    ],
    "hint": "Усиливает плотность тёмных участков отпечатка.",
    "related": [
      "paramEmToe",
      "paramEmMax",
      "paramPaperGrade"
    ]
  },
  {
    "id": "paramEmSpent",
    "tool": "emulsion",
    "tab": "3",
    "label": "Истощение проявителя",
    "keywords": [
      "химия",
      "старение",
      "раствор"
    ],
    "hint": "Имитирует изменение свойств раствора после использования.",
    "related": [
      "paramEmDrift",
      "paramDevTime",
      "paramDevDilution"
    ]
  },
  {
    "id": "paramEmDrift",
    "tool": "emulsion",
    "tab": "3",
    "label": "Отклонение температуры",
    "keywords": [
      "химия",
      "температура",
      "нагрев"
    ],
    "hint": "Поправка относительно температуры выбранного проявителя.",
    "related": [
      "paramDevTemp",
      "paramEmSpent",
      "paramDevTime"
    ]
  },
  {
    "id": "hsl-center",
    "tool": "hsl",
    "tab": "0",
    "label": "Центр диапазона",
    "keywords": [
      "hsl",
      "пипетка",
      "выбор цвета"
    ],
    "hint": "Укажи оттенок на фотографии или по цветовому кругу.",
    "related": [
      "hsl-width",
      "hsl-h",
      "hsl-s"
    ]
  },
  {
    "id": "hsl-width",
    "tool": "hsl",
    "tab": "0",
    "label": "Ширина диапазона",
    "keywords": [
      "hsl",
      "охват",
      "допуск"
    ],
    "hint": "Уменьши ширину, если меняется цвет соседних предметов.",
    "related": [
      "hsl-center",
      "hsl-guard",
      "hsl-s"
    ]
  },
  {
    "id": "hsl-h",
    "tool": "hsl",
    "tab": "0",
    "label": "Оттенок",
    "keywords": [
      "hue",
      "hsl",
      "цветовой тон"
    ],
    "hint": "Сдвигает выбранный цвет по кругу.",
    "related": [
      "hsl-s",
      "hsl-l",
      "hsl-width"
    ]
  },
  {
    "id": "hsl-s",
    "tool": "hsl",
    "tab": "0",
    "label": "Насыщенность оттенка",
    "keywords": [
      "saturation",
      "hsl",
      "выборочный цвет"
    ],
    "hint": "Меняет интенсивность внутри выделенного диапазона.",
    "related": [
      "hsl-l",
      "hsl-d",
      "paramSat"
    ]
  },
  {
    "id": "hsl-l",
    "tool": "hsl",
    "tab": "0",
    "label": "Светлота оттенка",
    "keywords": [
      "lightness",
      "hsl",
      "яркость"
    ],
    "hint": "Осветляет или затемняет выбранную группу цветов.",
    "related": [
      "hsl-h",
      "hsl-s",
      "hsl-d"
    ]
  },
  {
    "id": "hsl-d",
    "tool": "hsl",
    "tab": "0",
    "label": "Плотность оттенка",
    "keywords": [
      "плотность",
      "hsl",
      "глубина"
    ],
    "hint": "Подстрой плотность локального цвета. Проверь мелкие переходы.",
    "related": [
      "hsl-l",
      "hsl-width",
      "hsl-guard"
    ]
  },
  {
    "id": "hsl-guard",
    "tool": "hsl",
    "tab": "1",
    "label": "Защита нейтральных",
    "keywords": [
      "серый",
      "белый",
      "защита"
    ],
    "hint": "Ослабляет изменения на почти серых и белых участках.",
    "related": [
      "hsl-yellow",
      "hsl-green",
      "hsl-width"
    ]
  },
  {
    "id": "hsl-yellow",
    "tool": "hsl",
    "tab": "1",
    "label": "Убрать желтизну",
    "keywords": [
      "лампы",
      "жёлтый",
      "холодный белый"
    ],
    "hint": "Смотри на белую стену и следи за оттенком кожи рядом.",
    "related": [
      "hsl-guard",
      "hsl-green",
      "paramTemp"
    ]
  },
  {
    "id": "hsl-green",
    "tool": "hsl",
    "tab": "1",
    "label": "Убрать зелень",
    "keywords": [
      "зелёный",
      "лампы",
      "магазин"
    ],
    "hint": "Сверь нейтральные поверхности в свете люминесцентных ламп.",
    "related": [
      "hsl-guard",
      "hsl-yellow",
      "paramFrGammaG"
    ]
  },
  {
    "id": "light-roll",
    "tool": "light",
    "tab": "0",
    "label": "Сжатие светов",
    "keywords": [
      "контраст",
      "блики",
      "rolloff"
    ],
    "hint": "Смягчает верхнюю часть диапазона перед печатью.",
    "related": [
      "paramHighlights",
      "paramEmShoulder",
      "light-threshold"
    ]
  },
  {
    "id": "light-threshold",
    "tool": "light",
    "tab": "0",
    "label": "Порог источников",
    "keywords": [
      "блики",
      "точки света",
      "неон"
    ],
    "hint": "Определяет, вокруг каких источников появятся эффекты.",
    "related": [
      "light-scatter",
      "light-neon",
      "light-ghost"
    ]
  },
  {
    "id": "light-scatter",
    "tool": "light",
    "tab": "0",
    "label": "Рассеивание",
    "keywords": [
      "ореол",
      "свет",
      "glow"
    ],
    "hint": "Добавляет рассеянный свет от ярких объектов.",
    "related": [
      "light-radius",
      "light-threshold",
      "paramBloom"
    ]
  },
  {
    "id": "light-radius",
    "tool": "light",
    "tab": "0",
    "label": "Радиус света",
    "keywords": [
      "ореол",
      "охват",
      "ширина"
    ],
    "hint": "Расширяет область вокруг источника.",
    "related": [
      "light-scatter",
      "light-neon",
      "paramBloomRadius"
    ]
  },
  {
    "id": "light-neon",
    "tool": "light",
    "tab": "0",
    "label": "Неон",
    "keywords": [
      "ночь",
      "вывески",
      "свечение"
    ],
    "hint": "Усиливает цветное свечение ярких источников.",
    "related": [
      "light-tint",
      "light-threshold",
      "light-radius"
    ]
  },
  {
    "id": "light-tint",
    "tool": "light",
    "tab": "0",
    "label": "Цвет ореола",
    "keywords": [
      "поворот",
      "оттенок",
      "неон"
    ],
    "hint": "Смещает цвет вокруг ярких точек.",
    "related": [
      "light-neon",
      "light-scatter",
      "paramHalation"
    ]
  },
  {
    "id": "light-blackMist",
    "tool": "light",
    "tab": "1",
    "label": "Black Mist",
    "keywords": [
      "чёрный туман",
      "фильтр",
      "смягчение"
    ],
    "hint": "Смягчает свет с сохранением плотности теней.",
    "related": [
      "light-whiteMist",
      "light-wet",
      "paramLensDiffusion"
    ]
  },
  {
    "id": "light-whiteMist",
    "tool": "light",
    "tab": "1",
    "label": "White Mist",
    "keywords": [
      "дымка",
      "вуаль",
      "туман"
    ],
    "hint": "Добавляет светлую вуаль. Сравни глубину тёмных областей.",
    "related": [
      "light-blackMist",
      "light-wet",
      "paramLensDehaze"
    ]
  },
  {
    "id": "light-wet",
    "tool": "light",
    "tab": "1",
    "label": "Влажная линза",
    "keywords": [
      "дождь",
      "влага",
      "стекло"
    ],
    "hint": "Имитирует свет через влажную оптику. Попробуй на ночной улице.",
    "related": [
      "light-blackMist",
      "light-ghost",
      "light-neon"
    ]
  },
  {
    "id": "light-ghost",
    "tool": "light",
    "tab": "2",
    "label": "Старая оптика",
    "keywords": [
      "блики",
      "отражения",
      "ghost"
    ],
    "hint": "Добавляет цветные отражения ярких источников.",
    "related": [
      "light-threshold",
      "light-flare",
      "paramChroma"
    ]
  },
  {
    "id": "light-flare",
    "tool": "light",
    "tab": "2",
    "label": "Направленный блик",
    "keywords": [
      "полоса",
      "луч",
      "flare"
    ],
    "hint": "Вытягивает свет вдоль выбранной оси.",
    "related": [
      "light-angle",
      "light-threshold",
      "paramHalationStreak"
    ]
  },
  {
    "id": "light-angle",
    "tool": "light",
    "tab": "2",
    "label": "Направление блика",
    "keywords": [
      "угол",
      "ось",
      "поворот"
    ],
    "hint": "Разверни полосу по линии движения в кадре.",
    "related": [
      "light-flare",
      "light-ghost",
      "paramHalationStreak"
    ]
  },
  {
    "id": "print-solar",
    "tool": "print",
    "tab": "0",
    "label": "Соляризация отпечатка",
    "keywords": [
      "обращение",
      "отпечаток",
      "негатив"
    ],
    "hint": "Обращает часть тонов в экспериментальной печати.",
    "related": [
      "print-limit",
      "print-bleach",
      "paramSabattier"
    ]
  },
  {
    "id": "print-limit",
    "tool": "print",
    "tab": "0",
    "label": "Порог обращения",
    "keywords": [
      "порог",
      "соляризация",
      "негатив"
    ],
    "hint": "Переносит границу инверсии в другую часть диапазона.",
    "related": [
      "print-solar",
      "paramXSolarLimit",
      "print-bleach"
    ]
  },
  {
    "id": "print-bleach",
    "tool": "print",
    "tab": "0",
    "label": "Обесцвечивание",
    "keywords": [
      "отбеливание",
      "химия",
      "серебро"
    ],
    "hint": "Ослабляет цвет в экспериментальной печати.",
    "related": [
      "print-solar",
      "print-register",
      "paramDyeFade"
    ]
  },
  {
    "id": "print-repeat",
    "tool": "print",
    "tab": "0",
    "label": "Повторная экспозиция",
    "keywords": [
      "мультиэкспозиция",
      "второй кадр",
      "двойная"
    ],
    "hint": "Добавь второй кадр или смести копию текущего снимка.",
    "related": [
      "print-repeatX",
      "print-repeatY",
      "print-register"
    ]
  },
  {
    "id": "print-repeatX",
    "tool": "print",
    "tab": "0",
    "label": "Сдвиг экспозиции по X",
    "keywords": [
      "второй кадр",
      "горизонталь",
      "повтор"
    ],
    "hint": "Двигает второй отпечаток влево и вправо.",
    "related": [
      "print-repeat",
      "print-repeatY",
      "print-register"
    ]
  },
  {
    "id": "print-repeatY",
    "tool": "print",
    "tab": "0",
    "label": "Сдвиг экспозиции по Y",
    "keywords": [
      "второй кадр",
      "вертикаль",
      "повтор"
    ],
    "hint": "Двигает второй отпечаток вверх и вниз.",
    "related": [
      "print-repeat",
      "print-repeatX",
      "print-register"
    ]
  },
  {
    "id": "print-register",
    "tool": "print",
    "tab": "1",
    "label": "Смещение эмульсий",
    "keywords": [
      "каналы",
      "приводка",
      "совмещение"
    ],
    "hint": "Разводит цветовые слои по границе контуров.",
    "related": [
      "print-uneven",
      "paramChroma",
      "paramEmLayers"
    ]
  },
  {
    "id": "print-uneven",
    "tool": "print",
    "tab": "1",
    "label": "Неравномерность печати",
    "keywords": [
      "проявка",
      "пятна",
      "химия"
    ],
    "hint": "Имитирует разную интенсивность обработки по поверхности.",
    "related": [
      "print-register",
      "paramUnevenDensity",
      "paramUniformRandom"
    ]
  },
  {
    "id": "print-glass",
    "tool": "print",
    "tab": "2",
    "label": "Фактурное стекло",
    "keywords": [
      "стекло",
      "оттиск",
      "печать"
    ],
    "hint": "Меняет фактуру отпечатка под стеклом.",
    "related": [
      "print-retake",
      "paramGrainSize",
      "paramPaperSurface"
    ]
  },
  {
    "id": "print-retake",
    "tool": "print",
    "tab": "2",
    "label": "Пересъёмка отпечатка",
    "keywords": [
      "копия",
      "оттиск",
      "репродукция"
    ],
    "hint": "Имитирует повторное фотографирование бумаги.",
    "related": [
      "print-glass",
      "paramPaper",
      "paramPaperSurface"
    ]
  },
  {
    "id": "mount-width",
    "tool": "mount",
    "tab": "0",
    "label": "Ширина кромки",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Меняет толщину края выбранной рамки.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-density"
    ]
  },
  {
    "id": "mount-density",
    "tool": "mount",
    "tab": "0",
    "label": "Плотность основы",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Сравни плотность бумаги со светлыми участками фотографии.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-warmth",
    "tool": "mount",
    "tab": "0",
    "label": "Теплота бумаги",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Согласуй тон бумаги с балансом белого.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-texture",
    "tool": "mount",
    "tab": "0",
    "label": "Фактура кромки",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Добавляет фактуру поверхности по краям.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-adapt",
    "tool": "mount",
    "tab": "0",
    "label": "Адаптация к снимку",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Подстраивает материал под содержимое кадра.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-spill",
    "tool": "mount",
    "tab": "0",
    "label": "Проникновение света",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Впускает свет со стороны кромки.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-wear",
    "tool": "mount",
    "tab": "0",
    "label": "Износ основы",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Состаривает поверхность основы.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-rough",
    "tool": "mount",
    "tab": "1",
    "label": "Неровность края",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Меняет ровность линии обреза.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-round",
    "tool": "mount",
    "tab": "1",
    "label": "Скругление углов",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Смягчает углы окна.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-holes",
    "tool": "mount",
    "tab": "1",
    "label": "Видимость перфорации",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Меняет выраженность отверстий на совместимой рамке.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-partial",
    "tool": "mount",
    "tab": "1",
    "label": "Частичная перфорация",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Позволяет оставить видимой только часть отверстий.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-left",
    "tool": "mount",
    "tab": "2",
    "label": "Левое поле",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Добавляет место у левого края.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-right",
    "tool": "mount",
    "tab": "2",
    "label": "Правое поле",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Добавляет место у правого края.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-top",
    "tool": "mount",
    "tab": "2",
    "label": "Верхнее поле",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Меняет отступ над фотографией.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-bottom",
    "tool": "mount",
    "tab": "2",
    "label": "Нижнее поле",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Добавляет место под подпись.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-dx",
    "tool": "mount",
    "tab": "2",
    "label": "Сдвиг рамки по X",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Смещает изображение в пределах рамки по горизонтали.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  },
  {
    "id": "mount-dy",
    "tool": "mount",
    "tab": "2",
    "label": "Сдвиг рамки по Y",
    "keywords": [
      "рамка",
      "материал",
      "поля"
    ],
    "hint": "Смещает изображение по высоте окна.",
    "related": [
      "paramFrame",
      "paramMatSize",
      "mount-width"
    ]
  }
];
