// Оптическая печать. Координаты по каждому листу от его левого верхнего угла.
// Повторяющиеся номера фото обозначают связанные экземпляры одного оригинала.
const SecondEditions = [
  {
    "key": "anemometer",
    "name": "Фаза ветра",
    "group": "solo",
    "fmt": "4:5",
    "desc": "Один пейзаж проходит сквозь кольца. На центральной странице оптика исчезает, в конце остаётся лишь крошечный фрагмент на синем.",
    "tip": "Подойдёт снимок с выразительным центром. Попробуй ветки на фоне неба или силуэт в тумане.",
    "palette": {
      "paper": "#e1e4e2",
      "ink": "#0c1020",
      "accent": "#103dea",
      "gray": "#8b98bc"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "Фаза",
            "x": 44,
            "y": 22,
            "w": 560,
            "fs": 161,
            "color": "ink",
            "weight": 900,
            "tracking": -3
          },
          {
            "type": "text",
            "text": "ветра",
            "x": 510,
            "y": 27,
            "w": 520,
            "fs": 148,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 39,
            "y": 221,
            "w": 1002,
            "h": 1002,
            "mask": "irisBands",
            "tint": "cobalt"
          },
          {
            "type": "rect",
            "x": 490,
            "y": 672,
            "w": 100,
            "h": 100,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "1 оборот",
            "x": 54,
            "y": 1262,
            "w": 350,
            "fs": 27,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "360°",
            "x": 755,
            "y": 1262,
            "w": 265,
            "fs": 27,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "rect",
            "x": 54,
            "y": 57,
            "w": 972,
            "h": 2,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "90°",
            "x": 54,
            "y": 84,
            "w": 230,
            "fs": 29,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 135,
            "w": 1080,
            "h": 1080,
            "mask": "irisFan",
            "tint": "silver",
            "zoom": 1.51,
            "dx": 24
          },
          {
            "type": "rect",
            "x": 511,
            "y": 646,
            "w": 58,
            "h": 58,
            "color": "paper",
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 54,
            "y": 1291,
            "w": 972,
            "h": 2,
            "color": "paper"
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
            "h": 1350
          },
          {
            "type": "rect",
            "x": 511,
            "y": 646,
            "w": 58,
            "h": 58,
            "color": "accent",
            "mask": "circle"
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
            "mask": "irisHole",
            "tint": "cobalt",
            "zoom": 1.47,
            "dx": -21
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 304,
            "y": 439,
            "w": 472,
            "h": 472,
            "mask": "circle",
            "tint": "silver",
            "zoom": 2.6
          },
          {
            "type": "text",
            "text": "270°",
            "x": 380,
            "y": 337,
            "w": 320,
            "fs": 27,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "text",
            "text": "¾",
            "x": 380,
            "y": 963,
            "w": 320,
            "fs": 36,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "text",
            "text": "360°",
            "x": 61,
            "y": 58,
            "w": 210,
            "fs": 29,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 540,
            "y": 66,
            "w": 476,
            "h": 2,
            "color": "paper"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 414,
            "y": 549,
            "w": 252,
            "h": 252,
            "mask": "circle",
            "zoom": 2.8
          },
          {
            "type": "text",
            "text": "Штиль",
            "x": 54,
            "y": 1153,
            "w": 960,
            "fs": 112,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -3
          }
        ]
      }
    ]
  },
  {
    "key": "highwater",
    "name": "Половодье",
    "group": "montage",
    "fmt": "3:4",
    "desc": "Берега двух фотографий сходятся по волнистому краю. К середине разворота линия поднимается и меняет местами небо и землю.",
    "tip": "Два широких кадра с разной плотностью. В первый поставь простор, во второй — фактуру воды, асфальта или травы.",
    "palette": {
      "paper": "#dfe5e5",
      "ink": "#151f24",
      "accent": "#4f6e82",
      "gray": "#8b939c"
    },
    "pages": [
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
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440,
            "mask": "tideLand",
            "tint": "deep"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 342,
            "color": "ink",
            "o": 0.59
          },
          {
            "type": "text",
            "text": "Половодье",
            "x": 62,
            "y": 45,
            "w": 951,
            "fs": 159,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "tracking": -6
          },
          {
            "type": "rect",
            "x": 72,
            "y": 241,
            "w": 936,
            "h": 2,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "I",
            "x": 73,
            "y": 264,
            "w": 200,
            "fs": 26,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "II",
            "x": 702,
            "y": 264,
            "w": 305,
            "fs": 26,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "I",
            "x": 68,
            "y": 70,
            "w": 180,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 142,
            "y": 83,
            "w": 862,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 68,
            "y": 240,
            "w": 944,
            "h": 956
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 68,
            "y": 1218,
            "w": 944,
            "h": 137,
            "zoom": 1.4,
            "dx": 14,
            "dy": -18,
            "tint": "deep"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440,
            "mask": "windSky",
            "tint": "silver",
            "zoom": 1.42,
            "dy": -7
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 68,
            "y": 85,
            "w": 944,
            "h": 137,
            "zoom": 1.4,
            "dx": -11,
            "dy": 16,
            "tint": "deep"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 68,
            "y": 244,
            "w": 944,
            "h": 956
          },
          {
            "type": "rect",
            "x": 72,
            "y": 1352,
            "w": 862,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "II",
            "x": 883,
            "y": 1337,
            "w": 129,
            "fs": 29,
            "color": "ink",
            "face": "mono",
            "ta": "right"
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
            "h": 1440,
            "mask": "thawSky",
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440,
            "mask": "thawLand",
            "tint": "deep",
            "flipY": true,
            "zoom": 1.22
          },
          {
            "type": "rect",
            "x": 467,
            "y": 1318,
            "w": 146,
            "h": 2,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "I + II",
            "x": 300,
            "y": 1350,
            "w": 480,
            "fs": 26,
            "color": "paper",
            "face": "mono",
            "ta": "center"
          }
        ]
      }
    ]
  },
  {
    "key": "runoff",
    "name": "Поток",
    "group": "book",
    "fmt": "1:1",
    "desc": "Пять букв складываются в название. В каждой своя фотография. В финале слово впервые можно прочесть целиком.",
    "tip": "Пять крупных планов с разными силуэтами. Главные детали можно подвинуть внутри букв после вставки.",
    "palette": {
      "paper": "#e4e0d9",
      "ink": "#161614",
      "accent": "#f74725",
      "gray": "#908f88"
    },
    "pages": [
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 47,
            "y": 47,
            "w": 986,
            "h": 986,
            "mask": "letterP",
            "tint": "carbon"
          },
          {
            "type": "text",
            "text": "1",
            "x": 401,
            "y": 942,
            "w": 278,
            "fs": 33,
            "color": "ink",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 523,
            "y": 880,
            "w": 34,
            "h": 34,
            "color": "ink",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 47,
            "y": 47,
            "w": 986,
            "h": 986,
            "mask": "letterO",
            "tint": "carbon"
          },
          {
            "type": "text",
            "text": "2",
            "x": 403,
            "y": 507,
            "w": 274,
            "fs": 52,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 500,
            "y": 596,
            "w": 80,
            "h": 4,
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
            "x": 47,
            "y": 47,
            "w": 986,
            "h": 986,
            "mask": "letterT",
            "tint": "oxide"
          },
          {
            "type": "rect",
            "x": 48,
            "y": 962,
            "w": 78,
            "h": 3,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "3",
            "x": 47,
            "y": 974,
            "w": 210,
            "fs": 36,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "из пяти",
            "x": 725,
            "y": 974,
            "w": 308,
            "fs": 36,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 47,
            "y": 47,
            "w": 986,
            "h": 986,
            "mask": "letterO",
            "tint": "carbon"
          },
          {
            "type": "text",
            "text": "4",
            "x": 403,
            "y": 507,
            "w": 274,
            "fs": 52,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 500,
            "y": 475,
            "w": 80,
            "h": 4,
            "color": "accent"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 5,
            "x": 47,
            "y": 47,
            "w": 986,
            "h": 986,
            "mask": "letterK",
            "tint": "carbon"
          },
          {
            "type": "text",
            "text": "5",
            "x": 872,
            "y": 511,
            "w": 159,
            "fs": 36,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 951,
            "y": 565,
            "w": 80,
            "h": 3,
            "color": "ink"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 44,
            "y": 411,
            "w": 192,
            "h": 258,
            "mask": "letterP"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 244,
            "y": 411,
            "w": 192,
            "h": 258,
            "mask": "letterO"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 444,
            "y": 411,
            "w": 192,
            "h": 258,
            "mask": "letterT"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 644,
            "y": 411,
            "w": 192,
            "h": 258,
            "mask": "letterO"
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 844,
            "y": 411,
            "w": 192,
            "h": 258,
            "mask": "letterK"
          },
          {
            "type": "rect",
            "x": 44,
            "y": 968,
            "w": 992,
            "h": 2,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "Пять фотографий",
            "x": 44,
            "y": 991,
            "w": 470,
            "fs": 26,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "Поток",
            "x": 632,
            "y": 991,
            "w": 404,
            "fs": 26,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      }
    ]
  },
  {
    "key": "overnight",
    "name": "Ночной экспресс",
    "group": "montage",
    "fmt": "16:9",
    "desc": "Сначала за стеклом виден только свет. Постепенно границы окон расходятся, и на миг весь экран становится одним кадром.",
    "tip": "Три горизонтали в порядке поездки. Особенно хорошо работают огни в расфокусе, мокрое стекло и пустая остановка.",
    "palette": {
      "paper": "#c8d0d3",
      "ink": "#0c0c10",
      "accent": "#da4a26",
      "gray": "#50545c"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 43,
            "y": 38,
            "w": 994,
            "h": 422,
            "mask": "station",
            "tint": "deep"
          },
          {
            "type": "rect",
            "x": 44,
            "y": 508,
            "w": 21,
            "h": 21,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "ночной экспресс",
            "x": 86,
            "y": 493,
            "w": 732,
            "fs": 58,
            "color": "paper",
            "tracking": -2
          },
          {
            "type": "text",
            "text": "23  46",
            "x": 846,
            "y": 507,
            "w": 191,
            "fs": 30,
            "color": "paper",
            "face": "mono",
            "ta": "right"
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
            "y": 46,
            "w": 202,
            "h": 481,
            "zoom": 1.7,
            "dx": 27,
            "dy": 0,
            "mask": "port"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 225,
            "y": 46,
            "w": 810,
            "h": 481,
            "mask": "glass"
          },
          {
            "type": "rect",
            "x": 224,
            "y": 564,
            "w": 811,
            "h": 2,
            "color": "gray"
          },
          {
            "type": "text",
            "text": "00  13",
            "x": 52,
            "y": 551,
            "w": 160,
            "fs": 26,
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
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 608
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 45,
            "y": 46,
            "w": 810,
            "h": 481,
            "mask": "glass",
            "tint": "silver",
            "zoom": 1.28,
            "dx": -13
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 878,
            "y": 46,
            "w": 202,
            "h": 481,
            "mask": "port"
          },
          {
            "type": "text",
            "text": "05  19",
            "x": 877,
            "y": 551,
            "w": 160,
            "fs": 26,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 45,
            "y": 564,
            "w": 811,
            "h": 2,
            "color": "gray"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 43,
            "y": 149,
            "w": 994,
            "h": 422,
            "mask": "station"
          },
          {
            "type": "text",
            "text": "06  02",
            "x": 43,
            "y": 60,
            "w": 193,
            "fs": 30,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "конечная",
            "x": 379,
            "y": 42,
            "w": 658,
            "fs": 61,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 248,
            "y": 63,
            "w": 22,
            "h": 22,
            "color": "accent",
            "mask": "circle"
          }
        ]
      }
    ]
  },
  {
    "key": "interlace",
    "name": "Через один",
    "group": "montage",
    "fmt": "4:5",
    "desc": "Лентикулярная открытка в пять тактов. Две фотографии сначала легко отличить, затем промежутки сужаются до тонких полос.",
    "tip": "Возьми два близких ракурса одного места. Выровняй горизонт, чтобы при перелистывании двигались люди и свет.",
    "palette": {
      "paper": "#deded7",
      "ink": "#191c21",
      "accent": "#2249e2",
      "gray": "#727882"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "А",
            "x": 60,
            "y": 40,
            "w": 130,
            "fs": 30,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "Б",
            "x": 885,
            "y": 40,
            "w": 135,
            "fs": 30,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "text",
            "text": "через один",
            "x": 203,
            "y": 23,
            "w": 674,
            "fs": 64,
            "color": "accent",
            "ta": "center",
            "tracking": -2
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 60,
            "y": 143,
            "w": 960,
            "h": 1147
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 60,
            "y": 143,
            "w": 960,
            "h": 1147,
            "mask": "slats7",
            "tint": "silver"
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
            "h": 1210
          },
          {
            "type": "text",
            "text": "А",
            "x": 62,
            "y": 1263,
            "w": 150,
            "fs": 32,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 156,
            "y": 1278,
            "w": 856,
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
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "slats3"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 0,
            "w": 20,
            "h": 1350,
            "color": "accent"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 38,
            "y": 37,
            "w": 1004,
            "h": 1217
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 38,
            "y": 37,
            "w": 1004,
            "h": 1217,
            "mask": "slats17",
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "АБАБАБАБАБАБАБАБА",
            "x": 38,
            "y": 1276,
            "w": 1004,
            "fs": 29,
            "color": "paper",
            "face": "mono",
            "ta": "center",
            "tracking": 10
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
            "h": 1210
          },
          {
            "type": "text",
            "text": "Б",
            "x": 877,
            "y": 1263,
            "w": 141,
            "fs": 32,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 62,
            "y": 1278,
            "w": 856,
            "h": 3,
            "color": "paper"
          }
        ]
      }
    ]
  },
  {
    "key": "floorplan",
    "name": "Пятый этаж",
    "group": "solo",
    "fmt": "A5",
    "desc": "Один дом напечатан четырьмя способами. От общего фасада взгляд приближается к единственному светлому окну.",
    "tip": "Поставь вертикальный кадр фасада, двора или многоэтажки в сумерках. Подстрой последний фрагмент под нужное окно.",
    "palette": {
      "paper": "#dedbd3",
      "ink": "#222328",
      "accent": "#c43e22",
      "gray": "#a7a39e"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "5",
            "x": 47,
            "y": 2,
            "w": 390,
            "fs": 318,
            "color": "accent",
            "weight": 700,
            "tracking": -14
          },
          {
            "type": "text",
            "text": "этаж",
            "x": 409,
            "y": 154,
            "w": 596,
            "fs": 114,
            "color": "ink",
            "ta": "right",
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 64,
            "y": 362,
            "w": 952,
            "h": 1104,
            "mask": "loggia",
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 301,
            "y": 62,
            "w": 710,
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
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1532
          },
          {
            "type": "rect",
            "x": 56,
            "y": 57,
            "w": 35,
            "h": 35,
            "color": "paper"
          },
          {
            "type": "rect",
            "x": 96,
            "y": 57,
            "w": 35,
            "h": 35,
            "color": "paper"
          },
          {
            "type": "rect",
            "x": 136,
            "y": 57,
            "w": 35,
            "h": 35,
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
            "x": 64,
            "y": 62,
            "w": 952,
            "h": 478,
            "zoom": 1.84,
            "dx": 11,
            "dy": 27,
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 64,
            "y": 562,
            "w": 952,
            "h": 478,
            "zoom": 1.84,
            "dx": 11,
            "dy": -14,
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 64,
            "y": 1071,
            "w": 232,
            "h": 68,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "со двора",
            "x": 468,
            "y": 1082,
            "w": 548,
            "fs": 34,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "rect",
            "x": 64,
            "y": 66,
            "w": 952,
            "h": 1400,
            "color": "paper",
            "mask": "loggia",
            "o": 0.18
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 64,
            "y": 374,
            "w": 714,
            "h": 490,
            "zoom": 2.9,
            "dx": 16,
            "dy": -12
          },
          {
            "type": "rect",
            "x": 800,
            "y": 374,
            "w": 216,
            "h": 22,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "5",
            "x": 797,
            "y": 427,
            "w": 198,
            "fs": 54,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "одно окно",
            "x": 65,
            "y": 71,
            "w": 440,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 544,
            "y": 88,
            "w": 472,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 544,
            "y": 671,
            "w": 472,
            "h": 349,
            "zoom": 3.1,
            "dx": -23,
            "dy": -18,
            "tint": "oxide"
          },
          {
            "type": "rect",
            "x": 544,
            "y": 1038,
            "w": 472,
            "h": 9,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "V",
            "x": 884,
            "y": 1421,
            "w": 130,
            "fs": 32,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      }
    ]
  },
  {
    "key": "emulsion",
    "name": "Несовмещение",
    "group": "montage",
    "fmt": "3:2",
    "desc": "Два оттиска на одном листе. Синий и киноварный кадры постепенно съезжают с меток и открывают третье изображение в месте пересечения.",
    "tip": "Попробуй соединить портрет на светлом фоне с тенями веток. Для двух разных красок оставь вариант «По макету».",
    "palette": {
      "paper": "#edeae0",
      "ink": "#171915",
      "accent": "#d9432c",
      "gray": "#a9a298"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 52,
            "y": 46,
            "w": 681,
            "h": 546,
            "tint": "cobalt"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 346,
            "y": 90,
            "w": 682,
            "h": 546,
            "tint": "oxide",
            "blend": "multiply"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 663,
            "w": 42,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 69,
            "y": 643,
            "w": 2,
            "h": 42,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "двойной оттиск",
            "x": 124,
            "y": 650,
            "w": 500,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "1/2",
            "x": 806,
            "y": 650,
            "w": 220,
            "fs": 25,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 52,
            "y": 49,
            "w": 976,
            "h": 549,
            "tint": "cobalt"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 647,
            "w": 42,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 69,
            "y": 627,
            "w": 2,
            "h": 42,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "первая краска",
            "x": 125,
            "y": 635,
            "w": 610,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "А",
            "x": 826,
            "y": 635,
            "w": 199,
            "fs": 26,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 52,
            "y": 49,
            "w": 976,
            "h": 549,
            "tint": "cobalt"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 52,
            "y": 49,
            "w": 976,
            "h": 549,
            "tint": "oxide",
            "blend": "multiply"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 647,
            "w": 42,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 69,
            "y": 627,
            "w": 2,
            "h": 42,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "полное совмещение",
            "x": 125,
            "y": 635,
            "w": 594,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "А × Б",
            "x": 821,
            "y": 635,
            "w": 204,
            "fs": 26,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 52,
            "y": 49,
            "w": 976,
            "h": 549,
            "tint": "oxide"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 647,
            "w": 42,
            "h": 2,
            "color": "accent"
          },
          {
            "type": "rect",
            "x": 69,
            "y": 627,
            "w": 2,
            "h": 42,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "вторая краска",
            "x": 125,
            "y": 635,
            "w": 589,
            "fs": 25,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "Б",
            "x": 829,
            "y": 635,
            "w": 196,
            "fs": 26,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 52,
            "y": 90,
            "w": 682,
            "h": 546,
            "tint": "oxide"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 346,
            "y": 46,
            "w": 681,
            "h": 546,
            "tint": "cobalt",
            "blend": "multiply"
          },
          {
            "type": "rect",
            "x": 989,
            "y": 663,
            "w": 42,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 1009,
            "y": 643,
            "w": 2,
            "h": 42,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "2/2",
            "x": 53,
            "y": 650,
            "w": 220,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "двойной оттиск",
            "x": 404,
            "y": 650,
            "w": 546,
            "fs": 25,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      }
    ]
  },
  {
    "key": "overcast",
    "name": "Низкая облачность",
    "group": "solo",
    "fmt": "16:9",
    "desc": "Фотография постепенно оседает в нижнюю треть листа. Весь маршрут глаза задаёт одна короткая черта.",
    "tip": "Выбери кадр с большим небом и маленькой фигурой. Снимок сохраняет свой цвет на двух самых широких страницах.",
    "palette": {
      "paper": "#d6d9d8",
      "ink": "#21252a",
      "accent": "#2d50c6",
      "gray": "#919b9f"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 246,
            "w": 1080,
            "h": 362,
            "tint": "silver"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 54,
            "w": 105,
            "h": 5,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "Низкая",
            "x": 186,
            "y": 31,
            "w": 428,
            "fs": 69,
            "color": "ink",
            "tracking": -3
          },
          {
            "type": "text",
            "text": "облачность",
            "x": 571,
            "y": 119,
            "w": 465,
            "fs": 71,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -2
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 49,
            "y": 194,
            "w": 105,
            "h": 5,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "−",
            "x": 924,
            "y": 168,
            "w": 99,
            "fs": 40,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 212,
            "w": 1080,
            "h": 396,
            "zoom": 1.1,
            "dx": 0,
            "dy": -4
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
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 346,
            "w": 1080,
            "h": 262,
            "zoom": 1.25,
            "dx": 8,
            "dy": -10,
            "tint": "silver"
          },
          {
            "type": "rect",
            "x": 930,
            "y": 326,
            "w": 105,
            "h": 5,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "ещё ниже",
            "x": 53,
            "y": 299,
            "w": 433,
            "fs": 28,
            "color": "ink",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "rect",
            "x": 49,
            "y": 494,
            "w": 105,
            "h": 5,
            "color": "accent"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 514,
            "w": 1080,
            "h": 94,
            "zoom": 1.5,
            "dx": -8,
            "dy": -9,
            "tint": "silver"
          },
          {
            "type": "rect",
            "x": 930,
            "y": 494,
            "w": 105,
            "h": 5,
            "color": "accent"
          }
        ]
      }
    ]
  },
  {
    "key": "passage",
    "name": "Непроходной двор",
    "group": "book",
    "fmt": "A6",
    "desc": "За аркой открывается следующий двор. На последнем листе становится видно, какая часть фотографии пряталась за кирпичом.",
    "tip": "Четыре кадра прогулки. Расположи их от открытого пространства к замкнутому и оставь самый сильный кадр напоследок.",
    "palette": {
      "paper": "#e4e0d8",
      "ink": "#181716",
      "accent": "#873633",
      "gray": "#978984"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "непроходной",
            "x": 52,
            "y": 51,
            "w": 982,
            "fs": 123,
            "color": "paper",
            "tracking": -5
          },
          {
            "type": "text",
            "text": "двор",
            "x": 470,
            "y": 192,
            "w": 548,
            "fs": 157,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -5
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 122,
            "y": 469,
            "w": 836,
            "h": 1053,
            "mask": "irisGate",
            "tint": "sand"
          },
          {
            "type": "text",
            "text": "1",
            "x": 62,
            "y": 1369,
            "w": 54,
            "fs": 31,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 63,
            "y": 1421,
            "w": 29,
            "h": 29,
            "color": "accent",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "со стороны улицы",
            "x": 71,
            "y": 72,
            "w": 828,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 71,
            "y": 136,
            "w": 935,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 284,
            "w": 1080,
            "h": 1238,
            "mask": "irisRoof",
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 175,
            "y": 676,
            "w": 730,
            "h": 846,
            "mask": "irisGate"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 122,
            "y": 0,
            "w": 836,
            "h": 1053,
            "mask": "irisDusk",
            "tint": "sand"
          },
          {
            "type": "text",
            "text": "Внутри",
            "x": 60,
            "y": 1241,
            "w": 927,
            "fs": 125,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 495,
            "y": 1405,
            "w": 90,
            "h": 3,
            "color": "paper"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "со стороны двора",
            "x": 71,
            "y": 72,
            "w": 828,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 71,
            "y": 136,
            "w": 935,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 0,
            "y": 284,
            "w": 1080,
            "h": 1238,
            "mask": "irisRoof"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 175,
            "y": 676,
            "w": 730,
            "h": 846,
            "mask": "irisGate",
            "tint": "carbon"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 122,
            "y": 469,
            "w": 836,
            "h": 1053,
            "mask": "irisGate",
            "tint": "sand"
          },
          {
            "type": "text",
            "text": "3",
            "x": 62,
            "y": 1369,
            "w": 54,
            "fs": 31,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 63,
            "y": 1421,
            "w": 29,
            "h": 29,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "обратно",
            "x": 744,
            "y": 78,
            "w": 226,
            "fs": 30,
            "color": "paper",
            "face": "mono",
            "ta": "right"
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
            "w": 1080,
            "h": 1394
          },
          {
            "type": "text",
            "text": "выход на улицу",
            "x": 58,
            "y": 1439,
            "w": 714,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "4",
            "x": 853,
            "y": 1439,
            "w": 166,
            "fs": 29,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          }
        ]
      }
    ]
  },
  {
    "key": "softfocus",
    "name": "Ближний свет",
    "group": "solo",
    "fmt": "3:2",
    "desc": "Геометрия светового луча выхватывает разные части одного кадра. Ночная фотография один раз вспыхивает в исходных цветах и гаснет.",
    "tip": "Лучше всего сработают встречные фары, фонарь в тумане или человек на освещённом тротуаре.",
    "palette": {
      "paper": "#e3e4e1",
      "ink": "#0b0d11",
      "accent": "#fc5638",
      "gray": "#555c69"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "rect",
            "x": 39,
            "y": 342,
            "w": 36,
            "h": 36,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 92,
            "y": 40,
            "w": 988,
            "h": 640,
            "mask": "illuminator",
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "ближний",
            "x": 43,
            "y": 33,
            "w": 502,
            "fs": 66,
            "color": "paper",
            "tracking": -3
          },
          {
            "type": "text",
            "text": "свет",
            "x": 43,
            "y": 593,
            "w": 561,
            "fs": 66,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "tracking": -3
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
            "h": 720,
            "tint": "carbon",
            "o": 0.32
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 198,
            "y": 18,
            "w": 684,
            "h": 684,
            "mask": "circle",
            "tint": "silver"
          },
          {
            "type": "rect",
            "x": 850,
            "y": 333,
            "w": 54,
            "h": 54,
            "color": "accent",
            "mask": "circle"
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
            "h": 720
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
            "h": 720,
            "tint": "carbon",
            "o": 0.32
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 720,
            "mask": "illuminator",
            "tint": "ice",
            "r": 180,
            "flipX": true,
            "flipY": true
          },
          {
            "type": "rect",
            "x": 1008,
            "y": 342,
            "w": 36,
            "h": 36,
            "color": "accent",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "rect",
            "x": 54,
            "y": 357,
            "w": 760,
            "h": 3,
            "color": "gray"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 840,
            "y": 270,
            "w": 180,
            "h": 180,
            "zoom": 1.94,
            "dx": 0,
            "dy": -28,
            "mask": "circle",
            "tint": "oxide"
          },
          {
            "type": "text",
            "text": "свет погас",
            "x": 54,
            "y": 388,
            "w": 445,
            "fs": 26,
            "color": "paper",
            "face": "mono"
          }
        ]
      }
    ]
  },
  {
    "key": "delayline",
    "name": "Долгая выдержка",
    "group": "montage",
    "fmt": "9:16",
    "desc": "Три момента накладываются горизонтальными щелями. Чем сильнее движение в кадре, тем заметнее разница между полосами.",
    "tip": "Три соседних кадра серийной съёмки. Оставь хотя бы один неподвижный ориентир.",
    "palette": {
      "paper": "#e0e1e5",
      "ink": "#111620",
      "accent": "#a1b8ff",
      "gray": "#778191"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "Долгая",
            "x": 51,
            "y": 65,
            "w": 981,
            "fs": 164,
            "color": "paper",
            "weight": 900,
            "tracking": -8
          },
          {
            "type": "text",
            "text": "выдержка",
            "x": 76,
            "y": 226,
            "w": 940,
            "fs": 155,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -5
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 483,
            "w": 1080,
            "h": 1265,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 483,
            "w": 1080,
            "h": 1265,
            "mask": "shutter",
            "tint": "deep"
          },
          {
            "type": "text",
            "text": "1",
            "x": 55,
            "y": 1813,
            "w": 160,
            "fs": 32,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 136,
            "y": 1828,
            "w": 804,
            "h": 3,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "3",
            "x": 933,
            "y": 1813,
            "w": 92,
            "fs": 32,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 57,
            "y": 58,
            "w": 966,
            "h": 1558
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 57,
            "y": 58,
            "w": 966,
            "h": 1558,
            "mask": "shutterWide",
            "tint": "silver",
            "o": 0.55
          },
          {
            "type": "text",
            "text": "первое движение",
            "x": 57,
            "y": 1703,
            "w": 829,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "I",
            "x": 783,
            "y": 1652,
            "w": 240,
            "fs": 148,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right"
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
            "h": 1920
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1920,
            "mask": "shutter",
            "tint": "silver",
            "o": 0.42
          },
          {
            "type": "rect",
            "x": 57,
            "y": 1647,
            "w": 196,
            "h": 196,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "II",
            "x": 68,
            "y": 1681,
            "w": 172,
            "fs": 119,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "center"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 57,
            "y": 304,
            "w": 966,
            "h": 1558
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 57,
            "y": 304,
            "w": 966,
            "h": 1558,
            "mask": "shutterWide",
            "tint": "silver",
            "o": 0.55
          },
          {
            "type": "text",
            "text": "последнее движение",
            "x": 57,
            "y": 152,
            "w": 721,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "III",
            "x": 706,
            "y": 81,
            "w": 317,
            "fs": 148,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right"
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
            "h": 1920
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 57,
            "y": 77,
            "w": 966,
            "h": 508,
            "tint": "deep"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 57,
            "y": 611,
            "w": 966,
            "h": 508,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 57,
            "y": 1145,
            "w": 966,
            "h": 508,
            "tint": "deep"
          },
          {
            "type": "text",
            "text": "1",
            "x": 57,
            "y": 1781,
            "w": 141,
            "fs": 32,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "2",
            "x": 401,
            "y": 1781,
            "w": 278,
            "fs": 32,
            "color": "paper",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "text",
            "text": "3",
            "x": 893,
            "y": 1781,
            "w": 130,
            "fs": 32,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 57,
            "y": 1718,
            "w": 966,
            "h": 3,
            "color": "accent"
          }
        ]
      }
    ]
  },
  {
    "key": "pearls",
    "name": "Малая орбита",
    "group": "book",
    "fmt": "4:5",
    "desc": "Два круглых снимка вращаются вокруг пустого центра. С каждым перелистыванием один из них приближается, другой отступает к краю.",
    "tip": "Для парного портрета или двух предметов на чистом фоне. Выбери кадры с разной температурой света.",
    "palette": {
      "paper": "#201e2e",
      "ink": "#d8d2e5",
      "accent": "#b5acff",
      "gray": "#76718b"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 53,
            "y": 255,
            "w": 785,
            "h": 785,
            "mask": "circle",
            "tint": "violet"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 723,
            "y": 949,
            "w": 304,
            "h": 304,
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 789,
            "y": 307,
            "w": 78,
            "h": 78,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "малая орбита",
            "x": 54,
            "y": 51,
            "w": 975,
            "fs": 123,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "tracking": -5
          },
          {
            "type": "text",
            "text": "I",
            "x": 57,
            "y": 1213,
            "w": 100,
            "fs": 30,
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
            "x": 629,
            "y": 67,
            "w": 374,
            "h": 374,
            "mask": "circle",
            "tint": "violet"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 77,
            "y": 546,
            "w": 692,
            "h": 692,
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 793,
            "y": 1121,
            "w": 145,
            "h": 145,
            "color": "paper",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "II",
            "x": 73,
            "y": 71,
            "w": 130,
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
            "photo": 1,
            "x": 40,
            "y": 175,
            "w": 1000,
            "h": 1000,
            "mask": "irisRing",
            "tint": "violet"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 350,
            "y": 485,
            "w": 380,
            "h": 380,
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "III",
            "x": 427,
            "y": 1233,
            "w": 226,
            "fs": 30,
            "color": "ink",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 509,
            "y": 60,
            "w": 62,
            "h": 62,
            "color": "accent",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 77,
            "y": 909,
            "w": 374,
            "h": 374,
            "mask": "circle",
            "tint": "violet"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 311,
            "y": 112,
            "w": 692,
            "h": 692,
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 142,
            "y": 84,
            "w": 145,
            "h": 145,
            "color": "paper",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "IV",
            "x": 811,
            "y": 1236,
            "w": 192,
            "fs": 30,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 53,
            "y": 97,
            "w": 304,
            "h": 304,
            "mask": "circle"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 242,
            "y": 310,
            "w": 785,
            "h": 785,
            "mask": "circle",
            "tint": "violet"
          },
          {
            "type": "rect",
            "x": 213,
            "y": 965,
            "w": 78,
            "h": 78,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "V",
            "x": 916,
            "y": 70,
            "w": 109,
            "fs": 30,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "text",
            "text": "оборот",
            "x": 76,
            "y": 1124,
            "w": 952,
            "fs": 122,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -3
          }
        ]
      }
    ]
  },
  {
    "key": "sundial",
    "name": "Косая тень",
    "group": "solo",
    "fmt": "1:1",
    "desc": "Один источник света проходит по стене слева направо. Кадр то рассыпается на тени, то на секунду выходит на солнце.",
    "tip": "Возьми графичный снимок, где свет уже режет плоскость. Полосы особенно хорошо ложатся на портрет в дверном проёме.",
    "palette": {
      "paper": "#e6e0d6",
      "ink": "#16151a",
      "accent": "#c24222",
      "gray": "#9d968c"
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
            "mask": "venetian",
            "tint": "carbon"
          },
          {
            "type": "text",
            "text": "тень",
            "x": 42,
            "y": 7,
            "w": 391,
            "fs": 111,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "tracking": -3
          },
          {
            "type": "text",
            "text": "12.10",
            "x": 739,
            "y": 986,
            "w": 297,
            "fs": 33,
            "color": "accent",
            "face": "mono",
            "ta": "right"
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
            "h": 1080,
            "tint": "carbon",
            "o": 0.27
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "oblique"
          },
          {
            "type": "rect",
            "x": 52,
            "y": 48,
            "w": 49,
            "h": 49,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "13.20",
            "x": 123,
            "y": 54,
            "w": 317,
            "fs": 33,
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
            "x": 43,
            "y": 44,
            "w": 994,
            "h": 892
          },
          {
            "type": "text",
            "text": "14.30",
            "x": 55,
            "y": 993,
            "w": 265,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 332,
            "y": 1011,
            "w": 414,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 982,
            "y": 987,
            "w": 44,
            "h": 44,
            "color": "accent",
            "mask": "circle"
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
            "h": 1080,
            "tint": "carbon",
            "o": 0.27
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "mask": "oblique",
            "tint": "silver",
            "r": 90,
            "angle": -90
          },
          {
            "type": "rect",
            "x": 978,
            "y": 974,
            "w": 49,
            "h": 49,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "15.40",
            "x": 617,
            "y": 979,
            "w": 337,
            "fs": 33,
            "color": "paper",
            "face": "mono",
            "ta": "right"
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
            "w": 1080,
            "h": 1080,
            "mask": "venetian",
            "tint": "carbon",
            "r": 180,
            "flipX": true,
            "flipY": true
          },
          {
            "type": "text",
            "text": "16.50",
            "x": 51,
            "y": 54,
            "w": 231,
            "fs": 33,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "вечер",
            "x": 541,
            "y": 938,
            "w": 492,
            "fs": 108,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -3
          }
        ]
      }
    ]
  },
  {
    "key": "dayroom",
    "name": "Тихий час",
    "group": "book",
    "fmt": "2:3",
    "desc": "Негромкая книга о полуденном свете. В начале видна тонкая полоска комнаты, в конце — раскрытая штора и воздух.",
    "tip": "Четыре спокойных вертикали. Положи рядом общий план, две детали комнаты и взгляд наружу.",
    "palette": {
      "paper": "#e7e5de",
      "ink": "#26252b",
      "accent": "#7671a6",
      "gray": "#aaa9af"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 81,
            "y": 83,
            "w": 918,
            "h": 1052,
            "mask": "louvres"
          },
          {
            "type": "text",
            "text": "Тихий",
            "x": 71,
            "y": 1188,
            "w": 688,
            "fs": 149,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "час",
            "x": 541,
            "y": 1324,
            "w": 457,
            "fs": 149,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -6
          },
          {
            "type": "rect",
            "x": 77,
            "y": 1508,
            "w": 105,
            "h": 3,
            "color": "accent"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "1",
            "x": 77,
            "y": 75,
            "w": 95,
            "fs": 27,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 169,
            "y": 87,
            "w": 828,
            "h": 2,
            "color": "accent"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 168,
            "y": 248,
            "w": 829,
            "h": 1264
          },
          {
            "type": "text",
            "text": "комната",
            "x": 77,
            "y": 1547,
            "w": 471,
            "fs": 27,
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
            "photo": 2,
            "x": 78,
            "y": 74,
            "w": 561,
            "h": 724,
            "tint": "violet"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 448,
            "y": 896,
            "w": 551,
            "h": 652
          },
          {
            "type": "text",
            "text": "2",
            "x": 666,
            "y": 756,
            "w": 132,
            "fs": 27,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "3",
            "x": 293,
            "y": 902,
            "w": 120,
            "fs": 27,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 78,
            "y": 850,
            "w": 921,
            "h": 2,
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
            "y": 201,
            "w": 1080,
            "h": 1218,
            "mask": "drift",
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "днём",
            "x": 70,
            "y": 53,
            "w": 885,
            "fs": 93,
            "color": "paper",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "между двумя и тремя",
            "x": 219,
            "y": 1507,
            "w": 776,
            "fs": 27,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 78,
            "y": 105,
            "w": 829,
            "h": 1264
          },
          {
            "type": "rect",
            "x": 77,
            "y": 1529,
            "w": 828,
            "h": 2,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "3",
            "x": 901,
            "y": 1515,
            "w": 98,
            "fs": 27,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "text",
            "text": "окно",
            "x": 77,
            "y": 1438,
            "w": 420,
            "fs": 27,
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
            "photo": 4,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1620
          }
        ]
      }
    ]
  },
  {
    "key": "forking",
    "name": "Объезд",
    "group": "montage",
    "fmt": "4:3",
    "desc": "По развилке взгляд уходит то в левый, то в правый кадр. Простая дорожная стрелка становится окном на вторую улицу.",
    "tip": "Две улицы, два поворота, два конца одной дороги. Городские силуэты лучше читаются на светлом небе.",
    "palette": {
      "paper": "#d9dcda",
      "ink": "#141820",
      "accent": "#1148d4",
      "gray": "#707783"
    },
    "pages": [
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 35,
            "y": 42,
            "w": 1010,
            "h": 559,
            "mask": "arrowTurn",
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "Объезд",
            "x": 39,
            "y": 612,
            "w": 883,
            "fs": 151,
            "color": "paper",
            "weight": 900,
            "tracking": -7
          },
          {
            "type": "text",
            "text": "→",
            "x": 902,
            "y": 651,
            "w": 120,
            "fs": 66,
            "color": "paper",
            "face": "symbol",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 40,
            "y": 40,
            "w": 754,
            "h": 726
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 826,
            "y": 40,
            "w": 214,
            "h": 726,
            "tint": "deep"
          },
          {
            "type": "rect",
            "x": 773,
            "y": 381,
            "w": 74,
            "h": 48,
            "color": "accent",
            "mask": "arrowTurn"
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
            "h": 810,
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 810,
            "mask": "fork",
            "tint": "cobalt"
          },
          {
            "type": "rect",
            "x": 524,
            "y": 719,
            "w": 32,
            "h": 32,
            "color": "paper",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 40,
            "y": 40,
            "w": 214,
            "h": 726,
            "tint": "deep"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 286,
            "y": 40,
            "w": 754,
            "h": 726
          },
          {
            "type": "rect",
            "x": 233,
            "y": 381,
            "w": 74,
            "h": 48,
            "color": "accent",
            "mask": "arrowTurn"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 35,
            "y": 209,
            "w": 1010,
            "h": 559,
            "mask": "arrowTurn",
            "tint": "silver",
            "r": 180,
            "flipX": true,
            "flipY": true
          },
          {
            "type": "text",
            "text": "Обратно",
            "x": 140,
            "y": 20,
            "w": 889,
            "fs": 153,
            "color": "paper",
            "ta": "right",
            "weight": 900,
            "tracking": -7
          },
          {
            "type": "text",
            "text": "←",
            "x": 43,
            "y": 67,
            "w": 124,
            "fs": 66,
            "color": "paper",
            "face": "symbol"
          }
        ]
      }
    ]
  },
  {
    "key": "counterproof",
    "name": "Оборотная сторона",
    "group": "solo",
    "fmt": "A4",
    "desc": "Лист переворачивается по линии сгиба. На обороте тот же снимок проявляется в негативе и читается в обратную сторону.",
    "tip": "Сними ветви, провода или силуэт моста. На таких деталях хорошо виден переход между позитивом и негативом.",
    "palette": {
      "paper": "#eeece4",
      "ink": "#1a1b23",
      "accent": "#374daf",
      "gray": "#969ba2"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "лицо",
            "x": 75,
            "y": 74,
            "w": 207,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "оборот",
            "x": 690,
            "y": 74,
            "w": 314,
            "fs": 32,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 75,
            "y": 136,
            "w": 929,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 75,
            "y": 220,
            "w": 930,
            "h": 1100,
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 75,
            "y": 220,
            "w": 930,
            "h": 1100,
            "mask": "sweep",
            "tint": "chalk"
          },
          {
            "type": "text",
            "text": "±",
            "x": 75,
            "y": 1351,
            "w": 930,
            "fs": 94,
            "color": "ink",
            "ta": "center"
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
            "h": 1527,
            "tint": "chalk",
            "flipX": true
          },
          {
            "type": "rect",
            "x": 533,
            "y": 0,
            "w": 14,
            "h": 1527,
            "color": "paper"
          },
          {
            "type": "rect",
            "x": 468,
            "y": 64,
            "w": 144,
            "h": 97,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "−",
            "x": 482,
            "y": 68,
            "w": 116,
            "fs": 72,
            "color": "paper",
            "ta": "center"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 75,
            "y": 161,
            "w": 450,
            "h": 1204,
            "zoom": 1.44,
            "dx": 21,
            "dy": 0,
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 555,
            "y": 161,
            "w": 450,
            "h": 1204,
            "zoom": 1.44,
            "dx": 21,
            "dy": 0,
            "tint": "chalk",
            "flipX": true
          },
          {
            "type": "text",
            "text": "по сгибу",
            "x": 298,
            "y": 65,
            "w": 484,
            "fs": 32,
            "color": "paper",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 539,
            "y": 1399,
            "w": 2,
            "h": 95,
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
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1527,
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 533,
            "y": 0,
            "w": 14,
            "h": 1527,
            "color": "ink"
          },
          {
            "type": "rect",
            "x": 468,
            "y": 64,
            "w": 144,
            "h": 97,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "+",
            "x": 482,
            "y": 68,
            "w": 116,
            "fs": 72,
            "color": "ink",
            "ta": "center"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 75,
            "y": 220,
            "w": 930,
            "h": 1100
          },
          {
            "type": "rect",
            "x": 75,
            "y": 1389,
            "w": 929,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "свет",
            "x": 75,
            "y": 1424,
            "w": 308,
            "fs": 31,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "тень",
            "x": 690,
            "y": 1424,
            "w": 314,
            "fs": 31,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "text",
            "text": "один лист",
            "x": 270,
            "y": 85,
            "w": 540,
            "fs": 32,
            "color": "ink",
            "face": "mono",
            "ta": "center"
          }
        ]
      }
    ]
  },
  {
    "key": "lookout",
    "name": "Дальний план",
    "group": "montage",
    "fmt": "3:4",
    "desc": "Одна точка наблюдения, два масштаба. Через пару узких окон проступает общий план, а в центре серии остаётся одна деталь.",
    "tip": "Возьми общий план, крупный фрагмент и второй общий план. Если есть кадры на 25 и 50 мм, поставь их рядом.",
    "palette": {
      "paper": "#d0d8da",
      "ink": "#101c22",
      "accent": "#ad473e",
      "gray": "#607681"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "Дальний",
            "x": 58,
            "y": 46,
            "w": 963,
            "fs": 153,
            "color": "paper",
            "weight": 900,
            "tracking": -7
          },
          {
            "type": "text",
            "text": "план",
            "x": 207,
            "y": 196,
            "w": 819,
            "fs": 142,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -5
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 42,
            "y": 444,
            "w": 996,
            "h": 778,
            "mask": "twinGlass",
            "tint": "ice"
          },
          {
            "type": "rect",
            "x": 45,
            "y": 1313,
            "w": 42,
            "h": 42,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "общий вид",
            "x": 125,
            "y": 1316,
            "w": 620,
            "fs": 34,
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
            "x": 49,
            "y": 53,
            "w": 982,
            "h": 1009
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 642,
            "y": 950,
            "w": 340,
            "h": 388,
            "mask": "bullet",
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "в центре кадра",
            "x": 50,
            "y": 1253,
            "w": 541,
            "fs": 33,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 49,
            "y": 1222,
            "w": 491,
            "h": 3,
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
            "w": 1080,
            "h": 1440
          },
          {
            "type": "rect",
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1440,
            "color": "ink",
            "mask": "irisHole",
            "o": 0.44
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 3,
            "x": 49,
            "y": 378,
            "w": 982,
            "h": 1009
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 98,
            "y": 102,
            "w": 340,
            "h": 388,
            "mask": "bullet",
            "tint": "silver",
            "zoom": 1.47,
            "dx": -18
          },
          {
            "type": "text",
            "text": "у края кадра",
            "x": 489,
            "y": 153,
            "w": 542,
            "fs": 33,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 540,
            "y": 214,
            "w": 491,
            "h": 3,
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
            "x": 42,
            "y": 218,
            "w": 996,
            "h": 778,
            "mask": "twinGlass",
            "tint": "ice"
          },
          {
            "type": "text",
            "text": "общий вид",
            "x": 333,
            "y": 92,
            "w": 621,
            "fs": 34,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 993,
            "y": 89,
            "w": 42,
            "h": 42,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "вдали",
            "x": 55,
            "y": 1128,
            "w": 973,
            "fs": 167,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "tracking": -6
          }
        ]
      }
    ]
  },
  {
    "key": "circulation",
    "name": "Круговое движение",
    "group": "book",
    "fmt": "1:1",
    "desc": "Одна окружность связывает четыре места. Каждый новый поворот открывает другой фрагмент маршрута.",
    "tip": "Собери четыре уличные фотографии. В первой и последней найди общий цвет, чтобы замкнуть последовательность.",
    "palette": {
      "paper": "#dfe0dc",
      "ink": "#111216",
      "accent": "#e6372e",
      "gray": "#9c9c9b"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 42,
            "y": 42,
            "w": 996,
            "h": 996,
            "mask": "irisTail",
            "tint": "chalk"
          },
          {
            "type": "text",
            "text": "по кругу",
            "x": 365,
            "y": 496,
            "w": 350,
            "fs": 42,
            "color": "paper",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "text",
            "text": "01",
            "x": 409,
            "y": 562,
            "w": 262,
            "fs": 29,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          },
          {
            "type": "rect",
            "x": 887,
            "y": 265,
            "w": 91,
            "h": 91,
            "color": "accent",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 64,
            "y": 64,
            "w": 952,
            "h": 465,
            "mask": "irisDawn"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 64,
            "y": 551,
            "w": 952,
            "h": 465,
            "mask": "irisDusk",
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 536,
            "w": 1080,
            "h": 8,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "02",
            "x": 910,
            "y": 68,
            "w": 112,
            "fs": 34,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080
          },
          {
            "type": "rect",
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1080,
            "color": "ink",
            "mask": "irisHole",
            "o": 0.41
          },
          {
            "type": "text",
            "text": "03",
            "x": 62,
            "y": 62,
            "w": 231,
            "fs": 34,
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
            "x": 64,
            "y": 64,
            "w": 952,
            "h": 465,
            "mask": "irisDawn",
            "tint": "carbon"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 64,
            "y": 551,
            "w": 952,
            "h": 465,
            "mask": "irisDusk"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 536,
            "w": 1080,
            "h": 8,
            "color": "accent"
          },
          {
            "type": "text",
            "text": "04",
            "x": 64,
            "y": 966,
            "w": 112,
            "fs": 34,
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
            "photo": 3,
            "x": 42,
            "y": 42,
            "w": 996,
            "h": 996,
            "mask": "irisTail",
            "tint": "silver",
            "r": 180,
            "flipX": true,
            "flipY": true
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 385,
            "y": 385,
            "w": 310,
            "h": 310,
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 102,
            "y": 724,
            "w": 91,
            "h": 91,
            "color": "accent",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "01",
            "x": 68,
            "y": 962,
            "w": 320,
            "fs": 34,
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
            "x": 61,
            "y": 59,
            "w": 464,
            "h": 464,
            "mask": "circle"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 555,
            "y": 59,
            "w": 464,
            "h": 464,
            "mask": "circle"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 555,
            "y": 557,
            "w": 464,
            "h": 464,
            "mask": "circle"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 61,
            "y": 557,
            "w": 464,
            "h": 464,
            "mask": "circle"
          },
          {
            "type": "rect",
            "x": 494,
            "y": 494,
            "w": 92,
            "h": 92,
            "color": "accent",
            "mask": "circle"
          }
        ]
      }
    ]
  },
  {
    "key": "claret",
    "name": "На красный",
    "group": "montage",
    "fmt": "4:5",
    "desc": "Пара фотографий встречается у нижнего края. Пока красная фигура пересекает лист, цвет переходит с одной стороны на другую.",
    "tip": "Поставь рядом две фигуры в движении. Выразительнее всего работают встречные направления.",
    "palette": {
      "paper": "#e3deda",
      "ink": "#190f16",
      "accent": "#be1432",
      "gray": "#87787c"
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
            "h": 843,
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 338,
            "y": 558,
            "w": 404,
            "h": 356,
            "color": "accent",
            "mask": "spire",
            "blend": "normal"
          },
          {
            "type": "text",
            "text": "на",
            "x": 45,
            "y": 931,
            "w": 304,
            "fs": 131,
            "color": "ink",
            "face": "serif",
            "italic": true
          },
          {
            "type": "text",
            "text": "красный",
            "x": 43,
            "y": 1055,
            "w": 994,
            "fs": 205,
            "color": "accent",
            "weight": 700,
            "tracking": -9
          },
          {
            "type": "text",
            "text": "I—II",
            "x": 690,
            "y": 968,
            "w": 336,
            "fs": 27,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 39,
            "y": 42,
            "w": 663,
            "h": 1266
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 719,
            "y": 42,
            "w": 322,
            "h": 1266,
            "tint": "wine"
          },
          {
            "type": "rect",
            "x": 618,
            "y": 1128,
            "w": 176,
            "h": 154,
            "color": "accent",
            "mask": "spire"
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
            "w": 1080,
            "h": 1350,
            "tint": "wine"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "spire",
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 504,
            "y": 48,
            "w": 72,
            "h": 63,
            "color": "paper",
            "mask": "spire"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 39,
            "y": 42,
            "w": 322,
            "h": 1266,
            "tint": "wine"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 378,
            "y": 42,
            "w": 663,
            "h": 1266
          },
          {
            "type": "rect",
            "x": 286,
            "y": 1128,
            "w": 176,
            "h": 154,
            "color": "accent",
            "mask": "spire"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "на другой",
            "x": 57,
            "y": 31,
            "w": 972,
            "fs": 152,
            "color": "ink",
            "tracking": -7
          },
          {
            "type": "text",
            "text": "стороне",
            "x": 45,
            "y": 189,
            "w": 984,
            "fs": 161,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -8
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 507,
            "w": 1080,
            "h": 843,
            "tint": "carbon"
          },
          {
            "type": "rect",
            "x": 338,
            "y": 436,
            "w": 404,
            "h": 356,
            "color": "accent",
            "mask": "spire",
            "r": 180,
            "blend": "normal"
          }
        ]
      }
    ]
  },
  {
    "key": "verb",
    "name": "Или",
    "group": "book",
    "fmt": "3:2",
    "desc": "Книга вопросов без готовых подписей. Один маленький союз заставляет читать каждую следующую фотографию как другой ответ.",
    "tip": "Выбери пять снимков, которые трудно расставить по порядку. Подписи «здесь», «там» и «ещё дальше» можно отредактировать.",
    "palette": {
      "paper": "#e3e3db",
      "ink": "#151716",
      "accent": "#273ac6",
      "gray": "#858885"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 34,
            "y": 35,
            "w": 511,
            "h": 650
          },
          {
            "type": "text",
            "text": "или",
            "x": 554,
            "y": 331,
            "w": 491,
            "fs": 247,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "ta": "center",
            "tracking": -11
          },
          {
            "type": "text",
            "text": "здесь",
            "x": 579,
            "y": 41,
            "w": 421,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 579,
            "y": 673,
            "w": 459,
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
            "text": "или",
            "x": 35,
            "y": 34,
            "w": 488,
            "fs": 247,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "tracking": -11
          },
          {
            "type": "text",
            "text": "там",
            "x": 43,
            "y": 641,
            "w": 384,
            "fs": 25,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 535,
            "y": 35,
            "w": 511,
            "h": 650
          },
          {
            "type": "rect",
            "x": 42,
            "y": 602,
            "w": 459,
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
            "photo": 3,
            "x": 34,
            "y": 35,
            "w": 1012,
            "h": 650
          },
          {
            "type": "rect",
            "x": 392,
            "y": 267,
            "w": 296,
            "h": 186,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "или",
            "x": 402,
            "y": 273,
            "w": 276,
            "fs": 150,
            "color": "accent",
            "face": "serif",
            "italic": true,
            "ta": "center",
            "tracking": -6
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 4,
            "x": 34,
            "y": 35,
            "w": 511,
            "h": 650,
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "или",
            "x": 555,
            "y": 331,
            "w": 490,
            "fs": 247,
            "color": "paper",
            "face": "serif",
            "italic": true,
            "ta": "center",
            "tracking": -11
          },
          {
            "type": "text",
            "text": "ещё дальше",
            "x": 579,
            "y": 41,
            "w": 452,
            "fs": 25,
            "color": "paper",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 579,
            "y": 673,
            "w": 459,
            "h": 3,
            "color": "paper"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 5,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 720
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "здесь",
            "x": 39,
            "y": 54,
            "w": 372,
            "fs": 25,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "там",
            "x": 747,
            "y": 54,
            "w": 294,
            "fs": 25,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 39,
            "y": 144,
            "w": 313,
            "h": 435
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 364,
            "y": 144,
            "w": 170,
            "h": 435
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 546,
            "y": 144,
            "w": 103,
            "h": 435
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 661,
            "y": 144,
            "w": 170,
            "h": 435
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 843,
            "y": 144,
            "w": 198,
            "h": 435
          },
          {
            "type": "text",
            "text": "или",
            "x": 297,
            "y": 644,
            "w": 486,
            "fs": 28,
            "color": "accent",
            "face": "mono",
            "ta": "center"
          }
        ]
      }
    ]
  },
  {
    "key": "floodlight",
    "name": "Белые ночи",
    "group": "solo",
    "fmt": "9:16",
    "desc": "Белое поле длится дольше самого снимка. Две дуги медленно проходят сквозь горизонт и оставляют на месте солнца пустой круг.",
    "tip": "Холодный предрассветный свет, вода или снег. Попробуй кадр с тёмной точкой на линии горизонта.",
    "palette": {
      "paper": "#e5e7e6",
      "ink": "#142346",
      "accent": "#89a1bf",
      "gray": "#91a2b8"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "белые",
            "x": 56,
            "y": 48,
            "w": 968,
            "fs": 164,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "tracking": -6
          },
          {
            "type": "text",
            "text": "ночи",
            "x": 68,
            "y": 191,
            "w": 961,
            "fs": 164,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "ta": "right",
            "tracking": -6
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 826,
            "w": 1080,
            "h": 540,
            "mask": "irisDawn",
            "tint": "deep"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 1375,
            "w": 1080,
            "h": 4,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "00.00",
            "x": 58,
            "y": 1819,
            "w": 410,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "к утру",
            "x": 629,
            "y": 1819,
            "w": 390,
            "fs": 32,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "01.00",
            "x": 57,
            "y": 86,
            "w": 430,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 420,
            "w": 1080,
            "h": 1080,
            "mask": "circle",
            "tint": "silver"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 954,
            "w": 1080,
            "h": 12,
            "color": "paper"
          },
          {
            "type": "rect",
            "x": 524,
            "y": 945,
            "w": 32,
            "h": 32,
            "color": "ink",
            "mask": "circle"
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
            "h": 1920,
            "tint": "deep"
          },
          {
            "type": "rect",
            "x": 407,
            "y": 827,
            "w": 266,
            "h": 266,
            "color": "paper",
            "mask": "circle"
          },
          {
            "type": "text",
            "text": "02.00",
            "x": 432,
            "y": 944,
            "w": 216,
            "fs": 32,
            "color": "ink",
            "face": "mono",
            "ta": "center"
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
            "y": 547,
            "w": 1080,
            "h": 540,
            "mask": "irisDusk"
          },
          {
            "type": "rect",
            "x": 0,
            "y": 534,
            "w": 1080,
            "h": 4,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "03.00",
            "x": 630,
            "y": 1819,
            "w": 390,
            "fs": 32,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "04.00",
            "x": 57,
            "y": 86,
            "w": 430,
            "fs": 32,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 423,
            "w": 1080,
            "h": 1497
          },
          {
            "type": "rect",
            "x": 497,
            "y": 239,
            "w": 86,
            "h": 86,
            "color": "accent",
            "mask": "circle"
          }
        ]
      }
    ]
  },
  {
    "key": "skim",
    "name": "На поверхности",
    "group": "montage",
    "fmt": "4:3",
    "desc": "Одно изображение проходит сквозь другое узкой волной. К концу меняются и ширина полосы, и материал, который кажется поверхностью.",
    "tip": "Одна фактура и один сюжет. Попробуй мокрое стекло поверх ночной улицы, древесную кору поверх силуэта.",
    "palette": {
      "paper": "#dae0df",
      "ink": "#0d2126",
      "accent": "#0a7385",
      "gray": "#779094"
    },
    "pages": [
      {
        "background": "ink",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 810,
            "tint": "ice"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 810,
            "mask": "ribbon"
          },
          {
            "type": "rect",
            "x": 40,
            "y": 40,
            "w": 383,
            "h": 63,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "на поверхности",
            "x": 54,
            "y": 55,
            "w": 356,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 968,
            "y": 699,
            "w": 72,
            "h": 72,
            "color": "paper",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 2,
            "x": 54,
            "y": 127,
            "w": 972,
            "h": 557
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 54,
            "y": 127,
            "w": 972,
            "h": 557,
            "mask": "ribbon",
            "tint": "ice",
            "o": 0.69,
            "blend": "multiply"
          },
          {
            "type": "text",
            "text": "сквозь стекло",
            "x": 51,
            "y": 42,
            "w": 510,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 52,
            "y": 731,
            "w": 973,
            "h": 2,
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
            "w": 1080,
            "h": 810
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 810,
            "mask": "drift",
            "tint": "silver",
            "blend": "screen",
            "o": 0.55
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 54,
            "y": 127,
            "w": 972,
            "h": 557
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 54,
            "y": 127,
            "w": 972,
            "h": 557,
            "mask": "ribbon",
            "tint": "deep",
            "o": 0.79,
            "blend": "multiply"
          },
          {
            "type": "text",
            "text": "со стороны улицы",
            "x": 369,
            "y": 728,
            "w": 657,
            "fs": 29,
            "color": "ink",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 52,
            "y": 78,
            "w": 973,
            "h": 2,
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
            "w": 1080,
            "h": 810,
            "tint": "deep"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 810,
            "mask": "ribbon"
          },
          {
            "type": "rect",
            "x": 657,
            "y": 707,
            "w": 383,
            "h": 63,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "под поверхностью",
            "x": 671,
            "y": 722,
            "w": 356,
            "fs": 29,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 40,
            "y": 40,
            "w": 72,
            "h": 72,
            "color": "paper",
            "mask": "circle"
          }
        ]
      }
    ]
  },
  {
    "key": "insidevoice",
    "name": "Вполголоса",
    "group": "book",
    "fmt": "A5",
    "desc": "У каждой фотографии есть небольшой ответ на полях. Маленькие снимки постепенно занимают место главных.",
    "tip": "Разложи пять кадров по цепочке. Деталь на полях каждой страницы станет главным снимком на следующей.",
    "palette": {
      "paper": "#dbdcd9",
      "ink": "#242328",
      "accent": "#9b2e46",
      "gray": "#999b99"
    },
    "pages": [
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "Вполголоса",
            "x": 61,
            "y": 49,
            "w": 965,
            "fs": 156,
            "color": "ink",
            "face": "serif",
            "italic": true,
            "tracking": -7
          },
          {
            "type": "rect",
            "x": 70,
            "y": 251,
            "w": 940,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 70,
            "y": 348,
            "w": 703,
            "h": 852
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 812,
            "y": 1164,
            "w": 198,
            "h": 257,
            "tint": "wine"
          },
          {
            "type": "text",
            "text": "I",
            "x": 70,
            "y": 1390,
            "w": 142,
            "fs": 31,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "text",
            "text": "II",
            "x": 819,
            "y": 1436,
            "w": 191,
            "fs": 24,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "II",
            "x": 75,
            "y": 76,
            "w": 217,
            "fs": 31,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 289,
            "y": 90,
            "w": 721,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 307,
            "y": 218,
            "w": 703,
            "h": 852
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 70,
            "y": 1034,
            "w": 198,
            "h": 257,
            "tint": "wine"
          },
          {
            "type": "text",
            "text": "III",
            "x": 70,
            "y": 1306,
            "w": 218,
            "fs": 24,
            "color": "accent",
            "face": "mono"
          }
        ]
      },
      {
        "background": "ink",
        "layers": [
          {
            "type": "text",
            "text": "III",
            "x": 785,
            "y": 76,
            "w": 225,
            "fs": 31,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 70,
            "y": 90,
            "w": 721,
            "h": 2,
            "color": "paper"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 70,
            "y": 218,
            "w": 703,
            "h": 852
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 812,
            "y": 1034,
            "w": 198,
            "h": 257,
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "IV",
            "x": 811,
            "y": 1306,
            "w": 199,
            "fs": 24,
            "color": "paper",
            "face": "mono",
            "ta": "right"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "IV",
            "x": 75,
            "y": 76,
            "w": 217,
            "fs": 31,
            "color": "accent",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 289,
            "y": 90,
            "w": 721,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 307,
            "y": 218,
            "w": 703,
            "h": 852
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 70,
            "y": 1034,
            "w": 198,
            "h": 257,
            "tint": "wine"
          },
          {
            "type": "text",
            "text": "V",
            "x": 70,
            "y": 1306,
            "w": 218,
            "fs": 24,
            "color": "accent",
            "face": "mono"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "V",
            "x": 785,
            "y": 76,
            "w": 225,
            "fs": 31,
            "color": "accent",
            "face": "mono",
            "ta": "right"
          },
          {
            "type": "rect",
            "x": 70,
            "y": 90,
            "w": 721,
            "h": 2,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 70,
            "y": 218,
            "w": 940,
            "h": 1163
          },
          {
            "type": "rect",
            "x": 70,
            "y": 1456,
            "w": 940,
            "h": 2,
            "color": "ink"
          }
        ]
      },
      {
        "background": "accent",
        "layers": [
          {
            "type": "photo",
            "photo": 1,
            "x": 70,
            "y": 683,
            "w": 176,
            "h": 217,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 2,
            "x": 261,
            "y": 683,
            "w": 176,
            "h": 217,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 3,
            "x": 452,
            "y": 683,
            "w": 176,
            "h": 217,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 4,
            "x": 643,
            "y": 683,
            "w": 176,
            "h": 217,
            "tint": "silver"
          },
          {
            "type": "photo",
            "photo": 5,
            "x": 834,
            "y": 683,
            "w": 176,
            "h": 217,
            "tint": "silver"
          },
          {
            "type": "text",
            "text": "тише",
            "x": 71,
            "y": 1264,
            "w": 936,
            "fs": 134,
            "color": "paper",
            "ta": "right",
            "face": "serif",
            "italic": true,
            "tracking": -6
          }
        ]
      }
    ]
  },
  {
    "key": "slope",
    "name": "Сейсмограмма",
    "group": "solo",
    "fmt": "4:5",
    "desc": "Поперёк пейзажа проходит волна. Промежуток между двумя частями снимка расширяется и снова исчезает.",
    "tip": "Выбери пейзаж с длинной горизонталью или ряд домов. В этом макете фрагменты одной фотографии расходятся по высоте.",
    "palette": {
      "paper": "#dbd9d6",
      "ink": "#25211e",
      "accent": "#a34a36",
      "gray": "#9c9489"
    },
    "pages": [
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
            "mask": "thawSky",
            "tint": "sand"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 0,
            "w": 1080,
            "h": 1350,
            "mask": "thawLand",
            "tint": "carbon",
            "zoom": 1.41,
            "dx": 15,
            "dy": 10
          },
          {
            "type": "rect",
            "x": 53,
            "y": 1112,
            "w": 968,
            "h": 180,
            "color": "paper"
          },
          {
            "type": "text",
            "text": "сейсмограмма",
            "x": 72,
            "y": 1139,
            "w": 865,
            "fs": 110,
            "color": "ink",
            "weight": 900,
            "tracking": -4
          },
          {
            "type": "rect",
            "x": 950,
            "y": 1180,
            "w": 47,
            "h": 47,
            "color": "accent",
            "mask": "circle"
          }
        ]
      },
      {
        "background": "paper",
        "layers": [
          {
            "type": "text",
            "text": "поверхность",
            "x": 68,
            "y": 65,
            "w": 572,
            "fs": 30,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 67,
            "y": 121,
            "w": 943,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 66,
            "y": 189,
            "w": 948,
            "h": 1054,
            "tint": "sand"
          },
          {
            "type": "text",
            "text": "0",
            "x": 869,
            "y": 1278,
            "w": 141,
            "fs": 30,
            "color": "ink",
            "face": "mono",
            "ta": "right"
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
            "w": 1080,
            "h": 1263,
            "mask": "windSky",
            "tint": "sand"
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 87,
            "w": 1080,
            "h": 1263,
            "mask": "windLand",
            "tint": "sand",
            "zoom": 1.41,
            "dx": -14,
            "dy": 11
          },
          {
            "type": "rect",
            "x": 515,
            "y": 642,
            "w": 50,
            "h": 50,
            "color": "paper",
            "mask": "circle"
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
            "h": 1178,
            "mask": "tideSky",
            "tint": "silver",
            "zoom": 1.36,
            "dx": -18
          },
          {
            "type": "photo",
            "photo": 1,
            "x": 0,
            "y": 172,
            "w": 1080,
            "h": 1178,
            "mask": "tideLand",
            "tint": "carbon",
            "zoom": 1.4,
            "dx": 18
          },
          {
            "type": "text",
            "text": "ниже",
            "x": 45,
            "y": 1282,
            "w": 281,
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
            "type": "photo",
            "photo": 1,
            "x": 66,
            "y": 107,
            "w": 948,
            "h": 1054
          },
          {
            "type": "rect",
            "x": 67,
            "y": 1225,
            "w": 943,
            "h": 3,
            "color": "ink"
          },
          {
            "type": "text",
            "text": "грунт",
            "x": 68,
            "y": 1250,
            "w": 582,
            "fs": 30,
            "color": "ink",
            "face": "mono"
          },
          {
            "type": "rect",
            "x": 960,
            "y": 1244,
            "w": 50,
            "h": 50,
            "color": "accent",
            "mask": "circle"
          }
        ]
      }
    ]
  }
];
