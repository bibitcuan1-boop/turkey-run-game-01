// Gobble's Great Escape — Art.
// Every sprite is drawn with canvas paths: no image files, no borrowed art.
// One draw function per character or prop, all in the game's autumn palette.

'use strict';

var Art = (function () {

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The hero. A plump brown turkey with a fanned tail, red wattle, tiny
  // legs mid-stride and a look of cheerful panic. runPhase drives the legs.
  function drawTurkey(ctx, x, y, scale, runPhase, opts) {
    opts = opts || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (opts.flip) ctx.scale(-1, 1);

    var legSwing = Math.sin(runPhase) * 7;
    var hidden = opts.hidden;

    // Tail feathers, fanned behind.
    var tailColors = ['#b5651d', '#d2691e', '#8b4513', '#cd853f', '#a0522d'];
    for (var i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(-14, -16);
      ctx.rotate(-0.55 + i * 0.28);
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -16, 6, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c07a';
      ctx.beginPath();
      ctx.ellipse(0, -28, 3.2, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.lineTo(-4 + legSwing, 24);
    ctx.moveTo(5, 8);
    ctx.lineTo(5 - legSwing, 24);
    ctx.stroke();

    // Body.
    ctx.fillStyle = hidden ? '#7a5a34' : '#6b4423';
    ellipse(ctx, 0, -6, 17, 15);
    ctx.fillStyle = hidden ? '#8a6a42' : '#7d5230';
    ellipse(ctx, 2, -4, 12, 10);

    // Wing.
    ctx.fillStyle = '#54341a';
    ctx.save();
    ctx.translate(-2, -8);
    ctx.rotate(-0.5 + Math.sin(runPhase * 0.5) * 0.12);
    ctx.beginPath();
    ctx.ellipse(-8, 0, 10, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head.
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(10, -26, 7, 16);
    ctx.fillStyle = '#f5deb3';
    circle(ctx, 15, -28, 8.5);
    // Wattle and snood.
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, 20, -23, 2.5, 4.5);
    ellipse(ctx, 17, -19, 3.5, 2.5);
    // Beak.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(22, -29);
    ctx.lineTo(31, -26.5);
    ctx.lineTo(22, -24);
    ctx.closePath();
    ctx.fill();
    // Eye: wide with panic.
    ctx.fillStyle = '#fff';
    circle(ctx, 17, -30, 2.6);
    ctx.fillStyle = '#141414';
    circle(ctx, 18, -30, 1.3);

    ctx.restore();
  }

  // The farmer. Big, red-faced, straw hat, overalls, pitchfork in hand,
  // leaning forward into the chase. chasePhase pumps his arms and legs.
  function drawFarmer(ctx, x, y, scale, chasePhase, opts) {
    opts = opts || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (opts.flip) ctx.scale(-1, 1);

    var pump = Math.sin(chasePhase) * 6;

    // Legs, pounding.
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-6 + pump, 30);
    ctx.moveTo(6, 6);
    ctx.lineTo(6 - pump, 30);
    ctx.stroke();

    // Overalls body.
    ctx.fillStyle = '#3a6ea5';
    ctx.fillRect(-13, -22, 26, 30);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-13, -22, 26, 7);

    // Arms reaching forward, pitchfork in the front hand.
    ctx.strokeStyle = '#e8b48a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.lineTo(24, -8 + pump * 0.4);
    ctx.moveTo(-8, -16);
    ctx.lineTo(-20, -6 - pump * 0.4);
    ctx.stroke();

    // Pitchfork.
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, -26);
    ctx.lineTo(24, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -26); ctx.lineTo(18, -34);
    ctx.moveTo(24, -26); ctx.lineTo(24, -35);
    ctx.moveTo(30, -26); ctx.lineTo(30, -34);
    ctx.moveTo(18, -26); ctx.lineTo(30, -26);
    ctx.stroke();

    // Head: red face, angry brows, moustache.
    ctx.fillStyle = '#e8b48a';
    circle(ctx, 0, -32, 11);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-9, -30, 18, 3); // moustache
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(-8, -40, 7, 2.5); // brows
    ctx.fillRect(1, -40, 7, 2.5);
    ctx.fillStyle = '#fff';
    circle(ctx, -5, -35, 1.8);
    circle(ctx, 5, -35, 1.8);
    ctx.fillStyle = '#141414';
    circle(ctx, -5, -35, 0.9);
    circle(ctx, 5, -35, 0.9);

    // Straw hat.
    ctx.fillStyle = '#e8c96a';
    ellipse(ctx, 0, -41, 16, 4);
    ctx.beginPath();
    ctx.arc(0, -42, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(-9, -45, 18, 3);

    ctx.restore();
  }

  // A wood fence to jump: two rails and two posts.
  function drawFence(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(-26, -46, 7, 46);
    ctx.fillRect(19, -46, 7, 46);
    ctx.fillStyle = '#96602f';
    ctx.fillRect(-30, -40, 60, 7);
    ctx.fillRect(-30, -24, 60, 7);
    ctx.fillStyle = '#c89a5a';
    ctx.fillRect(-30, -40, 60, 2);
    ctx.fillRect(-30, -24, 60, 2);
    ctx.restore();
  }

  // The oven: a hot kitchen range with a glowing door and a chimney.
  // The glow pulses so the player reads "hot, do not touch".
  function drawOven(ctx, x, groundY, pulse) {
    ctx.save();
    ctx.translate(x, groundY);
    var glow = 0.55 + Math.sin(pulse) * 0.3;
    ctx.fillStyle = '#4a4a55';
    ctx.fillRect(-34, -78, 68, 78);
    ctx.fillStyle = '#33333d';
    ctx.fillRect(-40, -84, 80, 8);
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(14, -108, 16, 26); // chimney
    ctx.fillStyle = 'rgba(255,120,40,' + glow.toFixed(2) + ')';
    ctx.fillRect(-24, -58, 48, 34); // glowing door
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(-24, -58, 48, 5);
    ctx.fillRect(-24, -29, 48, 5);
    ctx.fillStyle = '#e8e8e8';
    circle(ctx, 24, -68, 3);
    ctx.fillStyle = '#888';
    ctx.fillRect(-30, -72, 8, 4);
    // Heat shimmer marks.
    ctx.strokeStyle = 'rgba(255,180,80,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -92); ctx.quadraticCurveTo(-14, -100, -18, -106);
    ctx.moveTo(0, -92); ctx.quadraticCurveTo(4, -100, 0, -106);
    ctx.moveTo(18, -92); ctx.quadraticCurveTo(22, -100, 18, -106);
    ctx.stroke();
    ctx.restore();
  }

  // A carving knife, falling point-down, with a glinting blade.
  function drawKnife(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(-6, -8);
    ctx.lineTo(0, -22);
    ctx.lineTo(6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, 18);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-4, -30, 8, 10);
    ctx.restore();
  }

  // A haystack to hide in: a golden mound with a dark hollow.
  function drawHaystack(ctx, x, groundY, hidden) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(-38, -52, 0, -56);
    ctx.quadraticCurveTo(38, -52, 42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b07f22';
    ctx.lineWidth = 2;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 11, -8);
      ctx.quadraticCurveTo(i * 11 + 4, -30, i * 9, -50);
      ctx.stroke();
    }
    if (hidden) {
      ctx.fillStyle = 'rgba(60,40,10,0.85)';
      ellipse(ctx, 0, -18, 20, 13);
      ctx.fillStyle = '#e8c96a';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHHH…', 0, -34);
    }
    ctx.restore();
  }

  // Corn on the cob, the run's currency. Gold corn is worth five.
  function drawCorn(ctx, x, y, gold, bob) {
    ctx.save();
    ctx.translate(x, y + (bob || 0));
    if (gold) {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = gold ? '#ffd700' : '#f7c948';
    ellipse(ctx, 0, 0, 9, 14);
    ctx.strokeStyle = gold ? '#b8860b' : '#d9a441';
    ctx.lineWidth = 1.5;
    for (var r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(-7, r * 5);
      ctx.lineTo(7, r * 5);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7cb342';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(-8, 22, -14, 20);
    ctx.quadraticCurveTo(-6, 16, 0, 12);
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(8, 22, 14, 20);
    ctx.quadraticCurveTo(6, 16, 0, 12);
    ctx.fill();
    ctx.restore();
  }

  // The forest gate at the end of the run: two pines and a wooden arch.
  function drawForestGate(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.fillStyle = '#2e7d32';
    for (var px = -70; px <= 70; px += 140) {
      ctx.beginPath();
      ctx.moveTo(px - 26, -20);
      ctx.lineTo(px, -96);
      ctx.lineTo(px + 26, -20);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 20, -52);
      ctx.lineTo(px, -116);
      ctx.lineTo(px + 20, -52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(px - 5, -20, 10, 20);
      ctx.fillStyle = '#2e7d32';
    }
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(-58, -84, 10, 84);
    ctx.fillRect(48, -84, 10, 84);
    ctx.fillRect(-62, -92, 124, 10);
    ctx.fillStyle = '#f7f2e7';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE WOODS', 0, -98);
    ctx.restore();
  }

  // Parallax scenery: sky gradient, far hills, near hills, fence posts and
  // grass tufts scrolling at different rates. The stage sets the palette.
  function drawScenery(ctx, scrollX, stage, time) {
    var g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, stage.skyTop);
    g.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Low autumn sun, kept clear of the HUD (score left, stage centred,
    // lives and the farmer bar right).
    ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
    circle(ctx, VIEW_W - 170, 150, 30);
    ctx.fillStyle = 'rgba(255, 236, 180, 0.35)';
    circle(ctx, VIEW_W - 170, 150, 46);

    // Far hills.
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (var x = 0; x <= VIEW_W; x += 60) {
      var hx = x - (scrollX * 0.12 % 120);
      ctx.lineTo(hx, GROUND_Y - 70 - Math.sin((hx + scrollX * 0.12) * 0.008) * 34);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Near hills with bare trees.
    ctx.fillStyle = stage.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (var x2 = 0; x2 <= VIEW_W; x2 += 48) {
      var hx2 = x2 - (scrollX * 0.3 % 96);
      ctx.lineTo(hx2, GROUND_Y - 34 - Math.sin((hx2 + scrollX * 0.3) * 0.012) * 18);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // A couple of bare trees on the near hill.
    ctx.strokeStyle = 'rgba(40, 24, 12, 0.7)';
    ctx.lineWidth = 3;
    for (var t = 0; t < 3; t++) {
      var tx = 140 + t * 330 - (scrollX * 0.3 % 660);
      if (tx < -40) tx += 660;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 40);
      ctx.lineTo(tx, GROUND_Y - 86);
      ctx.moveTo(tx, GROUND_Y - 66);
      ctx.lineTo(tx - 14, GROUND_Y - 82);
      ctx.moveTo(tx, GROUND_Y - 70);
      ctx.lineTo(tx + 13, GROUND_Y - 88);
      ctx.stroke();
    }

    // Falling leaves drifting past.
    ctx.fillStyle = 'rgba(214, 120, 40, 0.75)';
    for (var l = 0; l < 12; l++) {
      var lx = (l * 173 + time * 22 - scrollX * 0.5) % (VIEW_W + 40);
      if (lx < -20) lx += VIEW_W + 40;
      var ly = (l * 97 + time * 34) % 320 + 20;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(time + l) * 0.8);
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
  }

  // The ground strip: dirt with a grass top and scrolling tufts.
  function drawGround(ctx, scrollX, stage) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, GROUND_H);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (var x = 0; x < VIEW_W; x += 90) {
      var gx = x - (scrollX % 90);
      ctx.fillRect(gx, GROUND_Y + 22, 46, 4);
      ctx.fillRect(gx + 20, GROUND_Y + 44, 34, 4);
    }
    ctx.strokeStyle = 'rgba(60, 120, 40, 0.8)';
    ctx.lineWidth = 2;
    for (var t2 = 0; t2 < 14; t2++) {
      var tx2 = t2 * 73 - (scrollX % 73);
      ctx.beginPath();
      ctx.moveTo(tx2, GROUND_Y);
      ctx.lineTo(tx2 - 3, GROUND_Y - 9);
      ctx.moveTo(tx2 + 4, GROUND_Y);
      ctx.lineTo(tx2 + 7, GROUND_Y - 8);
      ctx.stroke();
    }
  }

  return {
    drawTurkey: drawTurkey,
    drawFarmer: drawFarmer,
    drawFence: drawFence,
    drawOven: drawOven,
    drawKnife: drawKnife,
    drawHaystack: drawHaystack,
    drawCorn: drawCorn,
    drawForestGate: drawForestGate,
    drawScenery: drawScenery,
    drawGround: drawGround,
  };
})();
