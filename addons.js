// =====================================================================
//  MY ADDONS for Void Island!
//
//  Every   addon({ ... });   below adds something new to the game.
//  After you change this file, SAVE it and REFRESH the game page.
//  Your addons show up on the game's 🧩 Addons screen, where you can
//  turn them on and off.
//
//  If you make a typo, the Addons screen will tell you which line it's on.
//  There's a cheat sheet of everything you can use at the bottom!
// =====================================================================


// ---------------------------------------------------------------------
//  🍀 LUCKY BLOCK — break it for a random surprise!
// ---------------------------------------------------------------------
addon({
  name: "Lucky Block",
  emoji: "🍀",
  description: "A glowing ? block. Break it for a surprise! Craft: 1 Gold + 1 Planks",

  blocks: [
    { name: "Lucky Block", color: [250, 195, 40], pattern: "question", glow: true, dropsItself: false },
  ],

  recipes: [
    { need: [["Gold", 1], ["Planks", 1]], make: ["Lucky Block", 1] },
  ],

  // This runs every time you break ANY block
  breakBlock(game, block) {
    if (block.name !== "Lucky Block") return;   // only do stuff for Lucky Blocks

    const x = block.x + 0.5;
    const y = block.y;
    const z = block.z + 0.5;
    const surprise = game.random(["diamonds", "boom", "party", "apples", "rifle", "launch"]);

    if (surprise === "diamonds") {
      game.give("Diamond", 3);
      game.toast("💎 LUCKY! 3 diamonds!");
    } else if (surprise === "boom") {
      game.toast("💥 Uh oh... RUN!");
      setTimeout(() => game.explode(x, y, z), 1500);
    } else if (surprise === "party") {
      game.toast("🐑 Fluff party!");
      for (let i = 0; i < 5; i++) game.spawn("Fluff", x, y, z);
    } else if (surprise === "apples") {
      game.give("Apple", 5);
      game.toast("🍎 5 apples!");
    } else if (surprise === "rifle") {
      game.give("Rifle", 1);
      game.give("Ammo", 32);
      game.toast("🔫 A rifle and ammo!");
    } else if (surprise === "launch") {
      game.toast("🚀 WHEEEE!");
      game.player.jump(25);
    }
  },
});


// ---------------------------------------------------------------------
//  🍬 CANDY LAND — sweet new building blocks
// ---------------------------------------------------------------------
addon({
  name: "Candy Land",
  emoji: "🍬",
  description: "Candy, Mint and Chocolate blocks for building yummy houses.",

  blocks: [
    { name: "Candy Block",     color: [245, 245, 245], color2: [230, 40, 60], pattern: "stripes" },
    { name: "Mint Block",      color: [150, 235, 200], color2: [255, 255, 255], pattern: "dots" },
    { name: "Chocolate Block", color: [110, 65, 35],  color2: [75, 42, 20],   pattern: "bricks" },
  ],

  recipes: [
    { need: [["Wool", 1], ["Rose", 1]],   make: ["Candy Block", 4] },
    { need: [["Wool", 1], ["Leaves", 1]], make: ["Mint Block", 4] },
    { need: [["Dirt", 1], ["Apple", 1]],  make: ["Chocolate Block", 4] },
  ],
});


// ---------------------------------------------------------------------
//  🎁 WELCOME GIFT — free stuff every time you start a world
// ---------------------------------------------------------------------
addon({
  name: "Welcome Gift",
  emoji: "🎁",
  description: "Start every world with 5 apples and 4 lanterns.",

  // This runs once, when a world starts
  start(game) {
    game.give("Apple", 5);
    game.give("Lantern", 4);
    game.toast("🎁 A welcome gift for you!");
  },
});


// ---------------------------------------------------------------------
//  👟 SUPER JUMP BOOTS — press J to jump really high
//  (This one starts turned OFF. Turn it on in the Addons screen!)
// ---------------------------------------------------------------------
let bootsCooldown = 0;

addon({
  name: "Super Jump Boots",
  emoji: "👟",
  description: "Press J to do a giant jump!",
  on: false,

  // This runs about 60 times every second while you play
  tick(game, seconds) {
    bootsCooldown = bootsCooldown - seconds;
    if (game.isKeyDown("KeyJ") && bootsCooldown <= 0) {
      game.player.jump(18);
      bootsCooldown = 1;   // wait 1 second before the next super jump
    }
  },
});


// =====================================================================
//  ✏️  MAKE YOUR OWN! Copy this, take away the // at the start of
//  each line, and change it however you want.
// =====================================================================
//
// addon({
//   name: "My Cool Addon",
//   emoji: "😎",
//   description: "What my addon does.",
//
//   blocks: [
//     { name: "Cool Block", color: [0, 200, 255], pattern: "sparkle" },
//   ],
//
//   recipes: [
//     { need: [["Stone", 1]], make: ["Cool Block", 2] },
//   ],
//
//   placeBlock(game, block) {
//     if (block.name === "Cool Block") game.toast("So cool!");
//   },
// });


// =====================================================================
//  📖 CHEAT SHEET
// =====================================================================
//
//  BLOCK SETTINGS
//    name:        what it's called
//    color:       [red, green, blue], each 0-255     e.g. [255, 0, 0] is red
//                 (or a color code like "#ff0000")
//    color2:      a second color for the pattern
//    pattern:     "plain" "dots" "stripes" "checker" "bricks" "sparkle" "swirl" "question"
//    glow:        true  = it glows in the dark
//    seeThrough:  true  = like glass
//    dropsItself: false = you DON'T get the block back when you break it
//
//  WHEN THINGS HAPPEN
//    start(game)               when a world starts
//    tick(game, seconds)       all the time, about 60 times a second
//    breakBlock(game, block)   when you break a block  (block.name, block.x, block.y, block.z)
//    placeBlock(game, block)   when you place a block
//
//  THINGS YOU CAN DO
//    game.toast("Hi!")                    show a message
//    game.give("Diamond", 5)              give the player stuff  (try "Rocket" or "Heat Shield"!)
//    game.spawn("Hopper", x, y, z)        make a creature appear
//                                         (Fluff, Hopper, Fish, Pup, Gloop, Rockling, Zib)
//    game.setBlock(x, y, z, "Gold")       change a block   ("Air" removes it)
//    game.getBlock(x, y, z)               what block is here? e.g. "Grass"
//    game.explode(x, y, z)                BOOM
//    game.random(["a", "b", "c"])         pick one at random
//    game.chance(25)                      true 25% of the time
//    game.isNight()                       true at night
//    game.isKeyDown("KeyJ")               is the J key held down?
//    game.mode                            "creative" or "survival"
//    game.world                           "giant" or "island", or a planet:
//                                         "luna", "rusty", "frosty", "blaze", "zoob", "sugar", "sun"
//
//  THE PLAYER
//    game.player.x   game.player.y   game.player.z
//    game.player.health                   0 to 20
//    game.player.heal(4)
//    game.player.jump(15)
//    game.player.teleport(500, 60, 500)
