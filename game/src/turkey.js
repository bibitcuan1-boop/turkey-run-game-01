// Gobble's Great Escape — the turkey.
// The player. A small state machine: run, jump, dash, hide, stumble.
// The turkey runs in place at TURKEY_X while the world scrolls past it.

'use strict';

function Turkey() {
  this.x = TURKEY_X;
  this.y = GROUND_Y;       // feet on the ground when running
  this.vy = 0;             // vertical velocity while airborne
  this.w = 40;             // hitbox width
  this.h = 46;             // hitbox height (feet to head)
  this.state = 'run';      // run | jump | dash | hide | stumble
  this.runPhase = 0;       // drives the leg animation
  this.dashTime = 0;
  this.dashCooldown = 0;
  this.hideTime = 0;
  this.invuln = 0;         // seconds of flashing invulnerability left
  this.stumbleTime = 0;
  this.hidden = false;     // inside a haystack right now
  this.onGround = true;
}

Turkey.prototype.isAirborne = function () {
  return this.state === 'jump' || !this.onGround;
};

// Pressed jump: only from the ground, and never while hiding.
Turkey.prototype.tryJump = function () {
  if (!this.onGround || this.state === 'hide' || this.state === 'stumble') return false;
  this.vy = JUMP_VEL;
  this.onGround = false;
  this.state = 'jump';
  SoundBank.jump();
  return true;
};

// Letting go early cuts the jump short: a small hop instead of a full one.
Turkey.prototype.cutJump = function () {
  if (this.state === 'jump' && this.vy < 0) this.vy *= JUMP_CUT;
};

// A dash is a short burst of speed that also ducks under falling knives.
Turkey.prototype.tryDash = function () {
  if (this.dashCooldown > 0 || this.state === 'hide' || this.state === 'stumble') return false;
  this.dashTime = DASH_TIME;
  this.dashCooldown = DASH_COOLDOWN;
  this.state = 'dash';
  SoundBank.dash();
  return true;
};

// Slip into a haystack. While hidden the farmer cannot see you, knives
// pass over, and the run pauses — but you cannot move either.
Turkey.prototype.tryHide = function (nearHaystack) {
  if (!nearHaystack || !this.onGround || this.state === 'stumble') return false;
  if (this.state !== 'hide') {
    this.state = 'hide';
    this.hidden = true;
    this.hideTime = 0;
    SoundBank.hide();
  }
  return true;
};

Turkey.prototype.leaveHide = function () {
  if (this.state === 'hide') {
    this.state = 'run';
    this.hidden = false;
  }
};

// A hit: lose the moment, flash invulnerable, and stumble. The caller
// decides the life loss; the turkey only plays the stumble.
Turkey.prototype.stumble = function () {
  if (this.invuln > 0) return false;
  this.state = 'stumble';
  this.stumbleTime = 0.45;
  this.invuln = HIT_INVULN;
  this.hidden = false;
  SoundBank.hit();
  return true;
};

Turkey.prototype.update = function (dt, input) {
  if (this.dashCooldown > 0) this.dashCooldown -= dt;
  if (this.invuln > 0) this.invuln -= dt;

  if (this.state === 'stumble') {
    this.stumbleTime -= dt;
    if (this.stumbleTime <= 0) this.state = this.onGround ? 'run' : 'jump';
  }

  if (this.state === 'dash') {
    this.dashTime -= dt;
    if (this.dashTime <= 0) this.state = this.onGround ? 'run' : 'jump';
  }

  if (this.state === 'hide') this.hideTime += dt;

  // Vertical physics.
  if (!this.onGround) {
    this.vy += GRAVITY;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'jump') this.state = 'run';
    }
  }

  // The run cycle never stops while the game runs.
  if (this.state === 'run' || this.state === 'dash') {
    this.runPhase += dt * (this.state === 'dash' ? 22 : 13);
  }

  // Hiding is a hold: release the key and the turkey pops back out.
  if (this.state === 'hide' && !input.down) this.leaveHide();
};

// The turkey's hitbox, shrunk a little so near misses feel fair.
Turkey.prototype.hitbox = function () {
  var h = this.state === 'dash' ? this.h * 0.62 : this.h;
  return {
    x: this.x - this.w / 2 + 6,
    y: this.y - h + 4,
    w: this.w - 12,
    h: h - 4,
  };
};

Turkey.prototype.draw = function (ctx) {
  // Flash while invulnerable: the turkey blinks in and out.
  if (this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0) return;
  var scale = this.state === 'dash' ? 0.92 : 1;
  Art.drawTurkey(ctx, this.x, this.y, scale, this.runPhase, { hidden: this.hidden });
};
