# Nara Giannini Route — Adaptation & Processing Guide

**Source Material:**
- `rutas/Ruta de Nara.pdf` (23 pages, 417 extracted paragraphs/dialogue lines, ~52,594 characters)
- `HistoriaJuego/juego/Prologo.ink` (Opening Prologue context)

**Target Engine:**
- `src/story/naraStory.ts` (`StoryScene`, `StoryBeat`, `StoryChoice`)
- `src/components/StorySceneOverlay.tsx` (Visual Novel overlay + `CharacterStage.tsx` sprite registry)

---

## 1. Why the First Draft Felt Too Abridged

The initial pass compressed 23 pages of conversational Visual Novel prose into **~55–60 summary beats total** (~7 beats per episode). That caused three problems:
1. **Narrator Compression**: Multi-turn comic banter (Coach vs. Giovanna, Coach vs. Amelia, Nara opening up over books) was flattened into 1-sentence third-person summaries (`"We talked about books and got desserts"`), losing personality and pacing.
2. **Erased Character Voices & Supporting Cast**: Characters like **Amelia**, **Amaia Cisneros**, **Sofía**, **Kira**, **Catalina**, **Fernanda**, **Ana María**, **Ivette**, and **Villavicencio**, plus Coach's mentor **Profe Kloss**, were largely cut or left unnamed.
3. **Missing Callbacks & Payoffs**: Nara's climax speech and pivot breakthrough rely on earlier details (*The War of the Worlds* germs, M. Night Shyamalan's *Signs*, *I Am Legend* vampiric bacteria, Giovanna's *The Walking Dead* comic secret from her dad, Coach's kiosk sympathy, and Nara stuttering/not stuttering). Dropping early setup weakens Chapter III's emotional payoff.

---

## 2. Core Rules for Non-Abridged Adaptation

1. **One Beat = One Spoken Line or One Focused Thought/Action**
   - Aim for **140–240 characters per beat** (1–2 punchy sentences) rather than stuffing 4–5 plot points into a 400-character paragraph.
   - Aim for **18–26 beats per episode** (~170–200 beats total across the 8 episodes), preserving every dialogue exchange intact instead of summarizing it.
2. **Never Summarize Spoken Banter into Narration**
   - If the PDF shows a back-and-forth (e.g., Amelia calling Coach `"Pervertido"` → `"No aclares que oscureces"` → `"No me esperaba un entrenador asaltacunas"`), write each punchline as its own beat so timing and humor land naturally.
3. **Preserve Specific Nouns, Culture & Sensory Details**
   - Keep concrete touches from the original Spanish script translated naturally into English: *flan con dulce de leche*, two empanadas, new mascara, the 3-story bookstore with marble floors and indoor café, Philip K. Dick short stories, Uruguay's stolen training balls, `"Florentino Pérez"`, and `"like water droplets on a speaker blasting at full volume"`.
4. **Preserve Emotional Micro-Beats & Stage Directions**
   - Nara speaking so softly her words don't even cut through Coach's internal monologue (`"Wait—is she speaking already?"`).
   - Coach touching her shoulder and making her jump; Giovanna's sharp glare; the librarian shushing them; Nara *"breathing as if trying not to startle the oxygen"*; Coach realizing Giovanna stuttered (`"S-suppose…"`).
5. **Respect `StorySceneOverlay.tsx` Constraints**
   - **`avatarKey` Roster**:
     - `avatar_silva_fwd` → **Nara Giannini** (`neutral`, `happy`, `tired`, `sad`, `serious`, `fired_up`)
     - `avatar_vance_fwd` → **Giovanna Soares** (`fired_up`, `serious`, `sad`, `tired`, `neutral`/`happy`)
     - `avatar_aoyama_def` → **Mara Laurent** (`neutral`, `serious`, `happy`, `fired_up`, `tired`, `sad`)
     - Omit `avatarKey` for **Coach (Narrator)**, **Coach**, **Amelia**, and minor teammates (`Amaia Cisneros`, `Ivette`, etc.) so the stage cleanly shows the location badge instead of a mismatched sprite.
   - **Morale Choices on Final Beat**: Because `StorySceneOverlay` awards `choice.moraleDelta` on scene completion, keep interactive `choices` on the final beat (or track accumulated morale if branching earlier).
   - **Keyboard Reading Flow**: Support `Space` / `Enter` / `ArrowRight` in `StorySceneOverlay.tsx` so reading ~20–25 beats per episode feels effortless rather than mouse-heavy.

---

## 3. Scene-by-Scene Fidelity Checklist (Pages 1–23)

