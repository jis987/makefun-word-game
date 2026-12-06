// Letterfall — the word bank.
//
// Every word a round can ask for, with the category and hint the player
// sees. Hand-written for this game: short, familiar English words a
// player can spell from falling letters without a dictionary lookup.
//
// Rounds draw from longer words as the game goes on: rounds 1-2 use
// 4-5 letter words, rounds 3-5 use 5-6, rounds 6-8 use 6-8.
export const WORD_BANK = [
  // Animals
  { word: "BEAR", category: "Animals", hint: "Growls in the woods" },
  { word: "WOLF", category: "Animals", hint: "Howls at the moon" },
  { word: "EAGLE", category: "Animals", hint: "Sharp-eyed hunter of the sky" },
  { word: "OTTER", category: "Animals", hint: "Playful river swimmer" },
  { word: "PANDA", category: "Animals", hint: "Bamboo muncher in black and white" },
  { word: "TIGER", category: "Animals", hint: "Striped big cat" },
  { word: "ZEBRA", category: "Animals", hint: "Horse in striped pyjamas" },
  { word: "KOALA", category: "Animals", hint: "Sleepy eucalyptus climber" },
  { word: "RAVEN", category: "Animals", hint: "Black bird of omens" },
  { word: "WHALE", category: "Animals", hint: "The ocean's giant singer" },
  { word: "MOOSE", category: "Animals", hint: "Antlers the size of a door" },
  { word: "BADGER", category: "Animals", hint: "Stripe-faced night digger" },
  // Food
  { word: "APPLE", category: "Food", hint: "Keeps the doctor away" },
  { word: "BREAD", category: "Food", hint: "Baked, sliced, buttered" },
  { word: "HONEY", category: "Food", hint: "Bees' golden work" },
  { word: "PIZZA", category: "Food", hint: "Cheesy slices, hot from the oven" },
  { word: "PASTA", category: "Food", hint: "Twirls on a fork" },
  { word: "CHEESE", category: "Food", hint: "Aged, holey, or melted on toast" },
  { word: "MANGO", category: "Food", hint: "Sunset-coloured tropical fruit" },
  { word: "LEMON", category: "Food", hint: "Sour yellow citrus" },
  { word: "SUGAR", category: "Food", hint: "Sweet crystals for tea" },
  { word: "MELON", category: "Food", hint: "Summer picnic fruit" },
  { word: "CURRY", category: "Food", hint: "Spiced, steaming, with rice" },
  { word: "SALMON", category: "Food", hint: "Pink fish that swims upstream" },
  // Space
  { word: "MOON", category: "Space", hint: "Earth's silver companion" },
  { word: "STAR", category: "Space", hint: "A sun, far away" },
  { word: "COMET", category: "Space", hint: "Icy traveller with a glowing tail" },
  { word: "ORBIT", category: "Space", hint: "The path a planet walks" },
  { word: "ROCKET", category: "Space", hint: "Blasts off with a roar" },
  { word: "PLANET", category: "Space", hint: "A world going round a star" },
  { word: "GALAXY", category: "Space", hint: "A city of a billion stars" },
  { word: "COSMOS", category: "Space", hint: "Everything there is" },
  { word: "NEBULA", category: "Space", hint: "A glowing cloud where stars are born" },
  { word: "METEOR", category: "Space", hint: "A shooting star, burning bright" },
  { word: "LUNAR", category: "Space", hint: "Of the Moon" },
  { word: "SOLAR", category: "Space", hint: "Of the Sun" },
  // Nature
  { word: "RIVER", category: "Nature", hint: "Flows to the sea" },
  { word: "OCEAN", category: "Nature", hint: "Covers most of the world" },
  { word: "FOREST", category: "Nature", hint: "A crowd of trees" },
  { word: "MOUNTAIN", category: "Nature", hint: "Climbers aim for its peak" },
  { word: "DESERT", category: "Nature", hint: "Miles of sand, almost no rain" },
  { word: "VALLEY", category: "Nature", hint: "Low land between hills" },
  { word: "MEADOW", category: "Nature", hint: "Wildflowers and tall grass" },
  { word: "STORM", category: "Nature", hint: "Thunder, lightning, wild wind" },
  { word: "CLOUD", category: "Nature", hint: "Drifts across the sky" },
  { word: "LEAF", category: "Nature", hint: "Turns gold in autumn" },
  { word: "STONE", category: "Nature", hint: "A small, hard piece of mountain" },
  { word: "BLOOM", category: "Nature", hint: "A flower opening up" },
  // Music
  { word: "PIANO", category: "Music", hint: "Eighty-eight keys" },
  { word: "GUITAR", category: "Music", hint: "Six strings, strummed or plucked" },
  { word: "VIOLIN", category: "Music", hint: "Played with a bow, sings high" },
  { word: "BANJO", category: "Music", hint: "Twangs on the porch" },
  { word: "DRUM", category: "Music", hint: "Keeps the beat" },
  { word: "FLUTE", category: "Music", hint: "Silver pipe you blow across" },
  { word: "TRUMPET", category: "Music", hint: "Brass that blares" },
  { word: "MELODY", category: "Music", hint: "The tune you hum" },
  { word: "RHYTHM", category: "Music", hint: "The groove you tap your foot to" },
  { word: "CHORUS", category: "Music", hint: "The part everyone sings along to" },
  { word: "TEMPO", category: "Music", hint: "How fast the music moves" },
  { word: "HARMONY", category: "Music", hint: "Notes that sound good together" },
  // Everyday
  { word: "BRIDGE", category: "Everyday", hint: "Spans the river" },
  { word: "LANTERN", category: "Everyday", hint: "A little lamp you carry" },
  { word: "MIRROR", category: "Everyday", hint: "Shows you yourself" },
  { word: "CANDLE", category: "Everyday", hint: "Wax, wick and a warm flame" },
  { word: "LADDER", category: "Everyday", hint: "Rungs to climb" },
  { word: "POCKET", category: "Everyday", hint: "Where keys and coins hide" },
  { word: "WINDOW", category: "Everyday", hint: "Glass you look through" },
  { word: "GARDEN", category: "Everyday", hint: "Where flowers grow" },
  { word: "MARKET", category: "Everyday", hint: "Stalls full of fresh things" },
  { word: "TRAVEL", category: "Everyday", hint: "Pack a bag and go" },
  { word: "WINTER", category: "Everyday", hint: "Snow, scarves and short days" },
  { word: "SUMMER", category: "Everyday", hint: "Sun, ice cream and long days" },
  // Science
  { word: "ATOM", category: "Science", hint: "The smallest bit of matter" },
  { word: "LASER", category: "Science", hint: "A beam of focused light" },
  { word: "MAGNET", category: "Science", hint: "Pulls iron close" },
  { word: "PLASMA", category: "Science", hint: "The hot stuff of stars and lightning" },
  { word: "VECTOR", category: "Science", hint: "Has size and direction" },
  { word: "PHOTON", category: "Science", hint: "A tiny packet of light" },
  { word: "NEUTRON", category: "Science", hint: "No charge, lives in the nucleus" },
  { word: "PROTON", category: "Science", hint: "Positive charge in the nucleus" },
  { word: "GRAVITY", category: "Science", hint: "What keeps your feet on the ground" },
  { word: "QUANTUM", category: "Science", hint: "The very small, very strange" },
  { word: "FUSION", category: "Science", hint: "Powering the Sun by joining atoms" },
  { word: "HELIUM", category: "Science", hint: "Floats balloons, squeaks voices" },
  // Sport
  { word: "SOCCER", category: "Sport", hint: "Ninety minutes, one round ball" },
  { word: "TENNIS", category: "Sport", hint: "Love, fifteen, thirty, forty" },
  { word: "BOXING", category: "Sport", hint: "Gloves, rounds and the bell" },
  { word: "SKIING", category: "Sport", hint: "Down the mountain on two planks" },
  { word: "SPRINT", category: "Sport", hint: "A hundred metres, flat out" },
  { word: "MARATHON", category: "Sport", hint: "42 kilometres of running" },
  { word: "ARCHER", category: "Sport", hint: "Bow, arrow, bullseye" },
  { word: "GOALIE", category: "Sport", hint: "The last line of defence" },
  { word: "BATTER", category: "Sport", hint: "Swings at the pitch" },
  { word: "PITCHER", category: "Sport", hint: "Throws the first ball" },
  { word: "HURDLE", category: "Sport", hint: "Jump it, don't trip on it" },
  { word: "PODIUM", category: "Sport", hint: "Gold, silver, bronze stand here" },
];

/** The word-length band a round draws from (round is 1-based). */
export function lengthBandForRound(round) {
  if (round <= 2) return [4, 5];
  if (round <= 5) return [5, 6];
  return [6, 8];
}

/**
 * Pick `count` distinct words for a game, honouring the length band of
 * each round. `rand` is a () => [0,1) function so screenshots can seed it.
 */
export function pickWords(count, rand = Math.random) {
  const used = new Set();
  const picks = [];
  for (let round = 1; round <= count; round++) {
    const [lo, hi] = lengthBandForRound(round);
    let pool = WORD_BANK.filter(
      (w) => w.word.length >= lo && w.word.length <= hi && !used.has(w.word),
    );
    if (pool.length === 0) {
      pool = WORD_BANK.filter((w) => !used.has(w.word));
    }
    const choice = pool[Math.floor(rand() * pool.length)];
    used.add(choice.word);
    picks.push(choice);
  }
  return picks;
}

/** A small deterministic PRNG (mulberry32) for screenshot scenes. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
