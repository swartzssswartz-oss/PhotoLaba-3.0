// Рисунки на сетке 24 × 24. Цвет и толщина линии наследуются от кнопки.
const DeskIcon = (() => {
  const symbols = {
  "film": [
    {
      "path": "M3 4H21V20H3Z"
    },
    {
      "path": "M7 4V20M17 4V20"
    },
    {
      "path": "M3 9H7M17 9H21M3 15H7M17 15H21"
    }
  ],
  "sun": [
    {
      "cx": 12,
      "cy": 12,
      "r": 5
    },
    {
      "path": "M12 2V4M12 20V22M2 12H4M20 12H22"
    },
    {
      "path": "M5 5L6.4 6.4M17.6 17.6L19 19M5 19L6.4 17.6M17.6 6.4L19 5"
    }
  ],
  "color": [
    {
      "cx": 12,
      "cy": 8,
      "r": 5.5
    },
    {
      "cx": 8,
      "cy": 15,
      "r": 5.5
    },
    {
      "cx": 16,
      "cy": 15,
      "r": 5.5
    }
  ],
  "lens": [
    {
      "cx": 12,
      "cy": 12,
      "r": 9.5
    },
    {
      "cx": 12,
      "cy": 12,
      "r": 5.5
    },
    {
      "path": "M12 9A3 3 0 0 0 9 12"
    }
  ],
  "texture": [
    {
      "cx": 5,
      "cy": 5,
      "r": 1.9,
      "fill": true
    },
    {
      "cx": 12,
      "cy": 5,
      "r": 1.55,
      "fill": true
    },
    {
      "cx": 19,
      "cy": 5,
      "r": 1.1,
      "fill": true
    },
    {
      "cx": 5,
      "cy": 12,
      "r": 1.55,
      "fill": true
    },
    {
      "cx": 12,
      "cy": 12,
      "r": 1.2,
      "fill": true
    },
    {
      "cx": 19,
      "cy": 12,
      "r": 0.85,
      "fill": true
    },
    {
      "cx": 5,
      "cy": 19,
      "r": 1.2,
      "fill": true
    },
    {
      "cx": 12,
      "cy": 19,
      "r": 0.85,
      "fill": true
    },
    {
      "cx": 19,
      "cy": 19,
      "r": 0.6,
      "fill": true
    }
  ],
  "flask": [
    {
      "path": "M8 3H16M10 3V9L3.9 19.1Q3 21 5 21H19Q21 21 20.1 19.1L14 9V3"
    },
    {
      "path": "M7 14C10 12 14 16 17 14"
    }
  ],
  "orbit": [
    {
      "cx": 12,
      "cy": 12,
      "r": 6
    },
    {
      "path": "M5 12C-3 20 6 22 15 15S24 2 15 5"
    },
    {
      "cx": 5,
      "cy": 5,
      "r": 1.6,
      "fill": true
    }
  ],
  "frame": [
    {
      "path": "M3 3H21V21H3Z"
    },
    {
      "path": "M7 7H17V15H7Z"
    },
    {
      "path": "M7 18H11"
    }
  ],
  "pin": [
    {
      "path": "M9 3H19V5L17 7V12L20 15H8L11 12V7L9 5Z"
    },
    {
      "path": "M14 15V21"
    }
  ],
  "curve": [
    {
      "path": "M3 3V21H21"
    },
    {
      "path": "M3 18C16 18 8 5 21 5"
    },
    {
      "cx": 8,
      "cy": 17,
      "r": 1.6,
      "fill": true
    },
    {
      "cx": 16,
      "cy": 6,
      "r": 1.6,
      "fill": true
    }
  ],
  "levels": [
    {
      "path": "M3 6H12M16 6H21"
    },
    {
      "path": "M3 12H6M10 12H21"
    },
    {
      "path": "M3 18H14M18 18H21"
    },
    {
      "cx": 14,
      "cy": 6,
      "r": 2
    },
    {
      "cx": 8,
      "cy": 12,
      "r": 2
    },
    {
      "cx": 16,
      "cy": 18,
      "r": 2
    }
  ],
  "raw": [
    {
      "path": "M5 3H15L20 8V21H5Z"
    },
    {
      "path": "M14 3V9H20"
    },
    {
      "path": "M8 17V14M12 17V12M16 17V15"
    }
  ],
  "drop": [
    {
      "path": "M12 2C10 6 5 10 5 14A7 7 0 0 0 19 14C19 10 14 6 12 2Z"
    },
    {
      "path": "M8 14Q8 17 11 18"
    }
  ],
  "rgb": [
    {
      "path": "M3 5H17V9H3Z"
    },
    {
      "path": "M7 10H21V14H7Z"
    },
    {
      "path": "M3 15H17V19H3Z"
    }
  ],
  "cube": [
    {
      "path": "M12 2L21 7V17L12 22L3 17V7Z"
    },
    {
      "path": "M3 7L12 12L21 7M12 12V22"
    }
  ],
  "iris": [
    {
      "cx": 12,
      "cy": 12,
      "r": 9.5
    },
    {
      "path": "M12 2.5L18 13H6L12 2.5M4 17L8 10M20 17L16 10M5 18H19"
    }
  ],
  "rays": [
    {
      "cx": 12,
      "cy": 12,
      "r": 3.5
    },
    {
      "path": "M2 12H6M18 12H22M12 2V6M12 18V22"
    },
    {
      "path": "M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4"
    }
  ],
  "scratch": [
    {
      "path": "M8 3L4 12L7 11L5 21M15 3L12 10L15 9L11 20"
    },
    {
      "cx": 19,
      "cy": 7,
      "r": 1.3,
      "fill": true
    },
    {
      "cx": 18,
      "cy": 16,
      "r": 1.7,
      "fill": true
    }
  ],
  "clock": [
    {
      "cx": 12,
      "cy": 12,
      "r": 9.5
    },
    {
      "path": "M12 6V12L16 15"
    }
  ],
  "layers": [
    {
      "path": "M12 3L22 8L12 13L2 8Z"
    },
    {
      "path": "M2 12L12 17L22 12"
    },
    {
      "path": "M2 16L12 21L22 16"
    }
  ],
  "paper": [
    {
      "path": "M5 3H19V15L13 21H5Z"
    },
    {
      "path": "M13 21V15H19"
    },
    {
      "path": "M9 7H15M9 11H13"
    }
  ],
  "crop": [
    {
      "path": "M6 2V18H22M2 6H18V22"
    },
    {
      "path": "M13 11L21 3M16 3H21V8"
    }
  ],
  "find": [
    {
      "cx": 10.5,
      "cy": 10.5,
      "r": 7
    },
    {
      "path": "M16 16L21 21"
    }
  ],
  "close": [
    {
      "path": "M5 5L19 19M19 5L5 19"
    }
  ],
  "plus": [
    {
      "path": "M5 12H19M12 5V19"
    }
  ],
  "minus": [
    {
      "path": "M5 12H19"
    }
  ],
  "fit": [
    {
      "path": "M3 9V4H9M15 4H21V9M3 15V20H9M15 20H21V15"
    },
    {
      "path": "M7 9H17V15H7Z"
    }
  ],
  "actual": [
    {
      "path": "M3 9L6 7V17M15 9L18 7V17"
    },
    {
      "cx": 11,
      "cy": 10,
      "r": 1,
      "fill": true
    },
    {
      "cx": 11,
      "cy": 14,
      "r": 1,
      "fill": true
    }
  ],
  "home": [
    {
      "path": "M3 10L12 3L21 10M5 9V21H19V9"
    },
    {
      "path": "M10 21V14H14V21"
    }
  ],
  "back": [
    {
      "path": "M20 12H4M11 5L4 12L11 19"
    }
  ],
  "next": [
    {
      "path": "M9 5L16 12L9 19"
    }
  ],
  "prev": [
    {
      "path": "M15 5L8 12L15 19"
    }
  ],
  "expand": [
    {
      "path": "M5 15L12 8L19 15"
    }
  ],
  "shrink": [
    {
      "path": "M5 9L12 16L19 9"
    }
  ],
  "panel": [
    {
      "path": "M3 4H21V20H3Z"
    },
    {
      "path": "M15 4V20"
    },
    {
      "path": "M18 8V10"
    }
  ],
  "left": [
    {
      "path": "M3 4H21V20H3Z"
    },
    {
      "path": "M9 4V20"
    },
    {
      "path": "M6 8V10"
    }
  ],
  "swap": [
    {
      "path": "M4 8H20L15 3M20 16H4L9 21"
    }
  ],
  "star": [
    {
      "path": "M12 2L15 8.2L22 9.3L17 14.2L18.1 21.3L12 18L5.9 21.3L7 14.2L2 9.3L9 8.2Z"
    }
  ],
  "book": [
    {
      "path": "M3 4Q9 3 12 6Q15 3 21 4V19Q15 18 12 21Q9 18 3 19ZM12 6V21"
    }
  ],
  "reset": [
    {
      "path": "M5 9A8 8 0 1 1 5 15"
    },
    {
      "path": "M5 3V9H11"
    }
  ],
  "check": [
    {
      "path": "M4 12L9 17L20 6"
    }
  ],
  "save": [
    {
      "path": "M4 3H17L21 7V21H4Z"
    },
    {
      "path": "M8 3V10H16V3M8 21V15H16V21"
    }
  ],
  "studio": [
    {
      "path": "M4 3H20V21H4Z"
    },
    {
      "path": "M4 9H20M10 9V21"
    }
  ],
  "dots": [
    {
      "cx": 5,
      "cy": 12,
      "r": 1.7,
      "fill": true
    },
    {
      "cx": 12,
      "cy": 12,
      "r": 1.7,
      "fill": true
    },
    {
      "cx": 19,
      "cy": 12,
      "r": 1.7,
      "fill": true
    }
  ],
  "grid": [
    {
      "path": "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z"
    }
  ],
  "list": [
    {
      "path": "M4 5H8V9H4ZM4 15H8V19H4Z"
    },
    {
      "path": "M11 7H21M11 17H21"
    }
  ],
  "info": [
    {
      "cx": 12,
      "cy": 12,
      "r": 9
    },
    {
      "cx": 12,
      "cy": 8,
      "r": 1.25,
      "fill": true
    },
    {
      "path": "M12 12V17"
    }
  ],
  "compare": [
    {
      "path": "M12 2V22M8 5H3V19H8M16 5H21V19H16"
    }
  ],
  "bellows": [
    {
      "path": "M3 3V21M21 3V21M6 12H18"
    },
    {
      "path": "M9 9L6 12L9 15M15 9L18 12L15 15"
    }
  ],
  "fullscreen": [
    {
      "path": "M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14"
    }
  ],
  "keyboard": [
    {
      "path": "M2 5H22V19H2Z"
    },
    {
      "path": "M8 15H16"
    },
    {
      "path": "M6 9H7M11 9H12M16 9H17M6 12H7M11 12H12M16 12H17"
    }
  ],
  "sample": [
    {
      "path": "M3 5H21V19H3Z"
    },
    {
      "cx": 8,
      "cy": 10,
      "r": 1.5
    },
    {
      "path": "M3 17L9 13L13 16L17 10L21 14"
    }
  ],
  "guide": [
    {
      "cx": 12,
      "cy": 12,
      "r": 9
    },
    {
      "path": "M8 16L10 10L16 8L14 14Z"
    },
    {
      "cx": 12,
      "cy": 12,
      "r": 0.9,
      "fill": true
    }
  ],
  "export": [
    {
      "path": "M12 3V16M7 8L12 3L17 8"
    },
    {
      "path": "M4 14V21H20V14"
    }
  ],
  "drag": [
    {
      "path": "M8 8L12 4L16 8M8 16L12 20L16 16M4 12H20"
    }
  ],
  "open": [
    {
      "path": "M3 6H10L12 9H21V19H3Z"
    },
    {
      "path": "M3 11H21M3 6V4H10L12 6H19V9"
    }
  ],
  "hist": [
    {
      "path": "M3 20V11H6V20M8 20V4H11V20M13 20V8H16V20M18 20V14H21V20"
    },
    {
      "path": "M2 20H22"
    }
  ]
};
  const ns = 'http://www.w3.org/2000/svg';

  return function icon(name) {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'fd-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (const item of symbols[name] || symbols.info) {
      const child = document.createElementNS(ns, item.path ? 'path' : 'circle');
      if (item.path) child.setAttribute('d', item.path);
      else {
        for (const key of ['cx', 'cy', 'r']) child.setAttribute(key, item[key]);
        if (item.fill) {
          child.setAttribute('fill', 'currentColor');
          child.setAttribute('stroke', 'none');
        }
      }
      svg.append(child);
    }
    return svg;
  };
})();