### Episode 1 • Prologue (`story_prologue_ep1` — Week 1 Start)
- *Source: `Prologo.ink` + `Ruta de Nara.pdf` pp. 1–3*
- **Must Keep**:
  - 6:00 AM wake-up in a cold capital apartment, peeling shoe sole, bad coffee, Second Division background vs. McDonald's shift manager, evening train watching street futsal, sharp knee pain on brake, night phone call.
  - Amelia's scouting profile on #10 **Nara Giannini**: high grades, low stamina, surgical passing, magnetic dribble, analytical mind, plays CM like Coach once did.
  - Naming Nara captain: team protests; Nara hunching pale as a ghost; her intro whispered too quietly to drown out Coach's thoughts; teammates teasing (`"You're gonna vanish, ghost-white"`).
  - Giovanna's mockery & Coach's sharp rebuke (`"mental agility for mockery… bring it to the ball"` / `"Yeees, Míster"`).
  - Dismissal freeze: Coach taps Nara's shoulder, she bolts; Giovanna's sharp glare (`"What's it to you?"`); **Mara** & **Amaia** reassuring Coach (`"Gio worries about Nara in her own way"` + `"Never gonna get a girlfriend being so formal"`).
  - Amelia's deadpan comfort (`"At least Giovanna used 'usted' with you"`), cleaning patched balls & dusty hardwood too filthy to reflect Coach's face, Coach's dinner self-doubt (`"haven't had a non-transactional talk with a woman in 7 months"` / Profe Kloss callback).

### Episode 2 • Chapter I Part 1 (`story_nara_ch1_part1` — Week 1 Post-Camp)
- *Source: pp. 3–7*
- **Must Keep**:
  - First match scheduled in 10 days (`"non-bad luck"` prayer); weekday boredom pushing Coach to ask the dean for gym-cleaning & 11-a-side assistant work.
  - Private school luxury (massive courtyard with central fountain and shrubs); spotting **Nara** reading while **Giovanna** chatters nonstop beside her (`active listening` insight).
  - Gym floor polished bright enough to reflect Coach's `"handsome face"` (broken rear window still waiting); watching futsal clips on his phone at lunch; Amelia's `"not a race to arrive early"` banter.
  - Nara visiting Amelia in the office: startled to see Coach, pulls out H.G. Wells' ***The War of the Worlds***, Coach mentions the classic radio dramatizations → `"W-what's a radio?"`.
  - First pivot scrimmage: good dribble, wrong eye/pace for pure striker, silent at pivot (`"calling for the ball or we're playing 4v5"`), Coach realizing past boys' teams came pre-drilled while these girls need foundational voice.
  - Coach asking Amelia where Nara goes after school → full rapid-fire roast (`"Weird question"`, `"Pervert"`, `"Don't clarify, you make it worse"`, `"The bookstore a few blocks down"`, `"Cradle-robber coach"`).

### Episode 3 • Chapter I Part 2 (`story_nara_ch1_library1` — Week 2 Start)
- *Source: pp. 8–10*
- **Must Keep**:
  - Three-story bookstore/library: humble entrance, marble floor, receptionist selling books, worn brown shelves upstairs, and **a café hidden inside**.
  - Debating mystery vs. coaching manuals; grabbing **Philip K. Dick** short stories + juice; Nara's imposing focused aura while reading; ordering a **flan con dulce de leche** (`"gluttony compels me"`).
  - Nara sighing at *The War of the Worlds* ending (`"100-year-old book, can't spoil it"`): Coach argues human water-parasite realism; Nara briefly flares with passion questioning why it didn't happen sooner; Coach warns `"Don't watch Signs"` (`"N-no, let's not speak of that movie"`).
  - Nara asking softly: `"W-will you come back to the library, Míster?"`
  - Bumping into **Giovanna** at the door: `"All men are the same!"` (Narrator: *"12-year-old brat"*), **10 extra minutes of jogging**, `"You just wanna watch me sweat, pervert! Come on Nara, new mascara!"`, and Coach realizing they aren't bully/victim—they're the classic extrovert-introvert pair.

### Episode 4 • Chapter I Interlude (`story_nara_ch1_interlude` — Week 2 Post-Camp)
- *Source: pp. 10–12*
- **Must Keep**:
  - Coach's brutally honest roster inventory: defenders (strong vs. fast/feisty), midfield (**Nara & Sofía**—*"she'd run faster smoking a pack a day"*), and four forwards (spoiled brat, hyperactive, faux-pro diva, barely speaks Spanish).
  - Pre-match speech shock therapy: forcing Nara to speak (`"Anything to say, Giannini?"`), **Kira/Mara** defending Nara (`"Stop being rude!"`), Nara's blue eyes trembling *"like water droplets on a loud speaker"*, whispering `"I… I'm not ready…"`.
  - Giovanna exploding (`"Not ready for WHAT?!"`), Coach stopping her and turning Nara's line into a speech on *courage & experience*, then Giovanna defusing everything: `"Sounds like something my aunt would say."`
  - Amelia waiting outside: `"A professional saboteur right in front"` / `"Gio is actually sweet"` / `"Did you treat Nara any better?"` / `"Rome wasn't built in a day."` Coach acknowledging shock therapy went too far and privately thanking Giovanna.

