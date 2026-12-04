/* =========================================================
   RPG 2D Canvas 動畫引擎 + Web Audio 合成音效系統
   ========================================================= */

const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(flag) { enabled = !!flag; },
    isEnabled() { return enabled; },
    click() { tone(620, 0.07, 'sine', 0.08); },
    spell() {
      tone(523, 0.09, 'triangle', 0.1, 0);
      tone(659, 0.09, 'triangle', 0.1, 0.06);
      tone(880, 0.14, 'sine', 0.11, 0.12);
    },
    hit() {
      tone(330, 0.08, 'square', 0.09, 0);
      tone(587, 0.12, 'triangle', 0.12, 0.05);
      tone(880, 0.18, 'sine', 0.12, 0.11);
    },
    crit() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.13, i * 0.06));
    },
    hurt() {
      tone(220, 0.12, 'sawtooth', 0.1, 0);
      tone(155, 0.22, 'sawtooth', 0.1, 0.1);
    },
    levelUp() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, i * 0.08));
    },
    victory() {
      [523, 523, 523, 659, 784, 1046].forEach((f, i) =>
        tone(f, i === 5 ? 0.42 : 0.12, 'triangle', 0.13, i * 0.1)
      );
    }
  };
})();

const RPGEngine = (() => {
  let canvas, ctx;
  let width = 960, height = 270;
  let t = 0;
  let scene = 'map'; // map | forest | temple | plaza | tower | castle
  let bossType = null; // null | slime | gargoyle | goblin | mage | demon
  let bossHpPct = 100;
  let bossDefeated = false;

  // 角色動畫狀態
  const hero = { x: 210, y: 188, lunge: 0, hurtTimer: 0, castTimer: 0, shieldTimer: 0 };
  const boss = { x: 740, y: 170, lunge: 0, hurtTimer: 0, defeatAlpha: 1 };
  let shakeTimer = 0;

  // 粒子、投射物、浮動字
  const particles = [];
  const projectiles = [];
  const floatTexts = [];
  const ambientRunes = [];

  const RUNE_SYMBOLS = ['x', '3x+2', '−5x', '÷', '()', 'a+b', '2x', '−x', 'x/5'];

  function init() {
    canvas = document.getElementById('rpgCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    width = canvas.width;
    height = canvas.height;

    for (let i = 0; i < 16; i++) {
      ambientRunes.push({
        x: Math.random() * width,
        y: 25 + Math.random() * (height - 80),
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.15 - Math.random() * 0.25,
        sym: RUNE_SYMBOLS[i % RUNE_SYMBOLS.length],
        alpha: 0.16 + Math.random() * 0.22,
        size: 13 + Math.random() * 10
      });
    }
    requestAnimationFrame(loop);
  }

  function setScene(newScene, newBoss = null, hpPct = 100) {
    scene = newScene || 'map';
    bossType = newBoss;
    bossHpPct = hpPct;
    bossDefeated = hpPct <= 0;
    boss.defeatAlpha = bossDefeated ? 0 : 1;
    boss.hurtTimer = 0;
    boss.lunge = 0;
  }

  function setBossHp(pct) {
    bossHpPct = Math.max(0, Math.min(100, pct));
    if (bossHpPct <= 0 && !bossDefeated) {
      bossDefeated = true;
      spawnBurst(boss.x, boss.y - 10, '#fbbf24', 36);
      spawnBurst(boss.x, boss.y - 10, '#38bdf8', 24);
      addFloatText(boss.x, boss.y - 55, 'BOSS 擊破！VICTORY!', '#fde047', 22);
      SoundFX.victory();
    }
  }

  function triggerHeroAttack(label = '化簡光束！', color = '#38bdf8', dmgText = '-250 CRIT!') {
    hero.castTimer = 28;
    hero.lunge = 1;
    SoundFX.spell();

    projectiles.push({
      x: hero.x + 48,
      y: hero.y - 26,
      tx: bossType ? boss.x - 30 : 760,
      ty: bossType ? boss.y - 15 : 150,
      progress: 0,
      color,
      fromHero: true,
      dmgText,
      label
    });
    addFloatText(hero.x + 20, hero.y - 78, label, color, 16);
  }

  function triggerBossAttack(msg = '迷思反擊！') {
    if (!bossType) {
      hero.hurtTimer = 24;
      hero.shieldTimer = 45;
      shakeTimer = 14;
      SoundFX.hurt();
      addFloatText(hero.x, hero.y - 74, 'x精靈解析護盾！', '#38bdf8', 16);
      return;
    }
    boss.lunge = 1;
    SoundFX.hurt();
    projectiles.push({
      x: boss.x - 45,
      y: boss.y - 15,
      tx: hero.x + 25,
      ty: hero.y - 22,
      progress: 0,
      color: '#f43f5e',
      fromHero: false,
      dmgText: '-15 HP',
      label: msg
    });
    addFloatText(boss.x - 20, boss.y - 70, msg, '#fca5a5', 15);
  }

  function triggerCelebrate(text = 'LEVEL UP!') {
    spawnBurst(hero.x, hero.y - 25, '#fbbf24', 32);
    spawnBurst(hero.x, hero.y - 25, '#a78bfa', 18);
    addFloatText(hero.x, hero.y - 84, text, '#fde047', 21);
  }

  function spawnBurst(x, y, color, count = 20) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 4.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 28 + Math.random() * 24,
        maxLife: 52,
        r: 2.5 + Math.random() * 4,
        color
      });
    }
  }

  function addFloatText(x, y, text, color = '#fff', size = 18) {
    floatTexts.push({ x, y, text, color, size, life: 56, maxLife: 56 });
  }

  // ---------- 繪製各場景背景 ----------
  function drawBackground() {
    const palettes = {
      map:       ['#0f172a', '#1e3a8a', '#1e293b', '#334155'],
      forest:    ['#052e16', '#065f46', '#14532d', '#166534'],
      temple:    ['#1e1b4b', '#312e81', '#1e293b', '#4338ca'],
      plaza:     ['#1e293b', '#0369a1', '#0c4a6e', '#0284c7'],
      tower:     ['#2e1065', '#581c87', '#3b0764', '#7e22ce'],
      castle:    ['#270a0a', '#7f1d1d', '#450a0a', '#991b1b'],
      // 3-2 新場景
      valley:    ['#0f172a', '#0f766e', '#134e4a', '#115e59'],
      portal:    ['#172554', '#4338ca', '#1e1b4b', '#4f46e5'],
      sanctuary: ['#3b0764', '#9d174d', '#500724', '#be185d'],
      // 3-3 新場景
      workshop:  ['#422006', '#92400e', '#451a03', '#b45309'],
      market:    ['#1e1b4b', '#0284c7', '#0c4a6e', '#0369a1'],
      island:    ['#0c4a6e', '#0891b2', '#064e3b', '#047857'],
      court:     ['#1f2937', '#4c1d95', '#1e1b4b', '#6d28d9']
    };
    const [top, mid, ground1, ground2] = palettes[scene] || palettes.map;

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, top);
    grad.addColorStop(0.68, mid);
    grad.addColorStop(1, ground1);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 星空/微光點
    for (let i = 0; i < 34; i++) {
      const sx = (i * 97 + t * 0.12) % width;
      const sy = (i * 43) % 150;
      const blink = 0.35 + 0.5 * Math.sin(t * 0.04 + i);
      ctx.fillStyle = `rgba(255,255,255,${blink.toFixed(2)})`;
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2.5 : 1.6, i % 3 === 0 ? 2.5 : 1.6);
    }

    // 場景特色剪影
    ctx.save();
    if (scene === 'forest') {
      ctx.fillStyle = 'rgba(6, 78, 59, 0.75)';
      for (let i = 0; i < 9; i++) {
        const tx = i * 125 + 20;
        ctx.beginPath();
        ctx.moveTo(tx, 215);
        ctx.lineTo(tx + 42, 95 + (i % 3) * 18);
        ctx.lineTo(tx + 84, 215);
        ctx.fill();
      }
    } else if (scene === 'temple') {
      ctx.fillStyle = 'rgba(129, 140, 248, 0.16)';
      for (let i = 0; i < 6; i++) {
        const px = 90 + i * 160;
        ctx.fillRect(px, 60, 26, 155);
        ctx.fillRect(px - 8, 54, 42, 10);
      }
      // 遠景發光魔法陣
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(width / 2, 130, 56 + Math.sin(t * 0.04) * 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (scene === 'tower' || scene === 'castle') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      for (let i = 0; i < 8; i++) {
        const bx = i * 130;
        const bh = 70 + (i % 3) * 28;
        ctx.fillRect(bx, 210 - bh, 74, bh);
        // 亮窗
        ctx.fillStyle = scene === 'castle' ? 'rgba(251, 146, 60, 0.45)' : 'rgba(192, 132, 252, 0.45)';
        ctx.fillRect(bx + 26, 210 - bh + 18, 20, 24);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      }
    } else {
      // 山丘與城堡剪影
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, 212);
      ctx.quadraticCurveTo(220, 115, 450, 205);
      ctx.quadraticCurveTo(720, 105, 960, 212);
      ctx.lineTo(960, 270);
      ctx.lineTo(0, 270);
      ctx.fill();
    }
    ctx.restore();

    // 飄浮代數符號微粒
    ctx.save();
    ctx.font = 'italic 700 16px Georgia, serif';
    for (const r of ambientRunes) {
      r.x += r.vx;
      r.y += r.vy;
      if (r.y < 15) { r.y = height - 60; r.x = Math.random() * width; }
      if (r.x < 0) r.x = width;
      if (r.x > width) r.x = 0;
      ctx.fillStyle = `rgba(186, 230, 253, ${r.alpha})`;
      ctx.fillText(r.sym, r.x, r.y);
    }
    ctx.restore();

    // 地面平台
    ctx.fillStyle = ground2;
    ctx.fillRect(0, 212, width, 58);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, 212, width, 3);

    // 地板石磚線
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 215);
      ctx.lineTo(x - 18, 270);
      ctx.stroke();
    }
  }

  // ---------- 繪製化簡勇者 + x 精靈 ----------
  function drawHero() {
    const bob = Math.sin(t * 0.08) * 4;
    const lungeOffset = hero.lunge > 0 ? Math.sin(hero.lunge * Math.PI) * 55 : 0;
    const hurtShift = hero.hurtTimer > 0 ? Math.sin(hero.hurtTimer * 1.4) * 7 : 0;
    const hx = hero.x + lungeOffset + hurtShift;
    const hy = hero.y + bob;

    ctx.save();
    // 腳下陰影
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(hx, 224, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 施法腳下光圈
    if (hero.castTimer > 0) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${hero.castTimer / 28})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hx, 222, 44, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 披風（動態飄動）
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - 28);
    ctx.quadraticCurveTo(hx - 44 - Math.sin(t * 0.12) * 8, hy - 4, hx - 30, hy + 20);
    ctx.lineTo(hx + 6, hy + 16);
    ctx.closePath();
    ctx.fill();

    // 身體長袍
    ctx.fillStyle = hero.hurtTimer > 0 && hero.hurtTimer % 4 < 2 ? '#ef4444' : '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(hx - 16, hy - 28, 32, 46, 10);
    ctx.fill();

    // 金色腰帶與胸徽
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(hx - 16, hy - 4, 32, 6);
    ctx.beginPath();
    ctx.arc(hx, hy - 14, 5, 0, Math.PI * 2);
    ctx.fill();

    // 頭部
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(hx, hy - 44, 17, 0, Math.PI * 2);
    ctx.fill();

    // 勇者尖帽
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(hx - 24, hy - 52);
    ctx.lineTo(hx + 24, hy - 52);
    ctx.lineTo(hx - 4, hy - 86);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(hx - 20, hy - 56, 40, 5);

    // 眼睛
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(hx + 5, hy - 45, 2.5, 0, Math.PI * 2);
    ctx.arc(hx + 12, hy - 45, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 魔法杖
    const staffTilt = hero.castTimer > 0 ? 0.35 : 0;
    ctx.save();
    ctx.translate(hx + 22, hy - 12);
    ctx.rotate(staffTilt);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(8, -42);
    ctx.stroke();

    // 法杖寶石
    const glow = 10 + Math.sin(t * 0.14) * 3;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(9, -46, glow + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(9, -46, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('x', 9, -42);
    ctx.restore();

    // 護盾特效
    if (hero.shieldTimer > 0) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(1, hero.shieldTimer / 20)})`;
      ctx.fillStyle = `rgba(56, 189, 248, ${0.14 * Math.min(1, hero.shieldTimer / 20)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx + 4, hy - 22, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 夥伴：x 精靈・卡兒
    const fx = hx - 58;
    const fy = hy - 54 + Math.sin(t * 0.12 + 1.2) * 8;
    ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
    ctx.beginPath();
    ctx.arc(fx, fy, 20, 0, Math.PI * 2);
    ctx.fill();
    // 翅膀
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    const wingFlap = Math.sin(t * 0.35) * 5;
    ctx.beginPath();
    ctx.ellipse(fx - 13, fy - 4 + wingFlap * 0.4, 9, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(fx + 13, fy - 4 + wingFlap * 0.4, 9, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // 精靈本體
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(fx, fy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic 900 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('x', fx, fy + 4);

    ctx.restore();
  }

  // ---------- 繪製五大關卡 Boss ----------
  function drawBoss() {
    if (!bossType || boss.defeatAlpha <= 0.02) return;
    const bob = Math.sin(t * 0.07 + 1) * 6;
    const lungeOffset = boss.lunge > 0 ? -Math.sin(boss.lunge * Math.PI) * 52 : 0;
    const hurtShift = boss.hurtTimer > 0 ? Math.sin(boss.hurtTimer * 1.5) * 8 : 0;
    const bx = boss.x + lungeOffset + hurtShift;
    const by = boss.y + bob;

    ctx.save();
    ctx.globalAlpha = boss.defeatAlpha;

    // 陰影
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(bx, 224, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const hurtFlash = boss.hurtTimer > 0 && boss.hurtTimer % 4 < 2;

    if (bossType === 'slime') {
      // Boss 1: 乘除迷霧史萊姆
      const squish = Math.sin(t * 0.1) * 5;
      ctx.fillStyle = hurtFlash ? '#fff' : '#10b981';
      ctx.beginPath();
      ctx.ellipse(bx, by + 18, 48 + squish, 36 - squish * 0.5, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(bx + 48 + squish, by + 35);
      ctx.quadraticCurveTo(bx, by + 44, bx - 48 - squish, by + 35);
      ctx.closePath();
      ctx.fill();
      // 皇冠 & 眼睛
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx - 14, by - 25, 28, 10);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(bx - 16, by + 10, 5, 0, Math.PI * 2);
      ctx.arc(bx + 12, by + 10, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfdf5';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('× ÷', bx - 2, by + 28);
    } else if (bossType === 'gargoyle') {
      // Boss 2: 假面數值石像鬼
      ctx.fillStyle = hurtFlash ? '#fff' : '#6366f1';
      // 翅膀
      ctx.beginPath();
      ctx.moveTo(bx, by - 10);
      ctx.lineTo(bx - 64, by - 45 + Math.sin(t * 0.14) * 10);
      ctx.lineTo(bx - 42, by + 12);
      ctx.moveTo(bx, by - 10);
      ctx.lineTo(bx + 64, by - 45 + Math.sin(t * 0.14) * 10);
      ctx.lineTo(bx + 42, by + 12);
      ctx.fill();
      // 石像軀體
      ctx.fillStyle = hurtFlash ? '#fff' : '#475569';
      ctx.beginPath();
      ctx.roundRect(bx - 30, by - 34, 60, 66, 14);
      ctx.fill();
      // 發光紅眼與假面符號
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(bx - 16, by - 14, 10, 6);
      ctx.fillRect(bx + 6, by - 14, 10, 6);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('x = ?', bx, by + 14);
    } else if (bossType === 'goblin') {
      // Boss 3: 混雜項哥布林軍團長
      ctx.fillStyle = hurtFlash ? '#fff' : '#65a30d';
      ctx.beginPath();
      ctx.arc(bx, by - 18, 28, 0, Math.PI * 2);
      ctx.fill();
      // 尖耳
      ctx.beginPath();
      ctx.moveTo(bx - 24, by - 22); ctx.lineTo(bx - 48, by - 34); ctx.lineTo(bx - 24, by - 10);
      ctx.moveTo(bx + 24, by - 22); ctx.lineTo(bx + 48, by - 34); ctx.lineTo(bx + 24, by - 10);
      ctx.fill();
      // 盔甲身
      ctx.fillStyle = hurtFlash ? '#fff' : '#92400e';
      ctx.beginPath();
      ctx.roundRect(bx - 26, by + 6, 52, 42, 10);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('3x+2?', bx, by + 32);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(bx - 10, by - 20, 4, 0, Math.PI * 2);
      ctx.arc(bx + 10, by - 20, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (bossType === 'mage') {
      // Boss 4: 雙重括號魔導師
      ctx.fillStyle = hurtFlash ? '#fff' : '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(bx, by - 66);
      ctx.lineTo(bx - 36, by + 44);
      ctx.lineTo(bx + 36, by + 44);
      ctx.closePath();
      ctx.fill();
      // 環繞括號魔法環
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bx, by - 6, 54, 16, Math.sin(t * 0.04) * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('−[ ( ) ]', bx, by - 12);
    } else if (bossType === 'demon') {
      // Boss 5: 迷思混沌魔王
      ctx.fillStyle = hurtFlash ? '#fff' : '#991b1b';
      ctx.beginPath();
      ctx.arc(bx, by - 8, 44, 0, Math.PI * 2);
      ctx.fill();
      // 惡魔角
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(bx - 26, by - 40); ctx.lineTo(bx - 48, by - 78); ctx.lineTo(bx - 10, by - 48);
      ctx.moveTo(bx + 26, by - 40); ctx.lineTo(bx + 48, by - 78); ctx.lineTo(bx + 10, by - 48);
      ctx.fill();
      // 魔王光環
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx, by - 8, 56 + Math.sin(t * 0.1) * 4, 0, Math.PI * 2);
      ctx.stroke();
      // 燃燒雙眼
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(bx - 22, by - 18); ctx.lineTo(bx - 6, by - 10); ctx.lineTo(bx - 20, by - 6);
      ctx.moveTo(bx + 22, by - 18); ctx.lineTo(bx + 6, by - 10); ctx.lineTo(bx + 20, by - 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('CHAOS 3-1', bx, by + 18);
    } else if (bossType === 'scaleGolem') {
      // 3-2 Boss 6: 失衡砝碼巨像
      ctx.fillStyle = hurtFlash ? '#fff' : '#0d9488';
      ctx.beginPath();
      ctx.roundRect(bx - 34, by - 36, 68, 72, 12);
      ctx.fill();
      // 頭頂天平橫桿
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 52, by - 46 + Math.sin(t * 0.08) * 6);
      ctx.lineTo(bx + 52, by - 46 - Math.sin(t * 0.08) * 6);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('L = R', bx, by + 8);
    } else if (bossType === 'gatekeeper') {
      // 3-2 Boss 7: 符號倒錯守門人
      ctx.strokeStyle = hurtFlash ? '#fff' : '#818cf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(bx, by - 4, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = hurtFlash ? '#fff' : '#312e81';
      ctx.beginPath();
      ctx.arc(bx, by - 4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('+ ⇄ −', bx, by + 2);
    } else if (bossType === 'fracDragon') {
      // 3-2 Boss 8: 去分母妖龍
      ctx.fillStyle = hurtFlash ? '#fff' : '#be185d';
      ctx.beginPath();
      ctx.moveTo(bx - 64, by - 24 + Math.sin(t * 0.14) * 10);
      ctx.lineTo(bx, by - 44);
      ctx.lineTo(bx + 64, by - 24 + Math.sin(t * 0.14) * 10);
      ctx.lineTo(bx + 26, by + 34);
      ctx.lineTo(bx - 26, by + 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('× LCM', bx, by + 6);
    } else if (bossType === 'slimeKing') {
      // 3-3 Boss 9: 餘不足史萊姆王
      const sq = Math.sin(t * 0.1) * 5;
      ctx.fillStyle = hurtFlash ? '#fff' : '#d97706';
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 52 + sq, 38 - sq * 0.4, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(bx + 52 + sq, by + 36);
      ctx.quadraticCurveTo(bx, by + 44, bx - 52 - sq, by + 36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(bx - 20, by - 22); ctx.lineTo(bx - 12, by - 42); ctx.lineTo(bx, by - 26);
      ctx.lineTo(bx + 12, by - 42); ctx.lineTo(bx + 20, by - 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('多10 / 少20', bx, by + 22);
    } else if (bossType === 'merchant') {
      // 3-3 Boss 10: 八折幻影商人
      ctx.fillStyle = hurtFlash ? '#fff' : '#0284c7';
      ctx.beginPath();
      ctx.roundRect(bx - 28, by - 26, 56, 68, 16);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx - 36, by - 36, 72, 10);
      ctx.fillRect(bx - 20, by - 66, 40, 32);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('80% OFF', bx, by + 10);
    } else if (bossType === 'racer') {
      // 3-3 Boss 11: 時間差競速騎士
      ctx.fillStyle = hurtFlash ? '#fff' : '#059669';
      ctx.beginPath();
      ctx.arc(bx, by - 14, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 56, by - 18); ctx.lineTo(bx - 34, by - 18);
      ctx.moveTo(bx - 64, by - 6); ctx.lineTo(bx - 38, by - 6);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('D = v · t', bx, by - 8);
    } else if (bossType === 'judge') {
      // 3-3 Boss 12: 不合理帳單審判官
      ctx.fillStyle = hurtFlash ? '#fff' : '#6d28d9';
      ctx.beginPath();
      ctx.roundRect(bx - 32, by - 34, 64, 72, 14);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('x = 3.75?!', bx, by + 6);
    }

    ctx.restore();
  }

  function updateAndDrawFX() {
    // 狀態計時器衰減
    if (hero.lunge > 0) hero.lunge = Math.max(0, hero.lunge - 0.06);
    if (hero.hurtTimer > 0) hero.hurtTimer--;
    if (hero.castTimer > 0) hero.castTimer--;
    if (hero.shieldTimer > 0) hero.shieldTimer--;
    if (boss.lunge > 0) boss.lunge = Math.max(0, boss.lunge - 0.06);
    if (boss.hurtTimer > 0) boss.hurtTimer--;
    if (bossDefeated && boss.defeatAlpha > 0) boss.defeatAlpha = Math.max(0, boss.defeatAlpha - 0.03);
    if (shakeTimer > 0) shakeTimer--;

    // 投射物（魔法光球/光束）
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.progress += 0.075;
      const curX = p.x + (p.tx - p.x) * p.progress;
      const curY = p.y + (p.ty - p.y) * p.progress - Math.sin(p.progress * Math.PI) * 32;

      // 拖尾
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(curX, curY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (p.progress >= 1) {
        spawnBurst(p.tx, p.ty, p.color, 22);
        shakeTimer = 10;
        if (p.fromHero) {
          boss.hurtTimer = 20;
          SoundFX.hit();
          addFloatText(p.tx, p.ty - 36, p.dmgText, '#fde047', 20);
        } else {
          hero.hurtTimer = 20;
          hero.shieldTimer = 42;
          addFloatText(p.tx, p.ty - 38, p.dmgText, '#fb7185', 18);
        }
        projectiles.splice(i, 1);
      }
    }

    // 粒子
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.1;
      pt.life--;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // 浮動傷害/提示字
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 0.75;
      ft.life--;
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 20);
      ctx.font = `900 ${ft.size}px "Microsoft JhengHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
  }

  function loop() {
    t++;
    ctx.save();
    if (shakeTimer > 0) {
      const dx = (Math.random() - 0.5) * 8;
      const dy = (Math.random() - 0.5) * 6;
      ctx.translate(dx, dy);
    }
    drawBackground();
    drawHero();
    drawBoss();
    updateAndDrawFX();
    ctx.restore();
    requestAnimationFrame(loop);
  }

  return {
    init,
    setScene,
    setBossHp,
    triggerHeroAttack,
    triggerBossAttack,
    triggerCelebrate
  };
})();
