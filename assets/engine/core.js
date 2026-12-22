
    // ──────────────────────────────────────────────────────────────────────
    // FilmEngine.Core
    // Единая точка входа рендера. Порядок пайплайна (физически осмысленный):
    //
    //  1. Exposure Uniformity  — карта неравномерности засветки/протяжки
    //  2. Базовая экспозиция + светофильтры + характер эмульсии (стоковый сдвиг)
    //  3. Developer + Push/Pull — контраст, вуаль/база, множитель зерна
    //  3b. Toe/Shoulder — асимметричная широта по типу плёнки (негатив/слайд)
    //  4. Творческая тональность (света/тени/темп/бумага/тонер/старение/сатурация)
    //  5. Film Response — LGG по каналам, чёрная/белая точка, кросс-микс, мастер-кривая
    //  5b. Acutance / линии Мэки — микро-контраст границ от химии проявки (dev.acutance)
    //  6. Grain Engine
    //  7. [canvas] Emulsion Defects (+ бромид/ретикуляция/засветка)
    //  8. [canvas] Хроматическая аберрация (объектив, нарастает к краям кадра)
    //  9. [canvas] Halation
    // 10. [canvas] Bloom
    // 11. [canvas] Виньетирование (форма/смещение)
    //
    // Системные категории, которые не видны как отдельные этапы, но влияют на многие из них:
    // — kind (негатив/слайд) задаёт базовый контраст/широту помимо recipe конкретной плёнки;
    // — crossProcess временно инвертирует эту категорию и даёт свой цветовой каст;
    // — agingProfile/reciprocityTint (из FILM_COLOR_SCIENCE в film-data.js) дают каждому бренду
    //   своё старение и свой сдвиг на длинных выдержках вместо одной формулы на всех.
    // ───────────────────────────────────────────────────────────────
    filmModule(function (root) {
      const FilmEngine = root.FilmEngine = root.FilmEngine || {};

      function clamp255(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }

      // ── Цветовая часть движка (всё, что считается по одному пикселю) ──────────────
      // Вынесена из render(): ту же функцию run() используют и прямой расчёт, и запекание
      // в 3D LUT (engine/lut.js). Пространственные эффекты (зерно, галация, блум, резкость,
      // дефекты, виньетка) остаются в render() и в LUT не попадают.
      function prepareColor(state, filmDatabase, filmColorScience) {
        // ---- 3. Developer + Push/Pull -------------------------------------------------
        state=FilmStock.effective(state);
        const profile=FilmStock.response(state);
        const dev = FilmEngine.Developer.computeDeveloperParams(state);
        const pp = FilmEngine.PushPull.computePushPull(state);

        const p = state.preset;

        // ---- Категория стока вычисляется ОДИН раз на кадр, а не на каждый пиксель.
        //      Раньше .startsWith()/.includes() гонялись по каждому пикселю — на
        //      мобильных это заметно тормозило (сотни тысяч лишних строковых операций).
        const isAerochrome = p === 'aerochrome';

        // Источник правды — поле film.type из film-data.js ('bw' | 'color' | 'aero').
        // Раньше Ч/Б определялся по префиксу id (startsWith('svema'/'tasma')...), из-за чего
        // часть Ч/Б пленок (ДИН-250, ТИП-6/10, МЗ-2/3, А-2/А-2Ш, фОтО-32/130, СН-2М/6М)
        // рендерилась цветными, а цветная таСМА цН-130 — наоборот, ч/б.
        // Префиксная эвристика осталась только как запасной вариант для id, которых нет в базе.
        const currentFilm = filmDatabase.find(f => f.id === p);
        const IR_STOCK_IDS = ['tasmai810', 'tasmai740'];
        const isIRStock = IR_STOCK_IDS.includes(p);
        const legacyBW = (p.startsWith('svema') && !p.includes('cv') && !p.includes('co')) ||
          (p.startsWith('tasma') && p !== 'tasmacnb' && p !== 'tasmai810') ||
          p === 'foto65' || p.startsWith('mikrat') || p.startsWith('foma') || p.startsWith('retro') || p.startsWith('adox');
        const isBWStock = !isIRStock && (currentFilm ? currentFilm.type === 'bw' : legacyBW);
        const isMikrat200 = !profile && p === 'mikrat200';
        const skipDyeFadeStock = isAerochrome;
        // Насыщенность не трогает ч/б и ИК (там r=g=b), но остаётся для тонированных отпечатков.
        const applySaturation = profile ? true : !isIRStock && (!isBWStock || (state.toner && state.toner !== 'none'));

        // Спектральная чувствительность конкретной ч/б эмульсии (панхром/ортохром
        // и т.п.) — раньше все ч/б стоки переводились в серый одной и той же
        // формулой (0.299/0.587/0.114), из-за чего пресеты визуально не отличались
        // друг от друга. теперь у каждой плёнки свой набор весов R/G/B (задан в
        // film-data.js как bwMix), как у реальных панхроматических/ортохроматических
        // эмульсий с разной чувствительностью к цвету.
        const bwMix = (currentFilm && currentFilm.bwMix) || [0.299, 0.587, 0.114];
        const [bwWR, bwWG, bwWB] = bwMix;

        // ---- kind (негатив/слайд) — системная категория, а не просто одно из полей recipe: слайды
        // всегда жёстче и узкоширнее (аккуратнее клипят света), негативы — мягче и шире,
        // независимо от того, как recipe конкретной плёнки подобран на глаз. Кросс-процесс
        // (проявить в «чужой» химии) временно меняет эту категорию на противоположную.
        const filmKind = profile ? (profile.p.slide?'slide':'negative') : (currentFilm && currentFilm.kind) || 'negative';
        const crossProcess = !!state.crossProcess;
        const chemKind = crossProcess ? (filmKind === 'slide' ? 'negative' : 'slide') : filmKind;
        const KIND_CONTRAST_BIAS = { negative: -6, slide: 16 };

        // ---- Асимметрия toe/shoulder по kind: обычный contrastFactor ниже — симметричный
        // поворот вокруг 128, одинаковый для обоих концов. У реальной плёнки это не так:
        // у негатива огромная широта по светам (фирменная черта — можно передержать на
        // несколько стоп и не потерять свет) и мягкий переход в тенях; у слайда — резкий
        // обрыв на обоих концах (узкая широта). Правим только крайние ~40 значений с
        // каждого конца (per-channel, как и сам contrastFactor) — середину и уже
        // подобранные per-stock recipe-контрасты это не трогает.
        const TOE_SHOULDER = { negative: { toe: 8, shoulder: 14 }, slide: { toe: -5, shoulder: -10 } };
        const tsShape = profile&&!crossProcess?{toe:0,shoulder:0}:TOE_SHOULDER[chemKind] || TOE_SHOULDER.negative;
        const toeAmt = tsShape.toe+(state.emToe||0)*.2;
        const shoulderAmt = tsShape.shoulder+(state.emShoulder||0)*.2;
        const densityResponse=FilmEngine.Sensitometry.build(state);
        const drift=(state.emDrift||0)/10, spent=(state.emSpent||0)/100;

        // ---- Оранжевая маска цветного негатива: вуаль/база (fogDensity ниже) у
        // настоящего цветного негатива не нейтрально-серая, а тёплая — остаток
        // корректирующих цветных масок в слоях эмульсии. Отсюда характерный тёплый
        // оттенок теней у сканов негатива, которого нет у слайда/ч/б (там база
        // действительно нейтральна, туда эту тонировку добавлять физически неверно).
        const isColorNegOrangeMask = !profile && filmKind === 'negative' && !isBWStock && !isIRStock;

        let totalContrast = state.contrast + pp.contrastDelta + dev.contrastDelta + (profile&&!crossProcess?-4:KIND_CONTRAST_BIAS[chemKind]);
        if (crossProcess) totalContrast += 12; // нештатная химия — дополнительный резкий скачок контраста
        totalContrast += ((state.paperGrade ?? 2) - 2) * 11; // грейд бумаги (как Ilford Multigrade 0..5)
        if (state.paper === 'baryta') totalContrast -= 6; else totalContrast += 4;
        totalContrast+=drift*12-spent*15;
        const contrastFactor = (259 * (totalContrast + 255)) / (255 * (259 - totalContrast));
        const totalExp = state.exp + pp.evDelta + drift*10-spent*12;
        const expFactor = Math.pow(2, totalExp / 50);

        const fogDensity = dev.fogDensity;
        const grainMult = dev.grainMult*(1+.28*Math.abs(drift)+.12*spent);
        const pushGrainBonus = pp.grainBonus;

        const age = Math.max(0, (new Date().getFullYear() - state.foundYear) / 46);
        const ageFog = age * 42;

        // ---- Индивидуальная «цветовая наука» бренда: старение и reciprocity failure теперь
        // разные у разных стоков (agingProfile в film-data.js), а не одна формула на всех.
        const DEFAULT_COLOR_SCIENCE = { agingRDecay: .28, agingRMix: .20, agingGDecay: .22, agingGMix: .18, agingBDecay: .38, agingBMix: .25, reciprocityTint: { r: 0, g: 0, b: 0 } };
        const stockAging = profile && (p==='sovcolor'||p==='sovcolor2') ? 'sovietNegative' : currentFilm?.agingProfile;
        const colorScience = (filmColorScience && stockAging && filmColorScience[stockAging]) || DEFAULT_COLOR_SCIENCE;
        const recipTint = colorScience.reciprocityTint || { r: 0, g: 0, b: 0 };

        // ---- Кросс-процесс также меняет насыщенность: слайд в негативной химии — заметно
        // перенасыщен, негатив в слайдовой — глушеный/грязный.
        let satVal = state.sat / 100;
        if (crossProcess) satVal *= chemKind === 'negative' ? 1.35 : 0.62;

        // RGB-band sensitivity, with overlap between neighbouring bands.
        const sensitivityR=2**((state.emSensR||0)/100)-1;
        const sensitivityG=2**((state.emSensG||0)/100)-1;
        const sensitivityB=2**((state.emSensB||0)/100)-1;
        const spectral=!!(sensitivityR||sensitivityG||sensitivityB);
        const fR = 1 + state.filterR/50;
        const fG = 1 + state.filterG/50;
        const fB = 1 + state.filterB/50;

        // ---- 5. Film Response LUTs (строятся один раз на кадр) ---------------------
        const [lutR, lutG, lutB] = FilmEngine.FilmResponse.buildChannelLUTs(state);
        const maskCfgFR = state.maskFilmResponse;
        const maskCfgDev = state.maskDeveloper;

        function run(data, count, w, h, uniformMap) {
          for (let px = 0; px < count; px++) {
            const i = px * 4;
            const x = px % w, y = (px / w) | 0;
            const uMult = uniformMap ? uniformMap[px] : 1;

            let r = data[i] * expFactor * fR * uMult;
            let g = data[i + 1] * expFactor * fG * uMult;
            let b = data[i + 2] * expFactor * fB * uMult;

            if(spectral){
              const red=sensitivityR*r,green=sensitivityG*g,blue=sensitivityB*b;
              r+=.88*red+.12*green;
              g+=.1*red+.82*green+.08*blue;
              b+=.15*green+.85*blue;
            }
            // ---- 2b. Характер эмульсии конкретного стока -------------------------
            if(profile){
              const out=profile.expose(r,g,b);
              r=out[0];g=out[1];b=out[2];
            }
            if (isAerochrome) {
              const origR = r, origG = g, origB = b;
              r = origG * 1.8 + origR * 0.4;
              g = origR * 0.7;
              b = origB * 0.6;
            }

            // ---- 3. Контраст проявки + push/pull (с маской Developer) -----------
            {
              const preR = r, preG = g, preB = b;
              const cr = contrastFactor * (preR - 128) + 128;
              const cg = contrastFactor * (preG - 128) + 128;
              const cb = contrastFactor * (preB - 128) + 128;
              const lumaN = (0.299 * preR + 0.587 * preG + 0.114 * preB) / 255;
              const wgt = FilmEngine.Masks.getWeight(maskCfgDev, lumaN, x, y, w, h);
              r = preR + (cr - preR) * wgt;
              g = preG + (cg - preG) * wgt;
              b = preB + (cb - preB) * wgt;
            }

            // ---- 3b. Toe/Shoulder асимметрия (см. TOE_SHOULDER выше) -------------
            if (r < 40) { const t = r < 0 ? 1 : (1 - r / 40); r += toeAmt * t; }
            else if (r > 215) { const t = r > 255 ? 1 : (r - 215) / 40; r -= shoulderAmt * t; }
            if (g < 40) { const t = g < 0 ? 1 : (1 - g / 40); g += toeAmt * t; }
            else if (g > 215) { const t = g > 255 ? 1 : (g - 215) / 40; g -= shoulderAmt * t; }
            if (b < 40) { const t = b < 0 ? 1 : (1 - b / 40); b += toeAmt * t; }
            else if (b > 215) { const t = b > 255 ? 1 : (b - 215) / 40; b -= shoulderAmt * t; }

            let lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum > 128) {
              const hL = (lum - 128) / 127;
              r += state.highlights * hL; g += state.highlights * hL; b += state.highlights * hL;
              r += pp.highlightDelta * hL; g += pp.highlightDelta * hL; b += pp.highlightDelta * hL;
            } else {
              const sL = (128 - lum) / 128;
              r += state.shadows * sL; g += state.shadows * sL; b += state.shadows * sL;
              r += pp.shadowDelta * sL; g += pp.shadowDelta * sL; b += pp.shadowDelta * sL;
            }

            r += state.temp * 1.2;
            b -= state.temp * 1.2;

            // ---- Характер стока (Ч/Б десатурация, ИК) ----------------------------
            // Цветовые сдвиги для цветных плёнок (sovcolor/ds5m/orwo19/...) больше
            // не хардкодятся тут отдельными формулами — теперь это делает
            // физическая модель Film Response (Lift/Gain по каналам из recipe
            // конкретной плёнки), которая всё равно применяется чуть ниже.
            if (!profile && isBWStock) {
              let gray = bwWR * r + bwWG * g + bwWB * b;
              if (isMikrat200) gray = gray > 115 ? 245 : 15;
              r = g = b = gray;
            } else if (!profile && isIRStock) {
              // ИК-чувствительность (tasmai810): реальный эффект ИК-плёнки.
              // Листва (хлорофилл) ярко отражает ИК-излучение и становится белой.
              // Небо и вода поглощают ИК — становятся глубокими тёмными.
              // Взвешиваем G + сильный R (ИК-сигнал), а B сильно глушим.
              const irLum = 0.72 * r + 0.30 * g - 0.28 * b;
              const irSign = Math.max(0, irLum * 1.35 - 20);
              r = g = b = clamp255(irSign);
            }

            if (state.paper === 'baryta') { r = r * 1.03 + 4; b = b * 0.96; }

            // ---- Поверхность бумаги: глянец даёт глубже чёрные (база—чёрная точка без изменений),
            // мат/перламутр рассеивают отражение и поднимают чёрную точку (меньше динамический диапазон).
            if (state.paperSurface === 'matte') { r = r * 0.90 + 14; g = g * 0.90 + 14; b = b * 0.90 + 14; }
            else if (state.paperSurface === 'pearl') { r = r * 0.96 + 6; g = g * 0.96 + 6; b = b * 0.96 + 6; }

            // ---- Кросс-процесс: цветовой каст от «чужой» химии — только для цветных стоков
            // (для ч/б это была бы бессмыслица: r=g=b уже выше свели в серый).
            if (crossProcess && !(profile?profile.p.bw:isBWStock)) {
              const lumaCP = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
              if (filmKind === 'slide') {
                // слайд проявлен в негативной химии: зеленоватые тени, тёплые/жёлтые света
                g += (1 - lumaCP) * 20;
                r += lumaCP * 12; b -= lumaCP * 16;
              } else {
                // негатив проявлен в слайдовой химии: вялый/грязный результат с тёплым оттенком
                const avgCP = 0.299 * r + 0.587 * g + 0.114 * b;
                r = r * 0.82 + avgCP * 0.18 + 10;
                g = g * 0.88 + avgCP * 0.12 + 4;
                b = b * 0.78 + avgCP * 0.22 - 8;
              }
            }

            if (state.toner === 'sepia') {
              const avg = 0.299 * r + 0.587 * g + 0.114 * b;
              r = avg * 1.15; g = avg * 0.95; b = avg * 0.75;
            } else if (state.toner === 'selenium') {
              const avg = 0.299 * r + 0.587 * g + 0.114 * b;
              r = avg * 0.92; g = avg * 0.95; b = avg * 1.12;
            } else if (state.toner === 'cyanotype') {
              const avg = 0.299 * r + 0.587 * g + 0.114 * b;
              r = avg * 0.7; g = avg * 0.9; b = avg * 1.3;
            }

            if (state.dyeFade > 0 && !skipDyeFadeStock) {
              const fade = state.dyeFade / 100;
              r = r * (1 - fade * 0.25) + g * (fade * 0.15);
              g = g * (1 - fade * 0.1) + b * (fade * 0.1);
              b = b * (1 - fade * 0.35) + 20 * fade;
            }

            if (state.sabattier > 0) {
              const solar = state.sabattier / 100;
              const sLum = 0.299 * r + 0.587 * g + 0.114 * b;
              const weight = Math.max(0, (sLum - (state.xSolarLimit??145)) / (255-(state.xSolarLimit??145))) * solar;
              r = r * (1 - weight) + (255 - r) * weight;
              g = g * (1 - weight) + (255 - g) * weight;
              b = b * (1 - weight) + (255 - b) * weight;
            }

            if (age > 0) {
              // Старение теперь индивидуально для бренда (colorScience.agingRDecay/Mix и т.д.,
              // взяты из agingProfile конкретной плёнки в film-data.js) вместо одной формулы на всех.
              const agedLum = 0.299 * r + 0.587 * g + 0.114 * b;
              r = r * (1 - age * colorScience.agingRDecay) + agedLum * age * colorScience.agingRMix + ageFog;
              g = g * (1 - age * colorScience.agingGDecay) + agedLum * age * colorScience.agingGMix + ageFog;
              b = b * (1 - age * colorScience.agingBDecay) + agedLum * age * colorScience.agingBMix + ageFog;
            }

            // ---- Reciprocity failure: на длинных выдержках тени теряют плотность (классический
            // «toe droop») и плёнка даёт свой цветовой каст (recipTint из agingProfile).
            if (state.reciprocity > 0) {
              const recip = state.reciprocity / 100;
              if (lum < 128) {
                const drop = recip * 24 * ((128 - lum) / 128);
                r -= drop; g -= drop; b -= drop;
              }
              r += recipTint.r * recip; g += recipTint.g * recip; b += recipTint.b * recip;
            }

            if (applySaturation) {
              const curLum = 0.299 * r + 0.587 * g + 0.114 * b;
              r = curLum + (r - curLum) * satVal;
              g = curLum + (g - curLum) * satVal;
              b = curLum + (b - curLum) * satVal;
            }

            if (state.splitShadow > 0) {
              const sWeight = (255 - lum) / 255;
              r += state.splitShadow * 1.2 * sWeight;
              g += state.splitShadow * 0.6 * sWeight;
            }

            // ---- Вуаль / база проявителя (поднимает чёрную точку) ---------------
            if (fogDensity > 0) {
              if (isColorNegOrangeMask) {
                // См. isColorNegOrangeMask выше: вуаль тонируется тёплым (золото-жёлтым),
                // а не нейтральным серым — характерный оттенок скан советских цветных
                // негативов (СВЕМА ЦВ2, ДС-4, ДС-5М) с оранжево-золотой маской эмульсии.
                const fogR = fogDensity * 1.55, fogG = fogDensity * 1.25, fogB = fogDensity * 0.32;
                r = r * (1 - fogDensity / 255) + fogR;
                g = g * (1 - fogDensity / 255) + fogG;
                b = b * (1 - fogDensity / 255) + fogB;
              } else if (!profile && isBWStock) {
                // Советские ч/б стоки: база чуть жёлтая (не серый 1:1:1) —
                // типичный скан «из фотоцентра 1980х» с бумаги с жёлтым клеёнкой.
                const fogBWY = fogDensity * 1.06;
                const fogBWB = fogDensity * 0.80;
                r = r * (1 - fogDensity / 255) + fogBWY;
                g = g * (1 - fogDensity / 255) + fogBWY;
                b = b * (1 - fogDensity / 255) + fogBWB;
              } else {
                r = r * (1 - fogDensity / 255) + fogDensity;
                g = g * (1 - fogDensity / 255) + fogDensity;
                b = b * (1 - fogDensity / 255) + fogDensity;
              }
            }

            // ---- 5. Film Response: per-channel LUT + кросс-микс + мастер-кривая (с маской) ----
            {
              const lumaN = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
              const wgt = FilmEngine.Masks.getWeight(maskCfgFR, lumaN, x, y, w, h);
              const ri = clamp255(Math.round(r)), gi = clamp255(Math.round(g)), bi = clamp255(Math.round(b));
              let fr = lutR[ri], fg = lutG[gi], fb = lutB[bi];
              [fr, fg, fb] = FilmEngine.FilmResponse.crossMix(fr, fg, fb, state);
              r = r + (fr - r) * wgt;
              g = g + (fg - g) * wgt;
              b = b + (fb - b) * wgt;
            }

            if(densityResponse){densityResponse(data,i,r,g,b);continue}
            data[i] = clamp255(r);
            data[i + 1] = clamp255(g);
            data[i + 2] = clamp255(b);
          }

        }

        return { run, dev, pp, grainMult, pushGrainBonus, age, isMikrat200 };
      }

      function render(opts) {
        const { ctx, canvas, previewCanvas, filmDatabase, filmColorScience } = opts;
        const state=FilmStock.effective(opts.state);
        if (!previewCanvas.width) return;
        const w = previewCanvas.width, h = previewCanvas.height;

        // One entry per stage, owned by the current small interactive preview.
        // Full renders, exports and external LUTs always use the original path.
        const draft = opts.extLut?.data ? null : opts.draft;
        const colorKey = draft && FilmEngine.Lut.colorKey(state, true);
        const grainKey = draft && state.grainLock ? JSON.stringify([
          state.grain, state.grainPreviewSeed??state.grainSeed, state.grainSize, state.grainDensity,
          state.grainColor, state.grainContrast, state.grainExposureDep,
          state.frameFormat, state.maskGrain, state.studio?.film?.density
        ]) : null;
        let imgData, dev, age, grainMult, pushGrainBonus;
        const colorHit = draft && draft.colorKey === colorKey;
        const grainHit = colorHit && grainKey !== null && draft.grainKey === grainKey;
        if (colorHit) {
          ({ dev, age, grainMult, pushGrainBonus } = draft.params);
          imgData = draft.work;
          imgData.data.set(grainHit ? draft.grained : draft.colored);
        } else {
          const lensKey = draft && JSON.stringify(Object.keys(state).filter(k=>k.startsWith('lens')).map(k=>[k,state[k]]));
          if (draft && draft.lensKey === lensKey) {
            imgData = draft.work;
            imgData.data.set(draft.lens);
          } else {
            ctx.drawImage(previewCanvas, 0, 0);
            imgData = ctx.getImageData(0, 0, w, h);
            FilmEngine.Lens.render(imgData.data,w,h,state);
            if (draft) {
              draft.work = imgData;
              (draft.lens ??= new Uint8ClampedArray(imgData.data.length)).set(imgData.data);
              draft.lensKey = lensKey;
            }
          }
          FilmEngine.ColorLab?.before(imgData.data,state,!!draft);
            const C = prepareColor(state, filmDatabase, filmColorScience);
          ({ dev, grainMult, pushGrainBonus, age } = C);
          const uniformMap = FilmEngine.Uniformity.buildExposureMap(w, h, state);
          FilmEngine.Lut.process({ C, state, data:imgData.data, count:w*h, w, h, uniformMap, extLut:opts.extLut });
          FilmEngine.Acutance.render(w, h, imgData, dev.acutance, 1.6);
          if (draft) {
            (draft.colored ??= new Uint8ClampedArray(imgData.data.length)).set(imgData.data);
            draft.params = { dev, grainMult, pushGrainBonus, age };
            draft.colorKey = colorKey;
            draft.grainKey = null;
          }
        }
        if (!grainHit) {
          FilmEngine.Grain.apply(imgData.data, w, h, state, grainMult, pushGrainBonus, draft);
          if (draft && grainKey !== null) {
            (draft.grained ??= new Uint8ClampedArray(imgData.data.length)).set(imgData.data);
            draft.grainKey = grainKey;
          }
        }

        // Reuse the result immediately before vignette when only later stages changed.
        const postKey=grainKey&&JSON.stringify([
          state.dust,state.scratches,state.damage,state.spots,state.unevenDensity,state.leak,
          state.bromide,state.reticulation,state.defectSeed,state.maskDefects,state.chroma,
          state.halation,state.halationRadius,state.halationDecay,state.halationStreak,
          state.halationThreshold,state.halationR,state.halationG,state.halationB,state.maskHalation,
          state.bloom,state.bloomRadius,state.bloomThreshold,state.maskBloom
        ]);
        if(grainHit&&draft.postKey===postKey&&draft.post){
          ctx.save();ctx.globalCompositeOperation='copy';ctx.drawImage(draft.post,0,0);ctx.restore();
        }else{
          ctx.putImageData(imgData, 0, 0);

          // ---- 7. Emulsion Defects (canvas-level) -------------------------------------
          FilmEngine.Defects.render(ctx, w, h, state, imgData, age, dev.unevenness);

          // ---- 8. Хроматическая аберрация (нарастает к краям кадра, см. app.js:applyChroma) -----------------------
          if (state.chroma > 0 && opts.applyChroma) opts.applyChroma(w, h);

          // ---- 9 / 10. Halation + Bloom (раздельные алгоритмы) ------------------------
          // Ограничиваем размер промежуточных буферов свечения на больших снимках.
          if(state.halation>0||state.bloom>0){
            const scale=Math.min(1,1800/Math.max(w,h));
            const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
            let input=ctx;
            if(scale<1){
              const tmp=FilmEngine.makeCanvas();tmp.width=W;tmp.height=H;
              input=tmp.getContext('2d');input.drawImage(canvas,0,0,W,H);
            }
            const untouched=scale===1&&!state.chroma&&!age&&!state.dust&&!state.scratches&&!state.damage&&!state.spots&&
              !state.unevenDensity&&!state.leak&&!state.bromide&&!state.reticulation;
            const pixels=untouched&&draft?.opaque?imgData:input.getImageData(0,0,W,H);
            const factor=Math.max(W,H)/1250;
            const settings={...state,halationRadius:state.halationRadius*factor,bloomRadius:state.bloomRadius*factor};
            ctx.save();ctx.scale(w/W,h/H);
            FilmEngine.Halation.render(ctx,canvas,W,H,settings,pixels);
            FilmEngine.Bloom.render(ctx,canvas,W,H,settings,pixels);
            ctx.restore();
          }

          if(postKey){
            if(!draft.post){
              draft.post=FilmEngine.makeCanvas();
              draft.post.width=w;draft.post.height=h
            }
            const out=draft.post.getContext('2d');
            out.globalCompositeOperation='copy';out.drawImage(canvas,0,0);
            draft.postKey=postKey
          }
        }

        // ---- 11. Виньетирование (форма round/oval + смещение центра) ------------------------
        if (state.vignette > 0) {
          const cx = w / 2 + (state.vignetteX || 0) / 100 * w;
          const cy = h / 2 + (state.vignetteY || 0) / 100 * h;
          ctx.save();
          if (state.vignetteShape === 'oval') {
            // Овальная виньетка повторяет пропорции кадра: сжимаем пространство в единицы
            // полукадра (круг становится овалом, точно вторяющим углы w×h), рисуем круговой
            // градиент, потом растягиваем всё обратно — без этого createRadialGradient всегда круг.
            ctx.translate(cx, cy);
            ctx.scale(w / 2, h / 2);
            const radGrad = ctx.createRadialGradient(0, 0, 0.35, 0, 0, 1.05);
            radGrad.addColorStop(0, 'rgba(0,0,0,0)');
            radGrad.addColorStop(1, `rgba(0,0,0,${state.vignette / 100})`);
            ctx.fillStyle = radGrad;
            ctx.fillRect(-2, -2, 4, 4);
          } else {
            const radGrad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, Math.max(w, h) * 0.75);
            radGrad.addColorStop(0, 'rgba(0,0,0,0)');
            radGrad.addColorStop(1, `rgba(0,0,0,${state.vignette / 100})`);
            ctx.fillStyle = radGrad;
            ctx.fillRect(0, 0, w, h);
          }
          ctx.restore();
        }
      }

      FilmEngine.Core = { render, prepareColor };
    });