### Episode 5 • Chapter II Part 1 (`story_nara_library` — Week 3 Start)
- *Source: pp. 12–14*
- **Must Keep**:
  - Sunday cold under warm sheets; winning Game 1 cleanly against an equal team, yet Coach realizing Nara's silence will cap them against stronger squads—questioning morally: *"Who am I to force her to change?"*
  - Inviting both girls to the library to understand them; discovering **Giovanna** red-faced in the **comics aisle**, finger jammed inside ***The Walking Dead*** (`"I'll start screaming for help!"`).
  - Giovanna's confession: her dad's favorite comic, hidden from her mom; terrified Nara—who reads massive pictureless books—will think she's a `"dumb kid"`.
  - Coach's quip (`"That sounds more like YOU"`), keeping the truce, heading upstairs.

### Episode 6 • Chapter II Part 2 (`story_nara_ch2_legend` — Week 4 Start)
- *Source: pp. 14–17*
- **Must Keep**:
  - Nara amazed Giovanna even stepped past the doors; the **librarian shushing them** across the 2nd floor when Giovanna yells back.
  - Nara explaining her parents forced her onto the team to make friends so she wouldn't rot alone at home, and why she dumps the ball to teammates. Giovanna fiercely defending Nara's skill (`"We always tie on the cone drills!"`), scolding her `"Stop apologizing for everything!"`, then immediately apologizing softly herself when Coach checks her tone.
  - Café orders (desserts for the girls, **two empanadas** for Coach); Nara summarizing Richard Matheson's ***I Am Legend*** (bacteria turning people into vampires, discovered from a childhood cartoon episode); Coach baiting Giovanna (`"Almost like the zombie comic?"`) and slipping away to fetch desserts.
  - Returning to see Nara animated, passionate, and **not stuttering once**; Giovanna threatening her whistle, then stuttering `"S-suppose…"` herself while Nara bursts out laughing (`"Y-you stuttered…"` / `"I hate Míster! Hmph!"`).
  - Walking them to the bus stop after dark, plus **all three evening text messages** (Nara, Giovanna, and Giovanna's postscript: *"Still a weirdo who dates little kids"*).

### Episode 7 • Chapter III Part 1 (`story_nara_pivot` — Week 6 Mid-Season)
- *Source: pp. 17–20*
- **Must Keep**:
  - Shiny floor, new balls, new nets; Nara smiling more with teammates yet still dumping instant panic first-touch passes at pivot.
  - Full **2v2 Transition Drill rules** (**Giannini** & **Villavicencio** rotating at pivot; defenders cannot touch pivot after reception, only screen the lane to the forward).
  - Pull-aside with Giovanna (`"Not good to talk alone~"` / `"Run an hour solo"` / `"Ooh, scary~"`), banning Giovanna from bailing Nara out.
  - Nara tearing up (`"If I hold it too long, they'll steal it"`). Coach tying **War of the Worlds** + **I Am Legend** together (*"monsters you refuse to face in the dark aren't scary once you look at them"*), plus Giovanna revealing how her secret comic fear vanished (`"When someone abused my goodwill..."` / `"Give 'em a dance!"`).
  - Full choreography of the breakthrough: sole-roll right away from Giovanna, blade-sharp cut left, silky left-footed lob over the gap onto Giovanna's volley! `"I—I did it, Míster!!"`
  - **Amelia's comedic Profe Kloss exchange**: how Kloss made Coach memorize every player's full name to read daily shifts, ending with `"May he rest in peace"` → `"He died?!"` → `"No, it's probably just his nap time."`

### Episode 8 • Chapter III Finale (`story_nara_finale` — Week 8+ Championship)
- *Source: pp. 20–23*
- **Must Keep**:
  - Amelia's memo (`"Is the dean Florentino Pérez?"` — icy silence).
  - **Good News & Bad News** locker room banter (**Catalina**, **Fernanda** threatening a ball to the face, **Ana María**, **Sofía** spiraling into doubt about facing the Interescolar giants).
  - Coach's locker-room rally (`"training balls probably stolen from Uruguay's last final"`, `"believe in the me that believes in you"`).
  - Nara lifting her trembling hand, walking up beside Coach, meeting Giovanna's eyes (`"You can do it, Nara"`), breathing *"like she doesn't want to startle the oxygen"*, and delivering her emotional captain's speech + bursting into prideful tears with the team.
  - **Amaia, Giovanna, & Ivette** roasting Coach (`"library date"`, `"Gio, you were WITH us!"`, `"Double-dating twelve-year-olds?"`).
  - Office coffee with Amelia pushing Coach on `"not bad luck"` → `"Words matter, Míster."` (`"Weird when you call me that"`).
  - **Final Train Monologue**: Empty train brutalist rhythm, flashing back to his knee injury, **father's death**, and **board sanction**—accepting his purpose is lighting the path to greatness for the girls.
