// ============================================================================
// 小叮噹卡通 RPG Canvas 動畫引擎
// 包含：藍天白雲世界地圖、小叮噹戰鬥舞台、秘密道具等量天平、能力雷達圖、全螢幕煙花系統
// ============================================================================

const RPGEngine = (() => {
  // 確保舊版瀏覽器也支援 Canvas roundRect
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = typeof r === "number" ? r : (Array.isArray(r) ? r[0] : 0);
      this.beginPath();
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  // 共用小叮噹頭像繪製（地圖棋子與戰鬥通用）
  function drawMiniDoraemonHead(ctx, x, y, r = 15, isYellow = false) {
    ctx.save();
    ctx.translate(x, y);
    // 頭型
    ctx.fillStyle = isYellow ? "#facc15" : "#0096e0";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 白色臉龐
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, r * 0.16, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // 大眼睛
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-r * 0.24, -r * 0.25, r * 0.22, r * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.24, -r * 0.25, r * 0.22, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-r * 0.16, -r * 0.24, r * 0.09, 0, Math.PI * 2);
    ctx.arc(r * 0.16, -r * 0.24, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // 紅鼻子與微笑
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, -r * 0.02, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.14);
    ctx.lineTo(0, r * 0.45);
    ctx.moveTo(-r * 0.36, r * 0.36);
    ctx.quadraticCurveTo(0, r * 0.65, r * 0.36, r * 0.36);
    ctx.stroke();

    // 鬍鬚
    ctx.lineWidth = 1.1;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.28, r * 0.1);
      ctx.lineTo(dir * r * 0.68, r * 0.02);
      ctx.moveTo(dir * r * 0.3, r * 0.22);
      ctx.lineTo(dir * r * 0.72, r * 0.22);
      ctx.moveTo(dir * r * 0.28, r * 0.34);
      ctx.lineTo(dir * r * 0.68, r * 0.42);
      ctx.stroke();
    });
    ctx.restore();
  }

  // ---------------- 1. 藍天白雲小叮噹冒險地圖 Canvas ----------------
  class WorldMapCanvas {
    constructor(canvas, onSelectRealm) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onSelectRealm = onSelectRealm;
      this.hoveredId = null;
      this.selectedId = "3-1";
      this.clearedRealms = new Set();
      this.heroClassId = "doraemon";
      this.t = 0;
      this.clouds = [
        { x: 90, y: 58, s: 1.0, spd: 0.22 },
        { x: 310, y: 42, s: 1.25, spd: 0.16 },
        { x: 560, y: 66, s: 0.95, spd: 0.25 },
        { x: 690, y: 36, s: 0.85, spd: 0.19 }
      ];
      this.running = true;

      this._bindEvents();
      this._loop();
    }

    setState({ selectedId, clearedRealms, heroClassId }) {
      if (selectedId) this.selectedId = selectedId;
      if (clearedRealms) this.clearedRealms = new Set(clearedRealms);
      if (heroClassId) this.heroClassId = heroClassId;
    }

    _getNodes(w, h) {
      return CH3_DATA.realms.map((r) => ({
        ...r,
        px: (r.mapPos.x / 100) * w,
        py: (r.mapPos.y / 100) * h
      }));
    }

    _bindEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
          x: (e.clientX - rect.left) * scaleX,
          y: (e.clientY - rect.top) * scaleY
        };
      };

      this.canvas.addEventListener("mousemove", (e) => {
        const p = getPos(e);
        const nodes = this._getNodes(this.canvas.width, this.canvas.height);
        let found = null;
        for (const n of nodes) {
          if (Math.hypot(p.x - n.px, p.y - n.py) < 52) {
            found = n.id;
            break;
          }
        }
        this.hoveredId = found;
        this.canvas.style.cursor = found ? "pointer" : "default";
      });

      this.canvas.addEventListener("click", (e) => {
        const p = getPos(e);
        const nodes = this._getNodes(this.canvas.width, this.canvas.height);
        for (const n of nodes) {
          if (Math.hypot(p.x - n.px, p.y - n.py) < 52) {
            RPGAudio.click();
            this.selectedId = n.id;
            if (this.onSelectRealm) this.onSelectRealm(n.id);
            break;
          }
        }
      });
    }

    _loop() {
      if (!this.running) return;
      this.t += 0.03;
      this._draw();
      requestAnimationFrame(() => this._loop());
    }

    _drawCloud(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.arc(18, -6, 22, 0, Math.PI * 2);
      ctx.arc(40, -2, 19, 0, Math.PI * 2);
      ctx.arc(54, 5, 14, 0, Math.PI * 2);
      ctx.arc(-14, 6, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _draw() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      // 晴朗卡通藍天漸層
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0284c7");
      bg.addColorStop(0.55, "#38bdf8");
      bg.addColorStop(1, "#bae6fd");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 溫暖大太陽
      ctx.save();
      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "#fef08a";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(64, 54, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 飄動棉花糖白雲
      for (const c of this.clouds) {
        c.x = (c.x + c.spd) % (w + 140);
        this._drawCloud(ctx, c.x - 70, c.y, c.s);
      }

      // 卡通青翠後山（大雄的後山）
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.22, h * 0.56, w * 0.48, h * 0.72);
      ctx.quadraticCurveTo(w * 0.75, h * 0.52, w, h * 0.7);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.82);
      ctx.quadraticCurveTo(w * 0.35, h * 0.7, w * 0.65, h * 0.84);
      ctx.quadraticCurveTo(w * 0.85, h * 0.76, w, h * 0.82);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      const nodes = this._getNodes(w, h);

      // 粉紅任意門彩虹虛線路徑
      ctx.save();
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -this.t * 18;
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const grad = ctx.createLinearGradient(a.px, a.py, b.px, b.py);
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(0.5, "#f472b6");
        grad.addColorStop(1, "#ffffff");
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.quadraticCurveTo((a.px + b.px) / 2, (a.py + b.py) / 2 - 28, b.px, b.py);
        ctx.stroke();
      }
      ctx.restore();

      // 繪製四大浮空雲朵關卡島
      for (const n of nodes) {
        const bob = Math.sin(this.t * 1.8 + n.px * 0.02) * 5;
        const x = n.px;
        const y = n.py + bob;
        const isSel = n.id === this.selectedId;
        const isHov = n.id === this.hoveredId;
        const isCleared = this.clearedRealms.has(n.id);

        if (isSel || isHov) {
          ctx.save();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = isSel ? 4 : 2.5;
          ctx.beginPath();
          ctx.ellipse(x, y + 6, 56, 25, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 浮空小雲墊
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(x, y + 8, 46, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 卡通地標
        this._drawLandmark(ctx, n.id, x, y + 2);

        // 卡通白底藍框標籤名牌
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.strokeStyle = isSel ? "#ef4444" : n.themeColor;
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(x - 68, y + 32, 136, 42, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 13px 'Microsoft JhengHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${n.code} ${n.name}`, x, y + 50);

        ctx.fillStyle = "#475569";
        ctx.font = "bold 11px 'Microsoft JhengHei', sans-serif";
        ctx.fillText(n.subtitle, x, y + 66);

        if (isCleared) {
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#b45309";
          ctx.lineWidth = 2;
          ctx.font = "900 15px 'Microsoft JhengHei', sans-serif";
          ctx.strokeText("★ 已通關", x, y - 46);
          ctx.fillText("★ 已通關", x, y - 46);
        }

        // 竹蜻蜓小叮噹頭像停留在選中關卡上空！
        if (isSel) {
          const heroY = y - 34 + Math.sin(this.t * 4) * 5;
          // 旋轉竹蜻蜓
          const bladeW = 14 * Math.abs(Math.cos(this.t * 14)) + 3;
          ctx.strokeStyle = "#eab308";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + 36, heroY - 14);
          ctx.lineTo(x + 36, heroY - 22);
          ctx.moveTo(x + 36 - bladeW, heroY - 22);
          ctx.lineTo(x + 36 + bladeW, heroY - 22);
          ctx.stroke();
          drawMiniDoraemonHead(ctx, x + 36, heroY, 15, this.heroClassId === "dorami");
        }
      }
    }

    _drawLandmark(ctx, id, x, y) {
      ctx.save();
      if (id === "3-1") {
        // 空地三根水泥大水管！
        const drawPipe = (px, py) => {
          ctx.fillStyle = "#cbd5e1";
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#64748b";
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        };
        drawPipe(x - 11, y - 4);
        drawPipe(x + 11, y - 4);
        drawPipe(x, y - 20);
      } else if (id === "3-2") {
        // 粉紅任意門！
        ctx.fillStyle = "#f472b6";
        ctx.strokeStyle = "#9d174d";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x - 15, y - 36, 30, 42, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#fbcfe8";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x - 10, y - 31, 20, 14);
        ctx.strokeRect(x - 10, y - 13, 20, 14);
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(x + 9, y - 15, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === "3-3") {
        // 時光機與漩渦！
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 18, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(x, y - 18, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 18);
        ctx.lineTo(x, y - 27);
        ctx.moveTo(x, y - 18);
        ctx.lineTo(x + 8, y - 18);
        ctx.stroke();
      } else {
        // 22世紀記憶吐司滿分殿堂！
        ctx.fillStyle = "#fde68a";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x - 18, y - 32, 36, 36, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.font = "900 13px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("100", x, y - 10);
      }
      ctx.restore();
    }
  }

  // ---------------- 2. 小叮噹 RPG 戰鬥舞台 Canvas ----------------
  class BattleArenaCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.t = 0;
      this.realmId = "3-1";
      this.heroClass = CH3_DATA.heroClasses[0];
      this.bossType = "gian";
      this.bossHpPct = 1;
      this.heroHpPct = 1;
      this.heroAnim = { lunge: 0, hurt: 0, victory: 0 };
      this.bossAnim = { lunge: 0, hurt: 0, defeated: false };
      this.shake = 0;
      this.particles = [];
      this.popups = [];
      this.projectiles = [];
      this.running = true;
      this._loop();
    }

    configure({ realmId, heroClass, bossType, heroHpPct, bossHpPct }) {
      if (realmId) this.realmId = realmId;
      if (heroClass) this.heroClass = heroClass;
      if (bossType) this.bossType = bossType;
      if (typeof heroHpPct === "number") this.heroHpPct = heroHpPct;
      if (typeof bossHpPct === "number") this.bossHpPct = bossHpPct;
      this.bossAnim.defeated = this.bossHpPct <= 0;
      if (this.bossHpPct > 0) this.heroAnim.victory = 0;
    }

    triggerHeroAttack(damage, isCrit = false) {
      this.heroAnim.lunge = 1;
      const w = this.canvas.width;
      const h = this.canvas.height;
      // 空氣砲衝擊環彈道！
      this.projectiles.push({
        x: w * 0.28,
        y: h * 0.56,
        tx: w * 0.73,
        ty: h * 0.52,
        progress: 0,
        color: isCrit ? "#facc15" : "#38bdf8",
        damage,
        isCrit,
        fromHero: true
      });
    }

    triggerBossAttack(damage) {
      this.bossAnim.lunge = 1;
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.projectiles.push({
        x: w * 0.68,
        y: h * 0.52,
        tx: w * 0.25,
        ty: h * 0.56,
        progress: 0,
        color: "#ef4444",
        damage,
        isCrit: false,
        fromHero: false
      });
    }

    triggerVictory() {
      this.bossAnim.defeated = true;
      this.heroAnim.victory = 1;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const colors = ["#facc15", "#0096e0", "#f472b6", "#34d399", "#ef4444"];
      for (let i = 0; i < 65; i++) {
        this.particles.push({
          x: w * 0.5 + (Math.random() - 0.5) * 320,
          y: h * 0.32 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 6,
          vy: -Math.random() * 5 - 1,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          size: Math.random() * 5 + 3,
          color: colors[i % colors.length],
          gravity: 0.09
        });
      }
    }

    _spawnImpact(x, y, color, count = 24) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 5.2 + 1.5;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.03 + Math.random() * 0.02,
          size: Math.random() * 5 + 2.5,
          color,
          gravity: 0.06
        });
      }
    }

    _addPopup(x, y, text, color) {
      this.popups.push({ x, y, text, color, life: 1, vy: -1.4 });
    }

    _loop() {
      if (!this.running) return;
      this.t += 0.04;
      this._update();
      this._draw();
      requestAnimationFrame(() => this._loop());
    }

    _update() {
      this.heroAnim.lunge *= 0.86;
      this.heroAnim.hurt *= 0.85;
      this.bossAnim.lunge *= 0.86;
      this.bossAnim.hurt *= 0.85;
      this.shake *= 0.82;

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.progress += 0.09;
        const cx = p.x + (p.tx - p.x) * p.progress;
        const cy = p.y + (p.ty - p.y) * p.progress - Math.sin(p.progress * Math.PI) * 24;
        this.particles.push({
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          life: 0.7,
          decay: 0.06,
          size: p.isCrit ? 6 : 4,
          color: p.color,
          gravity: 0
        });
        if (p.progress >= 1) {
          if (p.fromHero) {
            this.bossAnim.hurt = 1;
            this.shake = p.isCrit ? 12 : 7;
            this._spawnImpact(p.tx, p.ty, p.color, p.isCrit ? 36 : 22);
            this._addPopup(
              p.tx,
              p.ty - 48,
              p.isCrit ? `空氣砲暴擊 -${p.damage}!` : `-${p.damage}`,
              p.isCrit ? "#facc15" : "#0096e0"
            );
          } else {
            this.heroAnim.hurt = 1;
            this.shake = 10;
            this._spawnImpact(p.tx, p.ty, "#ef4444", 24);
            this._addPopup(p.tx, p.ty - 48, `-${p.damage} HP`, "#ef4444");
          }
          this.projectiles.splice(i, 1);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += pt.gravity || 0;
        pt.life -= pt.decay;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y += pop.vy;
        pop.life -= 0.018;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    _draw() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      ctx.save();
      if (this.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      }

      this._drawSceneBg(ctx, w, h);

      const groundY = h * 0.78;
      // 地面陰影
      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.beginPath();
      ctx.ellipse(w * 0.24, groundY + 14, 58, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.74, groundY + 14, 68, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // 繪製主角（小叮噹／小叮鈴／大雄）
      const heroX = w * 0.24 + this.heroAnim.lunge * 55 - this.heroAnim.hurt * 14;
      const heroJump = this.heroAnim.victory ? Math.abs(Math.sin(this.t * 4)) * 20 : 0;
      const heroY = groundY - heroJump + Math.sin(this.t * 2.4) * 3;
      this._drawDoraHero(ctx, heroX, heroY);

      // 繪製對手 Boss
      if (!this.bossAnim.defeated) {
        const bossX = w * 0.74 - this.bossAnim.lunge * 55 + this.bossAnim.hurt * 14;
        const bossY = groundY + Math.sin(this.t * 2 + 1) * 5;
        this._drawDoraBoss(ctx, bossX, bossY);
      } else {
        // 擊敗後變成閃亮 100 分大勳章！
        ctx.save();
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * 0.74, groundY - 36, 38 + Math.sin(this.t * 3) * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 22px 'Microsoft JhengHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("100分 ★", w * 0.74, groundY - 28);
        ctx.restore();
      }

      // 空氣砲光環彈道
      for (const p of this.projectiles) {
        const cx = p.x + (p.tx - p.x) * p.progress;
        const cy = p.y + (p.ty - p.y) * p.progress - Math.sin(p.progress * Math.PI) * 24;
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.isCrit ? 6 : 4;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 10, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 粒子
      for (const pt of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 傷害彈字
      for (const pop of this.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.font = "900 22px 'Microsoft JhengHei', sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      ctx.restore();
    }

    _drawSceneBg(ctx, w, h) {
      const palettes = {
        "3-1": ["#38bdf8", "#bae6fd", "#86efac"], // 空地公園藍天綠地
        "3-2": ["#0284c7", "#7dd3fc", "#fbcfe8"], // 任意門粉藍幻境
        "3-3": ["#6366f1", "#a5b4fc", "#fde68a"], // 時光機超空間
        exam: ["#0ea5e9", "#fef08a", "#fca5a5"]  // 22世紀記憶吐司考場
      };
      const pal = palettes[this.realmId] || palettes["3-1"];
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(0.7, pal[1]);
      grad.addColorStop(1, pal[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 背景漂浮白雲或時光方格
      for (let i = 0; i < 6; i++) {
        const fx = ((i * 170 + this.t * 14) % (w + 120)) - 60;
        const fy = 36 + (i % 3) * 38;
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.ellipse(fx, fy, 38, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 空地水管剪影（3-1專屬）
      if (this.realmId === "3-1") {
        ctx.fillStyle = "#cbd5e1";
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2;
        [
          [w * 0.48, h * 0.68],
          [w * 0.53, h * 0.68],
          [w * 0.505, h * 0.59]
        ].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }

      // 地面草地/地板
      ctx.fillStyle = this.realmId === "3-1" ? "#4ade80" : "rgba(255,255,255,0.45)";
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.strokeStyle = "rgba(2, 132, 199, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.74);
      ctx.lineTo(w, h * 0.74);
      ctx.stroke();
    }

    _drawDoraHero(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      if (this.heroAnim.hurt > 0.2) ctx.globalAlpha = 0.6;

      if (this.heroClass.id === "nobita") {
        // 大雄神射手
        // 褲子與鞋
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(-14, -22, 28, 16);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-13, -6, 10, 8);
        ctx.fillRect(3, -6, 10, 8);
        // 黃色上衣
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-16, -54, 32, 34, 8);
        ctx.fill();
        ctx.stroke();
        // 白領子
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-10, -54);
        ctx.lineTo(0, -44);
        ctx.lineTo(10, -54);
        ctx.closePath();
        ctx.fill();
        // 頭部與黑髮
        ctx.fillStyle = "#fed7aa";
        ctx.beginPath();
        ctx.arc(0, -72, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(0, -76, 19, Math.PI, 0);
        ctx.fill();
        // 大眼鏡
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-5, -71, 6.5, 0, Math.PI * 2);
        ctx.arc(9, -71, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(-4, -71, 2, 0, Math.PI * 2);
        ctx.arc(10, -71, 2, 0, Math.PI * 2);
        ctx.fill();
        // 空氣手槍
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(16, -44, 22, 8);
        ctx.strokeRect(16, -44, 22, 8);
      } else {
        // 小叮噹 / 小叮鈴
        const isDorami = this.heroClass.id === "dorami";
        const bodyColor = isDorami ? "#facc15" : "#0096e0";

        // 旋轉竹蜻蜓
        const bladeW = 18 * Math.abs(Math.cos(this.t * 14)) + 4;
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, -98);
        ctx.lineTo(0, -108);
        ctx.moveTo(-bladeW, -108);
        ctx.lineTo(bladeW, -108);
        ctx.stroke();

        // 小叮鈴大紅蝴蝶結
        if (isDorami) {
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -94);
          ctx.lineTo(-22, -108);
          ctx.lineTo(-16, -84);
          ctx.closePath();
          ctx.moveTo(0, -94);
          ctx.lineTo(22, -108);
          ctx.lineTo(16, -84);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // 圓滾滾身體
        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-22, -52, 44, 42, 16);
        ctx.fill();
        ctx.stroke();

        // 白白大肚皮＋四次元口袋
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -30, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -30, 12, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = isDorami ? "#fecdd3" : "#f8fafc";
        ctx.fill();
        ctx.stroke();

        // 白腳ㄚ
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-11, -4, 11, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(11, -4, 11, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 紅項圈＋黃金鈴鐺
        ctx.fillStyle = isDorami ? "#38bdf8" : "#ef4444";
        ctx.beginPath();
        ctx.roundRect(-20, -54, 40, 7, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(0, -46, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 經典機器貓大頭
        drawMiniDoraemonHead(ctx, 0, -76, 24, isDorami);

        // 右手戴上「空氣砲」！
        ctx.save();
        ctx.translate(22, -38);
        ctx.rotate(-0.15 + this.heroAnim.lunge * 0.25);
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-4, -9, 24, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.ellipse(20, 0, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawDoraBoss(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      if (this.bossAnim.hurt > 0.15) ctx.filter = "brightness(1.85)";

      if (this.bossType === "gian") {
        // 3-1 胖虎走音括號怪
        ctx.fillStyle = "#f97316";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-34, -76, 68, 66, 16);
        ctx.fill();
        ctx.stroke();
        // 經典鋸齒條紋
        ctx.strokeStyle = "#7c2d12";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-30, -44);
        ctx.lineTo(-15, -34);
        ctx.lineTo(0, -44);
        ctx.lineTo(15, -34);
        ctx.lineTo(30, -44);
        ctx.stroke();
        // 頭與大張嘴唱歌
        ctx.fillStyle = "#fed7aa";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, -94, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(0, -86, 10 + Math.sin(this.t * 8) * 2, 0, Math.PI * 2);
        ctx.fill();
        // 飛出的走音音符
        ctx.fillStyle = "#7c3aed";
        ctx.font = "900 18px sans-serif";
        ctx.fillText("♪ -(x+3) ♫", -64, -104 + Math.sin(this.t * 5) * 6);
      } else if (this.bossType === "suneoBot") {
        // 3-2 小夫失衡機器人
        ctx.fillStyle = "#06b6d4";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-36, -86, 72, 74, 14);
        ctx.fill();
        ctx.stroke();
        // 招牌三尖頭天線
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.moveTo(-24, -86);
        ctx.lineTo(-34, -108);
        ctx.lineTo(-8, -86);
        ctx.lineTo(0, -112);
        ctx.lineTo(10, -86);
        ctx.lineTo(32, -104);
        ctx.lineTo(24, -86);
        ctx.closePath();
        ctx.fill();
        // 發光失衡天平螢幕
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-26, -64, 52, 34);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        const tilt = Math.sin(this.t * 3) * 8;
        ctx.beginPath();
        ctx.moveTo(-20, -48 + tilt);
        ctx.lineTo(20, -48 - tilt);
        ctx.stroke();
      } else if (this.bossType === "timeBug") {
        // 3-3 時光悖論亂碼怪
        const hover = Math.sin(this.t * 3) * 7;
        ctx.translate(0, hover - 14);
        ctx.fillStyle = "#7c3aed";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, -46, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(0, -46, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.font = "900 15px monospace";
        ctx.textAlign = "center";
        ctx.fillText("8月32日!", 0, -41);
      } else {
        // 22世紀考場：0 分考卷大魔王！
        const wave = Math.sin(this.t * 4) * 5;
        ctx.translate(0, wave);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-42, -106, 84, 96, 8);
        ctx.fill();
        ctx.stroke();
        // 大紅 0 分！
        ctx.fillStyle = "#dc2626";
        ctx.font = "900 44px 'Microsoft JhengHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("0分", 0, -50);
        // 壞壞眉毛
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -90);
        ctx.lineTo(-6, -82);
        ctx.moveTo(26, -90);
        ctx.lineTo(6, -82);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------- 3. 秘密道具：等量平衡天平物理 Canvas ----------------
  class BalanceScaleCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.left = { x: 2, c: 3 };
      this.right = { x: 0, c: 11 };
      this.targetX = 4;
      this.angle = 0;
      this.targetAngle = 0;
      this.vel = 0;
      this.warningFlash = 0;
      this.sparkles = [];
      this.t = 0;
      this.running = true;
      this._loop();
    }

    setState(left, right, targetX, tiltOverride = null) {
      this.left = { ...left };
      this.right = { ...right };
      this.targetX = targetX;
      if (tiltOverride !== null) {
        this.targetAngle = tiltOverride;
        this.warningFlash = 1;
      } else {
        const lw = this.left.x * this.targetX + this.left.c;
        const rw = this.right.x * this.targetX + this.right.c;
        const diff = rw - lw;
        this.targetAngle = Math.max(-0.32, Math.min(0.32, diff * 0.04));
        if (Math.abs(diff) < 0.001) this.burstSparkles();
      }
    }

    burstSparkles() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      for (let i = 0; i < 18; i++) {
        this.sparkles.push({
          x: w / 2 + (Math.random() - 0.5) * 260,
          y: h * 0.42 + (Math.random() - 0.5) * 40,
          vy: -Math.random() * 1.6 - 0.5,
          life: 1,
          color: Math.random() > 0.5 ? "#facc15" : "#0096e0"
        });
      }
    }

    _loop() {
      if (!this.running) return;
      this.t += 0.04;
      const force = (this.targetAngle - this.angle) * 0.14;
      this.vel = (this.vel + force) * 0.78;
      this.angle += this.vel;
      this.warningFlash *= 0.92;

      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.y += s.vy;
        s.life -= 0.025;
        if (s.life <= 0) this.sparkles.splice(i, 1);
      }

      this._draw();
      requestAnimationFrame(() => this._loop());
    }

    _draw() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      // 晴空實驗室背景
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#e0f2fe");
      bg.addColorStop(1, "#bae6fd");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (this.warningFlash > 0.05) {
        ctx.fillStyle = `rgba(239, 68, 68, ${this.warningFlash * 0.32})`;
        ctx.fillRect(0, 0, w, h);
      }

      const cx = w / 2;
      const pivotY = h * 0.34;
      const beamHalf = 172;

      // 哆啦藍底座與立柱
      ctx.fillStyle = "#0096e0";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 72, h - 18);
      ctx.lineTo(cx + 72, h - 18);
      ctx.lineTo(cx + 42, h - 40);
      ctx.lineTo(cx - 42, h - 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, pivotY, 16, h - 40 - pivotY);
      ctx.strokeRect(cx - 8, pivotY, 16, h - 40 - pivotY);

      const isBalanced = Math.abs(this.targetAngle) < 0.01;
      ctx.fillStyle = isBalanced ? "#059669" : "#dc2626";
      ctx.font = "900 15px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(isBalanced ? "🔔 秘密道具天平：完美平衡！" : "🚨 天平歪掉了！違反等量公理！", cx, 28);

      const lx = cx - Math.cos(this.angle) * beamHalf;
      const ly = pivotY - Math.sin(this.angle) * beamHalf;
      const rx = cx + Math.cos(this.angle) * beamHalf;
      const ry = pivotY + Math.sin(this.angle) * beamHalf;

      // 橫樑
      ctx.save();
      ctx.strokeStyle = isBalanced ? "#f59e0b" : "#ef4444";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();

      // 中央黃金鈴鐺支點
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, pivotY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(cx, pivotY + 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this._drawPan(ctx, lx, ly + 86, this.left);
      this._drawPan(ctx, rx, ry + 86, this.right);

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      const drawChains = (topX, topY, panY) => {
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.lineTo(topX - 58, panY);
        ctx.moveTo(topX, topY);
        ctx.lineTo(topX + 58, panY);
        ctx.stroke();
      };
      drawChains(lx, ly, ly + 86);
      drawChains(rx, ry, ry + 86);

      for (const s of this.sparkles) {
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPan(ctx, px, py, side) {
      ctx.fillStyle = "#f472b6";
      ctx.strokeStyle = "#9d174d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 72, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const fmtSide = (s) => {
        const parts = [];
        const xVal = Math.round(s.x * 100) / 100;
        const cVal = Math.round(s.c * 100) / 100;
        if (xVal !== 0) parts.push(xVal === 1 ? "x" : xVal === -1 ? "-x" : `${xVal}x`);
        if (cVal !== 0 || parts.length === 0) {
          if (parts.length > 0 && cVal > 0) parts.push(`+ ${cVal}`);
          else if (parts.length > 0 && cVal < 0) parts.push(`- ${Math.abs(cVal)}`);
          else parts.push(`${cVal}`);
        }
        return parts.join(" ");
      };
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 16px 'Consolas', monospace";
      ctx.textAlign = "center";
      ctx.fillText(fmtSide(side), px, py + 32);

      const items = [];
      const absX = Math.abs(side.x);
      const fullX = Math.floor(absX);
      const fracX = Math.round((absX - fullX) * 100) / 100;
      for (let i = 0; i < Math.min(fullX, 6); i++) {
        items.push({ kind: side.x > 0 ? "x" : "-x", label: side.x > 0 ? "x" : "-x" });
      }
      if (fracX > 0.01) items.push({ kind: "x", label: `${side.x > 0 ? "" : "-"}${fracX}x` });
      const absC = Math.abs(side.c);
      if (absC > 0.01) {
        if (absC <= 6 && Number.isInteger(absC)) {
          for (let i = 0; i < absC; i++) {
            items.push({ kind: side.c > 0 ? "c" : "-c", label: side.c > 0 ? "+1" : "-1" });
          }
        } else {
          items.push({
            kind: side.c > 0 ? "c-big" : "-c-big",
            label: side.c > 0 ? `+${Math.round(side.c * 100) / 100}` : `${Math.round(side.c * 100) / 100}`
          });
        }
      }

      const cols = 4;
      items.forEach((it, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const totalInRow = Math.min(cols, items.length - row * cols);
        const bx = px + (col - (totalInRow - 1) / 2) * 32;
        const by = py - 18 - row * 28;

        ctx.save();
        if (it.kind === "x" || it.kind === "-x") {
          // 藍銅鑼燒未知數 x！
          ctx.fillStyle = it.kind === "x" ? "#0096e0" : "#ef4444";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(bx - 14, by - 12, 28, 24, 10);
          ctx.fill();
          ctx.stroke();
        } else {
          // 鈴鐺砝碼 +1 / -1
          ctx.fillStyle = it.kind.startsWith("-") ? "#ef4444" : "#facc15";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.6;
          const bw = it.kind.includes("big") ? 46 : 25;
          ctx.beginPath();
          ctx.roundRect(bx - bw / 2, by - 11, bw, 22, 11);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = it.kind === "c" || it.kind === "c-big" ? "#0f172a" : "#ffffff";
        ctx.font = "900 11px monospace";
        ctx.textAlign = "center";
        ctx.fillText(it.label, bx, by + 4);
        ctx.restore();
      });
    }
  }

  // ---------------- 4. 五大能力雷達圖 Canvas ----------------
  function drawRadarChart(canvas, scores) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 6;
    const radius = Math.min(w, h) * 0.34;
    const axes = [
      { key: "symbol", label: "符號列式" },
      { key: "simplify", label: "代數化簡" },
      { key: "equation", label: "等量移項" },
      { key: "modeling", label: "應用建模" },
      { key: "reasoning", label: "觀念思辨" }
    ];
    const n = axes.length;

    for (let ring = 1; ring <= 4; ring++) {
      const r = (radius * ring) / 4;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(2, 132, 199, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const x = cx + Math.cos(ang) * radius;
      const y = cy + Math.sin(ang) * radius;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "rgba(2, 132, 199, 0.25)";
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (radius + 32);
      const ly = cy + Math.sin(ang) * (radius + 24);
      const val = Math.round(scores[axes[i].key] || 0);
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 13px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(axes[i].label, lx, ly);
      ctx.fillStyle = val >= 80 ? "#059669" : val >= 50 ? "#d97706" : "#dc2626";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`${val}%`, lx, ly + 15);
    }

    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const pct = Math.max(0.12, (scores[axes[i].key] || 0) / 100);
      const x = cx + Math.cos(ang) * radius * pct;
      const y = cy + Math.sin(ang) * radius * pct;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    grad.addColorStop(0, "rgba(0, 150, 224, 0.55)");
    grad.addColorStop(1, "rgba(244, 114, 182, 0.35)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "#0096e0";
    ctx.lineWidth = 2.8;
    ctx.stroke();

    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const pct = Math.max(0.12, (scores[axes[i].key] || 0) / 100);
      const x = cx + Math.cos(ang) * radius * pct;
      const y = cy + Math.sin(ang) * radius * pct;
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // ---------------- 5. 全螢幕絢麗煙花慶祝系統 Canvas ----------------
  class FireworksOverlay {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.rockets = [];
      this.sparks = [];
      this.activeUntil = 0;
      this.looping = false;
      this.colors = ["#0096e0", "#facc15", "#ef4444", "#f472b6", "#10b981", "#a855f7", "#fb923c"];
      this._resize();
      window.addEventListener("resize", () => this._resize());
    }

    _resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    launchShow(durationMs = 4200) {
      this._resize();
      this.activeUntil = Date.now() + durationMs;
      this.canvas.style.display = "block";

      // 立即發射 3 波交錯煙花火箭！
      const delays = [0, 220, 480, 820, 1150, 1550, 1950, 2400];
      delays.forEach((d) => {
        setTimeout(() => {
          if (Date.now() < this.activeUntil) this._spawnRocket();
        }, d);
      });

      if (!this.looping) {
        this.looping = true;
        this._loop();
      }
    }

    _spawnRocket() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.rockets.push({
        x: w * (0.14 + Math.random() * 0.72),
        y: h + 10,
        vx: (Math.random() - 0.5) * 2.8,
        vy: -(11 + Math.random() * 5),
        targetY: h * (0.14 + Math.random() * 0.34),
        color: this.colors[Math.floor(Math.random() * this.colors.length)]
      });
    }

    _explode(x, y, baseColor) {
      const altColor = this.colors[Math.floor(Math.random() * this.colors.length)];
      const count = 64;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = (i % 2 === 0 ? 5.8 : 3.2) + Math.random() * 2.5;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 1,
          decay: 0.013 + Math.random() * 0.01,
          size: i % 2 === 0 ? 3.8 : 2.6,
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? baseColor : altColor,
          gravity: 0.075,
          trail: []
        });
      }
    }

    _loop() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 更新火箭
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;

        ctx.save();
        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1) {
          this._explode(r.x, r.y, r.color);
          this.rockets.splice(i, 1);
        }
      }

      // 更新煙花火花與尾跡
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + s.gravity;
        s.life -= s.decay;

        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let j = 1; j < s.trail.length; j++) ctx.lineTo(s.trail[j].x, s.trail[j].y);
          ctx.stroke();
        }
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (Date.now() < this.activeUntil || this.rockets.length > 0 || this.sparks.length > 0) {
        requestAnimationFrame(() => this._loop());
      } else {
        this.looping = false;
        this.canvas.style.display = "none";
      }
    }
  }

  return {
    WorldMapCanvas,
    BattleArenaCanvas,
    BalanceScaleCanvas,
    drawRadarChart,
    FireworksOverlay,
    drawMiniDoraemonHead
  };
})();
