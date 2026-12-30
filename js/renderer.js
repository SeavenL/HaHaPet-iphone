/* HaHa Baby v9.0 - Crisp 256x192 Pixel-Art Top Screen Renderer */
window.HAHA_RENDER = (function () {
  const W = 256;
  const H = 192;
  const coverImg = new Image();
  let coverLoaded = false;
  coverImg.onload = function () { coverLoaded = true; };
  coverImg.src = 'assets/cover.png';

  function rrect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  function circle(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  function drawHeart(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s, y - s * 0.45, x - s * 0.5, y - s, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.45, x, y + s * 0.35);
    ctx.fill();
  }

  function drawStar(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      const b = a + Math.PI / 5;
      const ox = x + Math.cos(a) * r;
      const oy = y + Math.sin(a) * r;
      const ix = x + Math.cos(b) * r * 0.45;
      const iy = y + Math.sin(b) * r * 0.45;
      if (i === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawWallClock(ctx, cx, cy, r) {
    const now = new Date();
    const hr = now.getHours() % 12;
    const mn = now.getMinutes();
    circle(ctx, cx, cy, r + 1.5, '#986A48');
    circle(ctx, cx, cy, r - 0.5, '#FFFAEE');
    ctx.fillStyle = '#C65670';
    ctx.fillRect(cx - 1, cy - r + 2, 2, 2);
    ctx.fillStyle = '#705C56';
    ctx.fillRect(cx - 1, cy + r - 4, 2, 2);
    ctx.fillRect(cx - r + 2, cy - 1, 2, 2);
    ctx.fillRect(cx + r - 4, cy - 1, 2, 2);
    const ma = (mn / 60) * Math.PI * 2 - Math.PI / 2;
    const ha = ((hr + mn / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#382A3E';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ha) * (r - 4.5), cy + Math.sin(ha) * (r - 4.5));
    ctx.stroke();
    ctx.strokeStyle = '#DA5C80';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ma) * (r - 2.5), cy + Math.sin(ma) * (r - 2.5));
    ctx.stroke();
    circle(ctx, cx, cy, 1.3, '#382A3E');
  }

  function drawDoodleFrame(ctx, fx, fy, save) {
    ctx.fillStyle = '#9C6C48';
    ctx.fillRect(fx - 2, fy - 2, 52, 36);
    ctx.fillStyle = '#FFFCF6';
    ctx.fillRect(fx, fy, 48, 32);
    if (!save.doodle_saved) {
      drawHeart(ctx, fx + 24, fy + 16, 7, '#FFA8CA');
      drawStar(ctx, fx + 12, fy + 10, 4, '#FFE070');
      return;
    }
    const pal = window.HAHA_DATA.DOODLE_PAL;
    for (let gy = 0; gy < 16; gy++) {
      for (let gx = 0; gx < 24; gx++) {
        const idx = save.doodle[gy * 24 + gx] || 0;
        if (idx > 0 && idx < pal.length) {
          ctx.fillStyle = pal[idx];
          ctx.fillRect(fx + gx * 2, fy + gy * 2, 2, 2);
        }
      }
    }
  }

  function drawPill(ctx, cx, y, text, bg, border, fg) {
    ctx.font = 'bold 10px -apple-system, "PingFang SC", sans-serif';
    const tw = Math.ceil(ctx.measureText(text).width);
    const w = Math.min(W - 12, tw + 14);
    const x = Math.max(6, Math.min(W - 6 - w, cx - w / 2));
    rrect(ctx, x + 1, y + 1, w, 16, 8, 'rgba(78,46,30,0.28)');
    rrect(ctx, x, y, w, 16, 8, bg || '#FFF8F0', border || '#E89AB6');
    ctx.fillStyle = fg || '#4E2E1E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + 8.5);
  }

  function drawWeather(ctx, st, x, y, w, h) {
    const f = st.frame;
    if (st.weather === 1) {
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 14; i++) {
        const sx = x + ((i * 37 + Math.floor(f * 0.4)) % w);
        const sy = y + ((i * 23 + Math.floor(f * 0.6)) % h);
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else if (st.weather === 3) {
      ctx.strokeStyle = 'rgba(130, 185, 240, 0.7)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        const rx = x + ((i * 41 + f * 1.5) % w);
        const ry = y + ((i * 29 + f * 3.2) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 2, ry + 6);
        ctx.stroke();
      }
    } else if (st.weather === 2) {
      const cols = ['#FF8FA3', '#FFD166', '#80ED99', '#72EFDD', '#8ECAE6'];
      cols.forEach(function (c, idx) {
        ctx.strokeStyle = c;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + h + 4, 24 - idx * 2.5, Math.PI, 0);
        ctx.stroke();
      });
    }
  }

  function drawBedroom(ctx, st) {
    const s = st.save;
    const D = window.HAHA_DATA;
    const wall = D.DECOR_ITEMS[0][s.decor_wall || 0] || D.DECOR_ITEMS[0][0];
    const rug = D.DECOR_ITEMS[1][s.decor_rug || 0] || D.DECOR_ITEMS[1][0];
    const tod = st.tod; // 0 day, 1 dusk, 2 night

    // Wall base
    ctx.fillStyle = wall.bg;
    ctx.fillRect(0, 0, W, 118);
    if ((s.decor_wall || 0) === 0) {
      ctx.fillStyle = wall.stripe;
      for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 8, 118);
    } else if ((s.decor_wall || 0) === 1) {
      ctx.fillStyle = wall.stripe;
      for (let y = 12; y < 116; y += 18) {
        for (let x = 10; x < W; x += 22) {
          circle(ctx, x + ((y / 18) % 2 ? 11 : 0), y, 2.5, wall.stripe);
        }
      }
    } else {
      ctx.fillStyle = wall.stripe;
      for (let i = 0; i < 16; i++) {
        drawStar(ctx, (i * 39 + 15) % W, (i * 21 + 10) % 98, 2.2, '#FFF2A6');
      }
    }

    // Wainscoting & floor
    ctx.fillStyle = '#E8CBB4';
    ctx.fillRect(0, 108, W, 10);
    ctx.fillStyle = '#D9B18A';
    ctx.fillRect(0, 118, W, 74);
    ctx.fillStyle = '#C89B73';
    for (let y = 128; y < H; y += 14) ctx.fillRect(0, y, W, 1);
    for (let x = 0; x < W; x += 36) ctx.fillRect(x, 118, 1, 74);

    // Rug
    ctx.beginPath();
    ctx.ellipse(128, 152, 68, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = rug.bg;
    ctx.fill();
    ctx.strokeStyle = rug.rim;
    ctx.lineWidth = 2;
    ctx.stroke();
    if ((s.decor_rug || 0) === 2) {
      drawHeart(ctx, 128, 152, 7, '#FF9AC0');
    }

    // Window (left-center)
    const wx = 54, wy = 24, ww = 38, wh = 42;
    ctx.fillStyle = tod === 2 ? '#23315C' : (tod === 1 ? '#F79D65' : '#9AD9FF');
    ctx.fillRect(wx, wy, ww, wh);
    if (tod === 2) {
      circle(ctx, wx + 28, wy + 12, 5, '#FFF3B0');
      drawStar(ctx, wx + 10, wy + 10, 2, '#FFF');
    } else if (tod === 1) {
      circle(ctx, wx + 19, wy + 34, 9, '#FFD166');
    } else {
      circle(ctx, wx + 28, wy + 12, 6, '#FFE066');
      circle(ctx, wx + 14, wy + 22, 5, '#FFF');
      circle(ctx, wx + 20, wy + 21, 6, '#FFF');
    }
    drawWeather(ctx, st, wx, wy, ww, wh);
    ctx.strokeStyle = '#9C6C48';
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
    ctx.stroke();

    // Wall clock
    drawWallClock(ctx, 224, 34, 14);

    // 7 clickable furniture
    // 0: Bookshelf
    const hl = st.furn_hl_timer > 0 ? st.furn_hl : -1;
    rrect(ctx, 10, 44, 34, 72, 2, '#A47148', hl === 0 ? '#FFDE59' : '#6F4E37');
    const bCols = ['#FF8FA3', '#72C2F0', '#FFD166', '#80ED99', '#C098F0'];
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = '#7F5539';
      ctx.fillRect(12, 62 + row * 19, 30, 2);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = bCols[(b + row * 2) % bCols.length];
        ctx.fillRect(14 + b * 5, 48 + row * 19, 4, 14);
      }
    }

    // 3: Family Photo Frame
    ctx.fillStyle = hl === 3 ? '#FFDE59' : '#A47148';
    ctx.fillRect(98, 24, 50, 34);
    ctx.fillStyle = '#FFF5E4';
    ctx.fillRect(101, 27, 44, 28);
    // Cute mini family silhouettes
    circle(ctx, 113, 39, 5, '#5D9CE6'); // Dad
    circle(ctx, 133, 40, 4.5, '#F48FB1'); // Mom
    circle(ctx, 123, 45, 3.8, '#FFD166'); // HaHa
    drawHeart(ctx, 123, 33, 3, '#FF6B9A');

    // 5: Doodle wall frame (real saved user doodle!)
    if (hl === 5) {
      ctx.fillStyle = '#FFDE59';
      ctx.fillRect(153, 25, 56, 40);
    }
    drawDoodleFrame(ctx, 156, 28, s);

    // 2: Lamp
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(58, 102, 10, 4);
    ctx.fillRect(62, 88, 2, 14);
    ctx.beginPath();
    ctx.moveTo(55, 88); ctx.lineTo(71, 88); ctx.lineTo(68, 76); ctx.lineTo(58, 76); ctx.closePath();
    ctx.fillStyle = s.lamp_off ? '#B0BEC5' : (hl === 2 ? '#FFE57F' : '#FFD166');
    ctx.fill();
    ctx.strokeStyle = '#9C6C48';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 1: TV
    rrect(ctx, 200, 78, 44, 34, 4, '#6D597A', hl === 1 ? '#FFDE59' : '#4A3B56');
    const tvBg = st.home_act === 3 ? (Math.floor(st.frame / 18) % 2 ? '#9BF6FF' : '#FFD6A5') : '#3D5A80';
    ctx.fillStyle = tvBg;
    ctx.fillRect(204, 82, 36, 24);
    if (st.home_act === 3) drawStar(ctx, 222, 94, 5, '#FF6B9A');
    ctx.fillStyle = '#B56576';
    ctx.fillRect(212, 112, 4, 6);
    ctx.fillRect(228, 112, 4, 6);

    // 4: Small dining table
    rrect(ctx, 152, 118, 40, 10, 3, '#E6B89C', hl === 4 ? '#FFDE59' : '#9C6C48');
    ctx.fillStyle = '#9C6C48';
    ctx.fillRect(156, 128, 4, 14);
    ctx.fillRect(184, 128, 4, 14);
    circle(ctx, 172, 116, 4, '#FFF');

    // 6: Mailbox
    rrect(ctx, 218, 130, 26, 24, 5, '#E56B6F', hl === 6 ? '#FFDE59' : '#9B2226');
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(223, 137, 16, 3);
    if (st.hasUnreadMail) {
      circle(ctx, 243, 131, 4.5, '#FF2E63', '#FFF');
    }

    // Room Decor Prop (0=plant, 1=bear, 2=fairy lights)
    if ((s.decor_prop || 0) === 0) {
      rrect(ctx, 12, 136, 16, 16, 3, '#C97B56', '#8D4F32');
      circle(ctx, 20, 130, 9, '#52B788');
      circle(ctx, 15, 126, 6, '#74C69D');
      circle(ctx, 25, 125, 6, '#40916C');
    } else if ((s.decor_prop || 0) === 1) {
      circle(ctx, 20, 142, 9, '#C68B59');
      circle(ctx, 14, 130, 4, '#C68B59');
      circle(ctx, 26, 130, 4, '#C68B59');
      circle(ctx, 20, 134, 7, '#DDA15E');
      circle(ctx, 17, 133, 1.3, '#3B2820');
      circle(ctx, 23, 133, 1.3, '#3B2820');
    } else {
      ctx.strokeStyle = '#9C6C48';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.quadraticCurveTo(128, 28, W, 10);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const lx = 18 + i * 27;
        const ly = 13 + Math.sin(i * 0.42) * 8;
        circle(ctx, lx, ly, 3.5, (Math.floor(st.frame / 16) + i) % 2 ? '#FFE066' : '#FFB5C8');
      }
    }

    // Poop / Dust dirt spots
    for (let i = 0; i < (s.poop_count || 0); i++) {
      const px = 84 + i * 20;
      circle(ctx, px, 162, 5, '#8D5B4C');
      circle(ctx, px, 157, 3.5, '#A06B5A');
    }
    for (let i = 0; i < (s.dust_count || 0); i++) {
      const dx = 180 - i * 18;
      circle(ctx, dx, 168, 4, '#B8ADA8');
    }

    // Night/Lamp overlay
    if (s.lamp_off) {
      ctx.fillStyle = 'rgba(28, 24, 52, 0.56)';
      ctx.fillRect(0, 0, W, H);
    } else if (tod === 2) {
      ctx.fillStyle = 'rgba(28, 30, 62, 0.25)';
      ctx.fillRect(0, 0, W, H);
      // Warm lamp glow cone
      const grad = ctx.createRadialGradient(63, 84, 4, 63, 110, 64);
      grad.addColorStop(0, 'rgba(255, 224, 130, 0.42)');
      grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 40, 140, 130);
    } else if (tod === 1) {
      ctx.fillStyle = 'rgba(255, 160, 96, 0.14)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawPark(ctx, st) {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, 120);
    sky.addColorStop(0, '#8AD4FF');
    sky.addColorStop(1, '#DFF5FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 120);
    // Sun & clouds
    circle(ctx, 218, 28, 16, '#FFE066');
    circle(ctx, 56, 30, 12, '#FFF'); circle(ctx, 70, 28, 14, '#FFF'); circle(ctx, 84, 32, 10, '#FFF');
    drawWeather(ctx, st, 0, 0, W, 120);

    // Grass hills
    ctx.fillStyle = '#80D48C';
    ctx.fillRect(0, 118, W, 74);
    ctx.fillStyle = '#9BE5A3';
    ctx.beginPath(); ctx.ellipse(70, 122, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(200, 124, 80, 20, 0, 0, Math.PI * 2); ctx.fill();

    // Slide
    ctx.fillStyle = '#E09F3E';
    ctx.fillRect(28, 76, 6, 48);
    ctx.fillStyle = '#FF7BA3';
    ctx.beginPath();
    ctx.moveTo(30, 78); ctx.lineTo(84, 124); ctx.lineTo(74, 124); ctx.lineTo(26, 84); ctx.closePath();
    ctx.fill();

    // Seesaw
    ctx.save();
    ctx.translate(182, 124);
    ctx.rotate(Math.sin(st.frame * 0.08) * (st.park_act === 2 ? 0.25 : 0.08));
    rrect(ctx, -34, -4, 68, 7, 3, '#FFD166', '#B07D18');
    ctx.restore();
    ctx.fillStyle = '#D65A31';
    ctx.beginPath(); ctx.moveTo(174, 136); ctx.lineTo(190, 136); ctx.lineTo(182, 123); ctx.closePath(); ctx.fill();

    // Kindergarten banner
    rrect(ctx, 96, 68, 64, 36, 4, '#FFF2CC', '#D69E2E');
    ctx.fillStyle = '#F28482';
    ctx.beginPath(); ctx.moveTo(90, 70); ctx.lineTo(128, 50); ctx.lineTo(166, 70); ctx.closePath(); ctx.fill();
    drawPill(ctx, 128, 78, '向日葵幼儿园', '#FFF', '#E09F3E', '#4E2E1E');
  }

  function drawShop(ctx, st) {
    // Cozy supermarket shelves
    ctx.fillStyle = '#FFF5E8';
    ctx.fillRect(0, 0, W, 128);
    ctx.fillStyle = '#FFD6E0';
    ctx.fillRect(0, 0, W, 24);
    drawPill(ctx, 128, 4, '哈哈便利超市 · ' + window.HAHA_DATA.SHOP_CATS[st.shop_tab || 0], '#FFF', '#E582A5', '#4E2E1E');

    // Shelves
    for (let r = 0; r < 2; r++) {
      ctx.fillStyle = '#C99B72';
      ctx.fillRect(14, 54 + r * 36, 228, 5);
      for (let i = 0; i < 6; i++) {
        const ix = 26 + i * 36;
        const iy = 38 + r * 36;
        rrect(ctx, ix, iy, 22, 16, 3, ['#FFE0E9', '#FFF1C2', '#D8F3DC', '#DCEEFF'][((i + r) % 4)], '#B5825A');
      }
    }

    // Floor
    ctx.fillStyle = '#F2E0CE';
    ctx.fillRect(0, 128, W, 64);

    // Cart
    const cx = 148 + Math.sin(st.frame * 0.03) * 4;
    ctx.strokeStyle = '#6C757D';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 18, 124, 36, 20);
    ctx.beginPath(); ctx.moveTo(cx - 18, 124); ctx.lineTo(cx - 24, 114); ctx.stroke();
    circle(ctx, cx - 10, 148, 4, '#495057');
    circle(ctx, cx + 10, 148, 4, '#495057');

    // Gravity drop item animation into cart!
    if (st.shop_drop_timer > 0) {
      const item = window.HAHA_DATA.ITEMS[st.shop_drop_cat][st.shop_drop_idx];
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item ? item.ico : '🎁', cx, st.shop_drop_y);
    }

    // Receipt popup
    if (st.shop_receipt_timer > 0) {
      rrect(ctx, 202, 26, 46, 52, 2, '#FFF', '#C9B2A2');
      ctx.fillStyle = '#4E2E1E';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('小票', 225, 38);
      ctx.fillText('谢谢光临', 225, 50);
      drawHeart(ctx, 225, 64, 4, '#FF6B9A');
    }
  }

  function drawHaHa(ctx, st, x, y, opts) {
    opts = opts || {};
    const s = st.save;
    const evo = window.HAHA_DATA.getEvoStage(s);
    const baseScale = [0.84, 0.94, 1.04, 1.14][evo];
    const f = st.frame;
    const blink = (st.blink_timer > 0 && st.blink_timer < 8) || s.sleeping;
    const bob = s.sleeping ? 0 : Math.sin(f * 0.1) * 1.6;
    const sx = (st.squash_sx || 1) * baseScale;
    const sy = (st.squash_sy || 1) * baseScale;
    const outfit = window.HAHA_DATA.ITEMS[1][(s.wear_clothes || 0) % 6];
    const shoes = window.HAHA_DATA.ITEMS[2][(s.wear_shoes || 0) % 4];
    const bag = window.HAHA_DATA.ITEMS[3][(s.wear_bag || 0) % 4];

    ctx.save();
    ctx.translate(x, y - (st.pet_jump_y || 0));
    // Soft ground shadow
    ctx.fillStyle = 'rgba(78, 46, 30, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 26 + (st.pet_jump_y || 0), 16 * baseScale, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);
    ctx.scale(sx, sy);

    // Sleeping blanket sequence
    if (s.sleeping) {
      rrect(ctx, -28, 4, 56, 22, 10, '#FFD1E0', '#E582A5');
      drawHeart(ctx, 0, 15, 5, '#FFF');
    }

    // Wagging twin-tail hair / bunny ribbon ears
    const earWig = Math.sin(f * 0.16) * 2.5;
    circle(ctx, -18, -14 + earWig * 0.4, 7.5, '#593A2B');
    circle(ctx, 18, -14 - earWig * 0.4, 7.5, '#593A2B');
    // Hair ties
    circle(ctx, -13, -16, 2.5, '#FF7BA3');
    circle(ctx, 13, -16, 2.5, '#FF7BA3');

    // Back bag (visible beside body)
    if (bag && bag.color) {
      rrect(ctx, 10, 4, 10, 12, 3, bag.color, '#6B4423');
    }

    // Legs & Shoes
    if (!s.sleeping) {
      ctx.fillStyle = '#FFE4D1';
      ctx.fillRect(-8, 16, 5, 9);
      ctx.fillRect(3, 16, 5, 9);
      rrect(ctx, -10, 22, 8, 5, 2, shoes.color, '#5A3A28');
      rrect(ctx, 2, 22, 8, 5, 2, shoes.color, '#5A3A28');
    }

    // Dress / Outfit body
    ctx.fillStyle = s.sleeping ? '#E6E0FF' : outfit.color;
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.lineTo(11, 2);
    ctx.lineTo(15, 19);
    ctx.lineTo(-15, 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = s.sleeping ? '#FFF' : outfit.trim;
    ctx.fillRect(-13, 15, 26, 3);

    // Arms
    const armWave = Math.sin(f * 0.14) * 3;
    ctx.strokeStyle = '#FFE4D1';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 6); ctx.lineTo(-18, 12 - armWave);
    ctx.moveTo(10, 6); ctx.lineTo(18, 12 + armWave);
    ctx.stroke();

    // Head
    circle(ctx, 0, -10, 17, '#FFE4D1', '#7A4E38');
    // Bangs / Hair
    ctx.fillStyle = '#593A2B';
    ctx.beginPath();
    ctx.arc(0, -12, 17.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-17, -12); ctx.lineTo(-10, -6); ctx.lineTo(-4, -12);
    ctx.lineTo(0, -6); ctx.lineTo(6, -12); ctx.lineTo(12, -6); ctx.lineTo(17, -12);
    ctx.fill();

    // Rosy cheeks
    circle(ctx, -10, -6, 3.2, 'rgba(255, 125, 155, 0.55)');
    circle(ctx, 10, -6, 3.2, 'rgba(255, 125, 155, 0.55)');

    // Eyes
    if (blink) {
      ctx.strokeStyle = '#3B2820';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9, -9); ctx.quadraticCurveTo(-6, -12, -3, -9);
      ctx.moveTo(3, -9); ctx.quadraticCurveTo(6, -12, 9, -9);
      ctx.stroke();
    } else {
      circle(ctx, -6, -9, 2.8, '#3B2820');
      circle(ctx, 6, -9, 2.8, '#3B2820');
      circle(ctx, -5.2, -10, 1, '#FFF');
      circle(ctx, 6.8, -10, 1, '#FFF');
    }

    // Mouth
    ctx.strokeStyle = '#8C4356';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (st.action === 'eat') {
      ctx.fillStyle = '#E85D75';
      ctx.arc(0, -3, 3.5 + Math.sin(f * 0.4) * 1, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.sleeping) {
      ctx.arc(0, -3, 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.mood < 40) {
      ctx.arc(0, 0, 3.2, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.arc(0, -4.5, 3.5, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // Accessories (1=crown, 2=cap, 3=bow, 4=shades)
    const acc = s.acc_equipped || 0;
    if (acc === 1 || evo === 3) {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(-8, -24); ctx.lineTo(-9, -32); ctx.lineTo(-3, -28);
      ctx.lineTo(0, -34); ctx.lineTo(3, -28); ctx.lineTo(9, -32); ctx.lineTo(8, -24);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#B87A14'; ctx.lineWidth = 1; ctx.stroke();
    } else if (acc === 2) {
      rrect(ctx, -14, -27, 28, 9, 5, '#4A9EE8', '#2563A8');
      ctx.fillRect(0, -20, 18, 3);
    } else if (acc === 3) {
      circle(ctx, -5, -26, 4.5, '#FF6B9A');
      circle(ctx, 5, -26, 4.5, '#FF6B9A');
      circle(ctx, 0, -26, 2.5, '#FFE066');
    } else if (acc === 4) {
      rrect(ctx, -11, -12, 9, 6, 2, '#22223B');
      rrect(ctx, 2, -12, 9, 6, 2, '#22223B');
      ctx.fillStyle = '#22223B'; ctx.fillRect(-2, -10, 4, 2);
    }

    ctx.restore();

    // Eating food with progressive bite marks!
    if (st.action === 'eat' && st.action_timer > 0) {
      const bite = Math.floor((1 - st.action_timer / st.action_max) * 3);
      const ico = st.eat_food === 0 ? '🥭' : (st.eat_food === 1 ? '🍫' : '🍦');
      ctx.font = (20 - bite * 4) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ico, x + 20, y - 4);
    }

    // Active Prop animations (0..7)
    if (st.prop_anim_timer > 0) {
      const pid = st.prop_anim_id || 0;
      const icons = ['🫧', '🪄', '✈️', '🎡', '🎵', '🥁', '🌟', '📒'];
      const ang = st.frame * 0.12;
      const px = pid === 2 ? (x - 40 + (150 - st.prop_anim_timer) * 0.8) : (x + Math.cos(ang) * 28);
      const py = pid === 2 ? (y - 30 + Math.sin(ang) * 8) : (y - 22 + Math.sin(ang * 1.6) * 8);
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(icons[pid % 8], px, py);
    }
  }

  function drawVisitor(ctx, who, x, y, f) {
    // 1 = Dad Seaven, 2 = Mom Princess
    const shirt = who === 1 ? '#5D9CE6' : '#F48FB1';
    ctx.save();
    ctx.translate(x, y + Math.sin(f * 0.08) * 1);
    rrect(ctx, -10, 0, 20, 24, 5, shirt, '#4E2E1E');
    circle(ctx, 0, -10, 12, '#FFE4D1', '#7A4E38');
    ctx.fillStyle = who === 1 ? '#3A2C27' : '#593A2B';
    ctx.beginPath(); ctx.arc(0, -13, 12, Math.PI, Math.PI * 2); ctx.fill();
    circle(ctx, -4, -10, 1.5, '#3B2820');
    circle(ctx, 4, -10, 1.5, '#3B2820');
    ctx.restore();
    drawPill(ctx, x, y - 38, who === 1 ? '爸爸 Seaven' : '妈妈 公主', '#FFF', who === 1 ? '#5D9CE6' : '#F48FB1', '#4E2E1E');
  }

  function drawParticles(ctx, parts) {
    parts.forEach(function (p) {
      if (p.kind === 'heart') drawHeart(ctx, p.x, p.y, 4.5, p.color || '#FF7BA3');
      else if (p.kind === 'star') drawStar(ctx, p.x, p.y, 4.5, p.color || '#FFD166');
      else if (p.kind === 'bubble') circle(ctx, p.x, p.y, p.r || 5, 'rgba(200,242,255,0.65)', '#FFF');
      else if (p.kind === 'zzz') {
        ctx.fillStyle = '#6C63FF';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('Z', p.x, p.y);
      } else if (p.kind === 'note') {
        ctx.fillStyle = '#E55A88';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('♪', p.x, p.y);
      } else {
        circle(ctx, p.x, p.y, 3, p.color || '#FFE066');
      }
    });
  }

  function drawCandleScene(ctx, st) {
    ctx.fillStyle = '#1F2041';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) drawStar(ctx, (i * 41) % W, (i * 23) % 90, 2, '#FFF3B0');
    // Cake
    rrect(ctx, 88, 128, 80, 34, 6, '#FFF0F5', '#E582A5');
    rrect(ctx, 96, 114, 64, 18, 5, '#FFE082', '#D99B1C');
    // Candle
    ctx.fillStyle = '#FF6B9A';
    ctx.fillRect(123, 74, 10, 40);
    if (st.candle_stage < 3) {
      const sway = Math.sin(st.frame * 0.35) * (st.candle_stage === 1 ? 5 : 2);
      const scale = st.candle_stage === 2 ? 0.6 : 1;
      ctx.save();
      ctx.translate(128 + sway, 68);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath(); ctx.ellipse(0, 3, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(230,230,240,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(128, 72);
      ctx.quadraticCurveTo(120 + Math.sin(st.frame * 0.1) * 6, 54, 134, 34);
      ctx.stroke();
    }
    const label = st.candle_stage < 3 ? '许愿吹蜡烛 (' + st.candle_stage + '/3)' : '愿望一定实现! ✨';
    drawPill(ctx, 128, 14, label, '#FFF8F0', '#FFD166', '#4E2E1E');
  }

  function drawScooterGame(ctx, st) {
    ctx.fillStyle = '#9AD9FF';
    ctx.fillRect(0, 0, W, 136);
    ctx.fillStyle = '#9BE5A3';
    ctx.fillRect(0, 136, W, 56);
    ctx.fillStyle = '#E0E0E0';
    ctx.fillRect(0, 152, W, 24);
    const sc = st.scooter;
    // Obstacles
    sc.obs.forEach(function (o) {
      rrect(ctx, o.x, 142, 14, 18, 2, '#E76F51', '#8C2F1C');
    });
    // Coins
    sc.coins.forEach(function (c) {
      if (!c.taken) circle(ctx, c.x, c.y, 5.5, '#FFD166', '#B07D18');
    });
    // HaHa on scooter
    rrect(ctx, 42, 152 - sc.y, 26, 4, 2, '#FF6B9A');
    circle(ctx, 46, 157 - sc.y, 3, '#333');
    circle(ctx, 64, 157 - sc.y, 3, '#333');
    drawHaHa(ctx, st, 54, 126 - sc.y);
    drawPill(ctx, 128, 8, '滑板车 · 分数 ' + sc.score + ' · 剩余 ' + Math.ceil(sc.time / 60) + 's', '#FFF', '#5DA5DE', '#4E2E1E');
  }

  function drawCatchGame(ctx, st) {
    const cg = st.catchGame;
    ctx.fillStyle = '#FFF0F6';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#B8E0D2';
    ctx.fillRect(0, 162, W, 30);
    cg.items.forEach(function (it) {
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.kind === 0 ? '🥭' : (it.kind === 1 ? '🍫' : '🍦'), it.x, it.y);
    });
    drawHaHa(ctx, st, cg.x, 138);
    drawPill(ctx, 128, 8, '接零食 · 分数 ' + cg.score + ' · ' + Math.ceil(cg.time / 60) + 's', '#FFF', '#E582A5', '#4E2E1E');
  }

  function drawKindergarten(ctx, st) {
    ctx.fillStyle = '#FFF6DC';
    ctx.fillRect(0, 0, W, 126);
    ctx.fillStyle = '#D9B18A';
    ctx.fillRect(0, 126, W, 66);
    drawPill(ctx, 128, 6, '向日葵幼儿园 · 得分 ' + st.kinder_score, '#FFF', '#E09F3E', '#4E2E1E');

    // 4 cute characters
    const ch = window.HAHA_DATA.KINDER_CHARS;
    ch.forEach(function (c, i) {
      const cx = 42 + i * 56;
      const bounce = st.kinder_act > 0 ? Math.abs(Math.sin(st.frame * 0.14 + i)) * 6 : 0;
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.ico, cx, 122 - bounce);
      ctx.font = 'bold 9px sans-serif';
      ctx.fillStyle = '#4E2E1E';
      ctx.fillText(c.name, cx, 138);
    });

    if (st.kinder_act === 1) {
      // Stacking blocks mini-game
      for (let i = 0; i < st.kinder_tower_h; i++) {
        rrect(ctx, 98, 168 - i * 10, 24, 9, 2, ['#FF8FA3', '#FFD166', '#72C2F0'][i % 3], '#4E2E1E');
      }
      rrect(ctx, st.kinder_block_x - 12, 46, 24, 10, 2, '#FF6B9A', '#4E2E1E');
      ctx.fillStyle = 'rgba(229,90,136,0.35)';
      ctx.fillRect(108, 42, 4, 126);
    } else if (st.kinder_act === 2 || st.kinder_act === 3) {
      // Rhythm beat bar
      rrect(ctx, 40, 158, 176, 12, 6, '#FFF', '#D98FA8');
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(114, 158, 28, 12);
      circle(ctx, st.kinder_beat_x, 164, 7, '#FF6B9A', '#FFF');
    }
  }

  function drawGachaOverlay(ctx, st) {
    ctx.fillStyle = 'rgba(255, 242, 248, 0.96)';
    ctx.fillRect(0, 0, W, H);
    rrect(ctx, 78, 26, 100, 118, 14, '#FF9EBB', '#C94F7C');
    circle(ctx, 128, 72, 36, 'rgba(255,255,255,0.65)', '#FFF');
    const cols = ['#FFD166', '#72C2F0', '#9BF6FF', '#FFADAD', '#CAFFBF'];
    for (let i = 0; i < 6; i++) {
      const shake = st.gacha_anim > 0 ? Math.sin(st.frame * 0.6 + i) * 4 : 0;
      circle(ctx, 108 + (i % 3) * 20 + shake, 64 + Math.floor(i / 3) * 18, 9, cols[i % cols.length], '#FFF');
    }
    if (st.gacha_stage >= 3) {
      drawStar(ctx, 128, 126, 16, '#FFD166');
      drawPill(ctx, 128, 156, '恭喜获得：' + (st.gacha_last_name || '神秘礼物'), '#FFF', '#E0A82E', '#4E2E1E');
    } else {
      drawPill(ctx, 128, 156, '扭蛋机开蛋中...', '#FFF', '#E582A5', '#4E2E1E');
    }
  }

  function drawPolaroidPreview(ctx, st) {
    ctx.fillStyle = '#F7ECE6';
    ctx.fillRect(0, 0, W, H);
    // White Polaroid frame
    rrect(ctx, 48, 12, 160, 168, 6, '#FFF', '#D8C2B8');
    ctx.fillStyle = '#FFF5EE';
    ctx.fillRect(60, 22, 136, 112);
    const idx = st.album_preview;
    if (idx === 5) {
      drawDoodleFrame(ctx, 104, 56, st.save);
    } else if (idx === 6) {
      // 2027 New Year candle
      ctx.fillStyle = '#1F2041';
      ctx.fillRect(60, 22, 136, 112);
      ctx.fillStyle = '#FF6B9A'; ctx.fillRect(123, 62, 10, 42);
      circle(ctx, 128, 54, 7, '#FFD166');
      drawPill(ctx, 128, 104, '2027 元旦快乐', '#FFF', '#FFD166', '#4E2E1E');
    } else if (idx === 2) {
      // Family portrait
      drawVisitor(ctx, 1, 90, 94, st.frame);
      drawVisitor(ctx, 2, 166, 94, st.frame);
      drawHaHa(ctx, st, 128, 96);
    } else {
      const item = window.HAHA_DATA.ALBUM_ITEMS[idx] || { name: '纪念', ico: '📸' };
      ctx.font = '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.ico, 128, 92);
    }
    ctx.fillStyle = '#4E2E1E';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((window.HAHA_DATA.ALBUM_ITEMS[idx] || {}).name || '', 128, 158);
  }

  function render(canvas, st) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    if (st.ui_mode === 'title') {
      if (coverLoaded) {
        ctx.drawImage(coverImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#FFE8EF';
        ctx.fillRect(0, 0, W, H);
      }
      drawStar(ctx, 28 + Math.sin(st.frame * 0.06) * 4, 28, 6, '#FFE066');
      drawStar(ctx, 228 - Math.sin(st.frame * 0.06) * 4, 36, 5, '#FFF');
      drawPill(ctx, 128, 164, '轻点下方开始陪伴哈哈 ✨', 'rgba(255,250,245,0.92)', '#E582A5', '#4E2E1E');
      return;
    }

    if (st.ui_mode === 'bye') {
      ctx.fillStyle = '#1E1B3A';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) {
        drawStar(ctx, (i * 37 + 12) % W, (i * 29 + 8) % 120, (i % 2) ? 2 : 3, '#FFF3B0');
      }
      drawHaHa(ctx, st, 128, 124);
      drawPill(ctx, 128, 22, '晚安哈哈 · 进度已安全保存', '#FFF8F0', '#FFD166', '#4E2E1E');
      drawPill(ctx, 128, 164, '随时回来找我玩哦 ~', 'rgba(255,255,255,0.9)', '#A98CE8', '#4E2E1E');
      return;
    }

    if (st.ui_mode === 'candle') { drawCandleScene(ctx, st); drawParticles(ctx, st.particles); return; }
    if (st.ui_mode === 'scooter') { drawScooterGame(ctx, st); drawParticles(ctx, st.particles); return; }
    if (st.ui_mode === 'catch') { drawCatchGame(ctx, st); drawParticles(ctx, st.particles); return; }
    if (st.ui_mode === 'kinder') { drawKindergarten(ctx, st); drawParticles(ctx, st.particles); return; }
    if (st.ui_mode === 'gacha') { drawGachaOverlay(ctx, st); drawParticles(ctx, st.particles); return; }
    if (st.ui_mode === 'album_view' && st.album_preview >= 0) { drawPolaroidPreview(ctx, st); return; }

    // Main scenes
    if (st.scene === 1) drawPark(ctx, st);
    else if (st.scene === 2) drawShop(ctx, st);
    else drawBedroom(ctx, st);

    // Family visitors
    if (st.family_timer > 0) {
      drawVisitor(ctx, 1, 74, 134, st.frame);
      drawVisitor(ctx, 2, 182, 134, st.frame);
    } else if (st.visitor > 0) {
      drawVisitor(ctx, st.visitor, st.visitor_x, 134, st.frame);
    }

    // HaHa character
    drawHaHa(ctx, st, st.pet_x, 138);

    // Brush/Sponge cursor during bath/clean
    if (st.brush_active) {
      circle(ctx, st.brush_x, st.brush_y, 9, 'rgba(255,255,255,0.75)', '#72C2F0');
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.ui_mode === 'bath' ? '🧼' : '🧹', st.brush_x, st.brush_y + 5);
    }

    // Particles
    drawParticles(ctx, st.particles);

    // Speech bubble
    if (st.bubble_timer > 0 && st.bubble_text) {
      drawPill(ctx, st.pet_x, 76, st.bubble_text, '#FFFFFF', '#E582A5', '#4E2E1E');
    }
  }

  return { render };
})();
