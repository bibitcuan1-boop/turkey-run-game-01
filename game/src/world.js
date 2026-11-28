// Gobble's Great Escape — the world.
// The road from the farmyard to the woods: scrolling scenery, the three
// stages, and everything the turkey must dodge or collect. Spawns are
// distance-driven so the run gets denser the further you get.

'use strict';

function World() {
  this.scrollX = 0;        // world pixels scrolled so far
  this.distanceM = 0;      // metres covered
  this.obstacles = [];     // {kind, x, y, w, h, ...}
  this.pickups = [];       // {kind, x, y, taken}
  this.knives = [];        // falling knives, separate for their telegraph
  this.nextSpawnAt = 420;  // world x of the next obstacle group
  this.nextHayAt = HAYSTACK_EVERY_M * PX_PER_M;
  this.stageIndex = 0;
  this.gateX = RUN_GOAL_M * PX_PER_M + TURKEY_X; // the turkey's own
  // world x is scrollX + TURKEY_X, so the gate sits one turkey-width past
  // the 1000m mark: the run ends the moment the turkey touches it, at
  // exactly 1000m on the distance meter
  this.escaped = false;
  this.speed = SPEED_BASE;
}

World.prototype.stage = function () {
  return STAGES[this.stageIndex];
};

World.prototype.reset = function () {
  this.scrollX = 0;
  this.distanceM = 0;
  this.obstacles = [];
  this.pickups = [];
  this.knives = [];
  this.nextSpawnAt = 420;
  this.nextHayAt = HAYSTACK_EVERY_M * PX_PER_M;
  this.stageIndex = 0;
  this.escaped = false;
  this.speed = SPEED_BASE;
};

World.prototype.currentSpeed = function (turkey) {
  var s = Math.min(SPEED_MAX, SPEED_BASE + (this.distanceM / 100) * SPEED_PER_100M);
  if (turkey.state === 'dash') s *= DASH_MULT;
  if (turkey.state === 'hide' || turkey.state === 'stumble') s *= 0.45;
  return s;
};

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Spawn one obstacle group at world x. The stage decides what can appear.
World.prototype.spawnGroup = function (x) {
  var stage = this.stage();
  var kinds = stage.hazards;
  var kind = kinds[Math.floor(Math.random() * kinds.length)];

  if (kind === 'fence') {
    this.obstacles.push({ kind: 'fence', x: x, y: GROUND_Y - 46, w: 52, h: 46 });
    // Corn arced over the fence rewards the jump that clears it.
    if (Math.random() < CORN_ARC_CHANCE) {
      for (var i = -1; i <= 1; i++) {
        this.pickups.push({
          kind: 'corn', x: x + i * 26,
          y: GROUND_Y - 108 - Math.abs(i) * -18 - (i === 0 ? 14 : 0),
          taken: false,
        });
      }
    }
  } else if (kind === 'oven') {
    this.obstacles.push({ kind: 'oven', x: x, y: GROUND_Y - 78, w: 68, h: 78 });
    if (Math.random() < 0.5) {
      this.pickups.push({ kind: 'corn', x: x + 90, y: GROUND_Y - 70, taken: false });
    }
  } else if (kind === 'knife') {
    // A knife is telegraphed: its shadow appears on the ground first, then
    // the blade drops where the turkey is about to be.
    var tx = x + 120;
    this.knives.push({
      kind: 'knife', x: tx, y: -40, vy: 0, w: 14, h: 46,
      state: 'warn', warnTime: KNIFE_WARN_TIME, targetX: tx,
    });
    SoundBank.knifeWhistle();
  }
};

World.prototype.spawnHaystack = function (x) {
  this.obstacles.push({ kind: 'haystack', x: x, y: GROUND_Y - 56, w: 84, h: 56 });
};

