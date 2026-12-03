/* ==========================================================================
   One Piece Inspired Custom SVG Character Art & Web Audio RPG SFX Engine
   100% self-contained crisp vector art (no external image dependencies)
   ========================================================================== */

window.OPArt = {
  // 草帽徽章
  emblem() {
    return `
      <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
        <circle cx="32" cy="36" r="14" fill="#fffdf5" stroke="#2c1608" stroke-width="2.5"/>
        <circle cx="27" cy="35" r="3" fill="#2c1608"/>
        <circle cx="37" cy="35" r="3" fill="#2c1608"/>
        <path d="M27 43 Q32 46 37 43" fill="none" stroke="#2c1608" stroke-width="2" stroke-linecap="round"/>
        <!-- Straw Hat -->
        <ellipse cx="32" cy="24" rx="25" ry="7" fill="#ffd23f" stroke="#5c3114" stroke-width="2.4"/>
        <path d="M16 24 C17 9 47 9 48 24 Z" fill="#ffd23f" stroke="#5c3114" stroke-width="2.4"/>
        <path d="M17 21 Q32 25 47 21 L47 25 Q32 29 17 25 Z" fill="#d92626"/>
      </svg>
    `;
  },

  // 魯夫 (Luffy)
  luffy() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="草帽船長 魯夫">
        <!-- Shadow -->
        <ellipse cx="90" cy="178" rx="46" ry="9" fill="rgba(0,0,0,0.28)"/>
        <!-- Legs / Sandals -->
        <rect x="66" y="138" width="14" height="34" rx="6" fill="#ffcca3" stroke="#2b170a" stroke-width="2.5"/>
        <rect x="100" y="138" width="14" height="34" rx="6" fill="#ffcca3" stroke="#2b170a" stroke-width="2.5"/>
        <rect x="63" y="126" width="54" height="22" rx="6" fill="#1e5fa8" stroke="#2b170a" stroke-width="2.5"/>
        <rect x="62" y="168" width="22" height="8" rx="4" fill="#9c6326" stroke="#2b170a" stroke-width="2"/>
        <rect x="96" y="168" width="22" height="8" rx="4" fill="#9c6326" stroke="#2b170a" stroke-width="2"/>
        <!-- Torso / Red Vest -->
        <path d="M58 84 L122 84 L117 132 L63 132 Z" fill="#d92626" stroke="#2b170a" stroke-width="2.8"/>
        <path d="M78 84 L102 84 L99 132 L81 132 Z" fill="#ffcca3"/>
        <!-- X Chest Scar -->
        <path d="M84 100 L96 112 M96 100 L84 112" stroke="#c86b58" stroke-width="3" stroke-linecap="round"/>
        <!-- Yellow Sash -->
        <rect x="62" y="121" width="56" height="10" rx="3" fill="#ffd23f" stroke="#2b170a" stroke-width="2.2"/>
        <!-- Arms (Heroic Punch Pose) -->
        <path d="M58 92 Q36 105 42 124" fill="none" stroke="#ffcca3" stroke-width="14" stroke-linecap="round"/>
        <path d="M58 92 Q36 105 42 124" fill="none" stroke="#2b170a" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="42" cy="126" r="10" fill="#ffcca3" stroke="#2b170a" stroke-width="2.5"/>
        <path d="M122 92 Q148 96 154 78" fill="none" stroke="#ffcca3" stroke-width="14" stroke-linecap="round"/>
        <circle cx="155" cy="76" r="12" fill="#ffcca3" stroke="#2b170a" stroke-width="2.6"/>
        <!-- Head -->
        <circle cx="90" cy="60" r="28" fill="#ffcca3" stroke="#2b170a" stroke-width="2.8"/>
        <!-- Hair Spikes -->
        <path d="M62 56 Q60 35 76 32 Q90 25 104 32 Q120 35 118 56 L112 46 L104 54 L94 42 L84 53 L74 44 L67 54 Z" fill="#18181c"/>
        <!-- Eyes & Big Grin -->
        <circle cx="80" cy="60" r="3.6" fill="#18181c"/>
        <circle cx="100" cy="60" r="3.6" fill="#18181c"/>
        <circle cx="81" cy="59" r="1.2" fill="#fff"/>
        <circle cx="101" cy="59" r="1.2" fill="#fff"/>
        <!-- Cheek Scar -->
        <path d="M74 68 L83 68 M76 66 L76 70 M80 66 L80 70" stroke="#7d2e24" stroke-width="1.6"/>
        <!-- Smile -->
        <path d="M76 72 Q90 86 104 72 Z" fill="#fff" stroke="#2b170a" stroke-width="2.2"/>
        <!-- Iconic Straw Hat -->
        <ellipse cx="90" cy="36" rx="48" ry="12" fill="#ffd23f" stroke="#5c3114" stroke-width="2.8"/>
        <path d="M58 36 C60 10 120 10 122 36 Z" fill="#ffd23f" stroke="#5c3114" stroke-width="2.8"/>
        <path d="M60 31 Q90 38 120 31 L121 37 Q90 44 59 37 Z" fill="#d92626"/>
      </svg>
    `;
  },

  // 索隆 (Zoro)
  zoro() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="三刀流劍士 索隆">
        <ellipse cx="90" cy="178" rx="46" ry="9" fill="rgba(0,0,0,0.28)"/>
        <!-- Swords behind -->
        <line x1="20" y1="68" x2="162" y2="122" stroke="#dce5ed" stroke-width="6" stroke-linecap="round"/>
        <line x1="20" y1="68" x2="162" y2="122" stroke="#2c3e50" stroke-width="2"/>
        <line x1="28" y1="128" x2="160" y2="56" stroke="#dce5ed" stroke-width="6" stroke-linecap="round"/>
        <line x1="28" y1="128" x2="160" y2="56" stroke="#2c3e50" stroke-width="2"/>
        <!-- Boots & Legs -->
        <rect x="66" y="134" width="15" height="40" rx="5" fill="#1e2a24" stroke="#111" stroke-width="2.5"/>
        <rect x="99" y="134" width="15" height="40" rx="5" fill="#1e2a24" stroke="#111" stroke-width="2.5"/>
        <!-- Green Coat -->
        <path d="M54 84 L126 84 L122 140 L58 140 Z" fill="#1e7e46" stroke="#122b1b" stroke-width="2.8"/>
        <!-- Red Waist Sash -->
        <rect x="57" y="114" width="66" height="14" rx="4" fill="#c0392b" stroke="#122b1b" stroke-width="2.3"/>
        <!-- Arms -->
        <circle cx="48" cy="108" r="11" fill="#f7c59f" stroke="#2b170a" stroke-width="2.5"/>
        <circle cx="132" cy="108" r="11" fill="#f7c59f" stroke="#2b170a" stroke-width="2.5"/>
        <!-- Head -->
        <circle cx="90" cy="58" r="27" fill="#f7c59f" stroke="#2b170a" stroke-width="2.8"/>
        <!-- Green Spiky Hair -->
        <path d="M62 52 L58 34 L72 38 L78 22 L90 32 L102 22 L108 38 L122 34 L118 52 Q90 42 62 52 Z" fill="#2ecc71" stroke="#145a32" stroke-width="2.4"/>
        <!-- Bandana -->
        <path d="M63 48 Q90 42 117 48 L116 54 Q90 49 64 54 Z" fill="#1a252f"/>
        <!-- Eyes + Scar -->
        <path d="M75 60 L84 61" stroke="#111" stroke-width="3" stroke-linecap="round"/>
        <path d="M80 54 L80 68" stroke="#8e352e" stroke-width="2"/>
        <circle cx="101" cy="60" r="3.4" fill="#111"/>
        <!-- Confident Smirk -->
        <path d="M81 73 Q92 77 103 71" fill="none" stroke="#2b170a" stroke-width="2.6" stroke-linecap="round"/>
        <!-- 3 Gold Earrings -->
        <circle cx="62" cy="64" r="2.2" fill="#ffd23f"/>
        <circle cx="62" cy="69" r="2.2" fill="#ffd23f"/>
      </svg>
    `;
  },

  // 娜美 (Nami)
  nami() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="航海士 娜美">
        <ellipse cx="90" cy="178" rx="44" ry="9" fill="rgba(0,0,0,0.28)"/>
        <!-- Clima-Tact Staff (天候棒) -->
        <line x1="138" y1="30" x2="152" y2="165" stroke="#2185c5" stroke-width="8" stroke-linecap="round"/>
        <circle cx="138" cy="30" r="10" fill="#ffd23f" stroke="#10345c" stroke-width="2.5"/>
        <path d="M126 20 L134 10 L131 24 L142 14" stroke="#ffe45e" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Hair Back -->
        <path d="M55 56 Q44 105 58 128 L122 128 Q136 105 125 56 Z" fill="#f37b1d" stroke="#7d3605" stroke-width="2.5"/>
        <!-- Legs & Jeans -->
        <rect x="70" y="132" width="14" height="40" rx="5" fill="#2a68a8" stroke="#142d4c" stroke-width="2.4"/>
        <rect x="96" y="132" width="14" height="40" rx="5" fill="#2a68a8" stroke="#142d4c" stroke-width="2.4"/>
        <!-- Top -->
        <path d="M66 88 L114 88 L112 134 L68 134 Z" fill="#3498db" stroke="#142d4c" stroke-width="2.5"/>
        <path d="M68 102 L112 102 M68 114 L112 114" stroke="#fff" stroke-width="4"/>
        <!-- Log Pose Wrist -->
        <circle cx="58" cy="110" r="8" fill="#ffe4b5" stroke="#2b170a" stroke-width="2"/>
        <circle cx="58" cy="110" r="4" fill="#64c2ec"/>
        <!-- Head -->
        <circle cx="90" cy="58" r="26" fill="#ffd9bc" stroke="#2b170a" stroke-width="2.6"/>
        <!-- Orange Bangs -->
        <path d="M63 54 Q70 28 95 30 Q118 32 117 56 Q104 42 90 48 Q78 40 63 54 Z" fill="#f37b1d" stroke="#7d3605" stroke-width="2.4"/>
        <!-- Eyes & Wink Smile -->
        <circle cx="80" cy="60" r="3.6" fill="#4a2810"/>
        <circle cx="100" cy="60" r="3.6" fill="#4a2810"/>
        <circle cx="81" cy="58.8" r="1.2" fill="#fff"/>
        <circle cx="101" cy="58.8" r="1.2" fill="#fff"/>
        <path d="M81 72 Q90 79 99 72" fill="none" stroke="#b53b2a" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `;
  },

  // 喬巴 (Chopper)
  chopper() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="船醫 喬巴">
        <ellipse cx="90" cy="178" rx="40" ry="8" fill="rgba(0,0,0,0.26)"/>
        <!-- Antlers -->
        <path d="M50 48 L30 24 M38 34 L26 36 M44 40 L42 22" stroke="#6e3f1d" stroke-width="6" stroke-linecap="round"/>
        <path d="M130 48 L150 24 M142 34 L154 36 M136 40 L138 22" stroke="#6e3f1d" stroke-width="6" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="90" cy="136" rx="28" ry="30" fill="#c98b55" stroke="#3d220e" stroke-width="2.6"/>
        <rect x="65" y="138" width="50" height="24" rx="10" fill="#b8293d" stroke="#3d220e" stroke-width="2.4"/>
        <!-- Hooves -->
        <ellipse cx="75" cy="168" rx="9" ry="7" fill="#3d220e"/>
        <ellipse cx="105" cy="168" rx="9" ry="7" fill="#3d220e"/>
        <!-- Head -->
        <circle cx="90" cy="84" r="30" fill="#d99d66" stroke="#3d220e" stroke-width="2.6"/>
        <!-- Pink Hat -->
        <ellipse cx="90" cy="60" rx="46" ry="12" fill="#ec5f8b" stroke="#6e1936" stroke-width="2.6"/>
        <path d="M56 60 C56 20 124 20 124 60 Z" fill="#ec5f8b" stroke="#6e1936" stroke-width="2.6"/>
        <!-- White X on Hat -->
        <path d="M81 36 L99 52 M99 36 L81 52" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <!-- Face -->
        <circle cx="77" cy="83" r="4.5" fill="#18181c"/>
        <circle cx="103" cy="83" r="4.5" fill="#18181c"/>
        <circle cx="78.5" cy="81.5" r="1.6" fill="#fff"/>
        <circle cx="104.5" cy="81.5" r="1.6" fill="#fff"/>
        <!-- Blue Nose -->
        <ellipse cx="90" cy="91" rx="6.5" ry="4.5" fill="#2c6eb5" stroke="#122d4d" stroke-width="1.8"/>
        <path d="M81 100 Q90 107 99 100" fill="none" stroke="#3d220e" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `;
  },

  // Boss 1: 小丑巴其 (Buggy)
  buggy() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="小丑巴其">
        <ellipse cx="90" cy="178" rx="48" ry="9" fill="rgba(0,0,0,0.3)"/>
        <!-- Floating Chop-Chop Hands -->
        <circle cx="30" cy="96" r="12" fill="#fff" stroke="#222" stroke-width="2.5"/>
        <circle cx="152" cy="90" r="12" fill="#fff" stroke="#222" stroke-width="2.5"/>
        <!-- Striped Shirt & Coat -->
        <path d="M52 86 L128 86 L136 164 L44 164 Z" fill="#a81c28" stroke="#2b090d" stroke-width="3"/>
        <rect x="66" y="88" width="48" height="62" fill="#fff" stroke="#222" stroke-width="2"/>
        <path d="M66 102 L114 102 M66 116 L114 116 M66 130 L114 130" stroke="#d92626" stroke-width="5"/>
        <!-- Blue Hair -->
        <path d="M48 64 Q40 94 54 108 L64 78 Z" fill="#2980b9" stroke="#123a57" stroke-width="2"/>
        <path d="M132 64 Q140 94 126 108 L116 78 Z" fill="#2980b9" stroke="#123a57" stroke-width="2"/>
        <!-- Head -->
        <circle cx="90" cy="64" r="26" fill="#ffdfbe" stroke="#222" stroke-width="2.6"/>
        <!-- Pirate Hat -->
        <path d="M36 48 Q90 6 144 48 Q90 36 36 48 Z" fill="#c0392b" stroke="#2b090d" stroke-width="2.8"/>
        <circle cx="90" cy="34" r="8" fill="#fff"/>
        <circle cx="90" cy="34" r="3" fill="#d92626"/>
        <!-- Clown Face + Big Red Nose -->
        <circle cx="78" cy="60" r="3.5" fill="#111"/>
        <circle cx="102" cy="60" r="3.5" fill="#111"/>
        <circle cx="90" cy="68" r="8.5" fill="#e61c1c" stroke="#5e0909" stroke-width="2"/>
        <path d="M74 79 Q90 87 106 79" fill="none" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `;
  },

  // Boss 2: 克利克首領 (Don Krieg)
  krieg() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="東海霸主 克利克">
        <ellipse cx="90" cy="178" rx="54" ry="10" fill="rgba(0,0,0,0.32)"/>
        <!-- Gold Armor Body -->
        <path d="M40 82 L140 82 L130 166 L50 166 Z" fill="#d4a017" stroke="#4f3504" stroke-width="3"/>
        <circle cx="48" cy="94" r="18" fill="#f1c40f" stroke="#4f3504" stroke-width="2.8"/>
        <circle cx="132" cy="94" r="18" fill="#f1c40f" stroke="#4f3504" stroke-width="2.8"/>
        <!-- Fur Collar -->
        <ellipse cx="90" cy="84" rx="44" ry="11" fill="#dcdde1" stroke="#4a4a4a" stroke-width="2.2"/>
        <!-- Head -->
        <rect x="65" y="34" width="50" height="48" rx="14" fill="#f0c097" stroke="#2c190b" stroke-width="2.8"/>
        <!-- Purple Hair -->
        <path d="M62 46 Q90 22 118 46 L114 34 Q90 16 66 34 Z" fill="#6c5ce7" stroke="#2d206b" stroke-width="2"/>
        <!-- Angry Eyes -->
        <path d="M72 52 L85 57 M108 52 L95 57" stroke="#111" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="79" cy="58" r="3" fill="#111"/>
        <circle cx="101" cy="58" r="3" fill="#111"/>
        <path d="M76 72 Q90 67 104 72" fill="none" stroke="#2c190b" stroke-width="3"/>
      </svg>
    `;
  },

  // Boss 3: 鋸齒惡龍 (Arlong)
  arlong() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="鋸齒惡龍">
        <ellipse cx="90" cy="178" rx="52" ry="10" fill="rgba(0,0,0,0.32)"/>
        <!-- Shark Fin Back -->
        <path d="M90 12 L106 46 L76 46 Z" fill="#3498db" stroke="#154360" stroke-width="2.6"/>
        <!-- Body -->
        <path d="M48 86 L132 86 L124 168 L56 168 Z" fill="#5dade2" stroke="#154360" stroke-width="2.8"/>
        <!-- Aloha Vest -->
        <path d="M48 86 L74 86 L70 156 L52 156 Z" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
        <path d="M106 86 L132 86 L128 156 L110 156 Z" fill="#f39c12" stroke="#6e3b00" stroke-width="2.2"/>
        <!-- Head -->
        <circle cx="90" cy="58" r="27" fill="#5dade2" stroke="#154360" stroke-width="2.8"/>
        <!-- Saw Nose -->
        <path d="M90 56 L42 64 L52 68 L48 73 L90 70 Z" fill="#2e86c1" stroke="#154360" stroke-width="2.2"/>
        <!-- Fierce Eyes & Shark Teeth -->
        <circle cx="80" cy="52" r="3.8" fill="#ffeaa7" stroke="#111" stroke-width="1.6"/>
        <circle cx="102" cy="52" r="3.8" fill="#ffeaa7" stroke="#111" stroke-width="1.6"/>
        <path d="M74 74 L80 81 L86 74 L92 81 L98 74 L104 81 L108 74 Z" fill="#fff" stroke="#154360" stroke-width="1.8"/>
      </svg>
    `;
  },

  // Boss 4: 沙鱷克洛克達爾 (Crocodile)
  crocodile() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="沙鱷 克洛克達爾">
        <ellipse cx="90" cy="178" rx="52" ry="10" fill="rgba(0,0,0,0.34)"/>
        <!-- Sand Swirl -->
        <ellipse cx="90" cy="164" rx="58" ry="14" fill="rgba(230, 184, 100, 0.55)"/>
        <!-- Dark Fur Coat -->
        <path d="M36 80 L144 80 L138 168 L42 168 Z" fill="#24272c" stroke="#0d0e11" stroke-width="3"/>
        <rect x="70" y="84" width="40" height="72" fill="#8e44ad" stroke="#1c1124" stroke-width="2"/>
        <!-- Gold Hook Hand -->
        <path d="M136 108 C162 108 168 82 148 78" fill="none" stroke="#ffd23f" stroke-width="8" stroke-linecap="round"/>
        <circle cx="136" cy="108" r="11" fill="#e6a817" stroke="#5c3d04" stroke-width="2.5"/>
        <!-- Head -->
        <rect x="64" y="34" width="52" height="48" rx="14" fill="#f0caa5" stroke="#222" stroke-width="2.6"/>
        <!-- Slicked Back Hair -->
        <path d="M62 46 Q64 22 90 22 Q116 22 118 46 Q90 35 62 46 Z" fill="#1a1a1d"/>
        <!-- Horizontal Face Scar -->
        <path d="M65 58 L115 58" stroke="#8c3b32" stroke-width="2.5"/>
        <path d="M74 54 L74 62 M84 54 L84 62 M96 54 L96 62 M106 54 L106 62" stroke="#8c3b32" stroke-width="1.8"/>
        <!-- Eyes & Smirk -->
        <circle cx="78" cy="50" r="3.4" fill="#111"/>
        <circle cx="102" cy="50" r="3.4" fill="#111"/>
        <path d="M78 70 Q92 75 104 68" fill="none" stroke="#222" stroke-width="2.8"/>
      </svg>
    `;
  },

  // Boss 5: 百獸凱多 (Kaido - Final Emperor Boss)
  kaido() {
    return `
      <svg viewBox="0 0 180 190" width="100%" height="100%" aria-label="四皇 百獸凱多">
        <ellipse cx="90" cy="178" rx="58" ry="11" fill="rgba(0,0,0,0.38)"/>
        <!-- Purple Aura -->
        <circle cx="90" cy="94" r="68" fill="rgba(142, 68, 173, 0.22)"/>
        <!-- Spiked Club (Kanabo) -->
        <line x1="138" y1="36" x2="162" y2="164" stroke="#3a3d45" stroke-width="12" stroke-linecap="round"/>
        <circle cx="144" cy="60" r="3" fill="#ffd23f"/>
        <circle cx="150" cy="84" r="3" fill="#ffd23f"/>
        <circle cx="156" cy="108" r="3" fill="#ffd23f"/>
        <!-- Huge Feather Cape & Muscular Torso -->
        <path d="M30 78 L150 78 L142 168 L38 168 Z" fill="#5b2c6f" stroke="#1f0e29" stroke-width="3"/>
        <path d="M52 84 L128 84 L120 144 L60 144 Z" fill="#e5a988" stroke="#3b1d0d" stroke-width="2.6"/>
        <!-- Rope Belt -->
        <rect x="52" y="138" width="76" height="14" rx="6" fill="#d4ac0d" stroke="#4a3703" stroke-width="2.5"/>
        <!-- Giant Horns -->
        <path d="M62 48 C40 38 36 16 48 12" fill="none" stroke="#f5eef8" stroke-width="10" stroke-linecap="round"/>
        <path d="M118 48 C140 38 144 16 132 12" fill="none" stroke="#f5eef8" stroke-width="10" stroke-linecap="round"/>
        <!-- Wild Mane & Head -->
        <circle cx="90" cy="56" r="32" fill="#17171c"/>
        <circle cx="90" cy="58" r="24" fill="#e5a988" stroke="#261309" stroke-width="2.5"/>
        <!-- Glowing Eyes -->
        <circle cx="80" cy="54" r="3.6" fill="#ff3b3b"/>
        <circle cx="100" cy="54" r="3.6" fill="#ff3b3b"/>
        <!-- Long Dragon Mustache -->
        <path d="M78 68 Q54 78 46 96 M102 68 Q126 78 134 96" fill="none" stroke="#17171c" stroke-width="5" stroke-linecap="round"/>
        <path d="M80 73 L100 73" stroke="#fff" stroke-width="3.5"/>
      </svg>
    `;
  },

  // 千陽號海賊船 (Map Sprite)
  ship() {
    return `
      <g class="ship-bob">
        <!-- Hull -->
        <path d="M-28,6 L28,6 L22,20 L-22,20 Z" fill="#8b4513" stroke="#3a1c06" stroke-width="2.2"/>
        <path d="M-25,11 L25,11" stroke="#ffd23f" stroke-width="2.5"/>
        <!-- Lion Figurehead -->
        <circle cx="28" cy="9" r="7" fill="#ffd23f" stroke="#b86b00" stroke-width="2"/>
        <circle cx="29" cy="8" r="3.8" fill="#ff9f1a"/>
        <!-- Mast & Main Sail -->
        <line x1="0" y1="6" x2="0" y2="-32" stroke="#5c3114" stroke-width="3.2"/>
        <path d="M-1,-26 Q18,-15 -1,-2 Q-18,-15 -1,-26 Z" fill="#fffdf5" stroke="#3a1c06" stroke-width="2"/>
        <!-- Mini Straw Hat Jolly Roger on Sail -->
        <circle cx="0" cy="-13" r="4.5" fill="#2c1608"/>
        <ellipse cx="0" cy="-17" rx="7" ry="2.2" fill="#ffd23f"/>
        <!-- Top Flag -->
        <path d="M0,-32 L14,-28 L0,-24 Z" fill="#d92626"/>
      </g>
    `;
  }
};

/* ==========================================================================
   Web Audio API Retro RPG Sound Synthesizer (No External MP3 Needed)
   ========================================================================== */
window.RPGSfx = {
  enabled: true,
  ctx: null,

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  playTone(freq, duration, type = "triangle", gainVal = 0.14, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },

  click() {
    this.playTone(580, 0.06, "sine", 0.08);
  },

  attack() {
    // Punch / Slash sweep
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    // Impact chime
    this.playTone(784, 0.12, "triangle", 0.12, 0.14);
    this.playTone(1046, 0.18, "triangle", 0.14, 0.22);
  },

  hurt() {
    this.playTone(190, 0.16, "sawtooth", 0.15, 0);
    this.playTone(135, 0.24, "square", 0.12, 0.12);
  },

  victory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => this.playTone(n, 0.22, "triangle", 0.15, idx * 0.11));
  },

  bountyUp() {
    this.playTone(659, 0.09, "sine", 0.12, 0);
    this.playTone(880, 0.14, "sine", 0.12, 0.08);
  }
};
