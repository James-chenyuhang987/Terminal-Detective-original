// The sample case for Terminal Detective.
// Players interact via text commands; this data drives the world state.

export const CASE = {
  title: "Case #001 — The Midnight Diamond",
  intro: [
    ">>>> TERMINAL DETECTIVE v1.0 — booting...",
    "connection established. // secure channel //",
    "",
    "CASE FILE #001 :: THE MIDNIGHT DIAMOND",
    "----------------------------------------",
    "At last night's Blackwood Gala, the famous Midnight Diamond",
    "vanished from its display case. The police have narrowed it to",
    "three suspects still inside the manor.",
    "",
    "Your job, detective: explore the manor, gather evidence,",
    "interview the suspects, and name the thief.",
    "",
    "Type 'help' to see available commands.",
  ],
  locations: {
    ballroom: {
      name: "Ballroom",
      look: "Confetti and broken champagne flutes litter the marble floor. A shattered display pedestal stands empty in the center.",
      items: {
        pedestal: "The glass top is smashed outward — from the inside. Odd, for a theft.",
        glasses: "Several champagne flutes. One is stained with lipstick. Crimson.",
      },
    },
    library: {
      name: "Library",
      look: "Towering bookshelves. A fireplace glows low. A curtain billows near the open window.",
      items: {
        window: "The latch is broken. A faint muddy smudge marks the sill.",
        fireplace: "Ashes. Among them: a scrap of burnt paper, only '...east wing... 2am...' legible.",
        curtain: "Velvet. Nothing hidden behind it.",
      },
    },
    kitchen: {
      name: "Kitchen",
      look: "Steel counters, a dripping tap. A servant's apron hangs by the door.",
      items: {
        apron: "A damp patch on the hip. It smells faintly of garden mud.",
        tap: "Just dripping water. Nothing of note.",
      },
    },
    garden: {
      name: "Garden",
      look: "Wet grass. Footprints lead from the library window toward the east wing wall.",
      items: {
        footprints: "Two sets. One large (boots), one small (heels). The small set returns to the house.",
        wall: "A muddy scuff where someone climbed over. The east wing clock reads 2:00 — stopped at the moment of the crime.",
      },
    },
  },
  suspects: {
    butler: {
      name: "Mr. Hale, the Butler",
      examine: "Tall, composed, white gloves spotless. He smells of brass polish, not mud.",
      talk: [
        "'I was overseeing the ballroom all evening, detective.'",
        "'I noticed nothing amiss until the alarm — the diamond was simply... gone.'",
        "'The maid? She seemed flustered near midnight. Rushed past me toward the kitchen.'",
      ],
    },
    maid: {
      name: "Anna, the Maid",
      examine: "Pale, avoids eye contact. Her hem is damp. A faint crimson on her lower lip.",
      talk: [
        "'I-I only went to the kitchen to fetch more ice, sir.'",
        "'The guest — Mr. Vance — he slipped out to the garden around midnight, I saw him.'",
        "'Please, I had nothing to do with this...'",
      ],
    },
    guest: {
      name: "Mr. Vance, the Guest",
      examine: "Dashing, wine on his cuff. His boots are dry — too dry for a man who claims a garden stroll.",
      talk: [
        "'I stepped into the garden for some air, that's all.'",
        "'The butler's been jumpy all night. Hovering near the pedestal.'",
        "'Frankly, I don't see why I'm even a suspect.'",
      ],
    },
  },
  // The solution: the maid is the thief.
  solution: "maid",
  solutionReveal: [
    "----------------------------------------",
    "VERDICT REVEALED",
    "----------------------------------------",
    "The thief was ANNA, THE MAID.",
    "",
    "The lipstick-stained glass matched her crimson lips; her damp hem",
    "matched the garden mud; the burnt note named the east wing at 2am —",
    "the very wall she scaled to flee. Her flustered 'ice' alibi was a lie.",
    "The butler's polish and Vance's dry boots cleared them both.",
    "",
    "Case closed. Well done, detective.",
  ],
};

// Commands accepted by the terminal. Kept here for the help text.
export const COMMANDS = [
  "help            — list commands",
  "look            — survey your current location",
  "go <place>      — move: ballroom | library | kitchen | garden",
  "examine <thing> — inspect an item, suspect, or clue you've found",
  "talk <suspect>  — interview: butler | maid | guest",
  "clues           — review the evidence you've gathered",
  "accuse <who>    — name the thief and close the case",
  "clear           — wipe the screen",
];