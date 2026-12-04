# Desi Shorts Studio: Functional Requirements Document

| | |
|---|---|
| **Status** | Preliminary FRD, Phase 1 (discovery). No application code exists yet. |
| **Date** | 4 December 2026 |
| **Owner** | Rahul Anand |
| **Repository** | https://github.com/RahulGo8u/AIStoryGenerator (public) |

**How to read this document.** Every statement is tagged so you can tell what you decided from what is proposed.

- **[Confirmed]**: stated by you in the brief or in answers to questions.
- **[Recommendation]**: my suggestion. It becomes a requirement only when you accept it.
- **[Assumption]**: something I had to assume to make the requirement testable. Listed again in section N.
- **[Verified]**: checked against the real environment on 4 December 2026.

Priorities: **P0** = must have in the MVP. **P1** = should have in the MVP if time allows. **P2** = future enhancement.

---

## Contents

A. Product understanding. B. Business objectives. C. User personas. D. End-to-end user journeys. E. Functional requirements. F. Business rules. G. AI workflow. H. Data model. I. UI/UX requirements. J. Non-functional requirements. K. Error scenarios. L. MVP scope. M. Acceptance criteria. N. Open questions. O. Implementation phases. Appendix: decision log and repository facts.

---

## A. Product understanding

Desi Shorts Studio is a **local web application for one user** that turns a short creative idea into a complete set of **copy-ready video-generation prompts**, one for each clip of a short vertical video. It does not generate video. [Confirmed]

The user's work today is a manual loop: think of a story, write long prompts clip by clip, check that Rahul looks the same and that props carry over, and regenerate when it fails. The product replaces that loop with a guided pipeline that behaves like a creative team working together: a creative director (ideas), a screenwriter (story and scenes), a cinematographer (camera, lighting, effects), a continuity supervisor (what must stay identical between clips) and a prompt engineer (the final wording and length).

**The core promise:** *"Give me an idea, and I get N standalone prompts that I can paste into Gemini one after another, and the clips will look like the same story."*

The pipeline [Confirmed]:

1. Enter an idea, or ask AI for ideas.
2. Select an idea, and develop it into a story.
3. Structure the story into scenes.
4. Divide it into clips.
5. Generate a detailed, standalone prompt for every clip.
6. Keep character, location, outfit and props consistent across clips.
7. Edit, regenerate, save and version individual prompts.
8. Copy one prompt or all prompts.

**Out of the MVP** [Confirmed]: video generation, video download, YouTube publishing, YouTube titles, descriptions, hashtags and thumbnails, multi-user login, payments, public SaaS, cloud image storage, and background-job infrastructure.

**First series:** *Desi Society*, an Indian apartment-society fantasy and comedy series on the channel Rahul Anand Vlogs, with Rahul as the main character. The product is series-driven so that other series can be added later. [Confirmed]

---

## B. Business objectives

**Problem.** Producing a consistent AI-generated short takes a lot of effort: inventing a story with a hook and a surprising ending, breaking it into clips, writing long prompts that stay visually consistent, and repairing prompts that fail.

**Objective** [Confirmed]: reduce the time and effort required to create engaging, high-quality, consistent AI-generated short videos.

| # | Outcome | How we will know (measure) |
|---|---|---|
| 1 | Faster idea to prompts | An episode of three clips goes from idea to copy-ready prompts in one sitting. Baseline and target to be set by Rahul (N2-10). |
| 2 | Consistent clips | Every prompt after the first states what must stay identical, and names the reference images to attach. |
| 3 | Fewer failed generations | Review flags ambiguity, unachievable actions and likely content-filter issues before the prompt is used. Advisory only. |
| 4 | Stronger stories | Every story has a hook, an escalation and a non-generic ending (checked by the review). |
| 5 | Control over output | Prompt length, sections, format and tone are configurable, not hardcoded. |
| 6 | Reusable assets | Series and character profiles are reused across episodes without retyping. |
| 7 | No lost work | Saved prompts and versions survive restarts and AI failures. |
| 8 | Future-proof, cheap start | Runs locally on free tiers. Modules are separate so hosting, other AI providers and other series can be added without a rewrite. |

---

## C. User personas

| Persona | Status | Description | Needs |
|---|---|---|---|
| **Rahul, solo creator** | Initial user [Confirmed] | Publishes the Desi Society series. Comfortable with Next.js, React, MongoDB and Vercel. Uses Google Gemini for video generation. | Speed, creative quality, consistency, full control of prompt wording and length, never losing work. |
| **Future series creator** | Future [Assumption] | Another creator running a different series (for example, horror or superhero shorts). | Own characters, rules and styles. Sign-in and data separation. Out of the MVP. |
| **Future collaborator** | Future [Assumption] | An editor or helper who reviews or copies prompts. | Shared access with limited rights. Out of the MVP. |

Only Rahul is in scope. No account system exists. `ownerId` is kept as a nullable field in stored data so these personas can be added later. [Recommendation]

---

## D. End-to-end user journeys

### D1. First run and setup

1. Rahul starts the app locally. The **Status** page shows whether the Gemini key and MongoDB are configured and reachable. It never shows secret values.
2. On first run the app creates the **Desi Society** series and the **Rahul** character from built-in defaults (FR-001, FR-008).
3. Rahul opens the character and uploads the reference photo. He writes or edits the **written identity description**. The photo is never sent to Gemini, so this text is what Gemini sees. [Confirmed]

### D2. Create an episode from my own idea

1. New Episode. Choose the series (Desi Society is preselected).
2. Type an idea, for example "I found a magical remote that controls everything in my society."
3. The app can first expand it into several distinct interpretations (optional), or go straight to story development.
4. Rahul selects an interpretation, and the **Story Workshop** opens.

### D3. Create an episode from AI-generated ideas

1. New Episode, then **Generate ideas**. Optionally add a genre, mood, constraints or an avoid list.
2. The app shows N distinct idea cards (default 5, adjustable). Each card has: title, concept, genre, opening hook, main conflict, escalation, twist, ending, a possible continuation, and why it may be engaging and shareable. [Confirmed]
3. Rahul can regenerate a single idea, request more, or select one. Earlier ideas are kept until the draft is discarded.

### D4. Develop and refine the story

1. The app writes a full story with beginning, progression, escalating visual events, a climax, an unexpected ending, and an optional cliffhanger. It also flags beats that cannot be understood without dialogue. [Confirmed]
2. Rahul can accept, regenerate, improve the ending, change the twist, increase comedy or suspense, make it more cinematic, give a free-text instruction, or edit it by hand.
3. Every change creates a new **story version**. Rahul accepts one version as the approved story.
4. The app converts the approved story into an ordered list of **scenes** (location, time of day, props, key action, mood). Rahul can edit them.

### D5. Configure the video

1. Rahul sets total duration, clip duration, number of clips (auto-calculated, overridable), aspect ratio, video platform, visual style, cinematic quality, and dialogue, voiceover and audio preferences. Defaults come from the series: 30 s, 10 s per clip, 3 clips, 9:16, Google Gemini. [Confirmed]
2. Rahul sets **prompt settings** (length, sections, format, tone). Defaults come from the series and app settings.

### D6. Clip breakdown and continuity plan

1. The app divides the scenes into clips. For each clip it records the objective, the time range, the start state and the end state.
2. It builds a **continuity ledger**: Rahul's look and outfit, location, time of day, props, magical objects, transformed objects, character positions, and ongoing effects. [Confirmed]
3. Rahul reviews and edits the clip plan and ledger **before** any prompt is written, because this is the cheapest place to fix a story problem.
4. The app writes reference-image guidance for each clip, for example "For clip 2, attach clip 1's final frame and Rahul's original identity photo."

### D7. Generate prompts

1. Rahul clicks **Generate prompts**. The app writes the prompts one clip at a time, in order, showing progress. Each prompt is saved as soon as it is valid.
2. If a clip fails, earlier clips remain saved. Rahul can retry from the failed clip.
3. Each prompt is self-contained and has the 15 sections below (unless the user has turned some off). [Confirmed]

### D8. Review quality

1. Rahul runs the **review**. It checks the opening, story clarity without dialogue, achievability, clip-to-clip logic, ending, repetition, camera clarity, effects precision, character restrictions, ambiguity and likely platform-policy concerns. [Confirmed]
2. The report lists issues by clip, with severity and a suggested fix. Rahul can ask for a rewrite of one clip. Policy checks are **advisory only** and never a guarantee. [Confirmed]

### D9. Edit, regenerate, version

1. Rahul edits any prompt by hand, regenerates one clip, or improves one clip with an instruction. Other clips never change silently. [Confirmed]
2. Rahul can lock (approve) a clip. Regenerate-all skips locked clips unless he overrides.
3. Every save creates a version. Rahul can view history, restore, and compare two versions.
4. If a change to one clip affects the continuity of the next, the next clip is marked **needs attention**. It is not edited automatically.

### D10. Copy and save

1. **Copy** a single prompt, or **Copy all** (with a separator, and an optional header per clip). The text copied is exactly the text shown.
2. The episode is saved automatically. It can be reopened and edited later, with all versions.

### D11. Backup

