/* =========================================================
   CÁC KIỂU CỦA CAMERA GIÁNG SINH
   Mỗi kiểu = 1 vật hiện trên bàn tay (hoặc dưới đáy khi chưa thấy tay) + màu trời + hạt bay + câu chữ.
   Toạ độ vẽ tính theo "đơn vị" trong khung box {w, h}; gy = mặt đất (đặt vào lòng bàn tay),
   (fx, fy) = điểm sáng chính (ánh sao chiếu tới đó).
   draw(c, P)    : phần đứng yên — vẽ 1 lần vào ảnh đệm
   live(c, t, P) : phần chuyển động — vẽ mỗi khung hình (t = giây)
   P (do index.html cung cấp): GOLD, INK, star(), rr(), angel(), nativity()
   ========================================================= */
(() => {
  const TAU = Math.PI * 2;
  const bez = (a, b, c2, s) => (1 - s) * (1 - s) * a + 2 * (1 - s) * s * b + s * s * c2;
  const ball = (c, x, y, r, col) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, shade(col));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };
  const shade = (col) => ({ '#d62f3a': '#6e0f16', '#f2c14e': '#8a5a10', '#3a6fd6': '#132e6b', '#cfd8e3': '#6a7686' }[col] || '#333');
  const leaf = (c, x, y, len, rot, col = '#1d6b38') => {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.25, -len * 0.32, len * 0.5, -len * 0.12);
    c.quadraticCurveTo(len * 0.75, -len * 0.34, len, 0);
    c.quadraticCurveTo(len * 0.75, len * 0.34, len * 0.5, len * 0.12);
    c.quadraticCurveTo(len * 0.25, len * 0.32, 0, 0);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(2, 0); c.lineTo(len - 4, 0); c.stroke();
    c.restore();
  };
  const berries = (c, pts) => { for (const [x, y] of pts) ball(c, x, y, 7, '#d62f3a'); };

  /* ---------- Cây thông: vị trí các tầng + đèn nháy ---------- */
  const TIERS = [0, 1, 2, 3].map(i => { const top = 78 + i * 86; return { top, bot: top + 150, hw: 68 + i * 40 }; });
  const LIGHTS = [];
  TIERS.forEach((T, i) => {
    const h = T.bot - T.top;
    for (let k = 0; k <= 6; k++) {
      const s = k / 6;
      LIGHTS.push([bez(200 - T.hw * 0.75, 200, 200 + T.hw * 0.8, s), bez(T.top + h * 0.62, T.top + h * 0.9, T.top + h * 0.55, s), (i * 7 + k) % 4]);
    }
  });
  const LCOL = ['#ff5252', '#ffd54f', '#69f0ae', '#40c4ff'];

  /* ---------- Lạc đà + Vua (kiểu Ba Vua) ---------- */
  function camel(c, x, g, s, P) {
    c.save(); c.translate(x, g); c.scale(s, s);
    c.fillStyle = P.INK; c.strokeStyle = P.INK; c.lineCap = 'round';
    c.lineWidth = 9;
    c.beginPath();
    for (const [a, b] of [[-45, -50], [-25, -28], [35, 40], [52, 57]]) { c.moveTo(a, -100); c.lineTo(b, 0); }
    c.stroke();
    c.beginPath(); c.ellipse(0, -122, 72, 32, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-6, -150, 32, 26, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(55, -130); c.quadraticCurveTo(96, -142, 100, -186); c.lineTo(117, -190);
    c.quadraticCurveTo(112, -140, 68, -104); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(120, -188, 21, 10, 0.25, 0, TAU); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-70, -125); c.quadraticCurveTo(-84, -110, -80, -88); c.stroke();
    // vua cưỡi lạc đà
    c.beginPath(); c.moveTo(-26, -166); c.quadraticCurveTo(-30, -200, -6, -214); c.lineTo(8, -214);
    c.quadraticCurveTo(20, -196, 18, -166); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-24, -170); c.quadraticCurveTo(-52, -160, -60, -140); c.lineTo(-30, -150); c.closePath(); c.fill(); // áo choàng bay
    c.beginPath(); c.arc(2, -225, 11, 0, TAU); c.fill();
    c.fillStyle = P.GOLD;
    c.beginPath(); c.moveTo(-9, -232); c.lineTo(-9, -242); c.lineTo(-4.5, -237); c.lineTo(0, -245); c.lineTo(4.5, -237); c.lineTo(9, -242); c.lineTo(9, -232); c.closePath(); c.fill();
    c.fillRect(16, -200, 13, 11);
    c.restore();
  }

  window.CGS_STYLES = [
    {
      id: 'belem', name: 'Hang đá Bêlem', icon: '⭐',
      title: 'Mừng Chúa Giáng Sinh', sub: 'Vinh danh Thiên Chúa trên trời – Bình an dưới thế cho người thiện tâm',
      top: 'rgba(8,14,50,.45)', particles: 'snow', nativity: true, span: 3.1
    },
    {
      id: 'vang', name: 'Hang đá ánh vàng', icon: '✨',
      title: 'Ánh Sáng Bêlem', sub: 'Ánh sáng đã chiếu soi trong bóng tối',
      top: 'rgba(60,35,5,.45)', wash: 'rgba(255,170,60,.08)', particles: 'gold', nativity: true, gold: true, span: 3.1
    },
    {
      id: 'thong', name: 'Cây thông Noel', icon: '🎄',
      title: 'Giáng Sinh An Lành', sub: 'Merry Christmas – Chúc mừng Giáng Sinh',
      top: 'rgba(5,40,25,.45)', particles: 'snow', span: 1.7, glow: 0.35,
      box: { w: 400, h: 520, gy: 506, fx: 200, fy: 60 },
      draw(c, P) {
        c.shadowColor = 'rgba(255,220,140,.55)'; c.shadowBlur = 14;
        c.fillStyle = '#5a3a1e'; c.fillRect(178, 448, 44, 58);
        for (let i = 3; i >= 0; i--) {
          const T = TIERS[i];
          const g = c.createLinearGradient(200 - T.hw, 0, 200 + T.hw, 0);
          g.addColorStop(0, '#0b3f23'); g.addColorStop(0.5, '#23864a'); g.addColorStop(1, '#0b3f23');
          c.fillStyle = g;
          c.beginPath(); c.moveTo(200, T.top);
          c.quadraticCurveTo(200 + T.hw * 0.45, T.top + 80, 200 + T.hw, T.bot);
          c.quadraticCurveTo(200 + T.hw * 0.5, T.bot - 16, 200, T.bot - 4);
          c.quadraticCurveTo(200 - T.hw * 0.5, T.bot - 16, 200 - T.hw, T.bot);
          c.quadraticCurveTo(200 - T.hw * 0.45, T.top + 80, 200, T.top);
          c.fill();
        }
        c.shadowBlur = 0;
        c.strokeStyle = P.GOLD; c.lineWidth = 3.5;
        TIERS.forEach(T => {
          const h = T.bot - T.top;
          c.beginPath(); c.moveTo(200 - T.hw * 0.75, T.top + h * 0.62);
          c.quadraticCurveTo(200, T.top + h * 0.9, 200 + T.hw * 0.8, T.top + h * 0.55); c.stroke();
        });
        const cols = ['#d62f3a', '#f2c14e', '#3a6fd6', '#cfd8e3'];
        [[160, 200], [240, 215], [130, 290], [215, 300], [275, 290], [105, 375], [175, 395], [255, 385], [305, 370], [85, 460], [150, 470], [240, 465], [320, 458]]
          .forEach(([x, y], i) => ball(c, x, y, 11, cols[i % 4]));
      },
      live(c, t, P) {
        c.save();
        LIGHTS.forEach(([x, y, k], i) => {
          const on = 0.45 + 0.55 * Math.max(0, Math.sin(t * 4 + i * 1.7));
          c.globalAlpha *= 1; c.fillStyle = LCOL[(k + Math.floor(t * 1.5)) % 4];
          c.shadowColor = c.fillStyle; c.shadowBlur = 12 * on;
          c.beginPath(); c.arc(x, y, 4.5 + 2 * on, 0, TAU); c.fill();
        });
        const g = c.createRadialGradient(200, 60, 4, 200, 60, 36);
        g.addColorStop(0, '#fffbe6'); g.addColorStop(0.5, '#ffd54f'); g.addColorStop(1, '#e09a1f');
        c.fillStyle = g; c.shadowColor = '#ffd54f'; c.shadowBlur = 20 + 8 * Math.sin(t * 3);
        P.star(c, 200, 60, 34, 14, 5); c.fill();
        c.restore();
      }
    },
    {
      id: 'sao', name: 'Ngôi sao trên tay', icon: '🌟',
      title: 'Ngôi Sao Dẫn Lối', sub: 'Chúng tôi đã thấy ngôi sao của Người và đến bái lạy Người',
      top: 'rgba(10,12,45,.5)', particles: 'gold', star: false, span: 2.0, glow: 0.5,
      box: { w: 400, h: 420, gy: 410, fx: 200, fy: 200 },
      live(c, t, P) {
        c.save(); c.translate(200, 200);
        c.save(); c.rotate(t * 0.25); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) {
          c.rotate(TAU / 12);
          const len = (i % 2 ? 150 : 210) * (0.9 + 0.1 * Math.sin(t * 3 + i));
          const g = c.createLinearGradient(0, 0, 0, -len);
          g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)');
          c.fillStyle = g; c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, -len); c.lineTo(9, 0); c.closePath(); c.fill();
        }
        c.restore();
        c.rotate(Math.sin(t * 0.8) * 0.15);
        const g = c.createRadialGradient(0, 0, 8, 0, 0, 115);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffe48a'); g.addColorStop(1, '#e38a12');
        c.fillStyle = g; c.shadowColor = '#ffcf4a'; c.shadowBlur = 40;
        P.star(c, 0, 0, 115, 48, 5); c.fill();
        c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.55)';
        P.star(c, 0, 0, 55, 22, 5); c.fill();
        c.restore();
      }
    },
    {
      id: 'thienthan', name: 'Thiên thần trên tay', icon: '👼',
      title: 'Vinh Danh Thiên Chúa', sub: 'Gloria in excelsis Deo',
      top: 'rgba(30,20,70,.45)', particles: 'gold', span: 1.9, glow: 0.45,
      box: { w: 320, h: 430, gy: 420, fx: 160, fy: 115 },
      draw(c, P) {
        // dải băng "Gloria in excelsis Deo"
        c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8;
        c.fillStyle = '#fbf3dc';
        c.beginPath(); c.moveTo(10, 352); c.quadraticCurveTo(160, 330, 310, 352); c.lineTo(296, 372); c.lineTo(310, 392);
        c.quadraticCurveTo(160, 370, 10, 392); c.lineTo(24, 372); c.closePath(); c.fill();
        c.shadowBlur = 0; c.strokeStyle = P.GOLD; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#8a5a10'; c.font = 'italic 700 24px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Gloria in excelsis Deo', 160, 368);
      },
      live(c, t, P) {
        const bob = Math.sin(t * 2) * 10;
        P.angel(160, 210 + bob, 2.0, Math.sin(t * 0.7) >= 0 ? 1 : -1, Math.sin(t * 7));
      }
    },
    {
      id: 'nen', name: 'Ánh nến Đêm Thánh', icon: '🕯️',
      title: 'Đêm Thánh Vô Cùng', sub: 'Ánh nến nhỏ – lời nguyện ước bình an',
      top: 'rgba(25,10,0,.5)', wash: 'rgba(40,15,0,.22)', vignette: true, particles: 'embers', star: false, angels: false, span: 1.45, glow: 0.7,
      box: { w: 300, h: 470, gy: 460, fx: 150, fy: 100 },
      draw(c, P) {
        const g = c.createLinearGradient(108, 0, 192, 0);
        g.addColorStop(0, '#e4cca2'); g.addColorStop(0.45, '#fff8ea'); g.addColorStop(1, '#d8bb8c');
        c.fillStyle = g; c.shadowColor = 'rgba(255,190,90,.6)'; c.shadowBlur = 18;
        c.beginPath(); c.moveTo(108, 160); c.lineTo(108, 448); c.lineTo(192, 448); c.lineTo(192, 160);
        c.quadraticCurveTo(186, 186, 178, 160); c.quadraticCurveTo(170, 200, 160, 160);
        c.quadraticCurveTo(150, 172, 140, 160); c.quadraticCurveTo(128, 210, 120, 160); c.quadraticCurveTo(114, 176, 108, 160);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(150, 160, 42, 9, 0, 0, TAU); c.fill();
        c.fillStyle = '#b3202a'; c.fillRect(108, 330, 84, 22);
        c.fillStyle = P.GOLD; c.fillRect(108, 328, 84, 3); c.fillRect(108, 351, 84, 3);
        c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 158); c.lineTo(150, 136); c.stroke();
        leaf(c, 150, 446, 70, Math.PI + 0.35); leaf(c, 150, 446, 70, -0.35);
        leaf(c, 150, 452, 58, Math.PI - 0.1, '#17592f'); leaf(c, 150, 452, 58, 0.1, '#17592f');
        berries(c, [[143, 440], [157, 440], [150, 430]]);
      },
      live(c, t, P) {
        const f = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3);
        const sway = Math.sin(t * 5) * 4 + Math.sin(t * 11) * 1.5;
        c.save();
        c.globalCompositeOperation = 'lighter';
        const halo = c.createRadialGradient(150, 100, 5, 150, 100, 130 * f);
        halo.addColorStop(0, 'rgba(255,200,100,.55)'); halo.addColorStop(1, 'rgba(255,160,60,0)');
        c.fillStyle = halo; c.beginPath(); c.arc(150, 100, 130 * f, 0, TAU); c.fill();
        c.globalCompositeOperation = 'source-over';
        const h = 62 * f, w = 17;
        const g = c.createRadialGradient(150, 118, 2, 150, 110, h);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#fff0a0'); g.addColorStop(0.7, '#ff9a2e'); g.addColorStop(1, 'rgba(255,110,20,.6)');
        c.fillStyle = g; c.shadowColor = '#ffb347'; c.shadowBlur = 25;
        c.beginPath(); c.moveTo(150, 136);
        c.bezierCurveTo(150 + w * 1.3, 130, 150 + w * 0.7, 136 - h * 0.55, 150 + sway, 136 - h);
        c.bezierCurveTo(150 - w * 0.7, 136 - h * 0.55, 150 - w * 1.3, 130, 150, 136);
        c.fill();
        c.shadowBlur = 0; c.fillStyle = 'rgba(90,140,255,.55)';
        c.beginPath(); c.ellipse(150, 131, 6, 4, 0, 0, TAU); c.fill();
        c.restore();
      }
    },
    {
      id: 'qua', name: 'Hộp quà Giáng Sinh', icon: '🎁',
      title: 'Quà Tặng Giáng Sinh', sub: 'Món quà lớn nhất là Chúa Giêsu đến với chúng ta',
      top: 'rgba(50,8,12,.4)', particles: 'confetti', span: 1.9, glow: 0.45,
      box: { w: 400, h: 400, gy: 392, fx: 200, fy: 130 },
      draw(c, P) {
        c.shadowColor = 'rgba(255,200,120,.5)'; c.shadowBlur = 16;
        let g = c.createLinearGradient(0, 205, 0, 392);
        g.addColorStop(0, '#d32f2f'); g.addColorStop(1, '#7f1515');
        c.fillStyle = g; c.fillRect(92, 205, 216, 187);
        c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,215,120,.35)';
        for (let y = 225; y < 385; y += 30) for (let x = 108 + ((y / 30) % 2) * 15; x < 300; x += 30) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
        g = c.createLinearGradient(0, 165, 0, 210);
        g.addColorStop(0, '#ef4444'); g.addColorStop(1, '#a51c1c');
        c.fillStyle = g; c.fillRect(76, 165, 248, 44);
        g = c.createLinearGradient(184, 0, 216, 0);
        g.addColorStop(0, '#c9962e'); g.addColorStop(0.5, '#ffe9a3'); g.addColorStop(1, '#c9962e');
        c.fillStyle = g; c.fillRect(184, 165, 32, 227);
        g = c.createLinearGradient(0, 282, 0, 310);
        g.addColorStop(0, '#c9962e'); g.addColorStop(0.5, '#ffe9a3'); g.addColorStop(1, '#c9962e');
        c.fillStyle = g; c.fillRect(92, 282, 216, 28);
        c.fillStyle = '#f2c14e';
        for (const [x, r] of [[162, -0.55], [238, 0.55]]) {
          c.save(); c.translate(x, 140); c.rotate(r);
          c.beginPath(); c.ellipse(0, 0, 44, 24, 0, 0, TAU); c.fill();
          c.fillStyle = '#b07d20'; c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fill();
          c.restore(); c.fillStyle = '#f2c14e';
        }
        c.beginPath(); c.moveTo(192, 158); c.lineTo(168, 205); c.lineTo(182, 205); c.lineTo(200, 166); c.fill();
        c.beginPath(); c.moveTo(208, 158); c.lineTo(232, 205); c.lineTo(218, 205); c.lineTo(200, 166); c.fill();
        c.beginPath(); c.arc(200, 154, 15, 0, TAU); c.fill();
      },
      live(c, t, P) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 10; i++) {
          const p = (t * 0.45 + i / 10) % 1;
          const x = 200 + Math.sin(i * 2.3 + t) * 70 * p, y = 140 - p * 150;
          c.fillStyle = `rgba(255,236,170,${(1 - p) * 0.9})`;
          P.star(c, x, y, 10 * (1 - p * 0.5), 3, 4); c.fill();
        }
        c.restore();
      }
    },
    {
      id: 'cau', name: 'Quả cầu tuyết', icon: '🔮',
      title: 'Mùa Đông Thánh Thiện', sub: 'Bình an trong tâm hồn – An lành mọi nhà',
      top: 'rgba(20,40,80,.45)', particles: 'snow', span: 1.75, glow: 0.3,
      box: { w: 400, h: 470, gy: 462, fx: 200, fy: 215 },
      draw(c, P) {
        let g = c.createLinearGradient(0, 385, 0, 462);
        g.addColorStop(0, '#8a4f24'); g.addColorStop(1, '#3e200d');
        c.fillStyle = g; c.shadowColor = 'rgba(255,210,140,.45)'; c.shadowBlur = 12;
        c.beginPath(); c.moveTo(118, 385); c.lineTo(282, 385); c.lineTo(308, 462); c.lineTo(92, 462); c.closePath(); c.fill();
        c.shadowBlur = 0; c.fillStyle = P.GOLD; c.fillRect(108, 398, 184, 8);
        c.save();
        c.beginPath(); c.arc(200, 222, 165, 0, TAU); c.clip();
        g = c.createRadialGradient(200, 160, 20, 200, 222, 170);
        g.addColorStop(0, '#2f4a9c'); g.addColorStop(1, '#0b1238');
        c.fillStyle = g; c.fillRect(30, 50, 340, 340);
        P.nativity(c, 200, 318, 300);
        c.fillStyle = '#eef3ff'; c.beginPath(); c.ellipse(200, 352, 190, 44, 0, 0, TAU); c.fill();
        c.restore();
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3;
        c.beginPath(); c.arc(200, 222, 165, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 12; c.lineCap = 'round';
        c.beginPath(); c.arc(200, 222, 140, Math.PI * 1.1, Math.PI * 1.38); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(268, 120, 12, 7, -0.6, 0, TAU); c.fill();
      },
      live(c, t, P) {
        c.save(); c.beginPath(); c.arc(200, 222, 160, 0, TAU); c.clip();
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 46; i++) {
          const sp = 22 + (i % 5) * 9;
          const x = 60 + ((i * 73) % 280) + Math.sin(t * 1.3 + i) * 8;
          const y = 60 + ((i * 41 + t * sp) % 300);
          c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill();
        }
        c.restore();
      }
    },
    {
      id: 'meme', name: 'Mẹ Maria bế Chúa', icon: '🙏',
      title: 'Mẹ Maria – Mẹ Thiên Chúa', sub: 'Hôm nay Đấng Cứu Độ đã sinh ra cho chúng ta',
      top: 'rgba(15,25,70,.45)', particles: 'snow', span: 1.65, glow: 0.4,
      box: { w: 340, h: 470, gy: 462, fx: 140, fy: 232 },
      draw(c, P) {
        c.strokeStyle = P.GOLD; c.lineWidth = 5; c.shadowColor = '#ffd86a'; c.shadowBlur = 18;
        c.beginPath(); c.arc(170, 104, 52, 0, TAU); c.stroke();
        c.shadowColor = 'rgba(255,220,150,.5)'; c.shadowBlur = 14;
        c.fillStyle = '#a32832';
        c.beginPath(); c.moveTo(150, 140); c.lineTo(125, 462); c.lineTo(215, 462); c.lineTo(190, 140); c.closePath(); c.fill();
        const g = c.createLinearGradient(60, 0, 280, 0);
        g.addColorStop(0, '#1a2f6e'); g.addColorStop(0.5, '#3459b8'); g.addColorStop(1, '#1a2f6e');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(150, 132); c.quadraticCurveTo(104, 250, 66, 462); c.lineTo(162, 462); c.quadraticCurveTo(148, 300, 166, 150); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(190, 132); c.quadraticCurveTo(236, 250, 274, 462); c.lineTo(178, 462); c.quadraticCurveTo(192, 300, 174, 150); c.closePath(); c.fill();
        c.fillStyle = '#f4f1ea';
        c.beginPath(); c.moveTo(170, 62); c.bezierCurveTo(128, 62, 118, 110, 112, 170); c.lineTo(104, 262);
        c.quadraticCurveTo(138, 200, 150, 150); c.lineTo(190, 150); c.quadraticCurveTo(202, 200, 236, 262);
        c.lineTo(228, 170); c.bezierCurveTo(222, 110, 212, 62, 170, 62); c.fill();
        c.shadowBlur = 0;
        c.fillStyle = '#f1cfb2'; c.beginPath(); c.ellipse(170, 110, 18, 23, 0, 0, TAU); c.fill();
        // Chúa Hài Đồng trong tay Mẹ
        c.fillStyle = '#fffdf6'; c.shadowColor = '#ffe9a8'; c.shadowBlur = 16;
        c.save(); c.translate(172, 244); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 0, 46, 21, 0, 0, TAU); c.fill(); c.restore();
        c.fillStyle = '#f6d6bb'; c.beginPath(); c.arc(136, 228, 13, 0, TAU); c.fill();
        c.shadowBlur = 0; c.strokeStyle = P.GOLD; c.lineWidth = 3; c.beginPath(); c.arc(133, 224, 21, 0, TAU); c.stroke();
        c.fillStyle = '#2b4aa8'; c.save(); c.translate(196, 266); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 0, 40, 14, 0, 0, TAU); c.fill(); c.restore();
        c.fillStyle = '#f1cfb2'; c.beginPath(); c.arc(156, 256, 8, 0, TAU); c.fill();
      },
      live(c, t, P) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const r = 70 * (1 + 0.1 * Math.sin(t * 2.5));
        const g = c.createRadialGradient(140, 232, 4, 140, 232, r);
        g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        c.fillStyle = g; c.beginPath(); c.arc(140, 232, r, 0, TAU); c.fill();
        c.restore();
      }
    },
    {
      id: 'bavua', name: 'Ba Vua theo sao', icon: '🐫',
      title: 'Ba Vua Theo Sao', sub: 'Dâng lên Chúa vàng, nhũ hương và mộc dược',
      top: 'rgba(45,15,60,.5)', wash: 'rgba(120,60,140,.08)', particles: 'gold', span: 3.0, glow: 0.25,
      box: { w: 720, h: 340, gy: 322, fx: 360, fy: 160 },
      draw(c, P) {
        c.shadowColor = 'rgba(255,196,90,.95)'; c.shadowBlur = 9;
        c.fillStyle = P.INK;
        c.beginPath(); c.moveTo(0, 340); c.lineTo(0, 318); c.quadraticCurveTo(200, 296, 380, 312);
        c.quadraticCurveTo(560, 328, 720, 306); c.lineTo(720, 340); c.closePath(); c.fill();
        camel(c, 150, 316, 0.9, P);
        camel(c, 370, 316, 1.0, P);
        camel(c, 590, 312, 1.08, P);
      }
    },
    {
      id: 'chuong', name: 'Chuông Giáng Sinh', icon: '🔔',
      title: 'Chuông Ngân Vang', sub: 'Tin Mừng cho muôn dân: Chúa đã giáng trần',
      top: 'rgba(55,8,15,.4)', particles: 'snow', span: 1.9, glow: 0.35,
      box: { w: 400, h: 400, gy: 392, fx: 200, fy: 230 },
      draw(c, P) {
        leaf(c, 200, 92, 88, Math.PI + 0.45); leaf(c, 200, 92, 88, -0.45);
        leaf(c, 200, 96, 70, Math.PI - 0.2, '#17592f'); leaf(c, 200, 96, 70, 0.2, '#17592f');
      },
      live(c, t, P) {
        for (const side of [-1, 1]) {
          const a = -side * 0.3 + Math.sin(t * 3) * 0.18;   // nghiêng ra 2 bên, đung đưa cùng nhịp
          c.save(); c.translate(200 + side * 30, 100); c.rotate(a);
          c.strokeStyle = '#b3202a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 66); c.stroke();
          c.fillStyle = '#b8862e'; c.beginPath(); c.arc(-Math.sin(a) * 18, 214, 12, 0, TAU); c.fill();
          const g = c.createLinearGradient(-64, 0, 64, 0);
          g.addColorStop(0, '#a8741c'); g.addColorStop(0.35, '#fff1b0'); g.addColorStop(0.6, '#e2a73a'); g.addColorStop(1, '#8a5a10');
          c.fillStyle = g; c.shadowColor = 'rgba(255,210,110,.8)'; c.shadowBlur = 16;
          c.beginPath(); c.moveTo(-15, 62); c.bezierCurveTo(-22, 96, -32, 140, -66, 198);
          c.quadraticCurveTo(0, 214, 66, 198); c.bezierCurveTo(32, 140, 22, 96, 15, 62); c.closePath(); c.fill();
          c.shadowBlur = 0; c.fillStyle = '#c98f2a'; c.beginPath(); c.ellipse(0, 198, 66, 10, 0, 0, TAU); c.fill();
          c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(0, 60, 9, 0, TAU); c.fill();
          c.restore();
        }
        c.save(); c.fillStyle = '#c62828'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 6;
        for (const [x, r] of [[176, -0.5], [224, 0.5]]) {
          c.save(); c.translate(x, 96); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 30, 16, 0, 0, TAU); c.fill(); c.restore();
        }
        c.beginPath(); c.moveTo(194, 104); c.lineTo(176, 150); c.lineTo(188, 150); c.lineTo(200, 112);
        c.lineTo(212, 150); c.lineTo(224, 150); c.lineTo(206, 104); c.fill();
        c.beginPath(); c.arc(200, 100, 12, 0, TAU); c.fill();
        c.restore();
        berries(c, [[188, 84], [200, 78], [212, 84]]);
      }
    }
  ];
})();
