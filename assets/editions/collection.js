// Макеты в координатах редактора. Значение photo обозначает один исходный снимок во всей серии.
const PhotoEditions = [
  {
    "key": "sight",
    "name": "Слепое пятно",
    "group": "solo",
    "fmt": "4:5",
    "desc": "Прямоугольник бумаги закрывает главный объект. На следующем листе в этом же месте остаётся только вырезанная деталь.",
    "tip": "Выбери кадр с одной фигурой чуть правее центра. Плашка и деталь двигаются независимо.",
    "palette": {
      "paper": "#e0dfd8",
      "ink": "#191918",
      "accent": "#194de3",
      "gray": "#a09e97"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 74,
            "y": 92,
            "w": 932,
            "h": 1090
          },
          {
            "type": "rect",
            "x": 560,
            "y": 414,
            "w": 288,
            "h": 410,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "I",
            "x": 74,
            "y": 1214,
            "w": 100,
            "fs": 22,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "ВНЕ ПОЛЯ",
            "x": 560,
            "y": 1214,
            "w": 360,
            "fs": 22,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 560,
            "y": 414,
            "w": 288,
            "h": 410,
            "zoom": 2.66,
            "dx": -83,
            "dy": -5
          },
          {
            "type": "rect",
            "x": 74,
            "y": 414,
            "w": 52,
            "h": 3,
            "color": "accent"
          },
          {
            "type": "rect",
            "x": 74,
            "y": 821,
            "w": 52,
            "h": 3,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "II",
            "x": 74,
            "y": 1214,
            "w": 100,
            "fs": 22,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "zoom": 1.8,
            "dx": -22,
            "dy": 3,
            "mask": "blind"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 562,
            "y": 470,
            "w": 332,
            "h": 386,
            "zoom": 3.4,
            "dx": 48,
            "dy": 12,
            "flipX": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 371,
            "w": 1080,
            "h": 608
          },
          {
            "type": "text",
            "text": "III",
            "x": 74,
            "y": 1214,
            "w": 100,
            "fs": 22,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 560,
            "y": 1215,
            "w": 288,
            "h": 7,
            "color": "accent"
          }
        ]
      }
    ]
  },
  {
    "key": "fault",
    "name": "Сдвиг грунта",
    "group": "solo",
    "fmt": "1:1",
    "desc": "Три горизонтальных среза одного снимка расходятся, как берега по разные стороны разлома.",
    "tip": "Попробуй фасад или линию деревьев. На последнем листе сохраняется исходная ориентация кадра.",
    "palette": {
      "paper": "#16191a",
      "ink": "#d5d5cd",
      "accent": "#b2d1de",
      "gray": "#333b40"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 154,
            "w": 1080,
            "h": 772,
            "mask": "shelfTop"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 51,
            "y": 188,
            "w": 1029,
            "h": 772,
            "zoom": 1.08,
            "dx": 3,
            "dy": -2,
            "mask": "shelfBottom"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 46,
            "w": 888,
            "h": 325,
            "zoom": 1.3,
            "dx": -9,
            "dy": 14
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 104,
            "y": 385,
            "w": 976,
            "h": 275,
            "zoom": 1.3,
            "dx": 0,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 674,
            "w": 742,
            "h": 260,
            "zoom": 1.3,
            "dx": 12,
            "dy": -14
          },
          {
            "type": "rect",
            "x": 900,
            "y": 674,
            "w": 180,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 448,
            "y": 0,
            "w": 166,
            "h": 1080,
            "zoom": 1.38,
            "dx": 13,
            "dy": -8
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 624,
            "y": 0,
            "w": 456,
            "h": 1080,
            "zoom": 1.65,
            "dx": -27,
            "dy": 8
          },
          {
            "type": "text",
            "text": "−",
            "x": 48,
            "y": 492,
            "w": 142,
            "fs": 74,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 58,
            "y": 196,
            "w": 964,
            "h": 688
          }
        ]
      }
    ]
  },
  {
    "key": "reverse",
    "name": "Обратная тяга",
    "group": "solo",
    "fmt": "16:9",
    "desc": "Пустая полоса входит в изображение с края. За ней тот же кадр возвращается зеркально.",
    "tip": "Подойдёт широкая улица с уходящей вглубь перспективой. Все пять экранов собраны из одного файла.",
    "palette": {
      "paper": "#08090b",
      "ink": "#d9dde1",
      "accent": "#2457de",
      "gray": "#465264"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 988,
            "h": 608
          },
          {
            "type": "rect",
            "x": 1004,
            "y": 0,
            "w": 12,
            "h": 608,
            "color": "accent"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 1032,
            "y": 0,
            "w": 48,
            "h": 608,
            "flipX": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 677,
            "h": 608
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 721,
            "y": 0,
            "w": 359,
            "h": 608,
            "flipX": true
          },
          {
            "type": "rect",
            "x": 690,
            "y": 208,
            "w": 18,
            "h": 192,
            "color": "accent"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 473,
            "h": 608,
            "zoom": 1.23,
            "dx": 9,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 607,
            "y": 0,
            "w": 473,
            "h": 608,
            "zoom": 1.23,
            "dx": -9,
            "dy": 0,
            "flipX": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 208,
            "h": 608
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 232,
            "y": 0,
            "w": 848,
            "h": 608,
            "zoom": 1.04,
            "dx": 1,
            "dy": 0,
            "flipX": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 608,
            "flipX": true
          }
        ]
      }
    ]
  },
  {
    "key": "sieve",
    "name": "Линия воды",
    "group": "solo",
    "fmt": "3:4",
    "desc": "Последовательность узких отражений сливается в одно перевёрнутое поле.",
    "tip": "Сверху оставь спокойное небо. В нижней части по отдельности смещай отражения.",
    "palette": {
      "paper": "#c8d2d3",
      "ink": "#15232c",
      "accent": "#6a8189",
      "gray": "#94a4ac"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 78,
            "y": 234,
            "w": 924,
            "h": 616
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 78,
            "y": 856,
            "w": 924,
            "h": 57,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 136,
            "y": 923,
            "w": 813,
            "h": 38,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 219,
            "y": 973,
            "w": 619,
            "h": 22,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 423,
            "y": 1015,
            "w": 281,
            "h": 12,
            "flipY": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 622
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 625,
            "w": 1080,
            "h": 226,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 865,
            "w": 1080,
            "h": 170,
            "zoom": 1.14,
            "dx": 5,
            "dy": -3,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 1053,
            "w": 1080,
            "h": 104,
            "zoom": 1.26,
            "dx": -9,
            "dy": 3,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 1198,
            "w": 1080,
            "h": 48,
            "zoom": 1.56,
            "dx": 14,
            "dy": 5,
            "flipY": true
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440,
            "zoom": 1.38,
            "dx": -6,
            "dy": 11,
            "flipY": true
          },
          {
            "type": "rect",
            "x": 0,
            "y": 616,
            "w": 1080,
            "h": 12,
            "color": "paper"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 649,
            "w": 1080,
            "h": 3,
            "color": "paper"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 78,
            "y": 680,
            "w": 924,
            "h": 616,
            "flipY": true
          },
          {
            "type": "rect",
            "x": 78,
            "y": 626,
            "w": 924,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 78,
            "y": 652,
            "w": 924,
            "h": 6,
            "color": "ink"
          }
        ]
      }
    ]
  },
  {
    "key": "room",
    "name": "Площадь комнаты",
    "group": "solo",
    "fmt": "A5",
    "desc": "Фотография постепенно сворачивается в план помещения. У каждого угла остаётся свой фрагмент.",
    "tip": "Снимок интерьера или пустого двора. Уменьши поля в тех частях, где хочется сохранить детали.",
    "palette": {
      "paper": "#eae6df",
      "ink": "#252423",
      "accent": "#be3827",
      "gray": "#9f9e95"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 100,
            "y": 184,
            "w": 880,
            "h": 1140,
            "mask": "corner"
          },
          {
            "type": "text",
            "text": "а",
            "x": 100,
            "y": 1380,
            "w": 100,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 666,
            "y": 988,
            "w": 18,
            "h": 336,
            "color": "accent"
          },
          {
            "type": "rect",
            "x": 666,
            "y": 988,
            "w": 314,
            "h": 18,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 100,
            "y": 184,
            "w": 541,
            "h": 771,
            "zoom": 1.55,
            "dx": 17,
            "dy": 10
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 697,
            "y": 184,
            "w": 283,
            "h": 771,
            "zoom": 1.8,
            "dx": -24,
            "dy": 18
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 100,
            "y": 1013,
            "w": 541,
            "h": 311,
            "zoom": 1.7,
            "dx": 17,
            "dy": -28
          },
          {
            "type": "text",
            "text": "б",
            "x": 100,
            "y": 1380,
            "w": 100,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 100,
            "y": 184,
            "w": 880,
            "h": 271,
            "zoom": 1.65,
            "dx": 2,
            "dy": 26
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 697,
            "y": 490,
            "w": 283,
            "h": 834,
            "zoom": 1.42,
            "dx": -14,
            "dy": -6
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 100,
            "y": 490,
            "w": 178,
            "h": 834,
            "zoom": 1.5,
            "dx": 23,
            "dy": -8
          },
          {
            "type": "rect",
            "x": 278,
            "y": 1306,
            "w": 184,
            "h": 18,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 603,
            "y": 1306,
            "w": 94,
            "h": 18,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "в",
            "x": 100,
            "y": 1380,
            "w": 100,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 295,
            "y": 471,
            "w": 385,
            "h": 833
          },
          {
            "type": "rect",
            "x": 680,
            "y": 1286,
            "w": 300,
            "h": 18,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "г",
            "x": 100,
            "y": 1380,
            "w": 100,
            "fs": 32,
            "color": "paper",
            "face": "mono"
          }
        ]
      }
    ]
  },
  {
    "key": "redshift",
    "name": "Красное смещение",
    "group": "solo",
    "fmt": "4:5",
    "desc": "Одна красная плоскость движется сквозь кадр и оставляет после себя увеличенную полосу изображения.",
    "tip": "Лучше работает с почти бесцветным снимком. Плашки можно перекрасить или отключить.",
    "palette": {
      "paper": "#161416",
      "ink": "#ece7dd",
      "accent": "#df3127",
      "gray": "#916059"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 183,
            "w": 1080,
            "h": 984
          },
          {
            "type": "rect",
            "x": 0,
            "y": 183,
            "w": 181,
            "h": 984,
            "color": "accent",
            "blend": "multiply"
          },
          {
            "type": "rect",
            "x": 181,
            "y": 131,
            "w": 4,
            "h": 1088,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 183,
            "w": 1080,
            "h": 984
          },
          {
            "type": "rect",
            "x": 211,
            "y": 183,
            "w": 293,
            "h": 984,
            "color": "accent",
            "o": 0.58,
            "blend": "multiply"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 505,
            "y": 131,
            "w": 142,
            "h": 1088,
            "zoom": 1.65,
            "dx": 12,
            "dy": 5
          },
          {
            "type": "rect",
            "x": 647,
            "y": 131,
            "w": 4,
            "h": 1088,
            "color": "accent"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 722,
            "h": 1350,
            "zoom": 1.4,
            "dx": 15,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 754,
            "y": 0,
            "w": 326,
            "h": 1350,
            "zoom": 2.35,
            "dx": -46,
            "dy": -4
          },
          {
            "type": "rect",
            "x": 205,
            "y": 0,
            "w": 9,
            "h": 1350,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 183,
            "w": 1080,
            "h": 984
          },
          {
            "type": "rect",
            "x": 998,
            "y": 183,
            "w": 82,
            "h": 984,
            "color": "accent",
            "blend": "multiply"
          },
          {
            "type": "rect",
            "x": 998,
            "y": 131,
            "w": 4,
            "h": 1088,
            "color": "accent"
          }
        ]
      }
    ]
  },
  {
    "key": "passing",
    "name": "Разъезд",
    "group": "montage",
    "fmt": "4:5",
    "desc": "Два кадра пересекаются по диагонали и меняются местами. При пролистывании линия стыка проходит через весь экран.",
    "tip": "Сведи две улицы или одинаковый вид в разное время суток. Лучше, если горизонты совпадают.",
    "palette": {
      "paper": "#161619",
      "ink": "#efeee9",
      "accent": "#92a1ac",
      "gray": "#41444c"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "east"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "eastRest"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "transit"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "transitRest"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "west"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "westRest"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 92,
            "y": 385,
            "w": 442,
            "h": 581
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 546,
            "y": 385,
            "w": 442,
            "h": 581
          }
        ]
      }
    ]
  },
  {
    "key": "unseen",
    "name": "За стеной",
    "group": "montage",
    "fmt": "1:1",
    "desc": "Одна и та же ступенчатая тень постепенно открывает соседние комнаты.",
    "tip": "Четыре вертикали с разной глубиной. Важно, что остаётся видимым у нижнего края.",
    "palette": {
      "paper": "#161b22",
      "ink": "#e1e1dc",
      "accent": "#50647f",
      "gray": "#48505b"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "stairDown"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 733,
            "y": 56,
            "w": 285,
            "h": 252
          },
          {
            "type": "rect",
            "x": 733,
            "y": 321,
            "w": 285,
            "h": 6,
            "color": "ink"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "stairUp"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 60,
            "y": 784,
            "w": 283,
            "h": 238,
            "zoom": 1.65,
            "dx": 21,
            "dy": 24
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "stairDown"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 733,
            "y": 56,
            "w": 285,
            "h": 252
          },
          {
            "type": "rect",
            "x": 733,
            "y": 321,
            "w": 285,
            "h": 6,
            "color": "paper"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "stairUp"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 60,
            "y": 784,
            "w": 283,
            "h": 238,
            "zoom": 1.65,
            "dx": 21,
            "dy": 24
          }
        ]
      }
    ]
  },
  {
    "key": "intermission",
    "name": "Между рейсами",
    "group": "montage",
    "fmt": "16:9",
    "desc": "Одно место остаётся на краю, пока через центр проходят четыре разных сцены. В финале место впервые видно целиком.",
    "tip": "Возьми один общий план и четыре случайных события. Если выбрать все пять файлов, первый станет сквозным.",
    "palette": {
      "paper": "#101316",
      "ink": "#d5d8db",
      "accent": "#e3b258",
      "gray": "#2f3c42"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 252,
            "h": 608
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 269,
            "y": 64,
            "w": 748,
            "h": 480
          },
          {
            "type": "rect",
            "x": 269,
            "y": 566,
            "w": 59,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 172,
            "h": 608,
            "zoom": 1.17,
            "dx": 7,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 189,
            "y": 64,
            "w": 828,
            "h": 480
          },
          {
            "type": "rect",
            "x": 442,
            "y": 566,
            "w": 59,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 92,
            "h": 608,
            "zoom": 1.33,
            "dx": 12,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 109,
            "y": 64,
            "w": 908,
            "h": 480
          },
          {
            "type": "rect",
            "x": 698,
            "y": 566,
            "w": 59,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 5,
            "x": 29,
            "y": 64,
            "w": 988,
            "h": 480
          },
          {
            "type": "rect",
            "x": 958,
            "y": 566,
            "w": 59,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 608
          }
        ]
      }
    ]
  },
  {
    "key": "table",
    "name": "За одним столом",
    "group": "montage",
    "fmt": "3:2",
    "desc": "Четыре человека занимают края одного стола. При каждом повороте страницы меняется точка зрения.",
    "tip": "Собери четыре портрета разного масштаба. Середина листа остаётся свободной.",
    "palette": {
      "paper": "#d5cabb",
      "ink": "#251f1b",
      "accent": "#883521",
      "gray": "#9a9084"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 372,
            "h": 720
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 718,
            "y": 199,
            "w": 362,
            "h": 322
          },
          {
            "type": "rect",
            "x": 411,
            "y": 191,
            "w": 3,
            "h": 338,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 674,
            "y": 191,
            "w": 3,
            "h": 338,
            "color": "ink"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 222,
            "y": 0,
            "w": 636,
            "h": 265
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 222,
            "y": 455,
            "w": 636,
            "h": 265
          },
          {
            "type": "rect",
            "x": 154,
            "y": 265,
            "w": 31,
            "h": 190,
            "color": "accent"
          },
          {
            "type": "rect",
            "x": 895,
            "y": 265,
            "w": 31,
            "h": 190,
            "color": "accent"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 350,
            "h": 720
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 730,
            "y": 0,
            "w": 350,
            "h": 720
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 379,
            "y": 0,
            "w": 322,
            "h": 175
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 379,
            "y": 545,
            "w": 322,
            "h": 175
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 0,
            "y": 198,
            "w": 296,
            "h": 322
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 701,
            "y": 0,
            "w": 379,
            "h": 720
          },
          {
            "type": "rect",
            "x": 329,
            "y": 191,
            "w": 3,
            "h": 338,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 668,
            "y": 191,
            "w": 3,
            "h": 338,
            "color": "ink"
          }
        ]
      }
    ]
  },
  {
    "key": "indigo",
    "name": "После синего",
    "group": "montage",
    "fmt": "3:4",
    "desc": "Синий занимает сначала шов, потом почти весь лист. Кадры возвращаются с противоположного края.",
    "tip": "Три фотографии, связанные одним оттенком. У каждого изображения есть увеличенный повтор.",
    "palette": {
      "paper": "#d8dce0",
      "ink": "#131722",
      "accent": "#164cd4",
      "gray": "#8d9baa"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 68,
            "y": 100,
            "w": 944,
            "h": 1240
          },
          {
            "type": "rect",
            "x": 680,
            "y": 0,
            "w": 27,
            "h": 1440,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 100,
            "w": 380,
            "h": 1240,
            "zoom": 1.57,
            "dx": 18,
            "dy": 4
          },
          {
            "type": "rect",
            "x": 380,
            "y": 0,
            "w": 327,
            "h": 1440,
            "color": "accent"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 707,
            "y": 100,
            "w": 373,
            "h": 1240
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 380,
            "y": 436,
            "w": 327,
            "h": 568,
            "zoom": 1.85,
            "dx": -22,
            "dy": 5
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 100,
            "w": 380,
            "h": 1240
          },
          {
            "type": "rect",
            "x": 380,
            "y": 0,
            "w": 327,
            "h": 1440,
            "color": "accent"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 707,
            "y": 100,
            "w": 373,
            "h": 1240,
            "zoom": 1.55,
            "dx": 20,
            "dy": -8
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 68,
            "y": 100,
            "w": 944,
            "h": 1240,
            "zoom": 1.26,
            "dx": 6,
            "dy": -3
          },
          {
            "type": "rect",
            "x": 380,
            "y": 0,
            "w": 27,
            "h": 1440,
            "color": "accent"
          }
        ]
      }
    ]
  },
  {
    "key": "turn",
    "name": "Поворот головы",
    "group": "montage",
    "fmt": "9:16",
    "desc": "Узкое окно сдвигается на каждом листе. Прошлая сцена остаётся сбоку коротким послесветом.",
    "tip": "Сними маршрут в пяти вертикальных кадрах. Горизонт лучше сохранять на одной высоте.",
    "palette": {
      "paper": "#0e0f12",
      "ink": "#dddddb",
      "accent": "#96acdf",
      "gray": "#373b43"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 765,
            "h": 1920
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 801,
            "y": 506,
            "w": 239,
            "h": 908
          },
          {
            "type": "text",
            "text": "↗",
            "x": 815,
            "y": 1482,
            "w": 160,
            "fs": 68,
            "color": "ink",
            "face": "symbol"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 506,
            "w": 232,
            "h": 908,
            "zoom": 1.9,
            "dx": -38,
            "dy": -4
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 264,
            "y": 0,
            "w": 816,
            "h": 1920
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 506,
            "w": 125,
            "h": 908,
            "zoom": 1.4,
            "dx": 8,
            "dy": 0
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 144,
            "y": 0,
            "w": 792,
            "h": 1920
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 955,
            "y": 506,
            "w": 125,
            "h": 908
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 0,
            "y": 0,
            "w": 816,
            "h": 1920
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 848,
            "y": 506,
            "w": 232,
            "h": 908,
            "zoom": 1.18,
            "dx": 5,
            "dy": 0
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 5,
            "x": 315,
            "y": 0,
            "w": 765,
            "h": 1920
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 40,
            "y": 506,
            "w": 239,
            "h": 908,
            "zoom": 2,
            "dx": 15,
            "dy": -6
          },
          {
            "type": "text",
            "text": "↙",
            "x": 130,
            "y": 1482,
            "w": 140,
            "fs": 68,
            "color": "ink",
            "face": "symbol"
          }
        ]
      }
    ]
  },
  {
    "key": "thread",
    "name": "Третий берег",
    "group": "montage",
    "fmt": "4:5",
    "desc": "Две истории идут параллельно. Узкая полоса третьего кадра прерывает обе и к финалу занимает весь лист.",
    "tip": "Сначала два разных сюжета, потом объединяющий кадр. Для последнего оставь запас по краям.",
    "palette": {
      "paper": "#dedfd8",
      "ink": "#1b2226",
      "accent": "#314f54",
      "gray": "#848f8b"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 62,
            "y": 88,
            "w": 956,
            "h": 549
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 62,
            "y": 713,
            "w": 956,
            "h": 549
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 62,
            "y": 660,
            "w": 956,
            "h": 30
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 669,
            "h": 552
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 411,
            "y": 798,
            "w": 669,
            "h": 552
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 62,
            "y": 570,
            "w": 956,
            "h": 210,
            "zoom": 1.15,
            "dx": 4,
            "dy": 6
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 442,
            "h": 442
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 638,
            "y": 908,
            "w": 442,
            "h": 442
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 460,
            "w": 1080,
            "h": 430,
            "zoom": 1.12,
            "dx": -3,
            "dy": 2
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 130,
            "w": 1080,
            "h": 1090
          },
          {
            "type": "rect",
            "x": 62,
            "y": 61,
            "w": 380,
            "h": 5,
            "color": "accent"
          },
          {
            "type": "rect",
            "x": 638,
            "y": 1284,
            "w": 380,
            "h": 5,
            "color": "accent"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350
          }
        ]
      }
    ]
  },
  {
    "key": "departure",
    "name": "Из города Н.",
    "group": "book",
    "fmt": "A5",
    "desc": "Маленькая книга, где одна фраза проходит через шесть страниц. На сгибах остаётся запас под переплёт.",
    "tip": "Подставь четыре снимка дороги. Весь текст набран отдельными слоями, его можно заменить своим.",
    "palette": {
      "paper": "#e7e2d7",
      "ink": "#151d25",
      "accent": "#324f76",
      "gray": "#90918a"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "Из города",
            "x": 75,
            "y": 83,
            "w": 930,
            "fs": 166,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "Н.",
            "x": 68,
            "y": 215,
            "w": 680,
            "fs": 395,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 420,
            "y": 531,
            "w": 545,
            "h": 746
          },
          {
            "type": "text",
            "text": "Письмо без адреса",
            "x": 79,
            "y": 1416,
            "w": 810,
            "fs": 27,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 95,
            "y": 146,
            "w": 818,
            "h": 1130,
            "zoom": 1.39,
            "dx": 11,
            "dy": 7
          },
          {
            "type": "text",
            "text": "Я уехал утром,",
            "x": 95,
            "y": 1334,
            "w": 872,
            "fs": 56,
            "color": "paper",
            "face": "serif",
            "italic": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 148,
            "y": 320,
            "w": 840,
            "h": 559
          },
          {
            "type": "text",
            "text": "когда буквы",
            "x": 148,
            "y": 977,
            "w": 830,
            "fs": 75,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "на вывеске",
            "x": 313,
            "y": 1060,
            "w": 675,
            "fs": 75,
            "color": "ink",
            "face": "serif",
            "italic": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "ещё",
            "x": 90,
            "y": 190,
            "w": 648,
            "fs": 193,
            "color": "accent",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 90,
            "y": 465,
            "w": 342,
            "h": 698
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 452,
            "y": 465,
            "w": 454,
            "h": 698,
            "zoom": 1.45,
            "dx": -16,
            "dy": 8
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 131,
            "y": 80,
            "w": 875,
            "h": 1116
          },
          {
            "type": "text",
            "text": "не погасли.",
            "x": 131,
            "y": 1293,
            "w": 830,
            "fs": 87,
            "color": "paper",
            "face": "serif",
            "italic": true
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 98,
            "y": 1205,
            "w": 192,
            "h": 211
          },
          {
            "type": "text",
            "text": "Н.",
            "x": 794,
            "y": 1183,
            "w": 211,
            "fs": 181,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "rect",
            "x": 305,
            "y": 1412,
            "w": 440,
            "h": 3,
            "color": "ink"
          }
        ]
      }
    ]
  },
  {
    "key": "flight",
    "name": "Лестничный пролёт",
    "group": "book",
    "fmt": "4:5",
    "desc": "Текст занимает ступени, а снимок заполняет оставшуюся часть листа. Каждый шаг меняет соотношение текста и изображения.",
    "tip": "Три фотографии с геометрией дома. Строки можно независимо сдвигать вверх и вниз.",
    "palette": {
      "paper": "#e1e3df",
      "ink": "#121616",
      "accent": "#1953cc",
      "gray": "#899ca0"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "stairsRoof"
          },
          {
            "type": "text",
            "text": "Лестничный",
            "x": 64,
            "y": 919,
            "w": 926,
            "fs": 132,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "пролёт",
            "x": 370,
            "y": 1050,
            "w": 670,
            "fs": 132,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "rect",
            "x": 64,
            "y": 1226,
            "w": 271,
            "h": 23,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "первый",
            "x": 53,
            "y": 57,
            "w": 645,
            "fs": 110,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "stairsFloor"
          },
          {
            "type": "text",
            "text": "01",
            "x": 53,
            "y": 220,
            "w": 140,
            "fs": 30,
            "color": "accent",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "zoom": 1.3,
            "dx": 3,
            "dy": 11,
            "mask": "stairsRoof"
          },
          {
            "type": "text",
            "text": "02",
            "x": 62,
            "y": 1198,
            "w": 168,
            "fs": 38,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "второй",
            "x": 388,
            "y": 1022,
            "w": 643,
            "fs": 144,
            "color": "paper",
            "weight": 700,
            "tracking": -6
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "text",
            "text": "третий",
            "x": 53,
            "y": 61,
            "w": 645,
            "fs": 110,
            "color": "paper",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "stairsFloor"
          },
          {
            "type": "text",
            "text": "03",
            "x": 55,
            "y": 229,
            "w": 156,
            "fs": 30,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 289,
            "y": 94,
            "w": 705,
            "h": 1140
          },
          {
            "type": "text",
            "text": "↥",
            "x": 68,
            "y": 1147,
            "w": 120,
            "fs": 66,
            "color": "ink",
            "face": "sans"
          }
        ]
      }
    ]
  },
  {
    "key": "number",
    "name": "Номер дома",
    "group": "book",
    "fmt": "1:1",
    "desc": "Крупные цифры собираются в адрес. Внутри каждой цифры остаётся маленькое окно с фотографией.",
    "tip": "Смени номер и подписи на свои. На последнем листе есть место для названия улицы.",
    "palette": {
      "paper": "#131921",
      "ink": "#d8dad8",
      "accent": "#ee5b3a",
      "gray": "#595e60"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "0",
            "x": 0,
            "y": 0,
            "w": 683,
            "fs": 940,
            "color": "paper",
            "weight": 700
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 181,
            "y": 256,
            "w": 165,
            "h": 421
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 567,
            "y": 54,
            "w": 462,
            "h": 972
          },
          {
            "type": "rect",
            "x": 0,
            "y": 992,
            "w": 510,
            "h": 34,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 56,
            "y": 54,
            "w": 431,
            "h": 972,
            "zoom": 1.28,
            "dx": 3,
            "dy": 10
          },
          {
            "type": "text",
            "text": "8",
            "x": 509,
            "y": 0,
            "w": 570,
            "fs": 940,
            "color": "ink",
            "weight": 700
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 731,
            "y": 249,
            "w": 99,
            "h": 112,
            "zoom": 1.44,
            "dx": 1,
            "dy": -5
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 721,
            "y": 569,
            "w": 119,
            "h": 128
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "text",
            "text": "08",
            "x": 42,
            "y": 49,
            "w": 952,
            "fs": 202,
            "color": "paper",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 49,
            "y": 322,
            "w": 982,
            "h": 707
          },
          {
            "type": "text",
            "text": "д.",
            "x": 874,
            "y": 146,
            "w": 149,
            "fs": 66,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 49,
            "y": 50,
            "w": 482,
            "h": 729
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 549,
            "y": 50,
            "w": 482,
            "h": 729
          },
          {
            "type": "text",
            "text": "Набережная, 8",
            "x": 45,
            "y": 884,
            "w": 981,
            "fs": 93,
            "color": "paper",
            "weight": 700,
            "tracking": -4
          }
        ]
      }
    ]
  },
  {
    "key": "explain",
    "name": "В скобках",
    "group": "book",
    "fmt": "3:4",
    "desc": "Вместо прямой подписи — вторая фотография внутри крупных скобок. Она уточняет первую или спорит с ней.",
    "tip": "Собери две пары снимков. Первый и третий кадры задают тему, второй и четвёртый меняют смысл.",
    "palette": {
      "paper": "#e7e7df",
      "ink": "#17191b",
      "accent": "#1257b2",
      "gray": "#a8aaac"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "До",
            "x": 65,
            "y": 72,
            "w": 914,
            "fs": 139,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 75,
            "y": 282,
            "w": 926,
            "h": 1021
          },
          {
            "type": "rect",
            "x": 75,
            "y": 1347,
            "w": 926,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "(",
            "x": 45,
            "y": 272,
            "w": 278,
            "fs": 562,
            "color": "paper",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": ")",
            "x": 825,
            "y": 272,
            "w": 253,
            "fs": 562,
            "color": "paper",
            "face": "serif",
            "italic": true
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 250,
            "y": 474,
            "w": 580,
            "h": 465
          },
          {
            "type": "text",
            "text": "пока никто не смотрел",
            "x": 250,
            "y": 973,
            "w": 668,
            "fs": 30,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "и после",
            "x": 67,
            "y": 72,
            "w": 928,
            "fs": 139,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 75,
            "y": 282,
            "w": 926,
            "h": 1021
          },
          {
            "type": "rect",
            "x": 75,
            "y": 1347,
            "w": 926,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "(",
            "x": 45,
            "y": 272,
            "w": 278,
            "fs": 562,
            "color": "paper",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": ")",
            "x": 825,
            "y": 272,
            "w": 253,
            "fs": 562,
            "color": "paper",
            "face": "serif",
            "italic": true
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 307,
            "y": 236,
            "w": 466,
            "h": 943
          },
          {
            "type": "text",
            "text": "когда все ушли",
            "x": 307,
            "y": 1212,
            "w": 657,
            "fs": 30,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 75,
            "y": 473,
            "w": 448,
            "h": 472
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 554,
            "y": 473,
            "w": 448,
            "h": 472
          },
          {
            "type": "text",
            "text": "(  )",
            "x": 440,
            "y": 1024,
            "w": 252,
            "fs": 114,
            "color": "accent",
            "face": "serif",
            "italic": true
          }
        ]
      }
    ]
  },
  {
    "key": "score",
    "name": "Партитура тишины",
    "group": "book",
    "fmt": "A4",
    "desc": "Страница читается слева направо как нотная строка. Длина снимка задаёт длительность, вертикальные штрихи отмечают паузы.",
    "tip": "Шесть кадров с разной плотностью деталей. У каждого листа свой темп и высота строки.",
    "palette": {
      "paper": "#ebe9df",
      "ink": "#191a1a",
      "accent": "#2445ac",
      "gray": "#999e9a"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "Партитура",
            "x": 74,
            "y": 79,
            "w": 942,
            "fs": 142,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "тишины",
            "x": 74,
            "y": 218,
            "w": 942,
            "fs": 142,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "rect",
            "x": 80,
            "y": 772,
            "w": 913,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 80,
            "y": 796,
            "w": 913,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 80,
            "y": 820,
            "w": 913,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 286,
            "y": 524,
            "w": 402,
            "h": 598
          },
          {
            "type": "text",
            "text": "медленно",
            "x": 80,
            "y": 1401,
            "w": 623,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "I",
            "x": 73,
            "y": 81,
            "w": 140,
            "fs": 34,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 73,
            "y": 711,
            "w": 924,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 73,
            "y": 419,
            "w": 258,
            "h": 415
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 348,
            "y": 640,
            "w": 175,
            "h": 304
          },
          {
            "type": "rect",
            "x": 565,
            "y": 540,
            "w": 9,
            "h": 339,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 637,
            "y": 517,
            "w": 360,
            "h": 590
          },
          {
            "type": "text",
            "text": "с паузой",
            "x": 668,
            "y": 1402,
            "w": 346,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "II",
            "x": 73,
            "y": 81,
            "w": 140,
            "fs": 34,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 73,
            "y": 555,
            "w": 924,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 73,
            "y": 963,
            "w": 924,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 172,
            "y": 292,
            "w": 636,
            "h": 437
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 470,
            "y": 788,
            "w": 467,
            "h": 336,
            "zoom": 1.92,
            "dx": 24,
            "dy": -16
          },
          {
            "type": "rect",
            "x": 73,
            "y": 292,
            "w": 17,
            "h": 832,
            "color": "accent"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "III",
            "x": 73,
            "y": 81,
            "w": 140,
            "fs": 34,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 73,
            "y": 821,
            "w": 924,
            "h": 4,
            "color": "paper"
          },
          {
            "type": "photo",
            "photo": 6,
            "x": 287,
            "y": 154,
            "w": 649,
            "h": 1112
          },
          {
            "type": "text",
            "text": "с выдержкой",
            "x": 73,
            "y": 1401,
            "w": 621,
            "fs": 29,
            "color": "paper",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 73,
            "y": 711,
            "w": 924,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 73,
            "y": 586,
            "w": 143,
            "h": 250
          },
          {
            "type": "rect",
            "x": 963,
            "y": 586,
            "w": 6,
            "h": 250,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 981,
            "y": 586,
            "w": 16,
            "h": 250,
            "color": "ink"
          }
        ]
      }
    ]
  },
  {
    "key": "under",
    "name": "Нижний регистр",
    "group": "book",
    "fmt": "4:5",
    "desc": "На каждом листе остаётся только нижняя часть слова. Строка появляется целиком, когда серия заканчивается.",
    "tip": "Пять вертикалей, лучше с тёмным низом. Верх букв прячется под фотографией благодаря порядку слоёв.",
    "palette": {
      "paper": "#181819",
      "ink": "#e0ddd5",
      "accent": "#babbc4",
      "gray": "#666772"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "пока",
            "x": 34,
            "y": 744,
            "w": 1016,
            "fs": 447,
            "color": "ink",
            "weight": 700,
            "tracking": -22
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1008
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "горит",
            "x": 32,
            "y": 802,
            "w": 1026,
            "fs": 394,
            "color": "ink",
            "weight": 700,
            "tracking": -19
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1065
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "свет",
            "x": 35,
            "y": 705,
            "w": 1026,
            "fs": 473,
            "color": "ink",
            "weight": 700,
            "tracking": -24
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1015
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "внизу",
            "x": 32,
            "y": 829,
            "w": 1026,
            "fs": 386,
            "color": "ink",
            "weight": 700,
            "tracking": -20
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1088
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 5,
            "x": 62,
            "y": 71,
            "w": 956,
            "h": 996
          },
          {
            "type": "text",
            "text": "пока горит свет внизу",
            "x": 60,
            "y": 1149,
            "w": 970,
            "fs": 88,
            "color": "paper",
            "weight": 700,
            "tracking": -4
          }
        ]
      }
    ]
  },
  {
    "key": "index",
    "name": "Предметный указатель",
    "group": "book",
    "fmt": "A5",
    "desc": "Слева остаётся только название вещи, справа — маленькая подробность. Последний разворот возвращает подробности в общий план.",
    "tip": "Для каждого из трёх кадров выбери деталь смещением внутри рамки. Подпиши её одним словом.",
    "palette": {
      "paper": "#e0d8ca",
      "ink": "#161715",
      "accent": "#9b3327",
      "gray": "#9f9587"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "Предметный",
            "x": 73,
            "y": 67,
            "w": 962,
            "fs": 147,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "указатель",
            "x": 73,
            "y": 211,
            "w": 962,
            "fs": 147,
            "color": "ink",
            "weight": 700,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "а — я",
            "x": 80,
            "y": 433,
            "w": 446,
            "fs": 37,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 653,
            "y": 964,
            "w": 342,
            "h": 448,
            "zoom": 2.8,
            "dx": -43,
            "dy": 32
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 75,
            "y": 404,
            "w": 923,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "дверь",
            "x": 75,
            "y": 440,
            "w": 551,
            "fs": 97,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "д",
            "x": 77,
            "y": 315,
            "w": 140,
            "fs": 48,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 654,
            "y": 444,
            "w": 342,
            "h": 442,
            "zoom": 2.8,
            "dx": -43,
            "dy": 32
          },
          {
            "type": "rect",
            "x": 75,
            "y": 928,
            "w": 923,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 75,
            "y": 508,
            "w": 923,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "лампа",
            "x": 75,
            "y": 544,
            "w": 551,
            "fs": 97,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "л",
            "x": 77,
            "y": 419,
            "w": 140,
            "fs": 48,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 654,
            "y": 548,
            "w": 342,
            "h": 442,
            "zoom": 2.9,
            "dx": 38,
            "dy": 67
          },
          {
            "type": "rect",
            "x": 75,
            "y": 1032,
            "w": 923,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 75,
            "y": 612,
            "w": 923,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "окно",
            "x": 75,
            "y": 648,
            "w": 551,
            "fs": 97,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "о",
            "x": 77,
            "y": 523,
            "w": 140,
            "fs": 48,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 654,
            "y": 652,
            "w": 342,
            "h": 442,
            "zoom": 2.7,
            "dx": 48,
            "dy": -28
          },
          {
            "type": "rect",
            "x": 75,
            "y": 1136,
            "w": 923,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 91,
            "y": 90,
            "w": 884,
            "h": 654
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 91,
            "y": 770,
            "w": 429,
            "h": 656
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 546,
            "y": 770,
            "w": 429,
            "h": 656
          }
        ]
      }
    ]
  }
];
