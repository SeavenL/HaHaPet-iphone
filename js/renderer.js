/* HaHa Baby v2 - 512x384 HiDPI Rounded Storybook Illustration Renderer */
window.HAHA_RENDER = (function () {
  const W = 256; // logical coordinate width (scaled 2x -> 512px)
  const H = 192; // logical coordinate height (scaled 2x -> 384px)
  const SCALE = 2;
  const OUT = '#6E4A36'; // warm storybook cocoa outline

  const coverImg = new Image();
  let coverLoaded = false;
  coverImg.onload = function () { coverLoaded = true; };
  coverImg.src = 'assets/cover.png';

  function rrect(ctx, x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 1.2;
      ctx.stroke();
    }
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 1.1;
      ctx.stroke();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, lw) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 1.1;
      ctx.stroke();
    }
  }

  function drawHeart(ctx, x, y, s, color, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.42);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.55, y - s * 1.05, x, y - s * 0.32);
    ctx.bezierCurveTo(x + s * 0.55, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.42);
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  function drawSparkle(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const ox = x + Math.cos(a) * r;
      const oy = y + Math.sin(a) * r;
      const ix = x + Math.cos(a + Math.PI / 4) * r * 0.28;
      const iy = y + Math.sin(a + Math.PI / 4) * r * 0.28;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStar(ctx, x, y, r, color, stroke) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      const b = a + Math.PI / 5;
      const ox = x + Math.cos(a) * r;
      const oy = y + Math.sin(a) * r;
      const ix = x + Math.cos(b) * r * 0.46;
      const iy = y + Math.sin(b) * r * 0.46;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  function drawCrescentMoon(ctx, x, y, r, color, bg) {
    const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
    glow.addColorStop(0, 'rgba(255, 244, 184, 0.55)');
    glow.addColorStop(1, 'rgba(255, 244, 184, 0)');
    ctx.fillStyle = glow;
    circle(ctx, x, y, r * 2.2, glow);
    circle(ctx, x, y, r, color);
    circle(ctx, x + r * 0.42, y - r * 0.16, r * 0.84, bg);
  }

  function drawPill(ctx, cx, y, text, bg, border, fg) {
    ctx.font = 'bold 9.5px -apple-system, "PingFang SC", "Hiragino Sans GB", sans-serif';
    const tw = Math.ceil(ctx.measureText(text).width);
    const w = Math.min(W - 14, tw + 14);
    const x = Math.max(7, Math.min(W - 7 - w, cx - w / 2));
    rrect(ctx, x + 0.8, y + 1.4, w, 16, 8, 'rgba(78, 46, 30, 0.22)');
    rrect(ctx, x, y, w, 16, 8, bg || '#FFFDF8', border || '#E89AB6', 1.2);
    ctx.fillStyle = fg || '#4E2E1E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + 8.3);
  }

  function drawWallClock(ctx, cx, cy, r) {
    const now = new Date();
    const hr = now.getHours() % 12;
    const mn = now.getMinutes();
    ellipse(ctx, cx, cy + 1.5, r + 2, r + 2, 'rgba(62,40,28,0.16)');
    circle(ctx, cx, cy, r + 2, '#C89262', OUT, 1.2);
    const face = ctx.createRadialGradient(cx - 2, cy - 3, 2, cx, cy, r);
    face.addColorStop(0, '#FFFFFF');
    face.addColorStop(1, '#FFF3DF');
    circle(ctx, cx, cy, r - 0.6, face, '#E8C5A0', 0.8);
    // 12, 3, 6, 9 ticks
    ctx.fillStyle = '#D96B8E';
    circle(ctx, cx, cy - r + 2.8, 1.1, '#D96B8E');
    ctx.fillStyle = '#8A6A58';
    circle(ctx, cx, cy + r - 2.8, 0.9, '#8A6A58');
    circle(ctx, cx - r + 2.8, cy, 0.9, '#8A6A58');
    circle(ctx, cx + r - 2.8, cy, 0.9, '#8A6A58');
    const ma = (mn / 60) * Math.PI * 2 - Math.PI / 2;
    const ha = ((hr + mn / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ha) * (r - 5.2), cy + Math.sin(ha) * (r - 5.2));
    ctx.stroke();
    ctx.strokeStyle = '#E55A88';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ma) * (r - 3.2), cy + Math.sin(ma) * (r - 3.2));
    ctx.stroke();
    circle(ctx, cx, cy, 1.5, '#FFB85C', OUT, 0.7);
  }

  function drawDoodleContent(ctx, fx, fy, fw, fh, save) {
    rrect(ctx, fx, fy, fw, fh, 2, '#FFFCF6');
    if (!save.doodle_saved) {
      drawHeart(ctx, fx + fw * 0.5, fy + fh * 0.54, fw * 0.16, '#FFA8CA', '#E57A9F');
      drawSparkle(ctx, fx + fw * 0.25, fy + fh * 0.3, fw * 0.08, '#FFD166');
      drawSparkle(ctx, fx + fw * 0.77, fy + fh * 0.28, fw * 0.06, '#90CDF4');
      return;
    }
    const pal = window.HAHA_DATA.DOODLE_PAL;
    const cw = fw / 24;
    const ch = fh / 16;
    for (let gy = 0; gy < 16; gy++) {
      for (let gx = 0; gx < 24; gx++) {
        const idx = save.doodle[gy * 24 + gx] || 0;
        if (idx > 0 && idx < pal.length) {
          rrect(ctx, fx + gx * cw, fy + gy * ch, cw + 0.15, ch + 0.15, cw * 0.25, pal[idx]);
        }
      }
    }
  }

  function drawDoodleFrame(ctx, fx, fy, save, highlighted) {
    rrect(ctx, fx - 2.5, fy - 1.5, 53, 37, 5, 'rgba(62,40,28,0.16)');
    rrect(ctx, fx - 3, fy - 3, 54, 38, 5, highlighted ? '#FFE066' : '#C68F61', highlighted ? '#F59E0B' : OUT, 1.4);
    rrect(ctx, fx - 1, fy - 1, 50, 34, 3.5, '#FFFDF8', '#E9CBB0', 0.8);
    drawDoodleContent(ctx, fx, fy, 48, 32, save);
  }

  function drawWeather(ctx, st, x, y, w, h) {
    const f = st.frame;
    if (st.weather === 1) {
      for (let i = 0; i < 12; i++) {
        const sx = x + ((i * 31 + f * 0.35) % w);
        const sy = y + ((i * 19 + f * 0.55) % h);
        circle(ctx, sx, sy, 1.2 + (i % 2) * 0.6, 'rgba(255,255,255,0.92)');
      }
    } else if (st.weather === 3) {
      ctx.strokeStyle = 'rgba(170, 215, 255, 0.72)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 12; i++) {
        const rx = x + ((i * 37 + f * 1.4) % w);
        const ry = y + ((i * 23 + f * 2.8) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 2, ry + 5.5);
        ctx.stroke();
      }
    } else if (st.weather === 2) {
      const cols = ['#FF8FA3', '#FFD166', '#80ED99', '#72EFDD', '#8ECAE6'];
      cols.forEach(function (c, idx) {
        ctx.strokeStyle = c;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + h + 2, 23 - idx * 2.2, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
  }

  function drawFamilyPortraitInside(ctx, x, y, w, h) {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#FFF5EC');
    bg.addColorStop(1, '#FFE4EE');
    rrect(ctx, x, y, w, h, 2, bg);

    // Subtle bokeh dots
    circle(ctx, x + 7, y + 7, 3, 'rgba(255,255,255,0.6)');
    circle(ctx, x + w - 8, y + 9, 2.5, 'rgba(255,255,255,0.55)');

    // Dad Seaven (left)
    const dx = x + 12, dy = y + 17;
    rrect(ctx, dx - 6.5, dy + 4.5, 13, 11, 4, '#5D9CE6', '#3A6BA5', 0.8);
    circle(ctx, dx, dy - 1, 6.2, '#FFE0C9', '#8A5B40', 0.8);
    ctx.fillStyle = '#3B2820';
    ctx.beginPath(); ctx.arc(dx, dy - 2.6, 6.4, Math.PI, Math.PI * 2); ctx.fill();
    circle(ctx, dx - 2.2, dy - 1, 0.85, '#3B2820');
    circle(ctx, dx + 2.2, dy - 1, 0.85, '#3B2820');
    ctx.strokeStyle = '#9E554A'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(dx, dy + 0.6, 1.8, 0.15, Math.PI - 0.15); ctx.stroke();

    // Mom Princess (right)
    const mx = x + w - 12, my = y + 18;
    ctx.fillStyle = '#5C3A2B';
    circle(ctx, mx, my - 1, 7.2, '#5C3A2B');
    rrect(ctx, mx - 6, my + 4.5, 12, 10, 4, '#F48FB1', '#B55779', 0.8);
    circle(ctx, mx, my - 1, 5.8, '#FFE4D1', '#8A5B40', 0.8);
    ctx.fillStyle = '#5C3A2B';
    ctx.beginPath(); ctx.arc(mx, my - 2.2, 6, Math.PI, Math.PI * 2); ctx.fill();
    circle(ctx, mx - 3, my + 0.8, 1.1, 'rgba(255,120,150,0.45)');
    circle(ctx, mx + 3, my + 0.8, 1.1, 'rgba(255,120,150,0.45)');
    circle(ctx, mx - 2, dy - 0.3, 0.85, '#3B2820');
    circle(ctx, mx + 2, dy - 0.3, 0.85, '#3B2820');
    ctx.strokeStyle = '#9E554A'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(mx, my + 1, 1.6, 0.15, Math.PI - 0.15); ctx.stroke();

    // HaHa Baby (front center)
    const hx = x + w / 2, hy = y + 21;
    circle(ctx, hx - 5.8, hy - 2.5, 2.4, '#593A2B');
    circle(ctx, hx + 5.8, hy - 2.5, 2.4, '#593A2B');
    rrect(ctx, hx - 5, hy + 3.5, 10, 8, 3.5, '#FFD166', '#B87A14', 0.8);
    circle(ctx, hx, hy - 1, 5.2, '#FFE6D4', '#8A5B40', 0.8);
    ctx.fillStyle = '#593A2B';
    ctx.beginPath(); ctx.arc(hx, hy - 2.2, 5.3, Math.PI, Math.PI * 2); ctx.fill();
    circle(ctx, hx - 2.6, hy + 0.6, 1.1, 'rgba(255,120,150,0.55)');
    circle(ctx, hx + 2.6, hy + 0.6, 1.1, 'rgba(255,120,150,0.55)');
    circle(ctx, hx - 1.8, hy - 0.8, 0.85, '#3B2820');
    circle(ctx, hx + 1.8, hy - 0.8, 0.85, '#3B2820');
    ctx.strokeStyle = '#C95472'; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.arc(hx, hy + 0.5, 1.6, 0.15, Math.PI - 0.15); ctx.stroke();

    // Floating heart above family
    drawHeart(ctx, x + w / 2, y + 6.5, 3.8, '#FF6B9A', '#E04878');
  }

  function drawBedroom(ctx, st) {
    const s = st.save;
    const f = st.frame;
    const tod = st.tod; // 0 day/morning, 1 dusk, 2 night
    const wallIdx = s.decor_wall || 0;
    const rugIdx = s.decor_rug || 0;
    const hl = st.furn_hl_timer > 0 ? st.furn_hl : -1;

    // 1. Exquisite Storybook Wallpaper
    if (wallIdx === 0) {
      // Warm cream vertical stripes
      const wg = ctx.createLinearGradient(0, 0, 0, 118);
      wg.addColorStop(0, '#FFF8EE');
      wg.addColorStop(1, '#FDECD8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W, 118);
      ctx.fillStyle = 'rgba(240, 214, 184, 0.55)';
      for (let x = 0; x < W; x += 18) ctx.fillRect(x, 0, 9, 118);
    } else if (wallIdx === 1) {
      // Sakura polka dots with drifting soft petals
      const wg = ctx.createLinearGradient(0, 0, 0, 118);
      wg.addColorStop(0, '#FFF0F5');
      wg.addColorStop(1, '#FFE0EB');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W, 118);
      for (let y = 14; y < 104; y += 20) {
        for (let x = 12; x < W; x += 24) {
          circle(ctx, x + ((Math.floor(y / 20)) % 2 ? 12 : 0), y, 3, 'rgba(255, 182, 206, 0.65)');
          circle(ctx, x + ((Math.floor(y / 20)) % 2 ? 12 : 0) - 0.8, y - 0.8, 0.9, 'rgba(255,255,255,0.65)');
        }
      }
      // Gently drifting sakura petals
      for (let i = 0; i < 6; i++) {
        const px = ((i * 47 + f * 0.25) % (W + 10)) - 5;
        const py = 12 + ((i * 23 + f * 0.18 + Math.sin(f * 0.04 + i) * 6) % 90);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(f * 0.02 + i);
        ellipse(ctx, 0, 0, 3.2, 1.8, 'rgba(255, 165, 195, 0.72)');
        ctx.restore();
      }
    } else {
      // Starry Light Blue (twilight blue gradient + crescent moon + 4-pt stars + fairy lights!)
      const wg = ctx.createLinearGradient(0, 0, 0, 118);
      wg.addColorStop(0, '#2F4D89');
      wg.addColorStop(0.55, '#5278BE');
      wg.addColorStop(1, '#8EB4E8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W, 118);

      // Gentle glowing crescent moon in upper corner
      drawCrescentMoon(ctx, 28, 22, 9.5, '#FFF4B8', '#395796');

      // Twinkling 4-point sparkle stars & tiny dots
      for (let i = 0; i < 18; i++) {
        const sx = (i * 37 + 16) % W;
        const sy = (i * 19 + 8) % 92;
        const tw = 0.65 + Math.sin(f * 0.08 + i * 1.4) * 0.35;
        ctx.globalAlpha = tw;
        if (i % 3 === 0) drawSparkle(ctx, sx, sy, 4.2, '#FFF6BE');
        else circle(ctx, sx, sy, 1.2 + (i % 2) * 0.5, '#FFFFFF');
      }
      ctx.globalAlpha = 1;

      // Draped warm-yellow star fairy light string across the top!
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.62)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(64, 20, 128, 8);
      ctx.quadraticCurveTo(192, 20, W, 6);
      ctx.stroke();
      for (let i = 0; i < 11; i++) {
        const lx = 12 + i * 23;
        const t = (lx % 128) / 128;
        const ly = 6 + Math.sin(t * Math.PI) * 9;
        const pulse = 0.75 + Math.sin(f * 0.1 + i) * 0.25;
        const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, 8);
        lg.addColorStop(0, 'rgba(255, 232, 130, ' + (0.65 * pulse) + ')');
        lg.addColorStop(1, 'rgba(255, 232, 130, 0)');
        circle(ctx, lx, ly, 8, lg);
        drawStar(ctx, lx, ly, 2.8, '#FFE57F');
      }
    }

    // Scalloped molding & wainscoting
    ctx.fillStyle = wallIdx === 2 ? '#DCE8FA' : (wallIdx === 1 ? '#FFEBF2' : '#FFFDF8');
    ctx.fillRect(0, 102, W, 16);
    ctx.fillStyle = wallIdx === 2 ? '#B2C8EB' : (wallIdx === 1 ? '#F7C1D4' : '#EED1B2');
    ctx.fillRect(0, 101, W, 2.5);
    for (let x = 8; x < W; x += 16) {
      circle(ctx, x, 103.5, 3, wallIdx === 2 ? '#DCE8FA' : (wallIdx === 1 ? '#FFEBF2' : '#FFFDF8'));
    }

    // Warm wood floor with soft gradient & plank lines
    const fg = ctx.createLinearGradient(0, 118, 0, H);
    fg.addColorStop(0, '#E3B992');
    fg.addColorStop(1, '#CC9B71');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 118, W, H - 118);
    ctx.strokeStyle = 'rgba(130, 86, 52, 0.22)';
    ctx.lineWidth = 0.8;
    for (let y = 132; y < H; y += 16) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const px = i * 44;
      ctx.beginPath(); ctx.moveTo(px, 118); ctx.lineTo(px, H); ctx.stroke();
    }

    // Soft cozy rug centered in walking zone (leaving dining table & mailbox clear!)
    const rugX = 110, rugY = 154;
    ellipse(ctx, rugX, rugY + 2, 60, 21, 'rgba(78,46,30,0.12)');
    if (rugIdx === 0) {
      ellipse(ctx, rugX, rugY, 58, 19, '#FFF4E4', '#E6C29E', 2);
      ellipse(ctx, rugX, rugY, 48, 14, null, '#F4DFC7', 1);
    } else if (rugIdx === 1) {
      ellipse(ctx, rugX, rugY, 58, 19, '#D8F5E5', '#7CCB9F', 2);
      ctx.save();
      ctx.beginPath(); ctx.ellipse(rugX, rugY, 56, 17, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(124, 203, 159, 0.28)';
      for (let gx = rugX - 60; gx < rugX + 60; gx += 14) ctx.fillRect(gx, rugY - 20, 6, 40);
      for (let gy = rugY - 20; gy < rugY + 20; gy += 10) ctx.fillRect(rugX - 60, gy, 120, 4);
      ctx.restore();
    } else {
      ellipse(ctx, rugX, rugY, 58, 19, '#FFDCEB', '#EE96B8', 2);
      drawHeart(ctx, rugX, rugY + 1, 9, '#FF9FC2', '#E579A3');
      drawSparkle(ctx, rugX - 30, rugY - 2, 3.5, '#FFF');
      drawSparkle(ctx, rugX + 30, rugY + 2, 3.5, '#FFF');
    }

    // Window with pleated curtains & real-time sky
    const wx = 48, wy = 20, ww = 42, wh = 46;
    const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    if (tod === 2) {
      skyGrad.addColorStop(0, '#1B2852'); skyGrad.addColorStop(1, '#3D528C');
    } else if (tod === 1) {
      skyGrad.addColorStop(0, '#FF8F70'); skyGrad.addColorStop(0.6, '#FFB980'); skyGrad.addColorStop(1, '#FFE4A8');
    } else {
      const hr = new Date().getHours();
      if (hr >= 5 && hr < 9) {
        skyGrad.addColorStop(0, '#9AD4FF'); skyGrad.addColorStop(1, '#FFE9C9');
      } else {
        skyGrad.addColorStop(0, '#7AC8FA'); skyGrad.addColorStop(1, '#DDF3FF');
      }
    }
    rrect(ctx, wx, wy, ww, wh, 4, skyGrad, OUT, 2);
    if (tod === 2) {
      drawCrescentMoon(ctx, wx + 30, wy + 13, 5.5, '#FFF4B8', '#253666');
      drawSparkle(ctx, wx + 12, wy + 12, 2.5, '#FFF');
      circle(ctx, wx + 22, wy + 24, 1, '#FFF');
    } else if (tod === 1) {
      circle(ctx, wx + 21, wy + 34, 9, '#FFD573');
      ellipse(ctx, wx + 12, wy + 17, 7, 3.5, 'rgba(255,220,210,0.7)');
    } else {
      circle(ctx, wx + 30, wy + 13, 6.2, '#FFE066');
      circle(ctx, wx + 13, wy + 24, 5, '#FFF');
      circle(ctx, wx + 19, wy + 22, 6, '#FFF');
      circle(ctx, wx + 25, wy + 25, 4.5, '#FFF');
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    drawWeather(ctx, st, wx, wy, ww, wh);
    ctx.restore();
    // Window crossbars & sill
    ctx.strokeStyle = '#FFFDF8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
    ctx.stroke();
    rrect(ctx, wx - 1, wy - 1, ww + 2, wh + 2, 4, null, '#9D6D47', 2.4);
    rrect(ctx, wx - 5, wy + wh - 1, ww + 10, 5, 2.5, '#E3B992', OUT, 1.1);
    // Cute pleated curtains
    ctx.fillStyle = wallIdx === 2 ? '#C6DBFF' : '#FFCBD9';
    ctx.strokeStyle = wallIdx === 2 ? '#6E8BC4' : '#D985A2';
    ctx.lineWidth = 1;
    // Left curtain
    ctx.beginPath();
    ctx.moveTo(wx - 4, wy - 2); ctx.lineTo(wx + 9, wy - 2);
    ctx.quadraticCurveTo(wx + 4, wy + 24, wx + 11, wy + wh + 2);
    ctx.lineTo(wx - 4, wy + wh + 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Right curtain
    ctx.beginPath();
    ctx.moveTo(wx + ww + 4, wy - 2); ctx.lineTo(wx + ww - 9, wy - 2);
    ctx.quadraticCurveTo(wx + ww - 4, wy + 24, wx + ww - 11, wy + wh + 2);
    ctx.lineTo(wx + ww + 4, wy + wh + 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Curtain rod
    rrect(ctx, wx - 7, wy - 4, ww + 14, 3.2, 1.6, '#A47148', OUT, 0.9);

    // 0: Bookshelf (left wall)
    rrect(ctx, 8, 44, 34, 76, 3, 'rgba(62,40,28,0.14)');
    rrect(ctx, 6, 42, 34, 76, 4, '#B57F52', hl === 0 ? '#FFE066' : OUT, hl === 0 ? 2.4 : 1.4);
    rrect(ctx, 9, 45, 28, 70, 2, '#7D5132');
    const bCols = ['#FF8FA3', '#72C2F0', '#FFD166', '#80ED99', '#C098F0', '#FFAD85'];
    for (let row = 0; row < 3; row++) {
      rrect(ctx, 8, 66 + row * 23, 30, 3, 1, '#C99668');
      for (let b = 0; b < 5; b++) {
        const bh = 14 + ((b + row) % 3) * 2;
        rrect(ctx, 11 + b * 5.2, 66 + row * 23 - bh, 4.6, bh, 1.2, bCols[(b + row * 2) % bCols.length], 'rgba(70,40,28,0.45)', 0.6);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(12 + b * 5.2, 68 + row * 23 - bh, 1.2, bh - 4);
      }
    }
    // Mini plant on bookshelf top
    rrect(ctx, 18, 34, 9, 8, 2, '#E08E6B', OUT, 0.8);
    circle(ctx, 22.5, 31, 4.2, '#62B886');
    circle(ctx, 19.5, 33, 3, '#83D1A1');

    // 3: Family Photo Frame (center-top wall)
    rrect(ctx, 98, 21, 50, 36, 5, 'rgba(62,40,28,0.16)');
    rrect(ctx, 97, 20, 50, 36, 5, hl === 3 ? '#FFE066' : '#C68F61', hl === 3 ? '#F59E0B' : OUT, hl === 3 ? 2.4 : 1.4);
    rrect(ctx, 100, 23, 44, 30, 3, '#FFFDF8', '#E9CBB0', 0.8);
    drawFamilyPortraitInside(ctx, 101, 24, 42, 28);

    // 5: Doodle Frame (right-top wall)
    drawDoodleFrame(ctx, 160, 24, s, hl === 5);

    // Wall Clock
    drawWallClock(ctx, 232, 34, 13.5);

    // 2: Lamp on cute round nightstand
    ellipse(ctx, 57, 121, 13, 3.8, 'rgba(62,40,28,0.18)');
    rrect(ctx, 48, 102, 18, 18, 4, '#D9A77F', OUT, 1.2);
    rrect(ctx, 50, 106, 14, 6, 2, '#F2D2B6', '#B38058', 0.7);
    circle(ctx, 57, 109, 1.4, '#C68B59');
    // Lamp body & pleated shade
    rrect(ctx, 54, 96, 6, 6, 2, '#FFF2DC', OUT, 0.9);
    ctx.beginPath();
    ctx.moveTo(47, 96); ctx.lineTo(67, 96); ctx.lineTo(63, 82); ctx.lineTo(51, 82);
    ctx.closePath();
    ctx.fillStyle = s.lamp_off ? '#CBD5E1' : (hl === 2 ? '#FFE97D' : '#FFE082');
    ctx.fill();
    ctx.strokeStyle = hl === 2 ? '#F59E0B' : OUT;
    ctx.lineWidth = hl === 2 ? 2.2 : 1.2;
    ctx.stroke();

    // 1: TV on wooden console
    ellipse(ctx, 222, 115, 25, 4, 'rgba(62,40,28,0.14)');
    rrect(ctx, 198, 76, 48, 34, 6, hl === 1 ? '#FFE066' : '#8A749A', hl === 1 ? '#F59E0B' : OUT, hl === 1 ? 2.4 : 1.4);
    const tvBg = st.home_act === 3
      ? (Math.floor(f / 20) % 2 ? '#B8F2FF' : '#FFE0BD')
      : '#5C7FA8';
    rrect(ctx, 202, 80, 40, 24, 3.5, tvBg, '#4E3B59', 1);
    // Animated cute cartoon on TV screen
    const bby = Math.sin(f * 0.14) * 2.5;
    circle(ctx, 214, 92 + bby, 4.5, '#FFFDF8');
    circle(ctx, 212.5, 86 + bby, 1.8, '#FFFDF8');
    circle(ctx, 215.5, 86 + bby, 1.8, '#FFFDF8');
    circle(ctx, 213.5, 92 + bby, 0.7, '#3B2820');
    circle(ctx, 215.5, 92 + bby, 0.7, '#3B2820');
    drawStar(ctx, 231, 88 - bby * 0.5, 3.8, '#FFD166');
    // TV stand legs
    rrect(ctx, 206, 110, 5, 6, 1.5, '#A47148', OUT, 0.9);
    rrect(ctx, 233, 110, 5, 6, 1.5, '#A47148', OUT, 0.9);

    // 4: Small Dining Table (UNOBSTRUCTED foreground spot with gingham cloth, strawberry plate, blue cup & stool!)
    // Little wooden chair behind table
    rrect(ctx, 162, 122, 18, 13, 3.5, '#C99668', OUT, 1.1);
    rrect(ctx, 164, 125, 14, 7, 2, '#E5B88E');
    // Table shadow & legs
    ellipse(ctx, 173, 161, 25, 5.5, 'rgba(62,40,28,0.16)');
    rrect(ctx, 154, 144, 4.5, 16, 1.5, '#A47148', OUT, 0.9);
    rrect(ctx, 188, 144, 4.5, 16, 1.5, '#A47148', OUT, 0.9);
    // Table top + pink-white gingham cloth
    rrect(ctx, 149, 131, 48, 15, 5, hl === 4 ? '#FFE066' : '#FFFDF8', hl === 4 ? '#F59E0B' : OUT, hl === 4 ? 2.4 : 1.3);
    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(150, 132, 46, 13, 4); else ctx.rect(150, 132, 46, 13);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 160, 190, 0.52)';
    for (let gx = 149; gx < 198; gx += 10) ctx.fillRect(gx, 131, 5, 16);
    ctx.fillStyle = 'rgba(255, 160, 190, 0.38)';
    ctx.fillRect(149, 137, 48, 4.5);
    ctx.restore();
    // Cute white strawberry plate & strawberries
    ellipse(ctx, 167, 134, 9.5, 3.8, '#FFFFFF', '#D8B8C0', 0.9);
    circle(ctx, 165, 132.5, 2.7, '#FF5C77');
    circle(ctx, 169.5, 132.8, 2.5, '#FF4769');
    circle(ctx, 165, 130.5, 0.9, '#4CAF50');
    circle(ctx, 169.5, 130.8, 0.9, '#4CAF50');
    // Blue water cup
    rrect(ctx, 181, 126.5, 7, 8.5, 2, '#7AC8FA', '#3E82B8', 0.9);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(182.5, 128, 1.5, 5.5);

    // 6: Cute Red-Flag Mailbox (right corner)
    ellipse(ctx, 228, 167, 13, 4, 'rgba(62,40,28,0.16)');
    rrect(ctx, 225, 146, 6, 20, 2, '#A47148', OUT, 1);
    rrect(ctx, 214, 129, 28, 20, 8, hl === 6 ? '#FFE066' : '#E86A78', hl === 6 ? '#F59E0B' : OUT, hl === 6 ? 2.4 : 1.3);
    rrect(ctx, 220, 138, 16, 2.8, 1.4, '#FFD166');
    // Red flag raised when unread mail!
    const flagUp = st.hasUnreadMail;
    rrect(ctx, 238, flagUp ? 123 : 133, 2.5, 12, 1, '#D64550');
    rrect(ctx, 239, flagUp ? 123 : 133, 7, 5, 1.5, '#FF4757', OUT, 0.7);
    if (st.hasUnreadMail) {
      drawHeart(ctx, 241, 121 + Math.sin(f * 0.14) * 1.5, 4, '#FF4D79', '#FFF');
    }

    // Room Decor Prop (bottom-left foreground)
    if ((s.decor_prop || 0) === 0) {
      // Lush potted plant
      ellipse(ctx, 22, 161, 13, 4, 'rgba(62,40,28,0.16)');
      rrect(ctx, 13, 142, 18, 18, 4, '#D9855F', OUT, 1.2);
      rrect(ctx, 11, 139, 22, 5, 2, '#E69A76', OUT, 1);
      circle(ctx, 22, 131, 9.5, '#52B788', '#2D6A4F', 1);
      circle(ctx, 14, 127, 6.5, '#74C69D', '#2D6A4F', 0.9);
      circle(ctx, 30, 126, 6.5, '#40916C', '#2D6A4F', 0.9);
      circle(ctx, 22, 121, 5.5, '#80ED99', '#2D6A4F', 0.8);
    } else if ((s.decor_prop || 0) === 1) {
      // Huggable Teddy Bear
      ellipse(ctx, 22, 161, 13, 4, 'rgba(62,40,28,0.16)');
      circle(ctx, 22, 148, 10, '#C68B59', OUT, 1.2);
      circle(ctx, 14, 131, 4.5, '#C68B59', OUT, 1.1);
      circle(ctx, 30, 131, 4.5, '#C68B59', OUT, 1.1);
      circle(ctx, 22, 136, 8, '#DDA15E', OUT, 1.2);
      ellipse(ctx, 22, 139, 3.8, 2.8, '#FFF3DF');
      circle(ctx, 19, 135, 1.3, '#3B2820');
      circle(ctx, 25, 135, 1.3, '#3B2820');
      circle(ctx, 22, 138, 1.2, '#5C3A2B');
      drawHeart(ctx, 22, 148, 3.6, '#FF8FA3');
    } else {
      // Extra glowing fairy string lights across room
      ctx.strokeStyle = '#9C6C48';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.quadraticCurveTo(128, 34, W, 14);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const lx = 18 + i * 27;
        const ly = 16 + Math.sin(i * 0.42) * 10;
        const col = (Math.floor(f / 16) + i) % 2 ? '#FFE066' : '#FFB5C8';
        circle(ctx, lx, ly, 6, 'rgba(255,230,150,0.32)');
        circle(ctx, lx, ly, 3.2, col, '#FFF', 0.6);
      }
    }

    // Poop / Dust spots
    for (let i = 0; i < (s.poop_count || 0); i++) {
      const px = 76 + i * 18;
      ellipse(ctx, px, 168, 6, 3.5, '#8D5B4C', OUT, 0.9);
      circle(ctx, px, 164, 3.5, '#A06B5A', OUT, 0.8);
    }
    for (let i = 0; i < (s.dust_count || 0); i++) {
      const dx = 132 - i * 16;
      circle(ctx, dx, 172, 4.2, 'rgba(190,180,175,0.85)');
    }

    // Lighting overlay & warm lamp glow halo
    if (s.lamp_off) {
      ctx.fillStyle = 'rgba(24, 24, 52, 0.54)';
      ctx.fillRect(0, 0, W, H);
      // Soft moonlight shaft from window
      const mg = ctx.createRadialGradient(wx + 21, wy + 24, 4, wx + 40, wy + 68, 70);
      mg.addColorStop(0, 'rgba(190, 220, 255, 0.22)');
      mg.addColorStop(1, 'rgba(190, 220, 255, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    } else if (tod === 2) {
      ctx.fillStyle = 'rgba(24, 28, 60, 0.22)';
      ctx.fillRect(0, 0, W, H);
      const lg = ctx.createRadialGradient(57, 89, 5, 57, 114, 72);
      lg.addColorStop(0, 'rgba(255, 228, 130, 0.45)');
      lg.addColorStop(1, 'rgba(255, 228, 130, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 20, 150, 160);
    } else if (tod === 1) {
      ctx.fillStyle = 'rgba(255, 160, 96, 0.13)';
      ctx.fillRect(0, 0, W, H);
    } else {
      // Gentle warm morning/daylight lamp glow
      const lg = ctx.createRadialGradient(57, 89, 4, 57, 96, 36);
      lg.addColorStop(0, 'rgba(255, 232, 148, 0.30)');
      lg.addColorStop(1, 'rgba(255, 232, 148, 0)');
      ctx.fillStyle = lg;
      circle(ctx, 57, 92, 36, lg);
    }
  }

  function drawPark(ctx, st) {
    const f = st.frame;
    const sky = ctx.createLinearGradient(0, 0, 0, 124);
    if (st.tod === 2) {
      sky.addColorStop(0, '#2B3E78'); sky.addColorStop(1, '#6E8BC4');
    } else if (st.tod === 1) {
      sky.addColorStop(0, '#FF9E7A'); sky.addColorStop(1, '#FFE4A8');
    } else {
      sky.addColorStop(0, '#72C2F5'); sky.addColorStop(1, '#E3F6FF');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 124);

    // Sun or moon with warm halo
    if (st.tod === 2) {
      drawCrescentMoon(ctx, 218, 28, 11, '#FFF4B8', '#3F5592');
    } else {
      const sg = ctx.createRadialGradient(218, 28, 6, 218, 28, 32);
      sg.addColorStop(0, 'rgba(255, 230, 110, 0.65)');
      sg.addColorStop(1, 'rgba(255, 230, 110, 0)');
      circle(ctx, 218, 28, 32, sg);
      circle(ctx, 218, 28, 13, '#FFE066', '#F4B942', 1);
    }
    // Fluffy clouds drifting gently
    const cOff = (f * 0.1) % 30;
    circle(ctx, 48 + cOff, 32, 11, 'rgba(255,255,255,0.92)');
    circle(ctx, 62 + cOff, 29, 14, 'rgba(255,255,255,0.95)');
    circle(ctx, 76 + cOff, 33, 10, 'rgba(255,255,255,0.92)');
    drawWeather(ctx, st, 0, 0, W, 124);

    // Layered rolling grass hills
    ellipse(ctx, 70, 126, 98, 28, '#8DD896');
    ellipse(ctx, 198, 128, 92, 26, '#7BCB85');
    const gg = ctx.createLinearGradient(0, 120, 0, H);
    gg.addColorStop(0, '#9BE5A3');
    gg.addColorStop(1, '#75C982');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 120, W, H - 120);

    // Tiny flowers
    const flCols = ['#FF9AC0', '#FFE066', '#FFFFFF', '#B5A8FF'];
    for (let i = 0; i < 8; i++) {
      circle(ctx, 16 + i * 32, 162 + (i % 2) * 12, 2.4, flCols[i % 4]);
      circle(ctx, 16 + i * 32, 162 + (i % 2) * 12, 0.9, '#FFB703');
    }

    // Slide (rounded storybook style)
    rrect(ctx, 22, 74, 7, 50, 3, '#E09F3E', OUT, 1.1);
    ctx.beginPath();
    ctx.moveTo(26, 76); ctx.lineTo(82, 126); ctx.lineTo(70, 126); ctx.lineTo(22, 84);
    ctx.closePath();
    ctx.fillStyle = '#FF8FB8'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
    rrect(ctx, 18, 70, 16, 8, 3, '#FFD166', OUT, 1);

    // Seesaw
    ctx.save();
    ctx.translate(188, 126);
    ctx.rotate(Math.sin(f * 0.08) * (st.park_act === 2 ? 0.25 : 0.08));
    rrect(ctx, -34, -4, 68, 7.5, 3.5, '#FFD166', OUT, 1.2);
    rrect(ctx, -28, -9, 10, 5, 2, '#FF7BA3', OUT, 0.8);
    rrect(ctx, 18, -9, 10, 5, 2, '#72C2F0', OUT, 0.8);
    ctx.restore();
    ctx.fillStyle = '#E06D53';
    ctx.beginPath(); ctx.moveTo(178, 140); ctx.lineTo(198, 140); ctx.lineTo(188, 125); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke();

    // Kindergarten house
    rrect(ctx, 94, 66, 68, 42, 5, '#FFF5D6', OUT, 1.3);
    ctx.fillStyle = '#FF8F8F';
    ctx.beginPath(); ctx.moveTo(86, 68); ctx.lineTo(128, 44); ctx.lineTo(170, 68); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.stroke();
    drawPill(ctx, 128, 74, '向日葵幼儿园', '#FFFDF8', '#E09F3E', '#4E2E1E');
  }

  function drawShop(ctx, st) {
    // Cozy pastel supermarket
    const wg = ctx.createLinearGradient(0, 0, 0, 128);
    wg.addColorStop(0, '#FFF6ED');
    wg.addColorStop(1, '#FFE8D6');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, 128);

    // Striped pastel awning
    for (let x = 0; x < W; x += 22) {
      ctx.fillStyle = ((x / 22) % 2 === 0) ? '#FF9EB8' : '#FFFDF8';
      ctx.fillRect(x, 0, 22, 22);
      circle(ctx, x + 11, 22, 11, ((x / 22) % 2 === 0) ? '#FF9EB8' : '#FFFDF8');
    }
    drawPill(ctx, 128, 4, '哈哈便利超市 · ' + window.HAHA_DATA.SHOP_CATS[st.shop_tab || 0], '#FFFDF8', '#E582A5', '#4E2E1E');

    // Shelves with cute boxes
    const pCols = ['#FFE0E9', '#FFF1C2', '#D8F3DC', '#DCEEFF', '#EFE2FF'];
    for (let r = 0; r < 2; r++) {
      rrect(ctx, 14, 58 + r * 36, 228, 6, 3, '#C99668', OUT, 1);
      for (let i = 0; i < 6; i++) {
        const ix = 24 + i * 36;
        const iy = 39 + r * 36;
        rrect(ctx, ix, iy, 24, 19, 4, pCols[(i + r * 2) % pCols.length], OUT, 0.9);
        circle(ctx, ix + 12, iy + 9, 4, 'rgba(255,255,255,0.6)');
      }
    }

    // Warm tiled floor
    ctx.fillStyle = '#F2E0CE';
    ctx.fillRect(0, 128, W, 64);

    // Shopping cart
    const cx = 148 + Math.sin(st.frame * 0.03) * 3;
    ellipse(ctx, cx, 152, 22, 4.5, 'rgba(62,40,28,0.14)');
    rrect(ctx, cx - 20, 122, 40, 22, 5, 'rgba(255,255,255,0.75)', '#6C757D', 1.8);
    ctx.strokeStyle = '#6C757D'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 20, 122); ctx.lineTo(cx - 27, 112); ctx.stroke();
    circle(ctx, cx - 12, 148, 4.5, '#495057', '#FFF', 0.8);
    circle(ctx, cx + 12, 148, 4.5, '#495057', '#FFF', 0.8);

    // Gravity drop item animation into cart!
    if (st.shop_drop_timer > 0) {
      const item = window.HAHA_DATA.ITEMS[st.shop_drop_cat][st.shop_drop_idx];
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item ? item.ico : '🎁', cx, st.shop_drop_y);
    }

    // Receipt popup
    if (st.shop_receipt_timer > 0) {
      rrect(ctx, 198, 28, 48, 54, 4, '#FFFDF8', '#C9B2A2', 1.2);
      ctx.fillStyle = '#4E2E1E';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('小票', 222, 40);
      ctx.fillText('谢谢光临', 222, 52);
      drawHeart(ctx, 222, 67, 4.5, '#FF6B9A');
    }
  }

  function drawHaHa(ctx, st, x, y) {
    const s = st.save;
    const evo = window.HAHA_DATA.getEvoStage(s);
    const baseScale = [0.88, 0.96, 1.04, 1.12][evo];
    const f = st.frame;
    const blink = (st.blink_timer > 0 && st.blink_timer < 8) || s.sleeping;
    const bob = s.sleeping ? 0 : Math.sin(f * 0.1) * 1.5;
    const sx = (st.squash_sx || 1) * baseScale;
    const sy = (st.squash_sy || 1) * baseScale;
    const outfit = window.HAHA_DATA.ITEMS[1][(s.wear_clothes || 0) % 6];
    const shoes = window.HAHA_DATA.ITEMS[2][(s.wear_shoes || 0) % 4];
    const bag = window.HAHA_DATA.ITEMS[3][(s.wear_bag || 0) % 4];

    ctx.save();
    ctx.translate(x, y - (st.pet_jump_y || 0));

    // Soft grounded shadow (stays on floor when jumping!)
    const shScale = Math.max(0.55, 1 - (st.pet_jump_y || 0) * 0.018);
    ellipse(ctx, 0, 27 + (st.pet_jump_y || 0), 17 * baseScale * shScale, 5.2 * shScale, 'rgba(78, 46, 30, 0.18)');

    // Unified anchor for zero detachment!
    ctx.translate(0, bob);
    ctx.scale(sx, sy);

    // Cute swaying ribbon/tail behind body
    const tailWag = Math.sin(f * 0.16) * 4;
    if (!s.sleeping) {
      ellipse(ctx, -12 - tailWag * 0.4, 12, 4.2, 2.8, outfit.trim || '#FFF', OUT, 0.8);
    }

    // Twin-tail puffy hair buns (behind head)
    const earWig = Math.sin(f * 0.14) * 2.2;
    circle(ctx, -18.5, -13 + earWig * 0.4, 8, '#5C3A2B', OUT, 1.1);
    circle(ctx, 18.5, -13 - earWig * 0.4, 8, '#5C3A2B', OUT, 1.1);
    // Cute hair ribbon ties
    circle(ctx, -13.5, -16, 3, '#FF7BA3', '#D95382', 0.8);
    circle(ctx, 13.5, -16, 3, '#FF7BA3', '#D95382', 0.8);

    // Back bag (4 styles!)
    if (bag && bag.color) {
      rrect(ctx, 11, 3, 11, 12, 4, bag.color, OUT, 1.1);
      if ((s.wear_bag || 0) === 3) drawStar(ctx, 16.5, 9, 3.2, '#FFFDF8');
      else if ((s.wear_bag || 0) === 2) circle(ctx, 16.5, 9, 2.6, '#FFE3C2');
      else drawHeart(ctx, 16.5, 9.5, 2.8, '#FFF');
    }

    // Legs & Shoes (4 styles!)
    if (!s.sleeping) {
      rrect(ctx, -8.5, 16, 5.5, 9, 2.5, '#FFE4D1', OUT, 0.8);
      rrect(ctx, 3, 16, 5.5, 9, 2.5, '#FFE4D1', OUT, 0.8);
      rrect(ctx, -11, 22, 9.5, 5.8, 3, shoes.color, OUT, 1.1);
      rrect(ctx, 1.5, 22, 9.5, 5.8, 3, shoes.color, OUT, 1.1);
      // Shoe highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-9, 23, 4, 1.4);
      ctx.fillRect(3.5, 23, 4, 1.4);
    }

    // Arms
    const armWave = Math.sin(f * 0.14) * 2.8;
    ctx.strokeStyle = OUT; ctx.lineWidth = 6.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 6); ctx.lineTo(-18, 12 - armWave);
    ctx.moveTo(10, 6); ctx.lineTo(18, 12 + armWave);
    ctx.stroke();
    ctx.strokeStyle = '#FFE4D1'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-10, 6); ctx.lineTo(-18, 12 - armWave);
    ctx.moveTo(10, 6); ctx.lineTo(18, 12 + armWave);
    ctx.stroke();

    // Outfit / Dress (6 distinct storybook designs!)
    const dressColor = s.sleeping ? '#E6E0FF' : outfit.color;
    ctx.fillStyle = dressColor;
    ctx.beginPath();
    ctx.moveTo(-11.5, 1.5);
    ctx.lineTo(11.5, 1.5);
    ctx.quadraticCurveTo(16, 12, 16.5, 20);
    ctx.quadraticCurveTo(0, 22.5, -16.5, 20);
    ctx.quadraticCurveTo(-16, 12, -11.5, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.25; ctx.stroke();

    // Outfit trim & special pattern details
    const wc = s.wear_clothes || 0;
    if (!s.sleeping) {
      rrect(ctx, -14, 15.5, 28, 3.2, 1.5, outfit.trim);
      if (wc === 0) {
        // 吊带裙 buttons
        circle(ctx, -4.5, 6.5, 1.3, '#FFF5B8');
        circle(ctx, 4.5, 6.5, 1.3, '#FFF5B8');
      } else if (wc === 2) {
        // 星空裙 tiny stars
        drawSparkle(ctx, -6, 9, 2.5, '#FFE27A');
        drawSparkle(ctx, 6, 11, 2.8, '#FFE27A');
        drawSparkle(ctx, 0, 14, 2, '#FFF');
      } else if (wc === 3) {
        // 运动服 sporty stripe
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-10, 9, 20, 2.2);
      } else if (wc === 4) {
        // 毛衣 cozy collar
        ellipse(ctx, 0, 3.5, 8, 2.8, '#FFF5DA');
      } else if (wc === 5) {
        // 小礼服 bow
        drawHeart(ctx, 0, 7, 3.2, '#FFE9A8');
      }
    } else {
      // Cozy sleeping blanket!
      rrect(ctx, -28, 4, 56, 22, 11, '#FFD1E0', '#D97399', 1.5);
      drawHeart(ctx, 0, 15.5, 5.5, '#FFFDF8');
      rrect(ctx, -26, 4.5, 52, 5.5, 4, '#FFEBF2');
    }

    // Rounded Head with warm skin gradient
    const hg = ctx.createRadialGradient(-4, -14, 3, 0, -10, 19);
    hg.addColorStop(0, '#FFF0E4');
    hg.addColorStop(1, '#FFD9C2');
    circle(ctx, 0, -10, 17.5, hg, OUT, 1.35);

    // Hair bangs with silky highlight arc
    ctx.fillStyle = '#5C3A2B';
    ctx.beginPath();
    ctx.arc(0, -12, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-17.8, -12);
    ctx.quadraticCurveTo(-12, -4, -6.5, -11);
    ctx.quadraticCurveTo(-2, -4.5, 2.5, -11);
    ctx.quadraticCurveTo(8, -4.5, 13, -11);
    ctx.quadraticCurveTo(16, -7, 17.8, -12);
    ctx.closePath();
    ctx.fill();
    // Soft hair gloss highlight
    ctx.strokeStyle = 'rgba(255, 228, 200, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -12, 13.5, Math.PI * 1.2, Math.PI * 1.48);
    ctx.stroke();

    // Rosy cheeks + tiny gloss dot
    ellipse(ctx, -10.5, -5.2, 3.8, 2.4, 'rgba(255, 120, 155, 0.55)');
    ellipse(ctx, 10.5, -5.2, 3.8, 2.4, 'rgba(255, 120, 155, 0.55)');
    circle(ctx, -11.5, -5.8, 0.7, 'rgba(255,255,255,0.65)');
    circle(ctx, 9.5, -5.8, 0.7, 'rgba(255,255,255,0.65)');

    // Big watery multi-highlight eyes!
    if (blink) {
      ctx.strokeStyle = '#3B2820'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9.5, -8.5); ctx.quadraticCurveTo(-6.2, -12, -2.9, -8.5);
      ctx.moveTo(2.9, -8.5); ctx.quadraticCurveTo(6.2, -12, 9.5, -8.5);
      ctx.stroke();
    } else {
      [-6.2, 6.2].forEach(function (ex) {
        ellipse(ctx, ex, -9, 3.4, 3.8, '#3D261C');
        circle(ctx, ex, -8.2, 2.1, '#6B422E');
        circle(ctx, ex - 1.1, -10.5, 1.35, '#FFFFFF');
        circle(ctx, ex + 1.2, -7.8, 0.65, '#FFFFFF');
      });
    }

    // Expressive Mouth
    if (st.action === 'eat') {
      ellipse(ctx, 0, -2.8, 3.4, 2.8 + Math.sin(f * 0.4) * 0.9, '#E85D75', OUT, 0.8);
    } else if ((st.pet_jump_y || 0) > 4) {
      ellipse(ctx, 0, -2.8, 2.6, 3.2, '#FF7BA3', OUT, 0.8);
    } else if (s.sleeping) {
      ellipse(ctx, 0, -2.5, 1.8, 1.4, '#F5A5B8');
    } else if (s.mood < 40) {
      ctx.strokeStyle = '#8C4356'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, 0.5, 3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      ctx.strokeStyle = '#A84E68'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -4.4, 3.6, 0.18, Math.PI - 0.18); ctx.stroke();
    }

    // Head Accessories (1=crown, 2=cap, 3=bow, 4=shades)
    const acc = s.acc_equipped || 0;
    if (acc === 1 || evo === 3) {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(-8.5, -24); ctx.lineTo(-10, -33); ctx.lineTo(-3.5, -28);
      ctx.lineTo(0, -35); ctx.lineTo(3.5, -28); ctx.lineTo(10, -33); ctx.lineTo(8.5, -24);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#B87A14'; ctx.lineWidth = 1; ctx.stroke();
      circle(ctx, 0, -27, 1.6, '#FF6B9A');
    } else if (acc === 2) {
      rrect(ctx, -14.5, -28, 29, 9.5, 5, '#4A9EE8', '#2563A8', 1.1);
      rrect(ctx, -2, -21, 20, 3.6, 1.8, '#3B82C4', '#2563A8', 0.8);
    } else if (acc === 3) {
      ellipse(ctx, -5.5, -26.5, 5.2, 3.8, '#FF6B9A', '#D64572', 0.9);
      ellipse(ctx, 5.5, -26.5, 5.2, 3.8, '#FF6B9A', '#D64572', 0.9);
      circle(ctx, 0, -26.5, 2.5, '#FFE066', '#B87A14', 0.7);
    } else if (acc === 4) {
      rrect(ctx, -11.5, -12.5, 9.8, 6.8, 2.6, '#28253A', '#12101C', 0.9);
      rrect(ctx, 1.7, -12.5, 9.8, 6.8, 2.6, '#28253A', '#12101C', 0.9);
      ctx.fillStyle = '#28253A'; ctx.fillRect(-1.8, -10.5, 3.6, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-9.5, -11, 3.5, 1.2); ctx.fillRect(3.7, -11, 3.5, 1.2);
    }

    ctx.restore();

    // Eating food with progressive bite marks & steam!
    if (st.action === 'eat' && st.action_timer > 0) {
      const bite = Math.floor((1 - st.action_timer / st.action_max) * 3);
      const ico = st.eat_food === 0 ? '🥭' : (st.eat_food === 1 ? '🍫' : '🍦');
      ctx.font = (20 - bite * 4) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ico, x + 22, y - 4);
    }

    // Active Prop animations (0..7)
    if (st.prop_anim_timer > 0) {
      const pid = st.prop_anim_id || 0;
      const icons = ['🫧', '🪄', '✈️', '🎡', '🎵', '🥁', '🌟', '📒'];
      const ang = f * 0.12;
      const px = pid === 2 ? (x - 40 + (150 - st.prop_anim_timer) * 0.8) : (x + Math.cos(ang) * 28);
      const py = pid === 2 ? (y - 30 + Math.sin(ang) * 8) : (y - 22 + Math.sin(ang * 1.6) * 8);
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(icons[pid % 8], px, py);
    }
  }

  function drawVisitor(ctx, who, x, y, f) {
    const shirt = who === 1 ? '#5D9CE6' : '#F48FB1';
    ctx.save();
    ctx.translate(x, y + Math.sin(f * 0.08) * 1.2);
    ellipse(ctx, 0, 26, 13, 4.2, 'rgba(62,40,28,0.16)');
    rrect(ctx, -10.5, 0, 21, 24, 6, shirt, OUT, 1.2);
    if (who === 2) circle(ctx, 0, -10, 13.5, '#5C3A2B', OUT, 1);
    circle(ctx, 0, -10, 12, '#FFE4D1', OUT, 1.2);
    ctx.fillStyle = who === 1 ? '#3A2C27' : '#593A2B';
    ctx.beginPath(); ctx.arc(0, -13, 12.2, Math.PI, Math.PI * 2); ctx.fill();
    ellipse(ctx, -5, -7, 2.2, 1.4, 'rgba(255,120,150,0.45)');
    ellipse(ctx, 5, -7, 2.2, 1.4, 'rgba(255,120,150,0.45)');
    circle(ctx, -4, -10, 1.6, '#3B2820');
    circle(ctx, 4, -10, 1.6, '#3B2820');
    ctx.strokeStyle = '#9E554A'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, -6.5, 2.8, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
    drawPill(ctx, x, y - 40, who === 1 ? '爸爸 Seaven' : '妈妈 公主', '#FFFDF8', shirt, '#4E2E1E');
  }

  function drawParticles(ctx, parts) {
    parts.forEach(function (p) {
      if (p.kind === 'heart') drawHeart(ctx, p.x, p.y, 4.6, p.color || '#FF7BA3');
      else if (p.kind === 'star') drawSparkle(ctx, p.x, p.y, 5, p.color || '#FFD166');
      else if (p.kind === 'bubble') circle(ctx, p.x, p.y, p.r || 5.2, 'rgba(205,244,255,0.68)', '#FFFFFF', 1);
      else if (p.kind === 'steam') {
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 1.3);
        ctx.stroke();
      } else if (p.kind === 'zzz') {
        ctx.fillStyle = '#6C63FF';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.fillText('Z', p.x, p.y);
      } else if (p.kind === 'note') {
        ctx.fillStyle = '#E55A88';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('♪', p.x, p.y);
      } else {
        circle(ctx, p.x, p.y, 2.8, p.color || '#FFE066');
      }
    });
  }

  function drawCandleScene(ctx, st) {
    const f = st.frame;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1D2248');
    bg.addColorStop(1, '#3D356A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 22; i++) {
      const tw = 0.55 + Math.sin(f * 0.08 + i) * 0.45;
      ctx.globalAlpha = tw;
      if (i % 3 === 0) drawSparkle(ctx, (i * 41 + 12) % W, (i * 23 + 8) % 92, 3.5, '#FFF3B0');
      else circle(ctx, (i * 37 + 6) % W, (i * 19 + 14) % 98, 1.4, '#FFFFFF');
    }
    ctx.globalAlpha = 1;

    // Warm candlelight glow
    if (st.candle_stage < 3) {
      const glowR = st.candle_stage === 2 ? 48 : 82;
      const cg = ctx.createRadialGradient(128, 66, 6, 128, 66, glowR);
      cg.addColorStop(0, 'rgba(255, 224, 130, 0.58)');
      cg.addColorStop(1, 'rgba(255, 180, 90, 0)');
      circle(ctx, 128, 66, glowR, cg);
    }

    // Layered strawberry frosted cake
    ellipse(ctx, 128, 166, 56, 8, 'rgba(0,0,0,0.28)');
    rrect(ctx, 84, 126, 88, 36, 9, '#FFF0F5', '#E582A5', 1.4);
    rrect(ctx, 84, 126, 88, 12, 6, '#FFBFD4');
    rrect(ctx, 94, 110, 68, 20, 7, '#FFE699', '#D99B1C', 1.2);
    circle(ctx, 102, 110, 3.2, '#FF5C77');
    circle(ctx, 154, 110, 3.2, '#FF5C77');

    // Candle body
    rrect(ctx, 123, 72, 10, 40, 3, '#FF6B9A', '#D94B7A', 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(123, 82); ctx.lineTo(133, 76); ctx.moveTo(123, 98); ctx.lineTo(133, 92); ctx.stroke();

    if (st.candle_stage < 3) {
      const sway = Math.sin(f * 0.35) * (st.candle_stage === 1 ? 4.5 : (st.candle_stage === 2 ? 7 : 2));
      const scale = st.candle_stage === 2 ? 0.65 : 1;
      ctx.save();
      ctx.translate(128 + sway, 64);
      ctx.scale(scale, scale);
      ellipse(ctx, 0, 0, 7.5, 13, '#FF9F1C');
      ellipse(ctx, 0, 3, 3.8, 7.5, '#FFF3B0');
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(235,235,248,0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(128, 70);
      ctx.quadraticCurveTo(120 + Math.sin(f * 0.1) * 6, 50, 134, 28);
      ctx.stroke();
    }
    const label = st.candle_stage < 3 ? '许愿吹蜡烛 (' + st.candle_stage + '/3)' : '愿望一定实现! ✨';
    drawPill(ctx, 128, 12, label, '#FFFDF8', '#FFD166', '#4E2E1E');
  }

  function drawSlideGame(ctx, st) {
    // Completely independent joyful rainbow slide mini-game scene!
    const sg = st.slide || { phase: 'climb', climb: 0, lane: 1, score: 0, combo: 0, time: 1500, items: [] };
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#72C2F5');
    sky.addColorStop(0.55, '#C9ECFF');
    sky.addColorStop(1, '#FFF3D9');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // Warm sun & fluffy clouds
    circle(ctx, 224, 30, 16, '#FFE066', '#F4B942', 1);
    circle(ctx, 42, 34, 11, 'rgba(255,255,255,0.9)');
    circle(ctx, 56, 30, 14, 'rgba(255,255,255,0.95)');
    circle(ctx, 70, 34, 10, 'rgba(255,255,255,0.9)');

    if (sg.phase === 'climb') {
      // Grass base & tall colorful ladder to slide platform
      ctx.fillStyle = '#88D494';
      ctx.fillRect(0, 160, W, 32);
      // Slide platform top
      rrect(ctx, 90, 42, 116, 12, 4, '#FFD166', OUT, 1.4);
      // Slide chute preview on right
      ctx.beginPath();
      ctx.moveTo(192, 54); ctx.lineTo(240, 160); ctx.lineTo(214, 160); ctx.lineTo(166, 54);
      ctx.closePath();
      ctx.fillStyle = '#FF8FB8'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
      // Ladder rails & rungs
      rrect(ctx, 108, 52, 6, 112, 3, '#E09F3E', OUT, 1.1);
      rrect(ctx, 142, 52, 6, 112, 3, '#E09F3E', OUT, 1.1);
      for (let i = 0; i < 6; i++) {
        rrect(ctx, 112, 64 + i * 16, 32, 5, 2, ['#FF8FA3', '#FFD166', '#72C2F0', '#80ED99'][i % 4], OUT, 0.8);
      }
      // HaHa climbing up!
      const hy = 140 - (sg.climb / 100) * 92;
      ctx.save();
      ctx.translate(128, hy);
      ctx.scale(0.8, 0.8);
      const svJ = st.pet_jump_y; st.pet_jump_y = 0;
      drawHaHa(ctx, st, 0, 0);
      st.pet_jump_y = svJ;
      ctx.restore();
      drawPill(ctx, 128, 12, '🪜 快快爬上滑梯顶 (' + Math.round(sg.climb) + '%)', '#FFFDF8', '#E09F3E', '#4E2E1E');
    } else {
      // 3-lane glossy pastel slide perspective chute
      ctx.beginPath();
      ctx.moveTo(56, 0); ctx.lineTo(200, 0);
      ctx.lineTo(234, H); ctx.lineTo(22, H);
      ctx.closePath();
      const chG = ctx.createLinearGradient(0, 0, 0, H);
      chG.addColorStop(0, '#FFB5CF');
      chG.addColorStop(0.5, '#FFE0EC');
      chG.addColorStop(1, '#FFD1E4');
      ctx.fillStyle = chG; ctx.fill();
      ctx.strokeStyle = '#E56B98'; ctx.lineWidth = 3; ctx.stroke();

      // Animated scrolling speed lines along lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      const off = (st.frame * 5) % 24;
      for (let d = 0; d < 2; d++) {
        const tx = d === 0 ? 104 : 152;
        const bx = d === 0 ? 92 : 164;
        ctx.beginPath();
        for (let t = -24 + off; t < H; t += 24) {
          const p0 = t / H, p1 = Math.min(1, (t + 12) / H);
          ctx.moveTo(tx + (bx - tx) * p0, t);
          ctx.lineTo(tx + (bx - tx) * p1, t + 12);
        }
        ctx.stroke();
      }

      // Falling stars / coins / flowers / cones
      const laneX = [74, 128, 182];
      sg.items.forEach(function (it) {
        const x = laneX[it.lane];
        ctx.font = it.kind === 'obs' ? '20px sans-serif' : '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const glyph = it.kind === 'star' ? '⭐' : (it.kind === 'coin' ? '🪙' : (it.kind === 'flower' ? '🌸' : '🚧'));
        ctx.fillText(glyph, x, it.y);
      });

      // HaHa gliding down in active lane!
      const hx = laneX[sg.lane || 1];
      ctx.save();
      ctx.translate(hx, 146);
      ctx.scale(0.86, 0.86);
      const svJ = st.pet_jump_y; st.pet_jump_y = 0;
      drawHaHa(ctx, st, 0, 0);
      st.pet_jump_y = svJ;
      ctx.restore();

      const comboTxt = sg.combo > 1 ? (' · 连击×' + sg.combo) : '';
      drawPill(ctx, 128, 8, '🛝 滑滑梯 · ' + sg.score + '分' + comboTxt + ' · ' + Math.ceil(sg.time / 60) + 's', '#FFFDF8', '#E582A5', '#4E2E1E');
    }
  }

  function drawSeesawGame(ctx, st) {
    // Completely independent sunny park seesaw rhythm mini-game scene!
    const ss = st.seesaw || { angle: 0, target: 0, beat: 128, dir: 3, score: 0, combo: 0, time: 1500, feedback: '' };
    const sky = ctx.createLinearGradient(0, 0, 0, 124);
    sky.addColorStop(0, '#8AD4FF'); sky.addColorStop(1, '#E6F7FF');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 124);
    circle(ctx, 218, 28, 14, '#FFE066');
    circle(ctx, 48, 30, 12, 'rgba(255,255,255,0.92)');
    circle(ctx, 64, 27, 14, 'rgba(255,255,255,0.95)');
    // Rolling grass meadow
    ellipse(ctx, 64, 128, 92, 24, '#8DD896');
    ellipse(ctx, 198, 128, 92, 24, '#7BCB85');
    ctx.fillStyle = '#9BE5A3';
    ctx.fillRect(0, 122, W, 70);

    // Fulcrum triangle
    ctx.fillStyle = '#E06D53';
    ctx.beginPath(); ctx.moveTo(116, 134); ctx.lineTo(140, 134); ctx.lineTo(128, 114); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();

    // Pivoting seesaw plank with HaHa (left) & Ruirui (right)!
    ctx.save();
    ctx.translate(128, 114);
    ctx.rotate(ss.angle || 0);
    rrect(ctx, -84, -5, 168, 10, 5, '#FFD166', OUT, 1.5);
    rrect(ctx, -78, -11, 22, 6, 3, '#FF7BA3', OUT, 1);
    rrect(ctx, 56, -11, 22, 6, 3, '#72C2F0', OUT, 1);

    // HaHa (left seat, unified drawHaHa!)
    ctx.save();
    ctx.translate(-66, -24);
    ctx.scale(0.68, 0.68);
    const svJ = st.pet_jump_y; st.pet_jump_y = 0;
    drawHaHa(ctx, st, 0, 0);
    st.pet_jump_y = svJ;
    ctx.restore();

    // Friend 瑞瑞 (right seat)
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐰', 66, -24);
    ctx.restore();

    drawPill(ctx, 64, 138, '哈哈', '#FFF0F5', '#E582A5', '#4E2E1E');
    drawPill(ctx, 192, 138, '瑞瑞', '#EEF7FF', '#5DA5DE', '#4E2E1E');

    // Rhythm / balance timing bar
    rrect(ctx, 30, 160, 196, 16, 8, '#FFFFFF', OUT, 1.4);
    // Green GOOD zone
    rrect(ctx, 92, 161.5, 72, 13, 6, '#A7F3D0');
    // Gold PERFECT zone
    rrect(ctx, 114, 161.5, 28, 13, 6, '#FDE047');
    // Moving beat cursor
    circle(ctx, ss.beat, 168, 8.5, '#FF5C8D', '#FFFFFF', 1.8);

    const comboTxt = ss.combo > 1 ? (' · ×' + ss.combo) : '';
    drawPill(ctx, 128, 8, '⚖️ 跷跷板 · ' + ss.score + '分' + comboTxt + ' · ' + Math.ceil(ss.time / 60) + 's', '#FFFDF8', '#E09F3E', '#4E2E1E');
    if (ss.feedback) {
      drawPill(ctx, 128, 34, ss.feedback, '#FFFDF8', '#FF94B6', '#4E2E1E');
    }
  }

  function drawScooterGame(ctx, st) {
    const sky = ctx.createLinearGradient(0, 0, 0, 136);
    sky.addColorStop(0, '#7AC8FA'); sky.addColorStop(1, '#DFF5FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 136);
    const cOff = (st.frame * 0.4) % 280;
    circle(ctx, 260 - cOff, 32, 12, '#FFF'); circle(ctx, 274 - cOff, 29, 14, '#FFF');
    ctx.fillStyle = '#9BE5A3';
    ctx.fillRect(0, 134, W, 58);
    ctx.fillStyle = '#E8E3DC';
    ctx.fillRect(0, 150, W, 26);
    const sc = st.scooter;
    sc.obs.forEach(function (o) {
      rrect(ctx, o.x, 140, 16, 18, 4, '#E76F51', OUT, 1.1);
    });
    sc.coins.forEach(function (c) {
      if (!c.taken) circle(ctx, c.x, c.y, 6, '#FFD166', '#B07D18', 1.1);
    });
    rrect(ctx, 40, 152 - sc.y, 28, 5, 2.5, '#FF6B9A', OUT, 1);
    circle(ctx, 46, 158 - sc.y, 3.5, '#333', '#FFF', 0.6);
    circle(ctx, 63, 158 - sc.y, 3.5, '#333', '#FFF', 0.6);
    drawHaHa(ctx, st, 54, 126 - sc.y);
    drawPill(ctx, 128, 8, '滑板车 · 分数 ' + sc.score + ' · 剩余 ' + Math.ceil(sc.time / 60) + 's', '#FFFDF8', '#5DA5DE', '#4E2E1E');
  }

  function drawCatchGame(ctx, st) {
    const cg = st.catchGame;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF2F7'); bg.addColorStop(1, '#FFE4EE');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#A8DFC6'; ctx.fillRect(0, 162, W, 30);
    cg.items.forEach(function (it) {
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.kind === 0 ? '🥭' : (it.kind === 1 ? '🍫' : '🍦'), it.x, it.y);
    });
    drawHaHa(ctx, st, cg.x, 138);
    drawPill(ctx, 128, 8, '接零食 · 分数 ' + cg.score + ' · ' + Math.ceil(cg.time / 60) + 's', '#FFFDF8', '#E582A5', '#4E2E1E');
  }

  function drawKindergarten(ctx, st) {
    // Dedicated classroom scene ONLY (no dice elements!)
    const wg = ctx.createLinearGradient(0, 0, 0, 126);
    wg.addColorStop(0, '#FFF8E3');
    wg.addColorStop(1, '#FCEEC7');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, 126);
    // Green classroom chalkboard on wall
    rrect(ctx, 56, 30, 144, 52, 6, '#3D6E57', '#B57F52', 3);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 9.5px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('向日葵幼儿园 🌻 开心每一天', 128, 52);
    ctx.strokeStyle = 'rgba(255,244,180,0.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(76, 66); ctx.quadraticCurveTo(128, 58, 180, 66); ctx.stroke();
    // Cute bunting banner across top
    const bCols = ['#FF8FA3', '#FFD166', '#72C2F0', '#80ED99'];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = bCols[i % 4];
      ctx.beginPath();
      ctx.moveTo(i * 32, 0); ctx.lineTo(i * 32 + 16, 16); ctx.lineTo(i * 32 + 32, 0);
      ctx.closePath(); ctx.fill();
    }
    // Warm wooden floor & block corner rug
    ctx.fillStyle = '#E0B892';
    ctx.fillRect(0, 126, W, 66);
    ellipse(ctx, 128, 152, 92, 22, 'rgba(255,244,214,0.68)', '#E6B88A', 1.4);
    // Decorative wooden blocks corner (left)
    rrect(ctx, 10, 144, 14, 14, 2.5, '#FF8FA3', OUT, 1);
    rrect(ctx, 22, 148, 14, 12, 2.5, '#FFD166', OUT, 1);
    rrect(ctx, 14, 132, 12, 12, 2.5, '#72C2F0', OUT, 1);
    drawPill(ctx, 128, 8, '向日葵幼儿园 · 得分 ' + st.kinder_score, '#FFFDF8', '#E09F3E', '#4E2E1E');

    const ch = window.HAHA_DATA.KINDER_CHARS;
    ch.forEach(function (c, i) {
      const cx = 42 + i * 56;
      const bounce = st.kinder_act > 0 ? Math.abs(Math.sin(st.frame * 0.14 + i)) * 6 : 0;
      if (i === 0) {
        // Unified storybook HaHa model with real-time outfit, shoes, bag & accessories!
        ctx.save();
        ctx.translate(cx, 112 - bounce);
        ctx.scale(0.68, 0.68);
        const savedJump = st.pet_jump_y;
        const savedSleep = st.save.sleeping;
        st.pet_jump_y = 0;
        st.save.sleeping = false;
        drawHaHa(ctx, st, 0, 0);
        st.pet_jump_y = savedJump;
        st.save.sleeping = savedSleep;
        ctx.restore();
      } else {
        ellipse(ctx, cx, 130, 14, 4, 'rgba(62,40,28,0.14)');
        ctx.font = '25px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(c.ico, cx, 120 - bounce);
      }
      drawPill(ctx, cx, 134, c.name, '#FFFDF8', c.color, '#4E2E1E');
    });

    if (st.kinder_act === 1) {
      for (let i = 0; i < st.kinder_tower_h; i++) {
        rrect(ctx, 98, 174 - i * 10, 24, 9, 2.5, ['#FF8FA3', '#FFD166', '#72C2F0'][i % 3], OUT, 0.9);
      }
      rrect(ctx, st.kinder_block_x - 12, 46, 24, 10, 2.5, '#FF6B9A', OUT, 1);
      ctx.fillStyle = 'rgba(229,90,136,0.28)';
      ctx.fillRect(108, 42, 4, 132);
    } else if (st.kinder_act === 2 || st.kinder_act === 3) {
      rrect(ctx, 40, 162, 176, 13, 6.5, '#FFF', '#D98FA8', 1.2);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(114, 162, 28, 13);
      circle(ctx, st.kinder_beat_x, 168.5, 7.5, '#FF6B9A', '#FFF', 1.4);
    }
  }

  function drawRpsStage(ctx, st) {
    // Completely independent warm board-game stage for RPS ONLY (zero kindergarten or dice!)
    const bg = ctx.createRadialGradient(128, 92, 16, 128, 96, 175);
    bg.addColorStop(0, '#FFF1E6');
    bg.addColorStop(0.55, '#FFD6E0');
    bg.addColorStop(1, '#F5A8C0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative stage spotlight rays & frame
    rrect(ctx, 10, 10, W - 20, H - 20, 18, null, '#FFFFFF', 3);
    ctx.save();
    ctx.setLineDash([6, 4]);
    rrect(ctx, 18, 18, W - 36, H - 36, 13, null, 'rgba(255,255,255,0.72)', 1.5);
    ctx.restore();
    drawSparkle(ctx, 36, 36, 6, '#FFF7CC');
    drawSparkle(ctx, W - 36, 36, 6, '#FFF7CC');
    drawSparkle(ctx, 42, H - 34, 4.5, '#FFFFFF');
    drawSparkle(ctx, W - 42, H - 34, 4.5, '#FFFFFF');

    drawPill(ctx, 128, 18, '✊ 欢乐猜拳大擂台', '#FFFDF8', '#E582A5', '#4E2E1E');

    const r = st.rps || { p: -1, c: -1, anim: 0, msg: '' };
    const icos = ['✊', '✌️', '🖐️'];
    const names = ['石头', '剪刀', '布'];
    const shaking = r.anim > 0;
    const shakeY = shaking ? Math.abs(Math.sin(st.frame * 0.55)) * 12 : Math.sin(st.frame * 0.08) * 2;
    const pIdx = shaking ? 0 : (r.p >= 0 ? r.p : 0);
    const cIdx = shaking ? 0 : (r.c >= 0 ? r.c : 2);

    // Player podium (left)
    ellipse(ctx, 76, 138, 30, 8, 'rgba(130,58,86,0.18)');
    circle(ctx, 76, 98 - shakeY, 31, '#FFFFFF', '#FF7BA3', 3);
    circle(ctx, 76, 98 - shakeY, 26, '#FFF2F7');
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icos[pIdx], 76, 99 - shakeY);
    drawPill(ctx, 76, 142, '你：' + (r.p >= 0 && !shaking ? names[r.p] : '准备中'), '#FFFDF8', '#FF7BA3', '#4E2E1E');

    // VS Emblem (center)
    circle(ctx, 128, 98, 15, '#FFD166', '#B87A14', 2);
    ctx.fillStyle = '#4E2E1E';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.fillText('VS', 128, 99);

    // Opponent podium (right)
    ellipse(ctx, 180, 138, 30, 8, 'rgba(58,96,130,0.18)');
    circle(ctx, 180, 98 - shakeY, 31, '#FFFFFF', '#5DA5DE', 3);
    circle(ctx, 180, 98 - shakeY, 26, '#EEF7FF');
    ctx.font = '32px sans-serif';
    ctx.fillText(icos[cIdx], 180, 99 - shakeY);
    drawPill(ctx, 180, 142, '对手：' + (r.c >= 0 && !shaking ? names[r.c] : '？'), '#FFFDF8', '#5DA5DE', '#4E2E1E');
  }

  function drawDieFace(ctx, cx, cy, size, val, fill, rim, glow) {
    const hs = size / 2;
    if (glow) {
      const gg = ctx.createRadialGradient(cx, cy, size * 0.25, cx, cy, size * 0.9);
      gg.addColorStop(0, 'rgba(255, 224, 102, 0.72)');
      gg.addColorStop(1, 'rgba(255, 224, 102, 0)');
      circle(ctx, cx, cy, size * 0.9, gg);
    }
    // Soft shadow under die
    ellipse(ctx, cx, cy + hs + 6, hs * 0.9, 5, 'rgba(22, 48, 36, 0.28)');
    // Rounded 3D body
    rrect(ctx, cx - hs, cy - hs + 2, size, size, 10, rim, OUT, 1.4);
    rrect(ctx, cx - hs, cy - hs - 1, size, size, 10, fill, OUT, 1.4);
    // Top glossy highlight
    rrect(ctx, cx - hs + 4, cy - hs + 2, size - 8, 7, 3.5, 'rgba(255,255,255,0.58)');
    // Pips map
    const o = size * 0.26;
    const pipMap = {
      1: [[0, 0]],
      2: [[-o, -o], [o, o]],
      3: [[-o, -o], [0, 0], [o, o]],
      4: [[-o, -o], [o, -o], [-o, o], [o, o]],
      5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
      6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]]
    };
    const pts = pipMap[val] || pipMap[1];
    const pipColor = (val === 1 || val === 4) ? '#E5486D' : '#3B2820';
    pts.forEach(function (pt) {
      circle(ctx, cx + pt[0], cy + pt[1] - 1, val === 1 ? 5.2 : 3.6, pipColor);
    });
  }

  function drawDiceTable(ctx, st) {
    // Completely independent warm felt game table (ZERO kindergarten elements!)
    const bg = ctx.createRadialGradient(128, 92, 16, 128, 96, 168);
    bg.addColorStop(0, '#4E9E7A');
    bg.addColorStop(1, '#2D6B51');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Rounded warm wooden table edge
    rrect(ctx, 8, 8, W - 16, H - 16, 18, null, '#C99668', 5);
    // Stitched inner cream line
    ctx.save();
    ctx.setLineDash([5, 4]);
    rrect(ctx, 17, 17, W - 34, H - 34, 13, null, 'rgba(255, 248, 225, 0.55)', 1.4);
    ctx.restore();

    // Subtle sparkle corner accents
    drawSparkle(ctx, 32, 32, 5, 'rgba(255,243,176,0.65)');
    drawSparkle(ctx, W - 32, 32, 5, 'rgba(255,243,176,0.65)');
    drawSparkle(ctx, 32, H - 30, 4.5, 'rgba(255,243,176,0.55)');
    drawSparkle(ctx, W - 32, H - 30, 4.5, 'rgba(255,243,176,0.55)');

    drawPill(ctx, 128, 18, '🎲 幸运摇骰子桌面', '#FFFDF8', '#E0A82E', '#4E2E1E');

    const d = st.dice || { p: 6, c: 3, anim: 0, msg: '' };
    const rolling = d.anim > 0;
    const pVal = rolling ? (1 + ((Math.floor(st.frame / 3) + 2) % 6)) : (d.p || 6);
    const cVal = rolling ? (1 + ((Math.floor(st.frame / 3) + 5) % 6)) : (d.c || 3);
    const pBounce = rolling ? Math.abs(Math.sin(st.frame * 0.45)) * 18 : 0;
    const cBounce = rolling ? Math.abs(Math.sin(st.frame * 0.42 + 1)) * 18 : 0;
    const pRot = rolling ? Math.sin(st.frame * 0.5) * 0.35 : -0.04;
    const cRot = rolling ? Math.cos(st.frame * 0.48) * 0.35 : 0.04;

    const pWin = !rolling && d.p > d.c;
    const cWin = !rolling && d.c > d.p;

    // Player die (left)
    ctx.save();
    ctx.translate(82, 98 - pBounce);
    ctx.rotate(pRot);
    drawDieFace(ctx, 0, 0, 48, pVal, '#FFF6F8', '#F2CBD8', pWin);
    ctx.restore();
    drawPill(ctx, 82, 144, '你：' + (d.p ? pVal + ' 点' : '?'), '#FFF0F5', '#E582A5', '#4E2E1E');

    // VS badge center
    circle(ctx, 128, 98, 14, '#FFD166', '#B87A14', 1.6);
    ctx.fillStyle = '#4E2E1E';
    ctx.font = 'bold 10px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VS', 128, 98.5);

    // CPU die (right)
    ctx.save();
    ctx.translate(174, 98 - cBounce);
    ctx.rotate(cRot);
    drawDieFace(ctx, 0, 0, 48, cVal, '#F0F7FF', '#BFD9F5', cWin);
    ctx.restore();
    drawPill(ctx, 174, 144, '对手：' + (d.c ? cVal + ' 点' : '?'), '#EAF5FF', '#5DA5DE', '#4E2E1E');


  }

  function drawGachaOverlay(ctx, st) {
    ctx.fillStyle = 'rgba(255, 242, 248, 0.97)';
    ctx.fillRect(0, 0, W, H);
    rrect(ctx, 78, 26, 100, 118, 16, '#FF9EBB', '#C94F7C', 2);
    circle(ctx, 128, 72, 36, 'rgba(255,255,255,0.75)', '#FFF', 2);
    const cols = ['#FFD166', '#72C2F0', '#9BF6FF', '#FFADAD', '#CAFFBF'];
    for (let i = 0; i < 6; i++) {
      const shake = st.gacha_anim > 0 ? Math.sin(st.frame * 0.6 + i) * 4 : 0;
      circle(ctx, 108 + (i % 3) * 20 + shake, 64 + Math.floor(i / 3) * 18, 9.5, cols[i % cols.length], '#FFF', 1.3);
    }
    if (st.gacha_stage >= 3) {
      drawSparkle(ctx, 128, 126, 18, '#FFD166');
      drawPill(ctx, 128, 156, '恭喜获得：' + (st.gacha_last_name || '神秘礼物'), '#FFFDF8', '#E0A82E', '#4E2E1E');
    } else {
      drawPill(ctx, 128, 156, '扭蛋机开蛋中...', '#FFFDF8', '#E582A5', '#4E2E1E');
    }
  }

  function drawPolaroidPreview(ctx, st) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FBF1EC'); bg.addColorStop(1, '#F1E1D9');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Soft Polaroid shadow & card
    rrect(ctx, 48, 14, 162, 168, 8, 'rgba(78,46,30,0.16)');
    rrect(ctx, 46, 10, 164, 170, 8, '#FFFFFF', '#E5D2C8', 1.4);
    // Pastel tape sticker at top
    rrect(ctx, 106, 4, 44, 12, 2, 'rgba(255, 190, 210, 0.78)');
    rrect(ctx, 58, 22, 140, 114, 4, '#FFF5EE', '#F0D5C8', 0.8);

    const idx = st.album_preview;
    if (idx === 5) {
      drawDoodleFrame(ctx, 104, 62, st.save, false);
    } else if (idx === 6) {
      rrect(ctx, 58, 22, 140, 114, 4, '#1F2041');
      rrect(ctx, 123, 62, 10, 42, 3, '#FF6B9A');
      ellipse(ctx, 128, 54, 6.5, 10, '#FFD166');
      drawSparkle(ctx, 84, 42, 5, '#FFF3B0');
      drawSparkle(ctx, 172, 46, 4, '#FFF3B0');
      drawPill(ctx, 128, 106, '2027 元旦快乐', '#FFFDF8', '#FFD166', '#4E2E1E');
    } else if (idx === 2) {
      drawVisitor(ctx, 1, 90, 96, st.frame);
      drawVisitor(ctx, 2, 166, 96, st.frame);
      drawHaHa(ctx, st, 128, 98);
    } else {
      const item = window.HAHA_DATA.ALBUM_ITEMS[idx] || { name: '纪念', ico: '📸' };
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.ico, 128, 94);
    }
    ctx.fillStyle = '#4E2E1E';
    ctx.font = 'bold 12px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((window.HAHA_DATA.ALBUM_ITEMS[idx] || {}).name || '', 128, 158);
  }

  function render(canvas, st) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (st.ui_mode === 'title') {
      if (coverLoaded) {
        ctx.drawImage(coverImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#FFE8EF';
        ctx.fillRect(0, 0, W, H);
      }
      drawSparkle(ctx, 28 + Math.sin(st.frame * 0.06) * 4, 28, 8, '#FFE066');
      drawSparkle(ctx, 228 - Math.sin(st.frame * 0.06) * 4, 36, 7, '#FFFFFF');
      drawPill(ctx, 128, 164, '轻点下方开始陪伴哈哈 ✨', 'rgba(255,252,248,0.95)', '#E582A5', '#4E2E1E');
      ctx.restore();
      return;
    }

    if (st.ui_mode === 'bye') {
      const f = st.frame;
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1D2248');
      bg.addColorStop(0.55, '#343065');
      bg.addColorStop(1, '#58447C');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // Soft moon & twinkling starfield
      drawCrescentMoon(ctx, 40, 34, 12, '#FFF4B8', '#252855');
      for (let i = 0; i < 22; i++) {
        const sx = (i * 37 + 14) % W;
        const sy = (i * 23 + 8 + f * 0.12) % 150;
        const tw = 0.55 + Math.sin(f * 0.08 + i) * 0.45;
        ctx.globalAlpha = tw;
        if (i % 4 === 0) drawHeart(ctx, sx, sy, 3.4, '#FF9AC0');
        else drawSparkle(ctx, sx, sy, (i % 2) ? 2.8 : 4.2, '#FFF3B0');
      }
      ctx.globalAlpha = 1;
      // HaHa waving goodbye (awake & smiling in curtain call!)
      const savedSleep = st.save.sleeping;
      st.save.sleeping = false;
      drawHaHa(ctx, st, 128, 108);
      st.save.sleeping = savedSleep;
      drawPill(ctx, 128, 12, '已自动保存 · 下次见！', '#FFFDF8', '#FFD166', '#4E2E1E');
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 9.5px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Seaven L 开发', 128, 156);
      ctx.fillStyle = 'rgba(255, 240, 245, 0.92)';
      ctx.font = 'bold 8.5px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('爸爸: Seaven · 妈妈: 公主', 128, 170);
      ctx.restore();
      return;
    }

    if (st.ui_mode === 'candle') { drawCandleScene(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'slide') { drawSlideGame(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'seesaw') { drawSeesawGame(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'scooter') { drawScooterGame(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'catch') { drawCatchGame(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'kinder') { drawKindergarten(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'rps') { drawRpsStage(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'dice') { drawDiceTable(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'gacha') { drawGachaOverlay(ctx, st); drawParticles(ctx, st.particles); ctx.restore(); return; }
    if (st.ui_mode === 'album_view' && st.album_preview >= 0) { drawPolaroidPreview(ctx, st); ctx.restore(); return; }

    // Main scenes
    if (st.scene === 1) drawPark(ctx, st);
    else if (st.scene === 2) drawShop(ctx, st);
    else drawBedroom(ctx, st);

    // Family visitors
    if (st.family_timer > 0) {
      drawVisitor(ctx, 1, 66, 134, st.frame);
      drawVisitor(ctx, 2, 174, 134, st.frame);
    } else if (st.visitor > 0) {
      drawVisitor(ctx, st.visitor, st.visitor_x, 134, st.frame);
    }

    // HaHa character
    drawHaHa(ctx, st, st.pet_x, 138);

    // Steaming hot bowl indicator in feed mode!
    if (st.ui_mode === 'feed' && st.feed_heat > 0) {
      const bx = 173, by = 128;
      if (st.frame % 12 === 0) {
        st.particles.push({
          x: bx + (Math.random() - 0.5) * 14,
          y: by - 4,
          vx: (Math.random() - 0.5) * 0.2,
          vy: -0.55,
          life: 30,
          kind: 'steam'
        });
      }
      drawPill(ctx, bx, 102, '热度 ' + Math.round(st.feed_heat) + '°', '#FFFDF8', '#F97316', '#9A3412');
    }

    // Brush/Sponge cursor during bath/clean
    if (st.brush_active) {
      circle(ctx, st.brush_x, st.brush_y, 11, 'rgba(255,255,255,0.78)', '#72C2F0', 1.4);
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.ui_mode === 'bath' ? '🧼' : '🧹', st.brush_x, st.brush_y + 5);
    }

    drawParticles(ctx, st.particles);

    // Speech bubble
    if (st.bubble_timer > 0 && st.bubble_text) {
      drawPill(ctx, st.pet_x, 76, st.bubble_text, '#FFFFFF', '#E582A5', '#4E2E1E');
    }
    ctx.restore();
  }

  function exportDoodleCanvas(save) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 520;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFF7F0';
    ctx.fillRect(0, 0, c.width, c.height);
    rrect(ctx, 32, 32, 656, 456, 28, '#FFFFFF', '#D8B4A0', 8);
    drawDoodleContent(ctx, 60, 60, 600, 360, save);
    ctx.fillStyle = '#6E4A36';
    ctx.font = 'bold 26px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('哈哈宝贝的小涂鸦 · 第' + (save.days_together || 1) + '天', 360, 462);
    return c;
  }

  return { render, exportDoodleCanvas };
})();
