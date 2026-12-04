// The 15 sections a clip prompt can contain (FR-044). Each can be switched on or off
// and reordered through prompt settings (FR-056).

export const PROMPT_SECTIONS = [
  { key: "clipHeader", label: "Clip number and duration" },
  { key: "sceneObjective", label: "Scene objective" },
  { key: "characterIdentity", label: "Main character identity instructions" },
  { key: "location", label: "Location and environment" },
  { key: "appearanceOutfit", label: "Character appearance and outfit" },
  { key: "actionSequence", label: "Detailed action sequence" },
  { key: "beginEndStates", label: "Beginning and ending states" },
  { key: "cameraAngles", label: "Camera angles" },
  { key: "cameraMovements", label: "Camera movements" },
  { key: "lighting", label: "Lighting" },
  { key: "visualEffects", label: "Visual effects" },
  { key: "cinematicDirection", label: "Cinematic direction" },
  { key: "backgroundDetails", label: "Background and environmental details" },
  { key: "continuity", label: "Continuity instructions" },
  { key: "restrictions", label: "Restrictions and negative instructions" },
] as const;

export type PromptSectionKey = (typeof PROMPT_SECTIONS)[number]["key"];