// The nearest haystack the turkey could duck into right now.
World.prototype.nearHaystack = function (turkey) {
  for (var i = 0; i < this.obstacles.length; i++) {
    var o = this.obstacles[i];
    if (o.kind !== 'haystack') continue;
    var sx = o.x - this.scrollX;
    if (Math.abs(sx - turkey.x) < 70) return o;
  }
  return null;
};

World.prototype.update = function (dt, turkey, farmer) {
  var speed = this.currentSpeed(turkey);
  this.speed = speed;
  // Speed is world pixels per frame at 60fps, so per second it is speed*60.
  var step = speed * 60 * dt;
  this.scrollX += step;
  this.distanceM = this.scrollX / PX_PER_M;

  // Stage changes: the scenery and the hazard table turn over. The stage
  // is the highest one whose start the turkey has passed — computed from
  // distance alone, so it can never flicker back to an earlier stage.
  var idx = 0;
  for (var s = 0; s < STAGES.length; s++) {
    if (this.distanceM >= STAGES[s].fromM) idx = s;
  }
  if (idx !== this.stageIndex) {
    this.stageIndex = idx;
    SoundBank.stage();
  }

  // Spawn obstacle groups ahead of the screen.
  var aheadX = this.scrollX + VIEW_W + 200;
  while (this.nextSpawnAt < aheadX) {
    this.spawnGroup(this.nextSpawnAt);
    var gap = OBSTACLE_GAP_MIN + Math.random() * (OBSTACLE_GAP_MAX - OBSTACLE_GAP_MIN);
    gap *= Math.max(0.72, 1 - this.distanceM / 1400); // denser late on
    this.nextSpawnAt += gap;
  }
  // Haystacks arrive on their own rhythm so there is always a hiding place.
  while (this.nextHayAt < aheadX) {
    this.spawnHaystack(this.nextHayAt);
    this.nextHayAt += HAYSTACK_EVERY_M * PX_PER_M * (0.85 + Math.random() * 0.3);
  }

  // Golden corn drifts in alone, high up, for the bold jumper.
  if (Math.random() < dt * 0.12) {
    this.pickups.push({
      kind: 'gold', x: this.scrollX + VIEW_W + 60,
      y: GROUND_Y - 150 - Math.random() * 40, taken: false,
    });
  }

  // Knives: warn, then fall fast, then stick in the ground and fade.
  for (var k = 0; k < this.knives.length; k++) {
    var kn = this.knives[k];
    if (kn.state === 'warn') {
      kn.warnTime -= dt;
      if (kn.warnTime <= 0) {
        kn.state = 'fall';
        kn.vy = KNIFE_FALL_SPEED;
      }
    } else if (kn.state === 'fall') {
      kn.y += kn.vy;
      kn.vy += 0.5;
      if (kn.y >= GROUND_Y - kn.h) {
        kn.y = GROUND_Y - kn.h;
        kn.state = 'stuck';
        kn.stuckTime = 0.9;
      }
    } else if (kn.state === 'stuck') {
      kn.stuckTime -= dt;
    }
  }

  // Drop anything far behind the screen.
  var cut = this.scrollX - 200;
  this.obstacles = this.obstacles.filter(function (o) { return o.x > cut; });
  this.pickups = this.pickups.filter(function (p) { return !p.taken && p.x > cut; });
  this.knives = this.knives.filter(function (kn) {
    return kn.state !== 'stuck' || kn.stuckTime > 0;
  });

  // The forest gate: once its world x scrolls on screen, the run is won
  // the moment the turkey reaches it.
  if (this.scrollX + TURKEY_X >= this.gateX) this.escaped = true;
};

