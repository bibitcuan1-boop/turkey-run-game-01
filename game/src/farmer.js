// Gobble's Great Escape — the farmer.
// The chase. The farmer trails behind the turkey by a gap in pixels. A
// stumble lets him close in; clean running lets the turkey pull away; a
// good hide makes him lose the trail entirely and stop to search. When the
// gap closes to zero, the turkey is caught.

'use strict';

function Farmer() {
  this.gap = FARMER_START_GAP; // pixels behind the turkey
  this.chasePhase = 0;         // drives his pounding legs
  this.searching = 0;          // seconds left of standing and searching
  this.yelling = 0;            // seconds left of the "HEY!" shout
  this.caught = false;
}

Farmer.prototype.reset = function () {
  this.gap = FARMER_START_GAP;
  this.searching = 0;
  this.yelling = 0;
  this.caught = false;
};

// The turkey stumbled: the farmer lunges closer and shouts. The gap may
// close all the way to zero — a turkey that hides too long and then
// stumbles gets caught with lives to spare.
Farmer.prototype.onStumble = function (gain) {
  this.gap -= gain;
  this.yelling = 0.9;
  if (this.gap < 0) this.gap = 0;
  SoundBank.farmerYell();
};

// The turkey vanished into a haystack: the farmer loses the trail, stops
// dead and looks around, giving the turkey room to breathe.
Farmer.prototype.onLostTrail = function () {
  this.gap += FARMER_HIDE_LOSS;
  this.searching = FARMER_SEARCH_TIME;
  this.yelling = 0;
};

// How close he is, 0 (far away) to 1 (breathing down your neck).
Farmer.prototype.threat = function () {
  return 1 - Math.max(0, Math.min(1, this.gap / FARMER_START_GAP));
};

Farmer.prototype.update = function (dt, turkey, stage) {
  if (this.caught) return;
  this.chasePhase += dt * 11;
  if (this.yelling > 0) this.yelling -= dt;

  if (this.searching > 0) {
    // Standing still, scanning the haystacks. The gap does not change.
    this.searching -= dt;
    return;
  }

  // Clean running pulls away; the farmer is always a little slower than a
  // turkey at full tilt, which is the only reason any turkey escapes.
  var aggression = stage ? stage.farmerAggression : 1;
  var fallback = FARMER_CLEAN_FALLBACK * aggression;
  if (turkey.state !== 'stumble' && turkey.state !== 'hide') {
    this.gap += fallback * dt;
    if (this.gap > FARMER_START_GAP) this.gap = FARMER_START_GAP;
  }

  // Hiding freezes the chase from the turkey's side: the farmer keeps
  // coming, but slowly, peering into the hay.
  if (turkey.state === 'hide') {
    this.gap -= 14 * dt;
    if (this.gap < 60) this.gap = 60;
  }

  if (this.gap <= 0) {
    this.gap = 0;
    this.caught = true;
  }
};

Farmer.prototype.draw = function (ctx, turkeyX) {
  var x = turkeyX - this.gap - 46;
  if (x < -70) return; // still off-screen, only his shadow warns you
  var scale = 1.05;
  var searching = this.searching > 0;
  // When searching he stands still and looks around, arms akimbo.
  Art.drawFarmer(ctx, x, GROUND_Y + 6, scale, searching ? 0 : this.chasePhase, {});
  if (this.yelling > 0) {
    ctx.save();
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#7a1f1f';
    ctx.lineWidth = 4;
    ctx.strokeText('HEY!', x + 10, GROUND_Y - 108);
    ctx.fillText('HEY!', x + 10, GROUND_Y - 108);
    ctx.restore();
  }
  if (searching) {
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#3a2a12';
    ctx.lineWidth = 3;
    ctx.strokeText('WHERE’D IT GO?', x + 10, GROUND_Y - 108);
    ctx.fillText('WHERE’D IT GO?', x + 10, GROUND_Y - 108);
    ctx.restore();
  }
};
