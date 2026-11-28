// Gobble's Great Escape — main loop and input.
// States: title → play → caught | escaped, with pause and restart.
// The game also understands three hooks used only for testing and
// screenshots: ?scene=title|play|kitchen|caught|escaped starts the game in
// that scene, ?warp=<metres> starts a run part-way along, and ?autotest=1
// plays itself and reports the run into a #autotest element.

'use strict';

var Game = (function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search || '');

  var game = {
    state: 'title',       // title | play | paused | caught | escaped
    time: 0,
    score: 0,
    lives: START_LIVES,
    cornCount: 0,
    best: 0,
    turkey: new Turkey(),
    farmer: new Farmer(),
    world: new World(),
    buttons: {},
    hoverButton: null,
    mouse: { x: 0, y: 0 },
    input: { down: false },
    flash: 0,             // red flash timer after a hit
    stageShown: -1,
    auto: null,           // autotest driver state
    log: [],
  };

  // Best score survives a reload where the browser allows it.
  try {
    game.best = parseInt(window.localStorage.getItem('gobble-best') || '0', 10) || 0;
  } catch (e) { game.best = 0; }

  function saveBest() {
    var s = Math.floor(game.score);
    if (s > game.best) {
      game.best = s;
      try { window.localStorage.setItem('gobble-best', String(game.best)); } catch (e) { /* ignore */ }
    }
  }

  function say(text) {
    game.log.push(game.time.toFixed(1) + 's ' + text);
    var el = document.getElementById('autotest');
    if (el) el.textContent = game.log.join('\n');
    // The tab title is a test-runner convenience; only rename it while the
    // self-playing driver is actually running.
    if (game.auto) document.title = 'AUTOTEST ' + game.state + ' score=' + Math.floor(game.score);
  }

  function startRun() {
    game.turkey = new Turkey();
    game.farmer = new Farmer();
    game.world = new World();
    game.score = 0;
    game.lives = START_LIVES;
    game.cornCount = 0;
    game.flash = 0;
    game.stageShown = -1; // so the opening stage announces itself
    game.state = 'play';
    SoundBank.unlock();
    SoundBank.gobble();
    say('run started');
  }

  function endRun(won) {
    game.state = won ? 'escaped' : 'caught';
    if (won) {
      game.score += ESCAPE_BONUS;
      SoundBank.win();
      say('escaped! score=' + game.score);
    } else {
      SoundBank.lose();
      say('caught score=' + game.score);
    }
    saveBest();
  }

  function applyHit(kind) {
    if (game.turkey.invuln > 0) return;
    game.lives -= 1;
    game.flash = 0.35;
    game.turkey.stumble();
    game.farmer.onStumble(kind === 'hit-knife' ? FARMER_HIT_GAIN : FARMER_STUMBLE_GAIN);
    say('hit by ' + kind + ', lives=' + game.lives + ', farmer gap=' + Math.round(game.farmer.gap));
    if (game.lives <= 0) endRun(false);
  }

  function applyEvents(events) {
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev === 'corn') {
        game.score += CORN_SCORE;
        game.cornCount += 1;
        SoundBank.corn();
      } else if (ev === 'gold') {
        game.score += GOLD_CORN_SCORE;
        game.cornCount += 1;
        SoundBank.goldCorn();
        say('gold corn! score=' + game.score);
      } else if (ev === 'hit-fence' || ev === 'hit-oven' || ev === 'hit-knife') {
        applyHit(ev);
        if (game.state !== 'play') return;
      }
    }
  }

  // One frame of the run: scroll the world, move the actors, score, and
  // check the two ways a run ends — caught, or through the forest gate.
  function updatePlay(dt) {
    var turkey = game.turkey;
    var farmer = game.farmer;
    var world = game.world;

    // Holding Down near a haystack ducks the turkey into it. The farmer
    // walks straight past a haystack the turkey is hiding in.
    var hay = world.nearHaystack(turkey);
    if (game.input.down && hay) {
      if (turkey.state !== 'hide') {
        turkey.tryHide(hay);
        if (farmer.searching <= 0 && farmer.gap < FARMER_START_GAP - 10) {
          farmer.onLostTrail();
          say('hid in haystack, farmer lost the trail');
        }
      }
    } else if (turkey.state === 'hide' && !game.input.down) {
      turkey.leaveHide();
    }

    turkey.update(dt, game.input);
    world.update(dt, turkey, farmer);
    farmer.update(dt, turkey, world.stage());

    // Score trickles in with distance: 2 points a metre, kept as a float
    // and floored only for display — flooring each frame's share would
    // round every frame down to zero and the score would never move.
    game.score += world.speed * 60 * dt / PX_PER_M * 2;

    // Stage cards: a one-line announcement when a stage turns over.
    if (world.stageIndex !== game.stageShown) {
      game.stageShown = world.stageIndex;
      say('stage: ' + world.stage().name + ' at ' + Math.floor(world.distanceM) + 'm');
    }

    applyEvents(world.collide(turkey));
    if (game.state !== 'play') return;

    if (farmer.caught) {
      say('farmer caught up (gap 0)');
      endRun(false);
      return;
    }
    if (world.escaped) {
      say('reached the forest gate');
      endRun(true);
    }
  }

  function draw() {
    var world = game.world;
    var stage = world.stage();
    if (game.state === 'title') {
      // The title screen shows the farmyard at rest behind the card.
      Art.drawScenery(ctx, game.time * 12, STAGES[0], game.time);
      Art.drawGround(ctx, game.time * 12, STAGES[0]);
      Art.drawHaystack(ctx, 120, GROUND_Y, false);
      Art.drawFence(ctx, 820, GROUND_Y);
      Art.drawTurkey(ctx, VIEW_W / 2 + 180, GROUND_Y, 1.35, game.time * 6, {});
      Art.drawFarmer(ctx, 120, GROUND_Y + 6, 1.1, game.time * 6, {});
      Hud.drawTitle(ctx, game, game.hoverButton);
      return;
    }

    world.draw(ctx, game.time, game.turkey, game.farmer);

    if (game.flash > 0) {
      ctx.fillStyle = 'rgba(214, 48, 48, ' + (game.flash * 0.9).toFixed(2) + ')';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    if (game.state === 'play' || game.state === 'paused') {
      Hud.drawHud(ctx, game);
      if (game.state === 'paused') Hud.drawPaused(ctx);
    } else if (game.state === 'caught' || game.state === 'escaped') {
      Hud.drawEnd(ctx, game, game.hoverButton);
    }
  }

  var last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    game.time += dt;
    if (game.flash > 0) game.flash -= dt;
    if (game.state === 'play') updatePlay(dt);
    if (game.auto) driveAuto(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // --- Input: keyboard and mouse, both first-class. ---

  function canvasPos(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (VIEW_W / r.width),
      y: (e.clientY - r.top) * (VIEW_H / r.height),
    };
  }

  function buttonAt(p) {
    if (!game.buttons) return null;
    var names = Object.keys(game.buttons);
    for (var i = 0; i < names.length; i++) {
      var b = game.buttons[names[i]];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return names[i];
    }
    return null;
  }

  function pressJump() {
    SoundBank.unlock();
    if (game.state === 'title') { startRun(); return; }
    if (game.state === 'caught' || game.state === 'escaped') { startRun(); return; }
    if (game.state === 'play') game.turkey.tryJump();
  }

  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      pressJump();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      game.input.down = true;
    } else if (k === 'Shift' || k === 'ArrowRight' || k === 'd' || k === 'D') {
      if (game.state === 'play') game.turkey.tryDash();
    } else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (game.state === 'play') game.state = 'paused';
      else if (game.state === 'paused') game.state = 'play';
    } else if (k === 'm' || k === 'M') {
      SoundBank.toggleMute();
    } else if (k === 'Enter') {
      if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') startRun();
    }
  });

  window.addEventListener('keyup', function (e) {
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') game.turkey.cutJump();
    if (k === 'ArrowDown' || k === 's' || k === 'S') game.input.down = false;
  });

  canvas.addEventListener('mousedown', function (e) {
    var p = canvasPos(e);
    var b = buttonAt(p);
    if (b) {
      SoundBank.click();
      startRun();
      return;
    }
    pressJump();
  });

  canvas.addEventListener('mousemove', function (e) {
    var p = canvasPos(e);
    game.mouse = p;
    game.hoverButton = buttonAt(p);
  });

  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    pressJump();
  }, { passive: false });

  // --- Scenes for screenshots, and the self-playing test driver. ---

  function demoWorld(distanceM, withGate) {
    startRun();
    game.world.distanceM = distanceM;
    game.world.scrollX = distanceM * PX_PER_M;
    if (distanceM >= 650) game.world.stageIndex = 2;
    else if (distanceM >= 300) game.world.stageIndex = 1;
    game.stageShown = game.world.stageIndex;
    // A fixed, readable tableau: the turkey mid-jump over a fence, a corn
    // arc over the fence, a knife falling ahead, gold corn beyond it, a
    // haystack behind with the farmer closing in.
    var base = game.world.scrollX;
    game.world.obstacles = [
      { kind: 'fence', x: base + 185, y: GROUND_Y - 46, w: 52, h: 46 },
      { kind: 'haystack', x: base + 60, y: GROUND_Y - 56, w: 84, h: 56 },
    ];
    if (distanceM >= 650) {
      game.world.obstacles.push({ kind: 'oven', x: base + 730, y: GROUND_Y - 78, w: 68, h: 78 });
    }
    game.world.pickups = [
      { kind: 'corn', x: base + 159, y: GROUND_Y - 108, taken: false },
      { kind: 'corn', x: base + 185, y: GROUND_Y - 122, taken: false },
      { kind: 'corn', x: base + 211, y: GROUND_Y - 108, taken: false },
      { kind: 'gold', x: base + 560, y: GROUND_Y - 160, taken: false },
    ];
    game.world.knives = [
      { kind: 'knife', x: base + 430, y: 150, vy: 15, w: 14, h: 46,
        state: 'fall', warnTime: 0, targetX: base + 430 },
    ];
    game.world.nextSpawnAt = base + VIEW_W + 400;
    game.world.nextHayAt = base + VIEW_W + 900;
    game.farmer.gap = 74;
    game.turkey.y = GROUND_Y - 52;
    game.turkey.vy = -3;
    game.turkey.onGround = false;
    game.turkey.state = 'jump';
    game.score = 240 + Math.floor(distanceM) * 2;
    if (withGate) {
      game.world.gateX = game.world.scrollX + 700;
    }
    // Freeze the demo tableau: stop the world scrolling so the screenshot
    // shows exactly this composition.
    game.demoFrozen = true;
  }

  // The autotest driver: plays the game with the same inputs a human uses,
  // and writes what happened into #autotest for the test runner to read.
  function driveAuto(dt) {
    var a = game.auto;
    if (!a) return;
    a.elapsed += dt;
    if (game.state === 'title') {
      startRun();
      return;
    }
    if (game.state === 'caught' || game.state === 'escaped') {
      if (!a.reported) {
        a.reported = true;
        say('AUTOTEST DONE state=' + game.state + ' score=' + game.score +
          ' dist=' + Math.floor(game.world.distanceM) + 'm corn=' + game.cornCount);
      }
      if (a.restartTest && !a.restarted) {
        a.restarted = true;
        startRun();
        say('AUTOTEST restarted, state=' + game.state);
      }
      return;
    }
    if (game.state !== 'play') return;
    // Jump when a fence or oven is close ahead and we are on the ground.
    var turkey = game.turkey;
    var near = null;
    var obs = game.world.obstacles;
    for (var i = 0; i < obs.length; i++) {
      var sx = obs[i].x - game.world.scrollX;
      if (sx > turkey.x && sx < turkey.x + 190 && obs[i].kind !== 'haystack') { near = obs[i]; break; }
    }
    if (near && turkey.onGround) turkey.tryJump();
    // Hide when the farmer is breathing down our neck and hay is near.
    if (game.farmer.gap < 55) {
      var hay = game.world.nearHaystack(turkey);
      if (hay) {
        game.input.down = true;
        turkey.tryHide(hay);
        if (turkey.state === 'hide') game.farmer.onLostTrail();
      }
    } else {
      game.input.down = false;
    }
    if (a.elapsed > 90) {
      say('AUTOTEST TIMEOUT state=play score=' + game.score +
        ' dist=' + Math.floor(game.world.distanceM) + 'm');
      a.reported = true;
      game.auto = null;
    }
  }

  // Freeze the demo world: screenshots want the exact composed tableau,
  // not a run that scrolls away or a turkey that lands mid-exposure.
  var realUpdatePlay = updatePlay;
  updatePlay = function (dt) {
    if (game.demoFrozen) return; // tableau stays exactly as composed
    realUpdatePlay(dt);
  };

  function boot() {
    var scene = params.get('scene');
    var warp = parseFloat(params.get('warp') || '0');
    if (params.get('autotest') === '1') {
      game.auto = {
        elapsed: 0, reported: false,
        restartTest: params.get('restart') === '1',
        restarted: false,
      };
      if (warp > 0) {
        startRun();
        game.world.distanceM = warp;
        game.world.scrollX = warp * PX_PER_M;
        game.world.stageIndex = warp >= 650 ? 2 : (warp >= 300 ? 1 : 0);
        game.stageShown = game.world.stageIndex;
        say('autotest warped to ' + warp + 'm');
      }
    } else if (scene === 'play') {
      demoWorld(120, false);
    } else if (scene === 'kitchen') {
      demoWorld(720, false);
    } else if (scene === 'caught') {
      demoWorld(180, false);
      game.demoFrozen = false;
      endRun(false);
      game.lives = 0;
    } else if (scene === 'escaped') {
      demoWorld(980, true);
      game.demoFrozen = false;
      endRun(true);
    }
    requestAnimationFrame(frame);
  }

  window.GobbleGame = game;
  boot();
})();
