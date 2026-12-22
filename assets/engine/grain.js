
    // ──────────────────────────────────────────────────────────────────────
    // FilmEngine.Grain
    // Двухслойный хэш-шум (мелкий + крупный, смешиваются по density),
    // формируется через grainContrast (степенная кривая), может быть
    // цветным (grainColor: 0 = моно, 100 = независимый шум на канал),
    // и модулируется по локальной экспозиции (больше зерна в тенях —
    // grainExposureDep), плюс маска (зоны/своя маска).
    // ──────────────────────────────────────────────────────────────────────
    filmModule(function (root) {
      const FilmEngine = root.FilmEngine = root.FilmEngine || {};
      const Masks = () => FilmEngine.Masks;

      // 2D-хэш ячейки зерна (не по плоскому индексу пикселя!) — раньше ячейка
      // считалась как floor(px / size), где px = y*w+x: при переходе через
      // край строки такая «ячейка» рвётся и уезжает по диагонали (ширина
      // кадра почти никогда не кратна размеру зерна), из-за чего крупное
      // зерно на глаз читалось не органичными крапинками, а едва заметной
      // диагональной штриховкой. Комбинируем x/y отдельно через 2 больших
      // простых числа — классический дешёвый 2D-хэш без такой асимметрии.
      function cellHash2D(cx, cy) {
        return (cx * 374761393) ^ (cy * 668265263);
      }

      function hash01(n) {
        let h = n | 0;
        h = Math.imul(h ^ (h >>> 16), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909) ^ (h >>> 16);
        return (h >>> 0) / 4294967295;
      }

      // Формат кадра был чисто декоративной рамкой — теперь он влияет на видимость зерна:
      // больший негатив требует меньше увеличения для того же разрешения оттиска,
      // поэтому зерно заметно слабее (и крупицы относительно мельче), чем у 35mm.
      const FORMAT_GRAIN_MULT = { '35': 1, '6x6': 0.55, '6x7': 0.48, '4x5': 0.28 };

      // Применяет зерно поверх уже проявленного изображения (data — ImageData.data).
      // grainMultFromDeveloper приходит из FilmEngine.Developer.
      function apply(data, w, h, state, grainMultFromDeveloper, pushGrainBonus, draft) {
        const formatMult = FORMAT_GRAIN_MULT[state.frameFormat] ?? 1;
        const baseAmount = (state.grain + (pushGrainBonus || 0)) * 0.6 * (grainMultFromDeveloper || 1) * formatMult;
        if (baseAmount <= 0) return;

        // Больший негатив — меньше увеличение, каждое зерно в кадре занимает меньше пикселей оттиска.
        const sizeScaleFine = Math.max(w,h)/1600 * Math.max(0.4, state.grainSize / 10) * (0.55 + 0.45 * formatMult);
        const sizeScaleCoarse = sizeScaleFine * 2.6;
        const density = state.grainDensity / 100;     // 0 = чисто мелкое, 1 = чисто крупное
        const contrastAmt = state.grainContrast / 100; // степенная форма шума
        const colorAmt = state.grainColor / 100;        // 0..1
        const densityBoost=(state.studio?.film?.density||0)*.04;
        const expDep = state.grainExposureDep / 100;    // 0..1
        const seed = state.grainLock ? (state.grainPreviewSeed??state.grainSeed) : Math.floor(performance.now() / 250);
        const maskCfg = state.maskGrain;

        // Reuse only the unweighted pattern. Brightness, mask and amplitude
        // still come from the current frame. Float64 keeps exact rounding.
        const cacheable = draft && state.grainLock && contrastAmt > 0;
        const key = cacheable && [w,h,sizeScaleFine,density,contrastAmt,seed].join('/');
        const hit = cacheable && draft.noiseKey === key;
        const field = cacheable ? (draft.noise ??= new Float64Array(w*h)) : null;
        const masked = maskCfg && maskCfg.target !== 'all' && Masks();
        for (let y = 0, i = 0; y < h; y++) {
          const cyFine = Math.floor(y / sizeScaleFine);
          const cyCoarse = Math.floor(y / sizeScaleCoarse);
          for (let x = 0; x < w; x++, i += 4) {
            const hFine = cellHash2D(Math.floor(x / sizeScaleFine), cyFine);
            let n;
            if (hit) {
              n = field[i / 4];
            } else {
              const hCoarse = cellHash2D(Math.floor(x / sizeScaleCoarse), cyCoarse);
              const nFine = hash01((hFine + seed) | 0) - 0.5;
              const nCoarse = hash01((hCoarse + seed * 7 + 91) | 0) - 0.5;
              n = nFine * (1 - density) + nCoarse * density;
              if (contrastAmt > 0) {
                const sign = n < 0 ? -1 : 1;
                n = sign * Math.pow(Math.abs(n) * 2, 1 + contrastAmt * 1.5) / 2;
              }
              if (field) field[i / 4] = n;
            }

            const r0 = data[i], g0 = data[i + 1], b0 = data[i + 2];
            const luma = (0.299 * r0 + 0.587 * g0 + 0.114 * b0) / 255;

            // Зависимость от экспозиции: чем темнее пиксель, тем сильнее зерно (реальный silver halide).
            const expWeight = (1+densityBoost*luma*(1-luma)) + (1 - luma) * expDep * 1.6;

            const maskWeight = masked ? masked.getWeight(maskCfg, luma, x, y, w, h) : 1;
            const amount = baseAmount * expWeight * maskWeight;
            if (amount <= 0) continue;

            if (colorAmt <= 0.001) {
              const noise = n * amount;
              data[i] = clamp255(r0 + noise);
              data[i + 1] = clamp255(g0 + noise);
              data[i + 2] = clamp255(b0 + noise);
            } else {
              const nR = hash01((hFine + seed + 15485863) | 0) - 0.5;
              const nG = hash01((hFine + seed + 104729) | 0) - 0.5;
              const nB = hash01((hFine + seed + 217645) | 0) - 0.5;
              const noiseR = (n * (1 - colorAmt) + nR * colorAmt) * amount;
              const noiseG = (n * (1 - colorAmt) + nG * colorAmt) * amount;
              const noiseB = (n * (1 - colorAmt) + nB * colorAmt) * amount;
              data[i] = clamp255(r0 + noiseR);
              data[i + 1] = clamp255(g0 + noiseG);
              data[i + 2] = clamp255(b0 + noiseB);
            }
          }
        }
        if (field) draft.noiseKey = key;
      }

      function clamp255(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }

      FilmEngine.Grain = { apply };
    });
