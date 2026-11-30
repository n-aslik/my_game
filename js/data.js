"use strict";
/* Game data for both episodes. All text is English. */
const I = (id, name, desc, icon, o = {}) => ({ id, name, desc, icon, ...o });
const P = (id, title, desc, hint, answers, o = {}) => ({ id, title, desc, hint, answers, tokens: [], sep: "", repeat: false, pieces: [], ...o });
const L = (id, name, atmo, icon, items, objects, exits) => ({ id, name, atmo, icon, items: items || [], objects: objects || [], exits: exits || [] });
const O = (id, name, desc, o = {}) => ({ id, name, desc, ...o });
const E = (id, title, desc, type) => ({ id, title, desc, type });
const DIGITS = ["1","2","3","4","5","6","7","8","9","0"];
const CLOCK = ["0","1","2","3","4","5","6","7","8","9",":"];

const PARTS = {};

/* ===================== PART 1 ===================== */
PARTS[1] = {
  id: 1,
  title: "THE ABANDONED\nHOUSE MYSTERY",
  subtitle: "Mystic detective • investigation • puzzles",
  tag: "Part 1",
  blurb: "Rain, a locked door and a house that should be empty.",
  palette: { bg: "#07060c", surface: "#14111e", accent: "#b48cff", accent2: "#5eead4", warm: "#ffc27a", text: "#f1ecfa", dim: "#a9a1ba" },
  start: "entrance",
  baseUnlocked: ["entrance", "hall", "library", "kitchen"],
  unlockRules: [
    { loc: "basement", all: ["safe"] },
    { loc: "laboratory", all: ["electric"] },
    { loc: "secret", all: ["symbols", "music"] }
  ],
  autoEvidence: { old_photo: "photo" },
  finalPuzzle: "secret",
  dialogueLocation: "entrance",
  moods: {
    entrance:   ["#1f2e48", "#0a0f18", "#8dbbff", "rain"],
    hall:       ["#3f2c44", "#130d17", "#ffc27a", "dust"],
    library:    ["#45301b", "#150e08", "#ffb75e", "dust"],
    kitchen:    ["#21403b", "#0a1412", "#7fe8d0", "dust"],
    basement:   ["#1c2433", "#05070b", "#7cc4ff", "mist"],
    laboratory: ["#12403f", "#04100f", "#5eead4", "sparks"],
    secret:     ["#3e2062", "#0a0613", "#d6a8ff", "mist"]
  },
  items: [
    I("old_photo", "Old Photograph", "A house and four people. The year 1927 is written on the back.", "📷", { combinable: true }),
    I("flashlight", "Old Flashlight", "The casing is intact, but there is no battery.", "🔦", { combinable: true }),
    I("battery", "Battery", "Two working batteries.", "🔋", { combinable: true }),
    I("working_flashlight", "Working Flashlight", "Now you can explore dark places.", "💡"),
    I("strange_lens", "Strange Lens", "Reveals details that the naked eye cannot see.", "🔍", { combinable: true }),
    I("hidden_photo", "Photo with a Hidden Symbol", "On the back: ◇ △ ☉ □. They can only be seen through the lens.", "🖼️"),
    I("old_key", "Rusty Key", "Fits an unknown lock.", "🔑"),
    I("metal_plate", "Metal Plate", "Four symbols and mounting marks. It looks like part of a mechanism.", "⚙️"),
    I("candle", "Black Candle", "Its flame barely reacts to the wind.", "🕯️"),
    I("silver_thread", "Silver Thread", "Found near the altar. Almost weightless.", "🧵"),
    I("piece_symbol_diamond", "Token with the ◇ symbol", "A small metal token. It seems to be part of a code scattered around the house.", "◇", { token: "◇" }),
    I("piece_symbol_triangle", "Token with the △ symbol", "The same kind of token, but with a different sign.", "△", { token: "△" }),
    I("piece_symbol_square", "Token with the □ symbol", "Another piece of the symbol from the laboratory wall.", "□", { token: "□" }),
    I("piece_symbol_sun", "Token with the ☉ symbol", "The last of four tokens with a repeating pattern.", "☉", { token: "☉" }),
    I("piece_date_1921", "Scrap of paper: “1921”", "A torn page with a date.", "🗓️", { token: "1921" }),
    I("piece_date_1927", "Scrap of paper: “1927”", "Another torn page with a date, probably from the same notebook.", "🗓️", { token: "1927" }),
    I("piece_date_1934", "Scrap of paper: “1934”", "A date torn from the chronicle of the house.", "🗓️", { token: "1934" }),
    I("piece_date_1941", "Scrap of paper: “1941”", "The last scrap, the latest date found.", "🗓️", { token: "1941" }),
    I("piece_comp_generator", "Plate: “generator”", "A metal plate naming a part of the electrical circuit.", "🔌", { token: "generator" }),
    I("piece_comp_switch", "Plate: “switch”", "A similar plate for another part of the circuit.", "🔌", { token: "switch" }),
    I("piece_comp_fuse", "Plate: “fuse”", "A part that apparently protects the circuit from overload.", "🔌", { token: "fuse" }),
    I("piece_comp_lamp", "Plate: “lamp”", "The last part of the circuit, the final consumer of power.", "🔌", { token: "lamp" }),
    I("piece_note_a", "Note token “A”", "A small note token, clearly from the music box.", "🎵", { token: "A" }),
    I("piece_note_b", "Note token “B”", "Another note token.", "🎵", { token: "B" }),
    I("piece_note_c", "Note token “C”", "The third of four note tokens.", "🎵", { token: "C" }),
    I("piece_note_d", "Note token “D”", "The last note token. Now the melody of the box is known.", "🎵", { token: "D" })
  ],
  evidence: [
    E("photo", "Photograph from 1927", "The photo shows a man who appears in no archive.", "photo"),
    E("diary", "Professor's Diary", "The professor wrote about “the room between rooms”.", "doc"),
    E("symbol", "Four Symbols", "◇ △ ☉ □ repeat in different places of the house.", "symbol"),
    E("lab_report", "Laboratory Report", "The research continued after the lab was officially closed.", "doc"),
    E("audio", "Audio Recording", "The voice of the missing professor can be heard on the tape.", "audio"),
    E("witness", "Caretaker's Testimony", "The caretaker saw light in the basement decades after the fire.", "witness")
  ],
  puzzles: [
    P("safe", "Safe Code", "12 → 24 → 48 → ?", "Each number is doubled.", ["96"], { rewardItem: "old_key", tokens: DIGITS, repeat: true }),
    P("clock", "Stopped Clock", "The diary says: “a quarter past three”.", "A quarter of an hour after three.", ["03:15", "3:15"], { rewardEvidence: "diary", tokens: CLOCK, repeat: true }),
    P("symbols", "Symbols on the Wall", "Enter the order: ◇ △ ☉ □", "The order is shown on the hidden photograph. Use it on the wall.", ["◇△☉□"], { rewardItem: "metal_plate", rewardEvidence: "symbol", pieces: ["piece_symbol_diamond", "piece_symbol_triangle", "piece_symbol_sun", "piece_symbol_square"] }),
    P("books", "Chronology", "Arrange the dates: 1941, 1921, 1934, 1927.", "Earliest event first.", ["1921,1927,1934,1941"], { rewardEvidence: "lab_report", sep: ",", pieces: ["piece_date_1941", "piece_date_1921", "piece_date_1934", "piece_date_1927"] }),
    P("electric", "Electrical Circuit", "Build the circuit: generator → switch → fuse → lamp.", "Energy flows from the source to the consumer.", ["generator,switch,fuse,lamp"], { rewardEvidence: "audio", sep: ",", pieces: ["piece_comp_lamp", "piece_comp_generator", "piece_comp_fuse", "piece_comp_switch"] }),
    P("music", "Music Box", "Repeat: A → C → B → D.", "Repeat the sequence without gaps.", ["ACBD"], { pieces: ["piece_note_d", "piece_note_a", "piece_note_c", "piece_note_b"] }),
    P("secret", "Secret Mechanism", "Enter the four symbols that repeat throughout the house.", "Their order was found on the photograph.", ["◇△☉□"], { rewardItem: "candle", tokens: ["△", "□", "◇", "☉"] })
  ],
  combos: [["flashlight", "battery", "working_flashlight"], ["old_photo", "strange_lens", "hidden_photo"]],
  locations: [
    L("entrance", "Main Entrance", "Rain taps on the windows. The house looks abandoned.", "🚪", ["old_photo", "piece_symbol_diamond", "piece_note_a", "piece_date_1927"], ["front_door"], ["hall"]),
    L("hall", "Hall", "The portraits follow your every move.", "🏚️", ["flashlight", "piece_symbol_triangle", "piece_note_b", "piece_comp_lamp"], ["library_door", "kitchen_door"], ["entrance", "library", "kitchen"]),
    L("library", "Library", "Dust, the smell of paper and an old safe.", "📚", ["strange_lens", "piece_date_1921", "piece_comp_switch", "piece_note_c"], ["safe", "books"], ["hall", "basement"]),
    L("kitchen", "Kitchen", "A soft knocking comes from an empty room.", "🍽️", ["piece_symbol_square", "piece_comp_fuse", "piece_date_1934"], ["clock"], ["hall"]),
    L("basement", "Basement", "Cold. Somewhere an old mechanism is running.", "🕳️", ["battery", "piece_symbol_sun", "piece_note_d", "piece_comp_generator", "piece_date_1941"], ["generator", "lab_door"], ["library", "laboratory"]),
    L("laboratory", "Laboratory", "Identical symbols cover the walls. Someone was here recently.", "⚗️", [], ["symbols", "symbols_reference", "music"], ["basement", "secret"]),
    L("secret", "The Room Between Rooms", "This room should not exist. The air here is perfectly still.", "🌀", ["silver_thread"], ["altar", "altar_groove", "altar_wax", "altar_thread"], ["laboratory"])
  ],
  objects: [
    O("front_door", "Front Door", "Locked from the inside. Strange.", { need: "old_key", msg: "The key turns in the lock. The door was locked from the inside: someone didn't want anyone to leave... or didn't want anyone to come in." }),
    O("library_door", "Library Door", "The door is open."),
    O("kitchen_door", "Kitchen Door", "A faint knocking can be heard behind it."),
    O("safe", "Old Safe", "There are four digits on the panel.", { puzzle: "safe" }),
    O("books", "Bookshelf", "The dates on the spines form a strange sequence.", { puzzle: "books" }),
    O("clock", "Old Clock", "The hands have stopped.", { puzzle: "clock" }),
    O("generator", "Generator", "Power can be restored.", { puzzle: "electric" }),
    O("lab_door", "Laboratory Door", "Too dark to find the lock.", { need: "working_flashlight", msg: "The beam of the flashlight slides along the wall and finally finds the keyhole. The door creaks open." }),
    O("symbols", "Wall of Symbols", "The symbols form a mechanism.", { puzzle: "symbols" }),
    O("symbols_reference", "Hidden Symbol on the Photo", "Through the lens, the order of the symbols is visible on the back of the photo.", { need: "hidden_photo", msg: "You hold the photograph against the wall. The order of the symbols matches the mechanism: ◇ → △ → ☉ → □." }),
    O("music", "Music Box", "The mechanism inside still works.", { puzzle: "music" }),
    O("altar", "Stone Altar", "Four hollows match the symbols.", { puzzle: "secret" }),
    O("altar_groove", "Altar Hollow", "One of the four hollows is shaped like a metal plate.", { need: "metal_plate", msg: "The plate fits the hollow of the altar exactly and locks into place with a click." }),
    O("altar_wax", "Candle Bowl", "Next to the altar is a small stone bowl, as if waiting for a flame.", { need: "candle", msg: "You place the black candle in the bowl. The flame ignites by itself, though you never lit it, and does not flicker at all." }),
    O("altar_thread", "Threads of the Mechanism", "Thin grooves run from the altar, as if made for a thread.", { need: "silver_thread", msg: "The silver thread settles into the grooves, joining the edges of the altar. The mechanism shudders one last time and falls still." })
  ],
  character: { name: "Caretaker Mark", role: "House Caretaker", icon: "👴", wait: "He is waiting by the entrance." },
  dialogue: {
    intro: "The caretaker looks at you for a long time, then at the photograph.",
    options: [
      { text: "Ask about the house", reply: "This house has stood empty for almost forty years. But the light in the basement sometimes turns on by itself. I saw it with my own eyes, long after that fire.", grants: "witness" },
      { text: "Ask about the professor", reply: "Do not say his name at night. After he disappeared, the house changed." },
      { text: "Show the hidden photograph", reply: "That man should not be in the photograph. I saw him once... in 1988.", needEvidence: "symbol" }
    ]
  },
  events: [
    { id: "library_return", loc: "library", msg: "A book falls from the shelf by itself. A scratched date appears in its place: 1941.", puzzles: ["safe"] },
    { id: "lab_voice", loc: "laboratory", msg: "A voice sounds in the empty laboratory: “You are too late.”", puzzles: ["music"] },
    { id: "room_shift", loc: "secret", msg: "The walls of the room vanish for a second. You see the same house, but in the year 1927.", evidence: ["diary", "symbol"] }
  ],
  links: [
    ["photo", "symbol", "The symbol was found on the hidden side of the photograph."],
    ["symbol", "diary", "In the diary the professor used the same symbols."],
    ["diary", "lab_report", "The diary points to the laboratory."],
    ["lab_report", "audio", "The report and the recording confirm that the experiments continued."],
    ["witness", "audio", "The witness saw light and heard sounds from the basement, the same place as on the recording."]
  ],
  endings: [
    { type: "truth", title: "The Truth", text: "You gathered all the evidence and solved every mechanism of the house. The professor's experiment was never about summoning spirits. It was an attempt to open a space between moments of time. Now you understand why people vanished, and why the house does not let go of those who come too close to the answer.", ok: (g) => g.allEvidence() && g.allPuzzles() },
    { type: "incomplete", title: "An Unfinished Story", text: "You uncovered part of the mystery, but there is not enough evidence to understand everything. The room between rooms fades away, leaving one question: where did the professor go?", ok: (g) => g.evidenceFound.size >= 3 && !g.allPuzzles() },
    { type: "mystery", title: "Beyond the Veil", text: "You started the mechanism of the altar, but took the final step without the full picture. In the mirror appears your own figure, standing in this house long before you were born.", ok: (g) => g.solved.has("secret") && !g.allEvidence() }
  ]
};

