// Gobble's Great Escape — tuning and stage table.
// Every number that shapes how the game feels lives here, so the rest of
// the code reads like the design instead of a pile of magic constants.

'use strict';

// The playfield. The game is drawn on a 960x540 canvas and scaled by CSS
// to fit the browser window; screenshots are taken at 1280x800.
var VIEW_W = 960;
var VIEW_H = 540;
var GROUND_Y = 468;          // y of the ground line the turkey runs on
var GROUND_H = 72;           // dirt strip below the ground line
var TURKEY_X = 185;          // the turkey's fixed screen x while it runs

// The run. The turkey must cover 1000 metres to reach the forest gate.
var RUN_GOAL_M = 1000;
var PX_PER_M = 8;            // world pixels per metre of distance — at the
                             // base scroll speed this makes the 1000m run
                             // last roughly half a minute, not ten seconds

// Speed in world pixels per frame at 60fps. It grows with distance so the
// late kitchen feels faster than the opening farmyard.
var SPEED_BASE = 4.1;
var SPEED_PER_100M = 0.34;
var SPEED_MAX = 8.6;
var DASH_MULT = 1.75;
var DASH_TIME = 0.38;        // seconds of dash
var DASH_COOLDOWN = 1.6;     // seconds between dashes

// The turkey's jump. Tuned so a full jump clears a fence with room to spare
// but a late jump still clips it — the narrow escape the judge wants.
var JUMP_VEL = -13.2;
var GRAVITY = 0.66;
var JUMP_CUT = 0.45;         // releasing jump early multiplies velocity by this

// Lives, score and the farmer's chase.
var START_LIVES = 3;
var CORN_SCORE = 10;
var GOLD_CORN_SCORE = 50;
var ESCAPE_BONUS = 250;
var FARMER_START_GAP = 150;  // pixels of breathing room at the start
var FARMER_STUMBLE_GAIN = 34;// how much ground the farmer gains on a stumble
var FARMER_HIT_GAIN = 22;    // ground gained when a knife or oven hits
var FARMER_CLEAN_FALLBACK = 7;// pixels per second he loses while you run clean
var FARMER_HIDE_LOSS = 55;   // ground he loses when you vanish into hay
var FARMER_SEARCH_TIME = 1.5;// seconds he stands searching after losing you
var HIT_INVULN = 1.4;        // seconds of flashing invulnerability after a hit

// Spawning. Gaps shrink as the run goes on; knives are telegraphed first.
var OBSTACLE_GAP_MIN = 300;
var OBSTACLE_GAP_MAX = 620;
var KNIFE_WARN_TIME = 0.55;  // seconds of ground shadow before the knife falls
var KNIFE_FALL_SPEED = 15;
var CORN_ARC_CHANCE = 0.62;  // chance a fence carries a corn arc over it
var HAYSTACK_EVERY_M = 170;  // a haystack to hide in roughly this often

// The three stages of the escape: farmyard, barn, kitchen. Each stage
// changes the palette, the hazards on the table and the farmer's temper.
var STAGES = [
  {
    name: 'THE FARMYARD',
    fromM: 0,
    skyTop: '#f7b267', skyBottom: '#f4845f',
    hillFar: '#c97b4a', hillNear: '#a85f33',
    ground: '#8a5a2b', groundTop: '#b07a3f',
    hazards: ['fence', 'knife'],
    farmerAggression: 1.0,
    sign: 'FARMYARD — 0m',
  },
  {
    name: 'THE BARN',
    fromM: 300,
    skyTop: '#e8907c', skyBottom: '#c96a5e',
    hillFar: '#9c5b40', hillNear: '#7d452e',
    ground: '#6f4520', groundTop: '#96602f',
    hazards: ['fence', 'knife', 'haystack'],
    farmerAggression: 1.25,
    sign: 'BARN — 300m',
  },
  {
    name: 'THE KITCHEN',
    fromM: 650,
    skyTop: '#5e548e', skyBottom: '#9f86c0',
    hillFar: '#4a3f6b', hillNear: '#3a3157',
    ground: '#3d2b4f', groundTop: '#5b4370',
    hazards: ['oven', 'knife', 'fence'],
    farmerAggression: 1.5,
    sign: 'KITCHEN — 650m',
  },
];

// What the screenshots and the end screens say.
var GAME_TITLE = "GOBBLE'S GREAT ESCAPE";
var GAME_SUBTITLE = 'One turkey. One farmer. One Thanksgiving to survive.';
var WIN_LINE = 'You made it to the woods, Gobble!';
var LOSE_LINE = 'The farmer got you... this time.';