1. Rahul runs a documented backup of the MongoDB database and the `data/uploads/` folder, and can restore both. [Confirmed requirement; mechanism is open question N8]

---

## E. Functional requirements

Each row gives: **ID**, **name and description**, **user action**, **system behaviour**, **expected output**, **validation rules**, **priority** and **dependencies**. "[C]" marks a requirement taken directly from your brief. "[R]" marks my recommendation.

### E1. Series management

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-001 | **Preconfigured Desi Society series** [C]. The app ships with Desi Society configured. | Starts the app for the first time. | Seeds the series, its rules and defaults if absent. Running the seed again never overwrites edits. | Desi Society available in the series list. | Seed is idempotent. | P0 | FR-096 |
| FR-002 | **Series settings** [C]. A series holds name, description, main character, character restrictions, default setting and environment, visual style, video-generation rules, default video and clip duration, storytelling preferences, negative instructions, and custom instructions. | Edits a series. | Validates and saves. New episodes inherit the values at creation. Existing episodes keep their own copy unless the user chooses to re-sync. | Updated series. | Name required, 1 to 80 chars, unique. Durations are positive integers. | P0 | FR-001 |
| FR-003 | **Series rules list** [C]. Creative and character rules are stored as an ordered list, each with an on/off switch and a "protected" flag. | Adds, edits, reorders, disables or deletes a rule. | Includes enabled rules in every AI request for that series. Warns before disabling a protected rule. | Rules applied to generation. | Rule text 1 to 500 chars. | P0 | FR-002 |
| FR-004 | **Create a new series** [C]. | Fills a form, optionally copying from an existing series. | Creates the series with no characters until one is added. | New series. | Same as FR-002. | P1 | FR-002 |
| FR-005 | **Series selector.** | Chooses a series when starting an episode. | Applies that series' settings. Desi Society is the default. | Episode bound to a series. | A series must exist. | P0 | FR-002 |
| FR-006 | **Archive a series.** | Archives a series. | Hides it from lists. Episodes stay. Never hard-deletes in the MVP. | Archived series. | Confirmation required. | P2 | FR-002 |