/* ===================== PART 2 ===================== */
PARTS[2] = {
  id: 2,
  title: "THE HOUSE\nBETWEEN AGES",
  subtitle: "The Abandoned House Mystery • Part 2 • The year 1927",
  tag: "Part 2",
  blurb: "The altar worked. You have fallen into 1927 and the professor is still alive.",
  palette: { bg: "#0a0806", surface: "#1a1410", accent: "#ffb454", accent2: "#6fd6c4", warm: "#ff8a5b", text: "#f7eedf", dim: "#b5a892", chrono: true },
  start: "entrance_1927",
  baseUnlocked: ["entrance_1927", "hall_1927", "study", "conservatory"],
  unlockRules: [
    { loc: "workshop", all: ["desk"] },
    { loc: "cellar_1927", all: ["apparatus"] },
    { loc: "threshold", all: ["gate_symbols", "chimes"] }
  ],
  autoEvidence: {},
  finalPuzzle: "threshold_code",
  dialogueLocation: "study",
  moods: {
    entrance_1927: ["#4d3822", "#140e08", "#ffd08a", "dust"],
    hall_1927:     ["#513a26", "#170f09", "#ffc46b", "dust"],
    study:         ["#4a3118", "#150d06", "#ffae52", "embers"],
    conservatory:  ["#1f4a33", "#07140c", "#8cf0a8", "mist"],
    workshop:      ["#4f2b18", "#140905", "#ffa25b", "sparks"],
    cellar_1927:   ["#1c2d40", "#05080d", "#86c7ff", "mist"],
    threshold:     ["#2b2266", "#07051a", "#7cf5ff", "sparks"]
  },
  items: [
    I("pocket_watch", "Pocket Watch", "Stopped at a quarter to midnight. The lid is engraved: “Orlov, 1927”.", "⌚"),
    I("oil_lamp", "Oil Lamp", "The glass is intact, but the reservoir is empty.", "🏮", { combinable: true }),
    I("lamp_oil", "Lamp Oil", "A small flask of oil.", "🛢️", { combinable: true }),
    I("lit_lamp", "Lit Lamp", "Now you can light up the darkest corners of the house.", "💡"),
    I("glass_prism", "Glass Prism", "Splits light into a spectrum. Through it you can see what is hidden from the ordinary eye.", "🔺", { combinable: true }),
    I("torn_letter", "Torn Letter", "Part of the text has faded. Something seems to be written in invisible ink.", "✉️", { combinable: true }),
    I("revealed_letter", "Revealed Letter", "Through the prism you can read: “The apparatus must not be started without all three circuits.”", "📜"),
    I("copper_coil", "Copper Coil", "Part of the winding for the apparatus.", "🧲", { combinable: true }),
    I("silver_wire", "Silver Wire", "Thin and almost weightless. It looks like the thread people find decades later.", "➰", { combinable: true }),
    I("repaired_conductor", "Repaired Circuit", "The coil and the wire together form a working conductor.", "🔧"),
    I("brass_key", "Brass Key", "The key to the professor's workshop.", "🗝️"),
    I("medallion", "Professor's Medallion", "On the back are the same four symbols: ◇ △ ☉ □.", "🎖️"),
    I("piece_date_1919", "Torn page: “1919”", "A page from the professor's logbook with a date.", "🗓️", { token: "1919" }),
    I("piece_date_1922", "Torn page: “1922”", "Another page, apparently from the same notebook.", "🗓️", { token: "1922" }),
    I("piece_date_1925", "Torn page: “1925”", "A page with a later entry.", "🗓️", { token: "1925" }),
    I("piece_date_1927", "Torn page: “1927”", "The last of the logbook pages found.", "🗓️", { token: "1927" }),
    I("piece_symbol_diamond", "Brand with the ◇ symbol", "A metal brand, identical to the one on the workshop gates.", "◇", { token: "◇" }),
    I("piece_symbol_triangle", "Brand with the △ symbol", "Another brand with a repeating pattern.", "△", { token: "△" }),
    I("piece_symbol_sun", "Brand with the ☉ symbol", "A brand found among the plants of the conservatory.", "☉", { token: "☉" }),
    I("piece_symbol_square", "Brand with the □ symbol", "The last of the four brands, found right in the workshop.", "□", { token: "□" }),
    I("piece_comp_core", "Plate: “core”", "A plate naming the central part of the apparatus.", "🔩", { token: "core" }),
    I("piece_comp_coil", "Plate: “coil”", "The part responsible for carrying energy through the circuit.", "🔩", { token: "coil" }),
    I("piece_comp_circuit", "Plate: “circuit”", "The connecting node of the apparatus.", "🔩", { token: "circuit" }),
    I("piece_comp_mirror", "Plate: “mirror”", "The last part: what the light of the apparatus passes through.", "🔩", { token: "mirror" }),
    I("piece_note_a", "Note token “A”", "A note token from the bell mechanism.", "🎼", { token: "A" }),
    I("piece_note_b", "Note token “B”", "Another note token.", "🎼", { token: "B" }),
    I("piece_note_c", "Note token “C”", "The third of four note tokens.", "🎼", { token: "C" }),
    I("piece_note_d", "Note token “D”", "The last note token. The melody of the bells is now known.", "🎼", { token: "D" })
  ],
  evidence: [
    E("notebook", "Working Logbook", "The professor's notes about “the room between rooms”, the very place the detective will reach decades later.", "doc"),
    E("garden_log", "Conservatory Diary", "Plants here bloom and wither within minutes. Near the apparatus, time flows differently.", "witness"),
    E("blueprint", "Apparatus Blueprint", "A diagram of the device and four symbols marking the control points of the circuit.", "symbol"),
    E("core_reading", "Core Readings", "The apparatus does not open a portal to another place. It opens a portal to another time.", "object"),
    E("echo_record", "Echo of the Bells", "In the cellar the bells ring by themselves, an echo that seems to arrive from the future.", "audio"),
    E("confession", "Professor's Confession", "Orlov knows that someone will one day come from the future looking for answers, and he seems to be waiting for you.", "witness")
  ],
  puzzles: [
    P("desk", "Professor's Desk", "A combination lock: 3, 6, 12, ?", "Each number is doubled.", ["24"], { rewardItem: "brass_key", tokens: DIGITS, repeat: true }),
    P("ledger", "Working Logbook", "Put the entries in date order: 1925, 1919, 1927, 1922.", "Start with the earliest entry.", ["1919,1922,1925,1927"], { rewardEvidence: "notebook", sep: ",", pieces: ["piece_date_1925", "piece_date_1919", "piece_date_1927", "piece_date_1922"] }),
    P("greenhouse_clock", "Conservatory Sundial", "The shadow falls on the mark “a quarter to midnight”, even though it is daytime outside.", "Check the engraving on the pocket watch.", ["23:45", "11:45"], { rewardEvidence: "garden_log", tokens: CLOCK, repeat: true }),
    P("gate_symbols", "Symbols on the Workshop Gates", "Enter the order of the symbols on the gates: ◇ △ ☉ □", "The same order as on the professor's medallion.", ["◇△☉□"], { rewardEvidence: "blueprint", pieces: ["piece_symbol_triangle", "piece_symbol_sun", "piece_symbol_square", "piece_symbol_diamond"] }),
    P("apparatus", "Chronometric Apparatus", "Assemble the circuit: core → coil → circuit → mirror.", "Energy must travel from the core to the mirror.", ["core,coil,circuit,mirror"], { rewardItem: "medallion", rewardEvidence: "core_reading", sep: ",", pieces: ["piece_comp_mirror", "piece_comp_core", "piece_comp_circuit", "piece_comp_coil"] }),
    P("chimes", "Cellar Bells", "Repeat the chime: B → D → A → C.", "Repeat the sequence without gaps.", ["BDAC"], { rewardEvidence: "echo_record", pieces: ["piece_note_a", "piece_note_c", "piece_note_b", "piece_note_d"] }),
    P("threshold_code", "Threshold Code", "Enter the four symbols that repeat throughout the house: on the gates, the medallion and the letter.", "The same order as in the workshop.", ["◇△☉□"], { tokens: ["□", "◇", "△", "☉"] })
  ],
  combos: [["oil_lamp", "lamp_oil", "lit_lamp"], ["torn_letter", "glass_prism", "revealed_letter"], ["copper_coil", "silver_wire", "repaired_conductor"]],
  locations: [
    L("entrance_1927", "Entrance Hall, 1927", "The house is full of light and voices, nothing like the ruins of the future. The door behind you has vanished.", "🚪", ["pocket_watch", "piece_date_1927", "piece_symbol_diamond", "piece_note_a"], ["entrance_door_1927"], ["hall_1927"]),
    L("hall_1927", "Hall, 1927", "Fresh portraits hang on the walls. Somewhere a gramophone is playing.", "🏛️", ["oil_lamp", "piece_date_1919", "piece_symbol_triangle", "piece_comp_mirror"], ["study_door", "workshop_door"], ["entrance_1927", "study", "conservatory", "workshop"]),
    L("study", "Professor's Study", "The desk is buried in papers. It smells of ink and wax.", "🗂️", ["torn_letter", "piece_date_1922", "piece_comp_core", "piece_note_b"], ["desk", "ledger"], ["hall_1927"]),
    L("conservatory", "Conservatory", "Plants bloom and wither here within minutes. The air hums with tension.", "🌿", ["piece_symbol_sun", "piece_comp_coil", "piece_note_c"], ["dark_greenhouse_corner", "sundial"], ["hall_1927"]),
    L("workshop", "Workshop", "A huge apparatus of copper and glass fills the center of the room.", "⚙️", ["copper_coil", "piece_date_1925", "piece_symbol_square", "piece_comp_circuit", "piece_note_d"], ["gate_symbols", "apparatus", "apparatus_time_slot", "apparatus_letter_slot", "apparatus_wire_slot"], ["hall_1927", "cellar_1927"]),
    L("cellar_1927", "Cellar, 1927", "The bells on the wall ring by themselves, with no wind and no reason.", "🔔", ["lamp_oil", "silver_wire"], ["chimes"], ["workshop", "threshold"]),
    L("threshold", "Threshold Between Ages", "The air trembles like the surface of water. Through the tremor you can see two houses at once.", "🌀", [], ["threshold_code", "threshold_lock"], ["cellar_1927"])
  ],
  objects: [
    O("entrance_door_1927", "Front Door", "The door you came through leads only into fog. There is no way back."),
    O("study_door", "Study Door", "Ajar. You can hear the scratching of a pen."),
    O("workshop_door", "Workshop Door", "Locked. The professor lets nobody in.", { need: "brass_key", msg: "The brass key fits. The workshop door creaks open and the apparatus hums inside." }),
    O("desk", "Writing Desk", "A combination lock secures the drawer.", { puzzle: "desk" }),
    O("ledger", "Working Logbook", "The pages are shuffled and not filed by date.", { puzzle: "ledger" }),
    O("dark_greenhouse_corner", "Dark Corner of the Conservatory", "Too dark to see what is hidden among the leaves.", { need: "lit_lamp", reward: "glass_prism", msg: "In the lamplight, a forgotten glass prism turns up among the leaves. Judging by the dust, it has lain here for a long time." }),
    O("sundial", "Sundial", "The needle casts a shadow that does not match the position of the sun.", { puzzle: "greenhouse_clock" }),
    O("gate_symbols", "Symbols on the Workshop Gates", "The symbols form a pattern, but in what order?", { puzzle: "gate_symbols" }),
    O("apparatus", "Chronometric Apparatus", "The heart of the workshop. Almost complete, but a few parts are missing.", { puzzle: "apparatus" }),
    O("apparatus_time_slot", "Clockwork Socket", "A small recess in the apparatus panel, shaped like a pocket watch.", { need: "pocket_watch", msg: "The watch fits the socket exactly. The hands on the apparatus panel start moving backwards." }),
    O("apparatus_letter_slot", "Blueprint Slot", "A narrow slit where a paper with a formula must be inserted.", { need: "revealed_letter", msg: "The letter slides into the slot. The professor's words “must not be started without all three circuits” flash on the panel for a moment." }),
    O("apparatus_wire_slot", "Conductor Terminal", "Bare contacts wait for the third, missing circuit.", { need: "repaired_conductor", msg: "The conductor clicks into place. The apparatus hums more steadily: it finally has all three circuits." }),
    O("chimes", "Cellar Bells", "Four bells of different sizes, each with its own voice.", { puzzle: "chimes" }),
    O("threshold_code", "Code on the Threshold", "Symbols are carved on the very border of light and darkness.", { puzzle: "threshold_code" }),
    O("threshold_lock", "Threshold Lock", "A recess in the shape of a medallion, exactly like the one the professor wears.", { need: "medallion", msg: "The medallion takes its place. The threshold between ages begins to move. The rest is your choice." })
  ],
  character: { name: "Professor Orlov", role: "Creator of the Chronometric Apparatus", icon: "🧑‍🔬", wait: "He looks up from his blueprints." },
  dialogue: {
    intro: "The professor raises his eyes from the blueprints as if he had been expecting you all these years.",
    options: [
      { text: "Ask about the apparatus", reply: "It is not a portal to another place, you understand. It is a portal to another time. An error of one day and you will end up somewhere you do not belong." },
      { text: "Ask if he was expecting a guest", reply: "I wrote it in the logbook: one day a person from another time will come and ask the right questions. It seems that is you.", grants: "confession" },
      { text: "Tell him what will happen to the house", reply: "A fire? Then I will not finish in time... All the more reason for the apparatus to work today.", needEvidence: "core_reading" }
    ]
  },
  events: [
    { id: "desk_tremor", loc: "study", msg: "The desk drawer opens by itself, as if someone helped from inside. At the bottom is a fresh scratch: “don't open it too early”.", puzzles: ["desk"] },
    { id: "workshop_hum", loc: "workshop", msg: "The apparatus flashes blue for a moment and speaks in your own voice: “You have been here before.”", puzzles: ["gate_symbols"] },
    { id: "threshold_vision", loc: "threshold", msg: "Through the trembling air you glimpse the same house for a moment: burned, empty, decades later.", evidence: ["notebook", "blueprint"] }
  ],
  links: [
    ["confession", "notebook", "The professor confesses to what he himself writes about in the logbook."],
    ["notebook", "garden_log", "The logbook describes the same time distortions seen in the conservatory."],
    ["garden_log", "blueprint", "The time distortions match the control points on the apparatus blueprint."],
    ["blueprint", "core_reading", "The blueprint explains what exactly the core of the apparatus shows."],
    ["core_reading", "echo_record", "The core readings coincide in time with the echo of the bells from the future."]
  ],
  endings: [
    { type: "truth", title: "The Return", text: "You gathered all the evidence and fully understood how Professor Orlov's apparatus works. With the medallion and all circuits in place, you cross the threshold knowingly and return to your own 1988 with proof in your hands. The fire, the professor's disappearance, the symbols on the walls: it all falls into a single picture. Case closed.", ok: (g) => g.allEvidence() && g.allPuzzles() },
    { type: "incomplete", title: "A Crack in Time", text: "You learned part of the truth, but the apparatus never worked at full power. The threshold collapses on its own and throws you back, with scraps of memories and a question: what really happened to the professor?", ok: (g) => g.evidenceFound.size >= 3 && !g.allPuzzles() },
    { type: "mystery", title: "The One Missing from the Archives", text: "You triggered the mechanism of the threshold, but far too early, without the full picture. The light swallows you and a moment later you are standing beside the professor and the caretaker as a camera shutter clicks somewhere. Many years later, a detective from the future will find this photograph and will not recognize himself in it.", ok: (g) => g.solved.has("threshold_code") && !g.allEvidence() }
  ]
};
