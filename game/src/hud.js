// Gobble's Great Escape — HUD and screens.
// Everything the player reads: the in-run HUD (score, distance, lives, the
// farmer's threat), the title screen, the pause card and the two end
// screens. Buttons are canvas regions with hit-testing in main.js.

'use strict';

var Hud = (function () {

  function panel(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill || 'rgba(20, 14, 8, 0.72)';
    ctx.strokeStyle = stroke || 'rgba(232, 192, 122, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();
  }

  function button(ctx, b, hover) {
    ctx.fillStyle = hover ? '#e8a33d' : '#c97b2d';
    ctx.strokeStyle = '#5d3a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  }

  function heart(ctx, x, y, full, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale || 1, scale || 1);
    ctx.fillStyle = full ? '#d64545' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-9, -3, -6, -10, 0, -5);
    ctx.bezierCurveTo(6, -10, 9, -3, 0, 6);
    ctx.fill();
    ctx.restore();
  }

  // The in-run HUD: score and distance top-left, lives top-right, the
  // farmer's threat bar and the stage name across the top.
  function drawHud(ctx, game) {
    var s = game.score;
    var dist = Math.floor(game.world.distanceM);
    var stage = game.world.stage();

    // Score block.
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillStyle = '#fff7e8';
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 4;
    ctx.fillText('SCORE ' + Math.floor(s), 16, 34);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(dist + 'm / ' + RUN_GOAL_M + 'm', 16, 56);

    // Distance progress: a little road to the woods.
    var pw = 210, px = 16, py = 66;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(px, py, pw, 9, 5);
    ctx.fill();
    ctx.fillStyle = '#7cb342';
    var frac = Math.min(1, dist / RUN_GOAL_M);
    ctx.beginPath();
    ctx.roundRect(px, py, Math.max(9, pw * frac), 9, 5);
    ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('🌲', px + pw + 6, py + 10);

    // Lives as hearts, top-right.
    for (var i = 0; i < START_LIVES; i++) {
      heart(ctx, VIEW_W - 28 - i * 30, 30, i < game.lives, 1.15);
    }

    // The farmer's threat: a bar that fills as he closes in.
    var bw = 180, bx = VIEW_W - bw - 16, by = 48;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, 10, 5);
    ctx.fill();
    var threat = game.farmer.threat();
    ctx.fillStyle = threat > 0.66 ? '#d64545' : (threat > 0.33 ? '#e8a33d' : '#7cb342');
    ctx.beginPath();
    ctx.roundRect(bx, by, Math.max(10, bw * threat), 10, 5);
    ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('FARMER', bx + bw, by - 6);
    ctx.textAlign = 'left';

    // Stage name, centred.
    ctx.fillStyle = 'rgba(255,247,232,0.92)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, VIEW_W / 2, 30);
    ctx.shadowBlur = 0;

    // Mute hint, bottom-right.
    ctx.fillStyle = 'rgba(255,247,232,0.75)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(SoundBank.isMuted() ? 'M — sound OFF' : 'M — mute', VIEW_W - 14, VIEW_H - 12);
    ctx.textAlign = 'left';

    // "SPOTTED!" flash when the farmer is right behind you.
    if (threat > 0.8 && game.state === 'play') {
      var blink = Math.floor(game.time * 6) % 2 === 0;
      if (blink) {
        ctx.fillStyle = '#ff5252';
        ctx.font = 'bold 26px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('HE’S RIGHT BEHIND YOU!', VIEW_W / 2, 96);
        ctx.textAlign = 'left';
      }
    }
  }

  function drawTitle(ctx, game, hoverButton) {
    // Dim the farmyard behind the card.
    ctx.fillStyle = 'rgba(30, 16, 6, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    panel(ctx, VIEW_W / 2 - 330, 66, 660, 396, 'rgba(28, 18, 8, 0.82)');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('GOBBLE’S', VIEW_W / 2, 132);
    ctx.fillStyle = '#fff7e8';
    ctx.fillText('GREAT ESCAPE', VIEW_W / 2, 182);
    ctx.fillStyle = '#e8c07a';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(GAME_SUBTITLE, VIEW_W / 2, 214);

    ctx.fillStyle = '#fff7e8';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer has the oven hot and the', VIEW_W / 2, 252);
    ctx.fillText('carving knife out. Run 1000 metres to the woods — and don’t', VIEW_W / 2, 274);
    ctx.fillText('get caught.', VIEW_W / 2, 296);

    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('SPACE / ↑ / CLICK — jump      SHIFT — dash      ↓ — hide in hay', VIEW_W / 2, 330);
    ctx.fillStyle = '#fff7e8';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Grab corn for points. A dash ducks under knives. Hay hides you from the farmer.', VIEW_W / 2, 354);

    var startBtn = { x: VIEW_W / 2 - 110, y: 380, w: 220, h: 48, label: '▶  START RUN' };
    button(ctx, startBtn, hoverButton === 'start');
    game.buttons = { start: startBtn };

    if (game.best > 0) {
      ctx.fillStyle = '#e8c07a';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('Best escape: ' + game.best + ' points', VIEW_W / 2, 448);
    }
    ctx.textAlign = 'left';
  }

  function drawEnd(ctx, game, hoverButton) {
    var won = game.state === 'escaped';
    ctx.fillStyle = won ? 'rgba(20, 50, 20, 0.5)' : 'rgba(50, 10, 10, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    panel(ctx, VIEW_W / 2 - 310, 96, 620, 330, 'rgba(28, 18, 8, 0.85)');

    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#aeea7a' : '#ff8a7a';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 168);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(won ? WIN_LINE : LOSE_LINE, VIEW_W / 2, 202);

    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('Score: ' + Math.floor(game.score) + '      Distance: ' + Math.floor(game.world.distanceM) + 'm', VIEW_W / 2, 248);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#fff7e8';
    var cornLine = 'Corn collected: ' + game.cornCount + '   •   Best: ' + game.best;
    ctx.fillText(cornLine, VIEW_W / 2, 276);
    if (!won) {
      ctx.fillText('The farmer is already sharpening the knife for next year.', VIEW_W / 2, 302);
    } else {
      ctx.fillText('The woods are safe. The farmer can keep his dinner.', VIEW_W / 2, 302);
    }

    var againBtn = { x: VIEW_W / 2 - 110, y: 336, w: 220, h: 48, label: '↻  RUN AGAIN' };
    button(ctx, againBtn, hoverButton === 'again');
    game.buttons = { again: againBtn };
    ctx.textAlign = 'left';
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, VIEW_W / 2 - 170, VIEW_H / 2 - 60, 340, 120, 'rgba(28, 18, 8, 0.88)');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 8);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 26);
    ctx.textAlign = 'left';
  }

  return {
    drawHud: drawHud,
    drawTitle: drawTitle,
    drawEnd: drawEnd,
    drawPaused: drawPaused,
    panel: panel,
    button: button,
  };
})();