### E2. Character and reference-image management

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-007 | **Character profile** [C]. Stores name, description, face and identity-preservation instructions, hairstyle, clothing preferences, physical appearance instructions, default role, restrictions, and the reference image link. | Edits a character. | Saves. Every prompt for the series uses the current profile text, and each prompt version records which profile version it used. | Updated profile. | Name required. Text fields up to 2,000 chars. | P0 | FR-001 |
| FR-008 | **Rahul preconfigured** [C]. | First run. | Seeds Rahul as the main character of Desi Society, with a starter identity description for Rahul to complete. | Rahul profile. | Idempotent seed. | P0 | FR-001 |
| FR-009 | **Upload reference photo** [C]. | Uploads one image. | Validates type and size, stores it under `data/uploads/`, and stores the relative path and metadata in MongoDB. Never stores binary data in MongoDB. | Photo shown on the character page. | Allowed: JPEG, PNG, WebP. Maximum 10 MB (configurable). Minimum 512 px on the shorter side [A]. Content is verified by file signature, not by file name. The stored name is generated, never the user's file name. | P0 | FR-007 |
| FR-010 | **Replace or remove photo.** | Replaces or deletes the photo. | Keeps the old file until the new one is saved successfully. After removal, prompts say that no reference photo is attached. | Updated photo link. | Confirmation to delete. | P0 | FR-009 |
| FR-011 | **Serve the image safely** [C]. | Views the photo. | The browser requests an app route with the image id. The server resolves the path, checks it stays inside `data/uploads/`, and streams the file. The absolute path never reaches the browser. | Image displayed. | Path traversal blocked. | P0 | FR-009 |
| FR-012 | **Missing image handling** [C]. | Opens a character whose file was deleted. | Detects the missing file, shows a clear "photo missing" state with a re-upload button, and does not crash. | Graceful message. | None. | P0 | FR-009 |
| FR-013 | **Identity description guidance** [R]. Because the photo is never sent to Gemini, the written description carries the identity. | Writes the description. | Provides a structured form: face shape, skin tone, hair, facial hair, build, typical outfit, accessories, distinguishing features. Shows a completeness meter. | Better descriptions. | None. | P1 | FR-007 |
| FR-014 | **Reference-image guidance in prompts** [C]. | None. | Every clip plan and prompt states which images to attach in the video tool (identity photo, previous clip's final frame). | Guidance text per clip. | Guidance must mention the identity photo when one exists. | P0 | FR-007, FR-040 |
| FR-015 | **"Only human" enforcement** [C]. | None. | The default series rule says Rahul is the only human and no minors appear. Every prompt carries the restriction, and the review checks for violations. | Restriction text in prompts. | Rule is enabled by default. | P0 | FR-003 |
| FR-016 | **Multiple characters supported in the model** [C]. | None in the MVP UI. | The data model allows several characters per series. The UI shows only the main character in the MVP. | Future-ready model. | None. | P2 | FR-007 |

### E3. Idea generation

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-017 | **Enter own idea** [C]. | Types an idea. | Saves it as the draft's source idea. | Idea stored. | Required. 10 to 2,000 chars. | P0 | FR-005 |
| FR-018 | **Generate ideas** [C]. | Clicks Generate ideas, optionally with guidance. | Sends series rules, character summary and guidance to Gemini. Validates the response and saves each idea. | N idea cards with: title, concept, genre, opening hook, main conflict, escalation, twist, ending, possible continuation, engagement reasons. | N from 1 to 10 (default 5). Each card must contain all fields. | P0 | FR-088, FR-091 |
| FR-019 | **Distinct ideas** [C]. | None. | The request asks for different genres and core mechanics. The server rejects a set where two ideas share the same genre and core mechanic, and retries once. | Meaningfully different ideas. | Distinctness rule in code. | P1 | FR-018 |
| FR-020 | **Generation guidance** [R]. | Adds genre, mood, constraints, or things to avoid. | Includes them in the request. | More relevant ideas. | Up to 1,000 chars. | P1 | FR-018 |
| FR-021 | **Select an idea** [C]. | Selects a card. | Creates the episode draft and moves to story development. | Draft episode. | One idea selected. | P0 | FR-018 |
| FR-022 | **Regenerate or add ideas** [R]. | Regenerates one card, or asks for more. | Keeps other cards untouched. Avoids repeating existing titles. | Updated list. | Cap of 30 ideas per draft [A]. | P1 | FR-018 |
| FR-023 | **Expand own idea** [R]. | Chooses "interpret my idea". | Produces 3 distinct takes on the user's idea using the same idea-card format. | Idea cards. | Same as FR-018. | P1 | FR-017 |

### E4. Story and scene development

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-024 | **Develop the story** [C]. | Starts story development for a selected idea. | Generates beginning, progression, escalating visual events, climax, unexpected ending, optional cliffhanger, and a short "visual clarity" assessment. | Story version 1. | Required fields present. Length within settings. | P0 | FR-021 |
| FR-025 | **Visual clarity check** [C]. | None. | The story response lists any beat that would be unclear without dialogue, and proposes a visual fix. | Clarity notes. | None. | P1 | FR-024 |
| FR-026 | **Accept the story** [C]. | Clicks Accept. | Marks the version as approved and unlocks the scene step. Accepting a different version later replaces the approved one and warns that scenes and clips depend on it. | Approved story. | One approved version per episode. | P0 | FR-024 |
| FR-027 | **Regenerate the story** [C]. | Clicks Regenerate, optionally with an instruction. | Creates a new version. Previous versions are kept. | New version. | None. | P0 | FR-024 |
| FR-028 | **Guided improvements** [C]. | Chooses: improve ending, change twist, more comedy, more suspense, more cinematic, or custom instruction. | Sends the current story and the instruction. Creates a new version. Only the requested aspect should change. | New version with a short "what changed" note. | Custom instruction up to 1,000 chars. | P0 (ending, twist, custom), P1 (others) | FR-024 |
| FR-029 | **Edit story manually** [C]. | Edits the text. | Saves as a new version after an explicit save, and autosaves a draft. | New version. | Not empty. | P0 | FR-024 |
| FR-030 | **Scene structure** [C]. | Clicks Create scenes. | Converts the approved story to an ordered list of scenes: location, time of day, characters present, key action, props, mood, visual beat. | Scene list. | At least 1 scene. Every scene has a location and an action. | P0 | FR-026 |
| FR-031 | **Edit scenes** [R]. | Edits, reorders, adds or removes scenes. | Saves. Marks the clip plan as stale if one exists. | Updated scenes. | Order is preserved. | P1 | FR-030 |
| FR-032 | **Story version history** [R]. | Opens history. | Lists versions with timestamp and note, and allows restore. | History list. | Restore creates a new version, never deletes. | P1 | FR-024 |

### E5. Video configuration

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-033 | **Duration and clip count** [C]. | Sets total duration and clip duration. | Calculates clips as total divided by clip duration, rounded up. The user can override the count. Shows if clips times duration does not equal the total. | Clip plan parameters. | Total 5 to 600 s [A]. Clip 1 to 60 s [A]. Clips 1 to 30 [A]. | P0 | FR-005 |
| FR-034 | **Video options** [C]. | Sets aspect ratio, platform, visual style, cinematic quality, dialogue preference, voiceover preference, audio preference. | Saves with the episode. Defaults come from the series. | Episode video configuration. | Aspect ratio from a list (9:16, 16:9, 1:1, 4:5, custom). | P0 | FR-033 |
| FR-035 | **Audio preference** [C]. | Chooses audio detail. | Default: describe ambient sound, sound effects and music. No dialogue, voiceover, lip movement or on-screen text. | Audio section content. | None. | P0 | FR-034 |
| FR-036 | **Platform profiles** [C]. | Selects or edits a platform profile. | Ships with a Google Gemini profile (9:16, suggested wording style, advisory limits). Supports custom profiles. Limits are advisory only. | Platform profile. | Advisory limits are optional numbers. | P0 (Gemini), P1 (custom) | FR-034 |
| FR-037 | **Advisory platform warnings** [C]. | None. | If an advisory limit exists and the configuration exceeds it, shows a non-blocking warning. The user's values are never overridden. | Warning banner. | Never blocks. | P1 | FR-036 |
| FR-038 | **Defaults inheritance** [C]. | None. | New episodes take 30 s, 10 s, 3 clips, 9:16, Gemini from the series, not from code constants. | Configurable defaults. | None. | P0 | FR-002 |

### E6. Clip breakdown and continuity

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-039 | **Generate the clip plan** [C]. | Clicks Break into clips. | Assigns scenes and beats to clips with time ranges. For each clip: objective, summary, start state, end state, and the camera or visual idea that carries it. | Clip plan. | Number of clips equals the configured number. Every scene is covered. | P0 | FR-030, FR-033 |
| FR-040 | **Continuity ledger** [C]. | None. | Builds a record of: Rahul's look and outfit, accessories, location, time of day, props and magical objects, transformed objects, character positions, ongoing actions and effects. Each clip has an entry state and an exit state. | Ledger. | Every clip has both states. | P0 | FR-039 |
| FR-041 | **Review and edit the plan and ledger** [R]. | Edits clips and ledger entries. | Saves. Marks generated prompts as stale where the edit affects them. | Updated plan. | Same as FR-039. | P0 | FR-039 |
| FR-042 | **Change impact flags** [C]. | None. | When a ledger or clip changes, downstream clips that depend on it are marked "needs attention". Nothing is rewritten automatically. | Visible flags. | Flags clear only when the user regenerates, edits or dismisses. | P0 | FR-040 |
| FR-043 | **Regenerate plan with locks** [R]. | Regenerates the plan while keeping locked clips. | Locked clips are passed as fixed constraints. | New plan respecting locks. | None. | P1 | FR-039 |

### E7. Prompt generation

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-044 | **Per-clip prompt** [C]. | Clicks Generate prompts. | Generates one prompt per clip, in order. Each contains, unless switched off: (1) clip number and duration, (2) scene objective, (3) main character identity instructions, (4) location and environment, (5) character appearance and outfit, (6) detailed action sequence, (7) beginning and ending states, (8) camera angles, (9) camera movements, (10) lighting, (11) visual effects, (12) cinematic direction, (13) background and environmental details, (14) continuity instructions, (15) restrictions and negative instructions. | One prompt per clip. | All enabled sections present. Within the length limits (FR-051). | P0 | FR-039, FR-040 |
| FR-045 | **Self-contained prompts** [C]. | None. | A prompt never says "as in the previous clip". It restates everything needed. The platform is assumed to have no memory of earlier prompts. | Standalone prompts. | Check for phrases like "previous prompt" and "same as before". | P0 | FR-044 |
| FR-046 | **Sequential generation with progress** [C]. | Watches progress. | Clips are generated in order because clip N needs clip N-1's exit state. Each valid prompt is saved immediately. The user sees which clip is in progress and can stop. | Saved clips so far. | None. | P0 | FR-044 |
| FR-047 | **Continuity statement** [C]. | None. | Each prompt has a list of exactly what must remain consistent, taken from the ledger, and describes the start state taken from the previous clip's exit state. | Continuity text. | Present for every clip after the first. Clip 1 states the baseline. | P0 | FR-040 |
| FR-048 | **Restrictions and negative instructions** [C]. | None. | Adds the series and episode restrictions (only human, no minors, no dialogue, no subtitles, no logos, no text) and the negative instructions. Placement follows the settings. | Restriction section. | Cannot be switched off for protected rules without a warning. | P0 | FR-003 |
| FR-049 | **Reference-image guidance per prompt** [C]. | None. | Each prompt (or its header) says which images to attach. | Guidance text. | See FR-014. | P0 | FR-014 |
| FR-050 | **Rule check on output** [R]. | None. | Server-side scan of each prompt for violations of the series rules (for example, extra people, children, dialogue or text instructions). Findings are shown as warnings. | Warnings per clip. | Advisory. | P1 | FR-044 |
| FR-051 | **Character-limit enforcement** [C]. | Sets limits (FR-054). | Measures the length of every prompt. If it is outside the limits, retries once with a stricter instruction, then offers "compress" or "expand". Saves the best valid result and shows the count. | Prompt within limits, or a clear warning. | min <= target <= max. | P0 | FR-054 |
| FR-052 | **Copy-ready preview** [C]. | Views the final text. | Shows exactly what will be copied, in the chosen format. | Preview. | None. | P0 | FR-044 |

### E8. Customization

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-053 | **Layered settings** [R]. Settings resolve from app defaults, then series, then episode, then clip. The most specific wins. | Sets values at any layer. | Resolves per request. Stores a **settings snapshot** on every prompt version. | Reproducible results. | Unknown keys rejected. | P0 | FR-002 |
| FR-054 | **Prompt length** [C]. Length is a **character** limit. | Sets minimum, target and maximum characters. | Passes the target to Gemini, then measures. | Prompt near the target. | Positive integers. Maximum 20,000 [A]. | P0 | FR-053 |
| FR-055 | **Per-section budgets** [R]. | Sets character budgets for chosen sections. | Included in the request and checked after. | Balanced prompt. | Sum of budgets <= maximum. | P1 | FR-054 |
| FR-056 | **Section selection and order** [C]. | Switches any of the 15 sections on or off and reorders them. | Generates and assembles only the enabled sections in the chosen order. | Custom structure. | At least one section enabled. | P0 | FR-044 |
| FR-057 | **Detail level per section** [C]. | Chooses minimal, normal or exhaustive per section. | Passed to the request. | Different depth. | None. | P1 | FR-056 |
| FR-058 | **Output format** [C]. | Chooses labelled sections, plain text, Markdown, or JSON. | Assembles the final text from the structured result. The JSON format is for people who want to post-process prompts. | Formatted prompt. | Allowed values only. | P0 (sections, plain, Markdown), P1 (JSON) | FR-044 |
| FR-059 | **Tone and cinematic style** [C]. | Chooses writing and storytelling tone (for example comedic, suspenseful, wonder-filled) and cinematic style, or types custom text. | Included in story and prompt requests. | Matching style. | Custom text up to 500 chars. | P0 | FR-053 |
| FR-060 | **Cinematic dials** [R]. | Adjusts camera movement intensity, VFX intensity, realism and lighting style. | Passed to the request. | Different look. | Allowed values only. | P1 | FR-059 |
| FR-061 | **Custom instructions** [R]. | Types free text at series, episode or clip level. | Appended to the request at the relevant layer. | Personal control. | Up to 2,000 chars per layer. | P0 | FR-053 |
| FR-062 | **Presets** [R]. | Saves the current prompt settings under a name, and applies a preset. | Stores the preset. Applying copies its values into the chosen layer. | Reusable settings. | Name unique. | P1 | FR-053 |
| FR-063 | **Model and creativity per operation** [R]. | Chooses the model and creativity level for each AI operation. | Stored in app settings, used by the AI layer. | Cost and quality control. | Model must be in the supported list. | P1 | FR-088 |
| FR-064 | **Reset to defaults** [R]. | Resets a layer. | Removes overrides at that layer. | Defaults restored. | Confirmation. | P0 | FR-053 |
| FR-065 | **Editable AI instruction templates** [C]. | Edits the built-in instructions. | Versioned templates with reset. Deferred; the model allows it. | Not in the MVP. | None. | P2 | FR-053 |

### E9. Quality review

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-066 | **Cinematic quality review** [C]. | Clicks Review. | Checks: opening interest, understandability without dialogue, visual achievability, ending memorability, repetition, camera instruction clarity, effect precision, ambiguity. | Report per clip and per episode. | Each check returns pass, warn or fail, with a reason. | P0 | FR-044 |
| FR-067 | **Continuity review** [C]. | Included in Review. | Compares each clip's end state with the next clip's start state, and checks outfit, props, location, time of day and positions against the ledger. | Continuity issues. | Issues cite the clip numbers. | P0 | FR-040 |
| FR-068 | **Rule compliance review** [C]. | Included in Review. | Checks series rules (only human, no minors, no dialogue, no text) against every prompt. | Rule issues. | None. | P0 | FR-003 |
| FR-069 | **Advisory policy review** [C]. | Included in Review. | Flags likely platform-filter concerns (for example violence, real-person likeness, real brands, copyrighted characters, unsafe actions). Always labelled advisory. | Advisory flags. | Disclaimer shown with the results. Never claims a prompt will pass. | P0 | FR-066 |
| FR-070 | **Review report** [C]. | Reads the report. | Shows each issue with severity (high, medium, low), affected clip, explanation and a suggested fix. | Report stored with the episode. | None. | P0 | FR-066 |
| FR-071 | **Rewrite on request** [C]. | Clicks "Rewrite this clip" on an issue. | Creates a new prompt version for that clip only, addressing the chosen issues. The user decides whether to keep it. | New version. | Never applied without a click. | P0 | FR-070 |
| FR-072 | **Stale review marking** [R]. | None. | After a prompt is edited, its review result shows as out of date. | Stale badge. | None. | P1 | FR-070 |
| FR-073 | **Run checks separately** [R]. | Runs only continuity, quality or policy. | Runs the chosen checks. | Partial report. | None. | P1 | FR-066 |

### E10. Prompt management

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-074 | **Clip board** [C]. | Opens an episode. | Shows all clips with status (not generated, draft, approved, needs attention), length counter and review badge. | Overview. | None. | P0 | FR-044 |
| FR-075 | **Edit a prompt** [C]. | Edits text directly. | Autosaves a draft. On "Save" creates a new version. | New version. | Not empty. Shows the length limit warning. | P0 | FR-044 |
| FR-076 | **Regenerate one clip** [C]. | Clicks Regenerate on a clip, optionally with an instruction. | Regenerates only that clip, using the ledger and neighbour states. Creates a new version. Other clips are untouched. | New version for one clip. | Locked clips need confirmation. | P0 | FR-044 |
| FR-077 | **Improve one clip** [C]. | Types an instruction (for example "make the camera work more dramatic"). | Sends the current prompt and the instruction. Changes only what is asked. | New version. | Instruction up to 1,000 chars. | P0 | FR-076 |
| FR-078 | **Regenerate all** [C]. | Clicks Regenerate all. | Confirms, then regenerates every unlocked clip. Previous versions are kept. | New versions. | Confirmation required. | P0 | FR-046 |
| FR-079 | **Isolation guarantee** [C]. | None. | Any action on clip N writes only to clip N's records. Changes that may affect others only raise flags (FR-042). | No silent edits. | Verified by test. | P0 | FR-042 |
| FR-080 | **Lock (approve) a clip** [R]. | Toggles lock. | Locked clips are skipped by bulk actions and cannot be overwritten without confirmation. | Locked state. | None. | P0 | FR-074 |
| FR-081 | **Version history** [C]. | Opens history for a clip. | Lists versions (time, source: generated, edited, rewritten, regenerated), shows the text and settings snapshot, and allows restore as a new version. | History. | Retention: keep all in the MVP [A]. | P0 | FR-075 |
| FR-082 | **Compare versions** [R]. | Selects two versions. | Shows a side-by-side or inline difference. | Diff view. | None. | P1 | FR-081 |
| FR-083 | **Copy one prompt** [C]. | Clicks Copy. | Copies exactly the displayed text to the clipboard. | Clipboard text. | Shows confirmation. | P0 | FR-052 |
| FR-084 | **Copy all prompts** [C]. | Clicks Copy all. | Copies all clips in order with a configurable separator and optional header (clip number and duration). | Clipboard text. | Works with a partial set, and says so. | P0 | FR-052 |
| FR-085 | **Save and reopen episodes** [C]. | Saves, reopens, edits. | Persisted in MongoDB. Reopening restores the story, scenes, plan, ledger, prompts, versions and settings. | Full state restored. | None. | P0 | FR-096 |
| FR-086 | **Episode library** [R]. | Lists, searches and filters episodes. | By series, status and date. Supports duplicate and archive. | Library. | None. | P0 (list), P1 (search, duplicate, archive) | FR-085 |
| FR-087 | **Export an episode** [R]. | Downloads Markdown, plain text or JSON. | Builds the file from saved data. | File. | None. | P1 | FR-085 |

### E11. AI platform behaviour (internal capabilities)

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-088 | **Provider abstraction** [C]. | None. | One internal interface for text generation with structured output. A Gemini adapter implements it. The LLM provider and the video platform are separate concepts. | Swappable provider. | No feature code imports the Gemini SDK or URL directly. | P0 | None |
| FR-089 | **Server-only AI calls** [C]. | None. | All Gemini calls run on the server. The key is read from `GEMINI_API_KEY` and is never sent to the browser or logged. | No key exposure. | Build check that no client file reads the key. | P0 | FR-088 |
| FR-090 | **Minimum context** [C]. | None. | Each operation builds its request from only the data it needs. The reference photo is never sent. Secrets and file paths are never sent. | Small requests. | Unit test lists what each builder includes. | P0 | FR-088 |
| FR-091 | **Structured output and validation** [C]. | None. | Requests structured JSON. Validates the response against a schema. If invalid, makes one repair attempt. Saves only valid data. | Valid records. | Zod schema per operation. | P0 | FR-088 |
| FR-092 | **Retries, timeouts, rate limits** [C]. | None. | Timeouts per operation. Retries with backoff on temporary failures and rate limits. Clear messages when giving up. | Predictable failures. | Max retries configurable. | P0 | FR-088 |
| FR-093 | **AI run log** [R]. | Views usage. | Records operation, model, token counts, latency, status and estimated cost. Does not log secrets. Prompt text logging is optional. | Usage view. | None. | P1 | FR-088 |
| FR-094 | **Cost estimate and cap** [R]. | Sets a cap. | Shows an estimated cost before large operations, and stops when the cap is reached. | Spending control. | Estimates are approximate and labelled so. | P1 | FR-093 |
| FR-095 | **Double-submit guard** [R]. | None. | Prevents the same operation from running twice at once for the same clip or episode. | No duplicate calls. | None. | P1 | FR-088 |

### E12. Data, persistence and operations

| ID | Name and description | User action | System behaviour | Expected output | Validation | Pri | Deps |
|---|---|---|---|---|---|---|---|
| FR-096 | **Persistence** [C]. | None. | All application data lives in MongoDB Atlas, database `desi_shorts_studio`. Saved prompts and versions survive restarts. | Durable data. | None. | P0 | None |
| FR-097 | **Failures never lose saved work** [C]. | None. | AI output is saved only after validation. A failure leaves all previous data unchanged. | Safe failures. | Test with simulated failure. | P0 | FR-091 |
| FR-098 | **Unsaved-change protection** [C]. | Edits text. | Autosaves drafts locally and to the database. Warns before leaving a page with unsaved changes. | No lost edits. | None. | P0 | FR-075 |
| FR-099 | **Status page** [R]. | Opens Status. | Shows whether each setting is configured (names only), whether MongoDB responds, whether the Gemini key works, and the upload folder state. | Health view. | Never shows values. | P0 | None |
| FR-100 | **Backup and restore** [C]. | Runs a backup. | A documented, repeatable procedure covers the MongoDB database and the `data/uploads/` folder, with a tested restore. | Backup files. | Backups are git-ignored and stay local. | P1 | FR-096 |
| FR-101 | **Database setup script** [R]. | Runs a setup command. | Creates indexes and seeds default data. Safe to repeat. | Ready database. | Idempotent. | P1 | FR-096 |

---

## F. Business rules

### F1. Permanent rules (always apply to the application)

| ID | Rule |
|---|---|
| BR-P1 | The app generates prompts only. It never generates, stores or downloads video. [Confirmed] |
| BR-P2 | There is no login in the MVP. [Confirmed] |
| BR-P3 | Gemini never accesses MongoDB or the filesystem directly. The backend builds each request. [Confirmed] |
| BR-P4 | API keys are server-side only and are never hardcoded. [Confirmed] |
| BR-P5 | The reference photo is never sent to Gemini. [Confirmed] |
| BR-P6 | Each AI request carries only the minimum context it needs. [Confirmed] |
| BR-P7 | AI output is validated before it is saved. Invalid output never overwrites saved work. [Confirmed] |
| BR-P8 | Changes to one clip never silently change another clip. [Confirmed] |
| BR-P9 | Review and policy checks are advisory and are never presented as a guarantee. [Confirmed] |
| BR-P10 | Image binary data is never stored in MongoDB. Only relative paths and metadata. [Confirmed] |
| BR-P11 | Every prompt is self-contained. The video platform is assumed to have no memory. [Confirmed] |
| BR-P12 | Secrets, reference photos and backups must never be committed to Git. [Confirmed] |

### F2. Desi Society series rules (configurable per series, shipped as defaults)

| ID | Rule | Default |
|---|---|---|
| BR-S1 | Rahul is the primary protagonist and often the hero. | On |
| BR-S2 | Rahul is the only human character unless the user explicitly changes it. | On |
| BR-S3 | Never introduce children, teenagers or minors. | On, **protected** [Recommendation, see N2] |
| BR-S4 | No additional human characters by default. | On |
| BR-S5 | Set in an authentic Indian apartment society. | On |
| BR-S6 | Genres allowed: magic, fantasy, comedy, suspense, adventure, superheroes, mystery, science fiction. | On |
| BR-S7 | A compelling hook in the first few seconds. | On |
| BR-S8 | Every story escalates in an interesting way. | On |
| BR-S9 | Endings are surprising, memorable and potentially shareable. | On |
| BR-S10 | Avoid predictable or generic endings. | On |
| BR-S11 | Concepts and fantasy characters are original and do not imitate copyrighted characters or franchises. | On |

### F3. Default video rules (configurable per series and episode)

| ID | Rule | Default |
|---|---|---|
| BR-V1 | Aspect ratio 9:16 | 9:16 |
| BR-V2 | Photorealistic, high-quality cinematic direction, Hollywood-level effects where appropriate | On |
| BR-V3 | Professional camera angles and movement | On |
| BR-V4 | Realistic lighting, shadows, reflections and physics | On |
| BR-V5 | Consistent character, location, outfit and important props | On |
| BR-V6 | No dialogue, no voiceover, no lip movement | On |
| BR-V7 | No subtitles, captions, unwanted text or logos | On |
| BR-V8 | Sound design: ambient sound, effects and music described | On |
| BR-V9 | Total 30 s, clip 10 s, 3 clips | Configurable |
| BR-V10 | Video platform: Google Gemini | Configurable |

### F4. Calculation and consistency rules

- Clip count defaults to `ceil(total duration / clip duration)`. The user can override it. If `clips x clip duration` differs from the total, the app shows both numbers and does not change the user's choice. [Recommendation]
- Settings resolve in the order: app defaults, series, episode, clip. [Recommendation]
- Prompt length is measured in characters of the final copy-ready text. [Confirmed]
- A clip is "approved" only by an explicit user action. [Recommendation]
- Bulk actions skip locked clips by default. [Recommendation]

---

## G. AI workflow

### G1. Separate operations, orchestrated by the app

The eight operations you listed are separate server functions, each with its own instructions, input builder, output schema and validation. They are chained by the application, not by Gemini. [Confirmed that they are separate logical operations; the call structure is my Recommendation.]

```mermaid
flowchart TD
    seriesCtx[Series and character context] --> ideaGen[1 Idea generation]
    ideaGen --> storyDev[2 Story development]
    storyDev --> storyImprove[3 Story improvement]
    storyImprove --> storyDev
    storyDev --> clipBreakdown["4 Clip breakdown with continuity ledger"]
    clipBreakdown --> promptGen["5 Prompt generation, one call per clip, in order"]
    promptGen --> review["6 and 7 Continuity check and quality review"]
    review -->|issues found| rewrite["8 Prompt rewrite, one clip at a time"]
    rewrite --> review
    review --> saved[Saved episode, copy and export]
```

| # | Operation | Input (minimum context) | Output | Calls | Model tier [Recommendation] |
|---|---|---|---|---|---|
| 1 | Idea generation | Series rules, character summary (text), guidance, existing titles | N idea objects | 1 per request | Fast, creative |
| 2 | Story development | Selected idea, series rules, tone, duration | Story object, plus scene list | 1 | Strong |
| 3 | Story improvement | Current story, one instruction | New story version, change note | 1 per action | Strong |
| 4 | Clip breakdown | Approved story, scenes, video configuration, character text | Clip plan and continuity ledger | 1 | Strong |
| 5 | Prompt generation | Clip plan entry, ledger, previous clip's exit state, character text, settings | One prompt, split into sections | 1 per clip, sequential | Strong |
| 6 | Continuity check | Ledger and all final prompts (or the changed clips and their neighbours) | Issue list | 1 per review | Fast or strong |
| 7 | Quality review | All final prompts, series rules | Report | Combined with 6 by default | Strong |
| 8 | Rewrite and refinement | One prompt, selected issues or an instruction, ledger slice | New prompt version | 1 per clip | Strong |

### G2. Why separate calls instead of one large call

- A failure retries only the failed step. A clip regenerates without touching the story.
- Each call sends only the data it needs, which lowers cost and the amount of data leaving the machine.
- Each output has a small schema, which is easier to validate than one giant response.
- One large call would make "improve only clip 2" impossible without the model rewriting everything.

Trade-off: more calls mean more latency. A three-clip episode is about 9 calls without review and about 11 with it. Cost stays small because the requests are text-only. [Recommendation; to be measured in Phase 2]

### G3. How continuity is maintained

1. The **clip breakdown** creates the **continuity ledger**, the single source of truth for what must not change.
2. Each clip prompt is generated from: its plan entry, the relevant ledger entries, and the **exit state** of the previous clip. This is what makes each prompt self-contained and consistent.
3. The prompt restates the identity text, outfit, location, time of day, props and positions explicitly.
4. The continuity review compares each exit state with the next entry state.
5. When the user edits a clip or the ledger, dependent clips are flagged, not rewritten.

### G4. Validation pipeline for every AI response

```mermaid
flowchart LR
    resp[Gemini response] --> parse[Parse JSON]
    parse --> schema[Schema validation]
    schema --> rules[Business-rule checks]
    rules --> len[Length check]
    len --> save[Save to MongoDB]
    parse -->|fails| repair[One repair attempt]
    schema -->|fails| repair
    repair --> parse
    repair -->|still fails| fail[Report error, keep old data]
```

### G5. Failure handling

- Timeouts and temporary errors: retry with backoff (up to a configured count).
- Rate limit: wait and retry. If still limited, show a message with a retry button.
- Blocked or empty response: show Gemini's reason where available and suggest rephrasing.
- Partial prompt generation: keep finished clips, let the user resume.
- Any failure leaves earlier saved work unchanged. [Confirmed]

### G6. Cost, token and privacy considerations

- Text only, small requests, low cost per episode. A usage log and an optional cap provide control. [Recommendation]
- Data sent to Gemini includes the story, series rules and the written character description. Retention depends on the Gemini terms for your key and must be checked (N6). The app does not assume that requests are private. [Confirmed]
- Models were checked against your key on 4 December 2026 with real requests. These respond: `gemini-flash-latest`, `gemini-pro-latest`, `gemini-flash-lite-latest`, `gemini-3.5-flash`, `gemini-3.5-flash-lite`, `gemini-3.6-flash` and `gemini-3.1-pro-preview`. The `gemini-2.5-flash` and `gemini-2.5-pro` models are **listed by the API but return 404** ("no longer available to new users"), so a model list is not proof that a model works. [Verified] The model per operation is a setting (FR-063), not a code constant. The interim default is `gemini-flash-latest`, with `gemini-pro-latest` as the likely choice for prompt writing (open question N5).

---

## H. Data model

Database: MongoDB Atlas, database `desi_shorts_studio`. Collections use string ids generated by the app. Every document has `createdAt`, `updatedAt` and a nullable `ownerId` [Recommendation]. Access goes only through a repository layer.

```mermaid
erDiagram
    SERIES ||--o{ CHARACTER : has
    CHARACTER ||--o| REFERENCE_IMAGE : uses
    SERIES ||--o{ EPISODE : contains
    EPISODE ||--o{ IDEA : explores
    EPISODE ||--o{ STORY_VERSION : has
    EPISODE ||--o{ SCENE : has
    EPISODE ||--o{ CLIP : has
    CLIP ||--o{ PROMPT_VERSION : has
    EPISODE ||--o{ REVIEW : has
    EPISODE ||--o{ AI_RUN : logs
    SETTINGS_PRESET }o--o{ SERIES : applied_to
    APP_SETTINGS ||--|| SERIES : defaults
```

| Collection | Important fields |
|---|---|
| `series` | `name`, `description`, `mainCharacterId`, `rules[]` (`text`, `enabled`, `protected`, `order`), `defaultSetting`, `visualStyle`, `videoRules[]`, `negativeInstructions`, `storytellingPreferences`, `defaults` (`totalSeconds`, `clipSeconds`, `clipCount`, `aspectRatio`, `platformId`, dialogue, voiceover and audio preferences), `promptSettings` (layer values), `customInstructions`, `archived` |
| `characters` | `seriesId`, `name`, `description`, `identityInstructions`, `hairstyle`, `clothingPreferences`, `physicalAppearance`, `defaultRole`, `restrictions[]`, `referenceImageId`, `profileVersion` |
| `referenceImages` | `characterId`, `relativePath`, `originalName`, `mimeType`, `sizeBytes`, `width`, `height`, `sha256`, `missing` (boolean, set when the file is not found) |
| `platformProfiles` | `name`, `aspectRatios[]`, `styleNotes`, `advisoryMaxClipSeconds`, `advisoryMaxPromptChars`, `builtIn` |
| `episodes` | `seriesId`, `number`, `title`, `status` (draft, story, planned, prompted, reviewed, archived), `sourceIdea`, `selectedIdeaId`, `approvedStoryVersionId`, `videoConfig`, `promptSettings` (episode layer), `customInstructions`, `ledger` (continuity ledger), `clipPlanVersion`, `archived` |
| `ideas` | `episodeId`, `title`, `concept`, `genre`, `hook`, `conflict`, `escalation`, `twist`, `ending`, `continuation`, `engagementReasons`, `selected`, `source` (user, ai) |
| `storyVersions` | `episodeId`, `version`, `text` and structured parts (beginning, progression, climax, ending, cliffhanger), `visualClarityNotes`, `changeNote`, `source`, `approved` |
| `scenes` | `episodeId`, `order`, `location`, `timeOfDay`, `charactersPresent`, `keyAction`, `props[]`, `mood`, `visualBeat` |
| `clips` | `episodeId`, `order`, `startSecond`, `durationSeconds`, `objective`, `summary`, `startState`, `endState`, `referenceGuidance`, `status` (empty, draft, approved, needsAttention), `locked`, `currentVersionId`, `ledgerSlice`, `settings` (clip layer), `customInstructions` |
| `promptVersions` | `clipId`, `version`, `sections` (the up to 15 named sections), `text` (final copy-ready text), `format`, `charCount`, `source` (generated, edited, rewritten, regenerated, restored), `instruction`, `settingsSnapshot`, `characterProfileVersion`, `aiRunId`, `warnings[]` |
| `reviews` | `episodeId`, `checks` (`type`, `result`, `severity`, `clipNumber`, `message`, `suggestion`), `scope`, `stale`, `disclaimerShown` |
| `settingsPresets` | `name`, `values`, `scope` |
| `appSettings` | single document: default model per operation, creativity levels, retry and timeout values, cost cap, upload limits, copy format defaults |
| `aiRuns` | `episodeId`, `operation`, `model`, `inputTokens`, `outputTokens`, `latencyMs`, `status`, `errorType`, `estimatedCost`, `attempt` (no keys, no photo data) |
| `promptTemplates` | Reserved for P2 (FR-065): editable, versioned instructions. |

**Indexes** [Recommendation]: `episodes(seriesId, updatedAt desc)`, `clips(episodeId, order)`, `promptVersions(clipId, version desc)`, `storyVersions(episodeId, version desc)`, `aiRuns(createdAt desc)`.

**Shared-cluster note.** The same Atlas cluster also holds the `kyakhae` and `kyakhae_dev` databases. The database user copied from the other project can access them (checked 4 December 2026 [Verified]). See N7.

---

## I. UI/UX requirements

### I1. Screen inventory

| # | Screen | Purpose | Key controls |
|---|---|---|---|
| 1 | **Home / Episode library** | Open or start episodes | New episode, search, filter by series and status, duplicate, archive |
| 2 | **Series list and editor** | Manage series | Rules list with toggles, defaults, negative instructions, custom instructions, prompt settings layer |
| 3 | **Character editor** | Manage Rahul | Identity form with completeness meter, photo upload and replace, missing-image state |
| 4 | **New episode / Idea Lab** | Start an episode | Own idea box, Generate ideas, guidance fields, idea cards, select, regenerate one |
| 5 | **Story Workshop** | Shape the story | Story text, version list, Accept, Regenerate, improvement buttons, custom instruction, manual edit, clarity notes |
| 6 | **Scenes** | Review the scene structure | Scene cards, reorder, edit |
| 7 | **Video configuration** | Set duration, clips, platform, style | Auto-calculated clip count with override, aspect ratio, platform, audio and dialogue options |
| 8 | **Clip plan and continuity ledger** | Fix problems before writing prompts | Per-clip start and end state, ledger table, reference-image guidance, change flags |
| 9 | **Prompt Board** (core screen) | Generate, edit and copy prompts | Clip cards, status, character counter, Copy, Copy all, Edit, Regenerate, Improve, Lock, History, Compare, Review badge, Generate prompts with progress |
| 10 | **Prompt Settings panel** | Customize generation | Length (min, target, max), section toggles and order, detail level, format, tone, cinematic dials, custom instructions, presets, reset |
| 11 | **Review panel** | See the quality report | Issues by clip with severity, suggested fix, Rewrite this clip, advisory disclaimer |
| 12 | **Version history and compare** | Inspect and restore | Version list, restore, side-by-side difference |
| 13 | **Settings and Status** | Check the environment | Configured or missing (never values), MongoDB and Gemini check, models and costs, cost cap, upload limits, backup instructions |

### I2. Navigation

- A left sidebar (collapsed to a menu on small screens): Episodes, Series, Characters, Settings and Status.
- Inside an episode, a horizontal **stepper**: Idea, Story, Scenes, Video, Clip Plan, Prompts, Review. Steps unlock in order, but the user can always go back. Going back never discards data.
- The Prompt Board is the default view when an episode already has prompts.

### I3. Interaction requirements

- Every AI action shows progress and can be cancelled. The user sees which clip is being written.
- Every destructive or bulk action (regenerate all, restore, delete photo, disable a protected rule) asks for confirmation.
- A visible **character counter** with the target and maximum on every prompt, turning amber and red when out of range.
- "Copy" gives immediate feedback (a "Copied" message).
- Autosave with a "Saved" indicator. A warning appears if the user tries to leave with unsaved edits.
- Clear error messages with an action ("Retry", "Edit settings"). No raw error text or stack traces.
- Advisory content (policy review) always carries a short disclaimer.
- Keyboard access: all buttons reachable, Enter and Escape behave as expected in dialogs.

### I4. Responsive behaviour

- Desktop first for editing long prompts (two-column: clip list and editor).
- Tablet and phone: single column, clip cards stack, the stepper becomes a dropdown, and Copy remains one tap. Rahul may want to copy prompts on a phone, so Copy must work well on mobile. [Assumption]
- Minimum supported width 360 px.

### I5. Visual and accessibility notes [Recommendation]

- Light and dark themes following the system setting.
- Text contrast meets WCAG AA. Status is never shown by colour alone.
- Monospace font in prompt editors, with soft wrapping.

---

## J. Non-functional requirements

| Area | Requirement |
|---|---|
| **Security** | Secrets only in `.env.local` (git-ignored). The key is never sent to the browser, never logged, and never shown in the UI. Image uploads are checked by type, signature and size, stored under generated names, and served through a route that blocks path traversal. The app listens on localhost only by default. The repository is public, so a pre-push check for secrets is required before every push. Any key that is committed by mistake must be rotated immediately. |
| **Privacy** | The reference photo never leaves the machine through this app. Only the minimum text context is sent to Gemini. Retention policy of the key's tier must be understood (N6). |
| **Performance** | Pages open in under 1 s on local hardware. AI steps show progress. Typical AI step latency is mostly Gemini's response time; targets are measured in Phase 2. Prompt Board remains responsive with at least 30 clips and 50 versions each [Assumption]. |
| **Reliability** | AI or network failure never corrupts or deletes saved data. Output is saved only after validation. Retries with backoff. Generation can resume from the failed clip. |
| **Data durability** | MongoDB Atlas is the system of record. Reference images are local and are backed up separately. The free Atlas tier may not include automated cloud backups (to be confirmed, N8), so the app provides its own backup procedure. |
| **Maintainability** | Separate modules: series, character, story, clip breakdown, prompt generation, prompt versioning, Gemini integration, database access, reference images. TypeScript throughout. Zod schemas for all external data. A repository layer isolates the database. Small, documented AI instruction files. |
| **Testability** | Unit tests for prompt assembly, length handling, settings resolution, validators and the isolation guarantee. AI calls are mocked in tests. A small set of recorded sample responses is used for regression tests. |
| **Cost** | Free tiers where possible (Atlas free tier, local hosting). Text-only AI usage. Cost estimate, usage log and optional cap. |
| **Scalability** | Not a goal for the MVP. Design choices that keep the door open: nullable `ownerId`, repository layer, provider interface, no absolute file paths in data, and storage behind a small interface so cloud storage can replace the local folder later. |
| **Portability** | Runs with Node.js 20 or later (checked: v20.19.6 installed [Verified]). Works on macOS now. Paths and scripts avoid macOS-only assumptions. |
| **Observability** | Console logging of operation, duration and status. No secrets or full personal text in logs by default. |
| **Compatibility** | Latest Chrome, Safari and Edge. |
| **Internationalisation** | Interface and prompts in English [Confirmed for prompts]. Free-text fields accept any Unicode text, including Hindi. |

---

## K. Error scenarios

| # | Scenario | Expected behaviour | Saved data |
|---|---|---|---|
| E1 | **Gemini API unreachable or 5xx** | Retry with backoff. Then show "Could not reach Gemini" with Retry. | Unchanged |
| E2 | **Invalid or missing API key** | Status page and generation screens say the key is missing or rejected. Instructions point to `.env.local`. No key is displayed. | Unchanged |
| E3 | **Rate limit (429)** | Wait and retry. If it persists, show a message with the suggested wait and a Retry button. Bulk generation pauses and can resume. | Completed clips kept |
| E4 | **Timeout** | Retry once. Offer a smaller request (for example, regenerate fewer clips). | Unchanged |
| E5 | **Empty or invalid user input** | Inline validation message, with the limit shown. The request is not sent. | Unchanged |
| E6 | **Empty response from Gemini** | Retry once, then explain and offer a rephrase. | Unchanged |
| E7 | **Malformed AI response (not JSON, wrong schema)** | One repair attempt. If still invalid, show an error with the operation name. The invalid text is not saved as data. | Unchanged |
| E8 | **Response blocked by Gemini safety systems** | Show the reason when available and suggest rewording the idea or the instruction. | Unchanged |
| E9 | **Incomplete generation (some clips done)** | Keep finished clips as saved drafts. Mark the rest "not generated". Offer "Resume". | Partial results kept |
| E10 | **Prompt length outside limits** | One automatic retry with a stricter instruction. Then show the count and offer Compress or Expand. | Best valid draft kept |
| E11 | **Review fails (high-severity issues)** | Show the report. Nothing is blocked. Offer rewrite per clip. | Unchanged |
| E12 | **Review call itself fails** | Show "Review unavailable" with Retry. Prompts are unaffected. | Unchanged |
| E13 | **Policy review flags a concern** | Show as advisory with the disclaimer. The user decides. | Unchanged |
| E14 | **Lost unsaved changes (tab closed, crash)** | Draft autosave restores the text on return, and the user is told a draft was recovered. | Draft restored |
| E15 | **Browser leaves a page with unsaved edits** | Confirmation dialog. | Unchanged |
| E16 | **Image upload: wrong type, too large, corrupt** | Reject with the reason and allowed types and sizes. The existing photo stays. | Unchanged |
| E17 | **Image upload: disk write fails or folder not writable** | Show an error, clean any partial file, keep the old photo. | Unchanged |
| E18 | **Reference image missing on disk** | Show "photo missing" with Re-upload. Prompts still generate and say that no photo is attached. | Flag `missing` set |
| E19 | **MongoDB unreachable** | Show a banner "Database unavailable". Editing stays disabled for saved data, and unsaved text is kept in the browser. Retry. | Not applicable |
| E20 | **Atlas rejects the connection (IP not allowed)** | Status page explains that the current IP may not be on the Atlas allowlist. | Not applicable |
| E21 | **Version conflict (same clip changed in two tabs)** | Detect with a version number and ask the user to reload or keep both as versions. | No silent overwrite |
| E22 | **Duplicate request (double-click)** | Second request is ignored while the first runs. | Single result |
| E23 | **Cost cap reached** | Stop new AI operations with a clear message. Saved data remains usable. | Unchanged |
| E24 | **Ledger edited after prompts exist** | Dependent clips marked "needs attention". Nothing is rewritten. | Prompts unchanged |
| E25 | **Missing configuration at startup** | App starts, Status page lists what is missing by name only. AI actions are disabled until fixed. | Not applicable |

---

## L. MVP scope

### Must have (P0)

- Preconfigured Desi Society series and Rahul character, with configurable rules and defaults.
- Reference photo upload to `data/uploads/`, safe serving, missing-image handling.
- Own idea and AI idea generation, with idea cards and selection.
- Story development, accept, regenerate, guided improvement (ending, twist, custom), manual edit.
- Scene structure.
- Video configuration (durations, clip count with override, aspect ratio, platform, audio, dialogue and voiceover preferences).
- Clip breakdown with continuity ledger and reference-image guidance, editable before generation.
- Sequential, standalone prompt generation per clip with the 15 sections.
- Customization: layered settings, character limits, section toggles and order, output format (sections, plain, Markdown), tone and cinematic style, custom instructions, reset.
- Review: quality, continuity, rule compliance and advisory policy, with rewrite per clip on request.
- Prompt management: edit, regenerate one or all, improve one, lock, version history, copy one, copy all, save and reopen.
- Gemini provider interface, structured output validation, retries, rate-limit handling.
- Persistence in MongoDB Atlas. Failures never lose saved work. Autosave and leave warning.
- Status page. `.env.example`. `.gitignore` for secrets and uploads.

### Should have (P1)

- Create additional series from the UI.
- Idea guidance, distinctness check, regenerate or add single ideas, "interpret my idea".
- Story clarity check, scene editing, story version history.
- Custom platform profiles and advisory platform warnings.
- Per-section character budgets, detail level per section, JSON output, cinematic dials, presets, model and creativity per operation.
- Rule check on output, stale-review marking, running single checks.
- Compare versions, search and duplicate episodes, export an episode.
- AI run log, cost estimate and cap, double-submit guard.
- Backup and restore scripts, database setup script, identity-description guidance.
- Regenerate the clip plan with locks.

### Future enhancements (P2 and beyond)

- Editable and versioned AI instruction templates (FR-065). [Confirmed as deferred]
- YouTube titles, descriptions, hashtags, thumbnail concept and image prompts, pinned comment, Part 2 concept. [Confirmed as out of the MVP]
- Direct video generation, downloading and uploading.
- Authentication, multi-user, hosting, payments, public SaaS.
- Other AI providers (OpenAI, Claude and others).
- Cloud storage for images.
- Multiple characters in the UI, archived series management, richer analytics.
- Optional frame upload per clip for convenience (stored locally, never sent to Gemini).

---

## M. Acceptance criteria

### M1. Setup and status
- **Given** `.env.local` has all three variables, **when** the app starts, **then** the Status page shows each as configured and shows no values.
- **Given** a variable is missing, **when** the Status page opens, **then** it names the missing variable and AI actions are disabled with a clear message.
- **Given** the first run, **when** the app starts twice, **then** Desi Society and Rahul exist exactly once and edits are not overwritten.

### M2. Character and reference photo
- **Given** a JPEG under 10 MB, **when** uploaded, **then** it is stored under `data/uploads/`, MongoDB holds only the relative path and metadata, and the photo appears on the character page.
- **Given** a PDF renamed to `.jpg`, **when** uploaded, **then** it is rejected with a reason.
- **Given** the file is deleted from disk, **when** the character page opens, **then** it shows "photo missing" and does not crash.
- **Given** the browser developer tools, **when** inspecting the page, **then** no absolute filesystem path appears.
- **Given** any generation, **then** no network request to Gemini contains image data.

### M3. Ideas
- **Given** guidance is empty, **when** the user generates ideas, **then** 5 ideas appear, each with all 10 fields, and no two share the same genre and core mechanic.
- **Given** an idea is selected, **then** an episode draft exists and the Story step opens.
- **Given** Gemini fails, **then** previously shown ideas stay visible and an error with Retry appears.

### M4. Story and scenes
- **Given** a selected idea, **when** the story is developed, **then** it has a beginning, escalation, climax, ending, and a clarity note.
- **Given** the user clicks "Improve ending", **then** a new version is created, the old one is kept, and a note says what changed.
- **Given** the user edits the story by hand and saves, **then** a new version exists.
- **Given** an approved story, **when** scenes are created, **then** every scene has a location, a time of day and an action.

### M5. Video configuration
- **Given** total 30 s and clip 10 s, **then** the clip count shows 3.
- **Given** total 35 s and clip 10 s, **then** the count shows 4 and a note explains the difference.
- **Given** the user overrides the clip count, **then** the override is kept and a mismatch note is shown.
- **Given** a new series default of 60 s, **then** new episodes start at 60 s without code changes.

### M6. Clip plan and continuity
- **Given** an approved story and a configuration of 3 clips, **then** the plan contains 3 clips and every scene is covered.
- **Given** the plan, **then** every clip has a start state and an end state, and the ledger lists outfit, location, time of day and props.
- **Given** the user edits a ledger prop, **then** later clips are marked "needs attention" and none is rewritten.

### M7. Prompt generation and customization
- **Given** default settings, **when** prompts are generated, **then** each of the 3 clips has all 15 sections and is generated in order.
- **Given** clip 2, **then** its text states Rahul's identity, outfit, location, time of day, props and starting state without referring to a previous prompt.
- **Given** the series says "no dialogue, no text", **then** every prompt contains those restrictions.
- **Given** limits of min 1,500, target 2,500 and max 3,500 characters, **then** every saved prompt is between the minimum and maximum, or shows a visible out-of-range warning with Compress or Expand.
- **Given** a section is switched off, **then** it does not appear in new prompts.
- **Given** the format is Markdown, **then** Copy puts Markdown text on the clipboard that equals the preview.
- **Given** a failure on clip 2, **then** clip 1 stays saved, and Resume continues from clip 2.
- **Given** a prompt version, **then** it records the settings snapshot used to generate it.

### M8. Review
- **Given** prompts exist, **when** Review runs, **then** it reports on all listed checks per clip, with severity and a suggestion.
- **Given** the policy check, **then** the result always shows the advisory disclaimer.
- **Given** "Rewrite this clip", **then** only that clip gets a new version, and the user chooses whether to keep it.

### M9. Prompt management
- **Given** the user edits clip 2 and saves, **then** clips 1 and 3 have no new versions.
- **Given** clip 2 is locked, **when** Regenerate all runs, **then** clip 2 is skipped.
- **Given** a clip has 3 versions, **then** the user can open history, restore version 1 as a new version, and no version is lost.
- **Given** "Copy all", **then** the clipboard contains the prompts in order with separators.
- **Given** the app is restarted, **then** all episodes, prompts and versions are still present.

### M10. Reliability and security
- **Given** Gemini returns invalid JSON twice, **then** nothing is saved and previous data is unchanged.
- **Given** a 429 response, **then** the app waits and retries, and then offers Retry.
- **Given** the repository, **then** `git check-ignore` confirms `.env.local`, `data/` and `node_modules/` are ignored, and no secret appears in staged files.
- **Given** the browser bundle, **then** it contains no Gemini key or MongoDB URI.

### M11. Backup
- **Given** the documented backup procedure, **when** followed and then restored on a clean machine, **then** episodes, prompts, versions and the reference photo are recovered.

---

## N. Open questions

**Resolved decisions** are in the appendix. The open items below are ordered by impact. For each I give my recommendation, so you can answer "agree" quickly.

| # | Question | Why it matters | Recommendation |
|---|---|---|---|
| N1 | Is a **scene** the same as a **clip**, or can one scene span several clips? | Decides the scene to clip mapping and the breakdown design. | A scene can span several clips, and a clip can cover one or more beats. |
| N2 | Should "no children, teenagers or minors" be a **protected** rule that needs an extra confirmation to disable, or fully configurable? | Your brief says "never" and also "configurable". | Protected: configurable, but only after an explicit warning. |
| N3 | Are **non-human fantasy beings** (a genie, a robot, animals, ghosts) allowed, given that Rahul is the only human? | Affects story variety and the rule checker. | Allowed, if clearly non-human and original. |
| N4 | Should the society look empty, or may **distant, unrecognisable background people** appear? | A real society is rarely empty, and it affects realism and the "only human" rule. | Ask per series. Default: no visible people. |
| N5 | Which **Gemini model** should each operation use by default? | Quality, speed and cost. | Fast model for ideas and reviews, strong model for story, plan and prompts. Settable. |
| N6 | What is the **data-retention and training policy** of the Gemini key's tier? | Your stories and character text are sent to Google. | Check the terms for your key. If the key is on a free tier, consider a paid or no-training tier. The same note appears in the other project's documentation. |
| N7 | Should this app use its **own Atlas database user**, limited to `desi_shorts_studio`? | The copied user can currently reach the other project's production database. A bug here could affect it. | Yes: create a user with access only to this database, then replace the URI in `.env.local`. |
| N8 | How should **backups** work? (script, in-app export button, or both) and how often? | The free Atlas tier may have no automatic backups (to be confirmed). | Both a script for full backup and an in-app JSON export. Weekly, and before big changes. |
| N9 | What are the real **prompt-length limits** and **clip-length limits** of the video tool? | Limits are advisory settings only. Your 10 s default may exceed what the tool accepts (earlier you mentioned about 8 s). | Keep your values. Measure one real generation and then set the advisory limit. |
| N10 | What are your current numbers for **time per episode**, to set a target? | Needed to measure success. | Record the current time once, and compare after the MVP. |
| N11 | Default prompt **length** numbers: minimum, target and maximum? | Needed for defaults. | Placeholders of 1,500 / 2,500 / 3,500 characters until you confirm. |
| N12 | Default **format** for copied prompts: labelled sections, or plain text? | Affects what you paste. | Labelled sections by default, plain text one click away. |
| N13 | How many **reference images** per character? One, or several (front, side, full body)? | Affects upload UI and guidance. | One primary in the MVP, several in P1. |
| N14 | **Version retention**: keep all versions, or a limit? | Storage and clutter. | Keep all in the MVP. |
| N15 | Default **number of ideas**: is 5 right? | Cost and choice. | 5. |
| N16 | If **dialogue is turned on** for a series, should the "no lip movement" rule switch off automatically? | Avoid contradictory prompts. | Yes, with a visible note. |
| N17 | **Export format**: Markdown, plain text, JSON, or all? | Affects FR-087. | All three. |
| N18 | Should the app help you track which prompt **you actually generated** (for example a note on the result)? | Could improve learning over time. | Future. |
| N19 | **Atlas network access** from your computer: is the IP allowlist open or fixed? | Home IPs change, which may block the app. | Keep what works now. If it breaks, widen it temporarily. |
| N20 | Is the "possible continuation / Part 2" idea field still wanted, given publishing is out of scope? | It appears in your idea-card list. | Keep it as an idea-card field only. |

**Assumptions I made** (tagged [A] above): reference photo minimum size 512 px, upload maximum 10 MB, total duration range 5 to 600 s, clip duration 1 to 60 s, clip count 1 to 30, maximum character limit 20,000, ideas cap 30 per draft, 30 clips and 50 versions per clip for performance, phone use for copying prompts.

**Contradictions noted**
1. "Never" introduce minors versus "configurable rules": see N2.
2. A 10-second clip default versus the platform's clip limit: kept as you chose, see N9.
3. Sound effects and music versus "no lip movement": prompts must explicitly forbid speech, and ambient sound is described only as non-speech sound.
4. "Rahul is the only human" versus a realistic apartment society: see N4.
5. "Hollywood-level effects" versus what the video tool can render: the review flags effects that are likely to fail.
6. Gemini retention is unknown, but your brief says to send story text. Mitigation: send only the minimum, and never the photo (BR-P5, BR-P6).
7. The original brief included YouTube publishing; the later scope document excluded it. The later document is treated as authoritative.

---

## O. Recommended implementation phases

Each phase ends with something you can run and check. No phase starts without your approval.

| Phase | Goal | Contents | Done when |
|---|---|---|---|
| **0** | Safe repository | `.gitignore`, `.env.example`, `.env.local` (done), this FRD, merge with the existing GitHub commit, pre-push secret check | Nothing sensitive is tracked. FRD is on GitHub. |
| **1** | Foundation | Next.js, TypeScript, Tailwind, MongoDB connection, repository layer, Gemini adapter and a "hello" call, Status page, seed of Desi Society and Rahul | App runs locally. Status page is green. |
| **2** | Core slice with defaults | Idea, story, scenes, video config, clip plan with ledger, sequential prompt generation, Prompt Board with copy | An idea becomes copy-ready prompts for 3 clips. |
| **3** | Customization | Layered settings, character limits, section toggles and order, formats, tone, custom instructions, presets | Length and structure obey settings. |
| **4** | Prompt management | Edit, lock, regenerate one or all, improve, versions, compare, autosave, episode library | No silent changes to other clips. |
| **5** | Review | Quality, continuity, rule and advisory policy review, rewrite per clip | Review report works and rewrites on request. |
| **6** | Reference photo and hardening | Upload, safe serving, missing-image states, error states, AI run log and cost cap, double-submit guard | Error scenarios K pass. |
| **7** | Backup and export | Backup and restore procedure, export, final acceptance run against section M | Restore test succeeds. |
| **Future** | Beyond MVP | YouTube assistant, editable templates, other providers, authentication, hosting | Separate decision. |

Phases 2 and 3 are the heart of the product. A usable version exists at the end of Phase 2.

**Recommended stack** [Recommendation]: Next.js 15 (App Router) with TypeScript, React 19, Tailwind CSS 4, the native `mongodb` driver, and Zod for validation. This matches the other project you maintain, so you already know the patterns. Next.js route handlers are the backend. There are no separate services. The Vercel features and authentication are not used. Hosting remains possible later because file storage and the AI provider sit behind small interfaces.

---

## Appendix A. Decision log (resolved)

| # | Decision | Source |
|---|---|---|
| D1 | Local web app, single user, no login of any kind. | You |
| D2 | LLM provider for the MVP: Google Gemini, behind a provider-independent interface. | You |
| D3 | Database: MongoDB Atlas free tier, database `desi_shorts_studio`, on the existing cluster. | You |
| D4 | Reference images on local disk in `data/uploads/`, never in MongoDB, never in Git. | You |
| D5 | The reference photo is never sent to Gemini. | You |
| D6 | Configuration in `.env.local`: `GEMINI_API_KEY`, `MONGODB_URI`, `MONGODB_DATABASE`. `.env.example` has placeholders only. | You |
| D7 | Audio: describe ambient sound, effects and music. No dialogue, voiceover or lip movement by default. | You |
| D8 | Prompts in English. | You |
| D9 | Clip duration is kept as entered (10 s default). Platform limits are advisory only. | You |
| D10 | Prompt length is controlled by a **character** limit. | You |
| D11 | Editable AI instruction templates are deferred. The MVP has built-in instructions plus custom-instruction boxes. | You |
| D12 | YouTube publishing and thumbnails are outside the MVP. | You |
| D13 | The repository stays public. Pushes merge with the existing GitHub history (README and LICENSE are kept). | You |
| D14 | Prompt generation is the main focus, with the maximum practical customization. | You |

## Appendix B. Repository and environment facts (checked 4 December 2026)

- Local folder `/Users/rahul/AIStoryGenerator`: a git repository on branch `main` with no commits and no remote at the start of this phase. [Verified]
- GitHub `RahulGo8u/AIStoryGenerator`: public, one commit ("Initial commit") containing `README.md` and `LICENSE`. [Verified]
- `.env.local` created with the three variables. Values were copied from the other project's file without being printed, and the file permissions are owner-only. [Verified]
- The Gemini key lists models successfully (HTTP 200). MongoDB responds to a ping. The database `desi_shorts_studio` does not exist yet and will be created on first write. [Verified]
- Node.js v20.19.6 and npm 10.8.2 are installed. [Verified]
- No application code, package files or dependencies exist yet. [Verified]
