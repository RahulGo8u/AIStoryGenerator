// Built-in defaults for the first series (FRD sections F2 and F3). These are only starting values:
// once seeded, they live in MongoDB and are edited there, never read from this file again.
import { PROMPT_SECTIONS } from "./prompt-sections";
import type { Character, Series, SeriesRule } from "./schemas";

type RuleSeed = Omit<SeriesRule, "id" | "order">;

const RULES: RuleSeed[] = [
  { text: "Rahul is the primary protagonist and is often the hero or central character.", enabled: true, protected: false },
  { text: "Rahul is the only human character unless the user explicitly changes this requirement.", enabled: true, protected: false },
  { text: "Never introduce children, teenagers or minors.", enabled: true, protected: true },
  { text: "Do not introduce additional human characters by default.", enabled: true, protected: false },
  { text: "Stories are set in an authentic Indian apartment society.", enabled: true, protected: false },
  { text: "Stories may include magic, fantasy, comedy, suspense, adventure, superheroes, mystery and science fiction.", enabled: true, protected: false },
  { text: "Every story has a compelling hook in the first few seconds.", enabled: true, protected: false },
  { text: "Every story escalates in an interesting way.", enabled: true, protected: false },
  { text: "Endings are surprising, memorable and potentially shareable.", enabled: true, protected: false },
  { text: "Avoid predictable or generic endings.", enabled: true, protected: false },
  { text: "Concepts and fantasy characters are original and do not imitate copyrighted characters or franchises.", enabled: true, protected: false },
];

const VIDEO_RULES = [
  "Vertical 9:16 framing.",
  "Photorealistic visuals with high-quality cinematic direction.",
  "Hollywood-level visual effects where appropriate.",
  "Professional camera angles and camera movement.",
  "Realistic lighting, shadows, reflections and physics.",
  "Consistent character appearance, location, outfit and important props.",
  "Describe ambient sound, sound effects and background music.",
];

const NEGATIVE_INSTRUCTIONS = [
  "No dialogue.",
  "No voiceover.",
  "No lip movement or speaking.",
  "No subtitles or captions.",
  "No unwanted on-screen text or logos.",
];

export function desiSocietySeed(now: Date): Omit<Series, "_id" | "mainCharacterId"> {
  return {
    slug: "desi-society",
    name: "Desi Society",
    description:
      "A recurring fictional Indian apartment-society entertainment series on Rahul Anand Vlogs, mixing comedy, magic, fantasy, suspense and adventure.",
    rules: RULES.map((rule, index) => ({ ...rule, id: `rule-${index + 1}`, order: index })),
    defaultSetting: "An authentic Indian apartment society: towers, lobby, lift, society garden, parking area, terraces and flats.",
    visualStyle: "Photorealistic, cinematic, high-quality.",
    videoRules: VIDEO_RULES,
    negativeInstructions: NEGATIVE_INSTRUCTIONS,
    storytellingPreferences:
      "Strong hook in the first seconds, clear escalation, a surprising and memorable ending, understandable without dialogue.",
    defaults: {
      totalSeconds: 30,
      clipSeconds: 10,
      clipCount: 3,
      aspectRatio: "9:16",
      platformId: "google-gemini",
      dialogue: "none",
      voiceover: "none",
      audio: "sfx-and-music",
    },
    promptSettings: {
      // Placeholder values until open question N11 is answered.
      lengthChars: { min: 1500, target: 2500, max: 3500 },
      format: "sections",
      sections: PROMPT_SECTIONS.map((s) => ({ key: s.key, enabled: true, detail: "normal" as const })),
      tone: "Cinematic, engaging, with a touch of humour where it fits.",
      cinematicStyle: "Photorealistic cinematic realism with premium visual effects.",
      customInstructions: "",
    },
    customInstructions: "",
    archived: false,
    ownerId: null,
    schemaVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export function rahulSeed(now: Date): Omit<Character, "_id" | "seriesId"> {
  return {
    name: "Rahul",
    description: "The main character of Desi Society: the protagonist, and often the hero of the story.",
    // Left for the user to write. The reference photo is never sent to Gemini, so this text is what identifies Rahul.
    identityInstructions: "",
    hairstyle: "",
    clothingPreferences: "",
    physicalAppearance: "",
    defaultRole: "Protagonist and hero",
    restrictions: [
      "Preserve Rahul's face and identity exactly as described. Do not alter facial features between clips.",
    ],
    referenceImageId: null,
    profileVersion: 1,
    ownerId: null,
    schemaVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
}