// Collisions. Returns a list of events for the main loop to score:
// 'hit-fence' | 'hit-oven' | 'hit-knife' | 'corn' | 'gold'.
World.prototype.collide = function (turkey) {
  var events = [];
  if (turkey.hidden) return events; // hay hides you from everything
  var tb = turkey.hitbox();

  for (var i = 0; i < this.obstacles.length; i++) {
    var o = this.obstacles[i];
    var sx = o.x - this.scrollX;
    var box = { x: sx - o.w / 2, y: o.y, w: o.w, h: o.h };
    if (o.kind === 'haystack') continue;
    if (o.kind === 'fence') {
      // A fence only hurts when the turkey is low enough to clip it.
      box.y = o.y + 8;
      box.h = o.h - 8;
    }
    if (rectsOverlap(tb, box)) {
      events.push(o.kind === 'oven' ? 'hit-oven' : 'hit-fence');
      // Push the obstacle behind so one fence cannot hit twice.
      o.x = this.scrollX - 300;
    }
  }

  for (var j = 0; j < this.knives.length; j++) {
    var kn = this.knives[j];
    if (kn.state !== 'fall' && kn.state !== 'stuck') continue;
    var kb = { x: kn.targetX - this.scrollX - 7, y: kn.y, w: 14, h: kn.h };
    if (turkey.state === 'dash') continue; // a dash ducks under the blade
    if (rectsOverlap(tb, kb)) {
      events.push('hit-knife');
      kn.state = 'stuck';
      kn.stuckTime = 0.4;
    }
  }

  for (var p = 0; p < this.pickups.length; p++) {
    var pk = this.pickups[p];
    if (pk.taken) continue;
    var pb = { x: pk.x - this.scrollX - 12, y: pk.y - 14, w: 24, h: 28 };
    if (rectsOverlap(tb, pb)) {
      pk.taken = true;
      events.push(pk.kind === 'gold' ? 'gold' : 'corn');
    }
  }

  return events;
};

World.prototype.draw = function (ctx, time, turkey, farmer) {
  var stage = this.stage();
  Art.drawScenery(ctx, this.scrollX, stage, time);
  Art.drawGround(ctx, this.scrollX, stage);

  // The forest gate, when it is in view.
  var gateScreenX = this.gateX - this.scrollX;
  if (gateScreenX > -120 && gateScreenX < VIEW_W + 120) {
    Art.drawForestGate(ctx, gateScreenX, GROUND_Y);
  }

  // Haystacks first (the turkey hides behind them), then fences and ovens.
  for (var i = 0; i < this.obstacles.length; i++) {
    var o = this.obstacles[i];
    var sx = o.x - this.scrollX;
    if (sx < -100 || sx > VIEW_W + 100) continue;
    if (o.kind === 'fence') Art.drawFence(ctx, sx, GROUND_Y);
    else if (o.kind === 'oven') Art.drawOven(ctx, sx, GROUND_Y, time * 3);
    else if (o.kind === 'haystack') {
      var hidingHere = turkey.hidden && Math.abs(sx - turkey.x) < 70;
      Art.drawHaystack(ctx, sx, GROUND_Y, hidingHere);
    }
  }

  // Corn, bobbing gently.
  for (var p = 0; p < this.pickups.length; p++) {
    var pk = this.pickups[p];
    if (pk.taken) continue;
    var px = pk.x - this.scrollX;
    if (px < -40 || px > VIEW_W + 40) continue;
    Art.drawCorn(ctx, px, pk.y, pk.kind === 'gold', Math.sin(time * 3 + pk.x) * 3);
  }

  // Knives: a warning shadow on the ground, then the falling blade.
  for (var k = 0; k < this.knives.length; k++) {
    var kn = this.knives[k];
    var kx = kn.targetX - this.scrollX;
    if (kx < -60 || kx > VIEW_W + 60) continue;
    if (kn.state === 'warn') {
      var pulse = 0.4 + Math.sin(time * 18) * 0.25;
      ctx.fillStyle = 'rgba(200, 30, 30, ' + pulse.toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(kx, GROUND_Y + 6, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200, 30, 30, 0.9)';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', kx, GROUND_Y - 44);
    } else {
      Art.drawKnife(ctx, kx, kn.y + 23, 0);
    }
  }

  farmer.draw(ctx, turkey.x);
  turkey.draw(ctx);
};
