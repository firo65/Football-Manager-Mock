# Spanish (`es`) Translation Nuance Review

This document catalogs every translation choice across the Spanish story overlays (`src/i18n/es/*.es.ts`) that involves register, slang, idioms, futsal terminology, or recurring character motifs so you can review and tune the tone before final lock.

---

## Global Decisions to Confirm

1. **Pronoun Register (`tú` vs `vos`):**
   - The Opening Prologue (`prologueStory.es.ts`) has a few Rioplatense `vos` touches (`Avisame`, `Hacé`, `acá`, `botines`), while the 5 route overlays and micro-skits use **Neutral Latin American `tú`** (`tienes`, `haz`, `mira`) mixed with natural LatAm football vocabulary (`botines`, `cancha`, `caño`, `partidillo`).
      Nara should be the only one that speaks like a Rioplatense. Her parents are from Argentina. The rest of the team should speak neutral LatAm Spanish. 
   - **Decision:** Keep Neutral LatAm `tú` (and normalize `prologueStory.es.ts` to `tú` for consistency), OR shift Giovanna / the whole squad to Rioplatense `vos`.
2. **Coach Address (`Míster` + `usted`):**
   - All 5 girls and Amelia address the coach as **`Míster`** using `usted` verb forms (`Míster, dígale...`, `Míster, ¿vino a...?`), except rare heated snaps (`Ahórrate el discurso, Míster` on Mara's early route).
3. **Futsal Glossary Consistency:**
   - `Fixo` → **`Fixo`** in tactical/rival briefings vs **`cierre`** in casual on-court speech (check whether you want `Fixo` or `cierre` everywhere).
   - `back post` / `weak side` → **`segundo palo`**. <--Use this
   - `practice match` / `scrimmage` → Use 'Picado'
     - `hospital pass` → **`ladrillazo`** / **'nevera'** / **'compromiso'**
   - `layoff` → **`de cara`** / **`descarga`** / **`pase atrás`**.
4. **Imperial → Metric Conversions:**
   - `thirty-foot` → `diez metros`, `six inches` → `quince centímetros`, `two yards` → `dos metros`, `80°F` → `casi treinta grados`.
5. **Recurring Character Motifs & Nicknames:**
   - **Giovanna:** `~` singsong tails, `muñeca embrujada` (`haunted doll`), `muñeca tenebrosa` (`creepy doll`), `vincha`/`vinchita` (`headband` for Sofia), `oráculo` (`fortune cookie` for Nastya).
   - **Nastya:** `BlackWing7`, `la séptima ala` (`the seventh wing`), `néctar dorado` (`golden nectar`), `leona` (`lioness` for Mara), `fuego salvaje` (`wildfire` for Gio), `la sastre` (`the tailor` for Sofia).
   - **Sofia:** Tailoring/seam metaphors (`costuras`, `calce`, `a la medida`).
6. **Remaining Dynamic Scope (Not Yet Localized):**
   - `src/story/preMatchEncounters.ts` (38 dynamic rival-manager & Amelia matchup scenes)
   - `src/dialogueEngine.ts` (dynamic CharacterStage barks & post-match debriefs)
   - `src/components/CoachTutorial.tsx` & `JukeboxModal.tsx`

---

## 1. Opening Prologue (`src/i18n/es/prologueStory.es.ts`)
- **[story_opening_prologue / op_11–op_13]**: EN: `"Too slow again, Mara~"` / `"Try that again and I’m snapping your shin smooth off."` → ES draft: `"Muy lenta otra vez, Mara."` / `"Hacé eso otra vez y te parto la canilla al medio."` | Why: Uses Rioplatense `vos` (`Hacé`, `Avisame`) while the 5 routes use `tú`. | Alt: `"Haz eso otra vez y te parto la espinilla en dos."` (Neutral `tú`). GO WITH THE ALT HERE. ONLY NARA SPEAKS RIOPLATENSE


---

## 2. Giovanna Route (`src/i18n/es/giovannaStory.es.ts`)
- **[story_gio_prologue / gp8]**: EN: "Every five needs a spark up front. Soares takes the armband. Line up for pressing shuttles." → ES draft: "Todo quinteto necesita chispa arriba. Soares lleva el brazalete. En fila para pasadas de presión." | Why: "Every five" = futsal `quinteto`; "pressing shuttles" = `pasadas de presión`. | Alt: "Todo equipo necesita chispa arriba. Soares lleva la cinta. En fila para pasadas de presión."
- **[story_gio_prologue / gp10]**: EN: "Cry louder, Mara. Relax, Míster, just tell Nara to feed me early and enjoy the show." → ES draft: "Llora más fuerte, Mara. Tranquilo, Míster, dígale a Nara que me la dé rápido y disfrute el show." | Why: Contrast between mocking Mara (`tú`) and taunting `Míster` (`usted`). | Alt: "...solo dígale a Nara que me la filtre rápido y disfrute el espectáculo." (GO WITH ALT HERE)
- **[story_gio_prologue / gp13]**: EN: "Whoa, it talks! Cute ribbons, Sofia. We playing futsal or going to a tea party?" → ES draft: "¡Vaya, sí habla! Lindos moños, Sofia. ¿Jugamos futsal o vamos a una fiesta de té?" | Why: Captures Gio's bratty teasing of Sofia's silence and ribbons. | Alt: "¡*Nossa*, sí habla! Qué lindos moños, Sofia. ¿Jugamos futsal o vinimos a tomar el té?" (GO WITH ALT HERE)
- **[story_gio_prologue / gp16]**: EN: "“Yeeees, Míster~” Look at those peeling sneakers, though. Did you run at all this decade?" → ES draft: "“Siiiií, Míster~” Pero mire esos tenis despegados. ¿Corrió alguna vez en esta década?" | Why: `tenis` (MX/Col) vs `zapatillas` (Arg/ES/CL) — worth unifying across files. | Alt: "“Siiiií, Míster~” Aunque mire esas zapatillas despegadas." (GO WITH ALT HERE)
- **[story_gio_prologue / gp18 (gp_firm)]**: EN: "“Two selfish strikers, one of them my bratty captain. We start tightening screws tomorrow.” (+4 Morale)" → ES draft: "“Dos delanteras egoístas, y una es mi capitana insolente. Mañana apretamos las tuercas.” (+4 Moral)" | Why: Idiom `apretar las tuercas` for tightening discipline. | Alt: "“Dos delanteras egoístas, y una es mi capitana malcriada. Mañana ajustamos cuentas.”" GO WITH MAIN DRAFT
- **[story_gio_skit_bleachers / gs1_4]**: EN: "Laps are for people who can’t dribble, Míster~" → ES draft: "Dar vueltas es para los que no saben regatear, Míster~" | Why: `regatear` (neutral) vs `gambetear` (Rioplatense). | Alt: "Correr vueltas es para los que no saben gambetear, Míster~" (GO WITH ALT HERE)
- **[story_gio_skit_bleachers / gs1_6]**: EN: "Said you blew up at a club boss and got blackballed." → ES draft: "Dijo que explotó contra un directivo y lo vetaron de todos lados." | Why: "Blackballed" rendered naturally in football terms as `lo vetaron`. | Alt: "Dijo que se peleó con un dirigente y lo borraron de todos los clubes." (GO WITH ALT HERE)
- **[story_gio_skit_home / gs2_8]**: EN: "Well, someone’s gotta stop Na from apologizing to lampposts! …Say one word to my mom and I’m telling everyone you follow middle-schoolers to the kiosk, Míster~" → ES draft: "Bueno, ¡alguien tiene que evitar que Na le pida perdón a los postes! …Dígale una palabra a mi mamá y le cuento a todos que persigue chicas de secundaria hasta el quiosco, Míster~" | Why: Keeps `Na` nickname and Gio's playful blackmail threat. | Alt: "...Si le dice algo a mi mamá, cuento que anda siguiendo escolares al quiosco, Míster~" "GO WITH ALT HERE"
- **[story_gio_skit_miles / gs3_3]**: EN: "You just put your head down and blast it at the keeper!" → ES draft: "¡Solo agachas la cabeza y revientas el arco!" | Why: Football slang for blasting shots without looking up. | Alt: "¡Bajas la cabeza y le pegas al bulto contra la arquera!" (GO WITH MAIN DRAFT HERE)
- **[story_gio_skit_cage / gs4_3]**: EN: "tries a rainbow flick between Sofia and Nara, and bounces it straight off Sofia’s shoulder over the touchline." → ES draft: "intenta un sombrerito entre Sofia y Nara, y la estrella directo en el hombro de Sofia hacia la banda." | Why: `rainbow flick` = `sombrerito` / `lambretta` / `arcoíris`. | Alt: "...intenta una lambretta entre Sofia y Nara..." (GO WITH MAIN DRAFT HERE)
- **[story_gio_ch2_clash / gc2_6]**: EN: "You look miserable every damn day!" → ES draft: "¡Usted tiene cara de amargado todos los malditos días!" | Why: `cara de amargado` preserves raw 12yo outburst. | Alt: "¡Usted viene con cara de fastidio todos los malditos días!" GO WITH MAIN DRAFT HERE
- **[story_gio_ch2_clash / gc2_15]**: EN: "Sitting at my desk at midnight, it finally lands." → ES draft: "Sentado en mi escritorio a medianoche, por fin me cae el veinte." | Why: `me cae el veinte` is Mexican/northern LatAm idiom; South Cone speakers might prefer `me cae la ficha` or neutral `por fin lo entiendo`. | Alt: "Sentado en mi escritorio a medianoche, por fin lo entiendo." GO WITH ALT HERE
- **[story_gio_ch3_turning_point / gc3_5]**: EN: "Giovanna throws her best shoulder drop into an elastico. Elena doesn’t bite an inch." → ES draft: "Giovanna mete su mejor amague de hombro seguido de una elástica. Elena no muerde ni un centímetro." | Why: Futsal skill names (`amague de hombro`, `elástica`). | Alt: "Giovanna amaga con el hombro y tira una elástica. Elena no cae ni un milímetro." (GO WITH ALT)
- **[story_gio_ch3_turning_point / gc3_14b]**: EN: "This damn brat…" → ES draft: "Esta mocosa…" | Why: Softened slightly to exasperated fondness. | Alt: "Esta mocosa insolente…" GO WITH ORIGINAL DRAFT
- **[story_gio_skit_semifinal / gs6_4]**: EN: "…Huh. Creepy haunted-doll girl’s alright." → ES draft: "…*Nossa*. La muñeca embrujada no está tan mal." | Why: Recurring nickname for Sofia. | Alt: "…Mira. La rara cara de muñeca embrujada cae bien." (GO WITH MODIFIED ORIGINAL DRAFT HERE)
- **[story_gio_finale / gf5]**: EN: "A month ago I’d probably try nutmegging all five of ’em just to prove a point." → ES draft: "Hace un mes seguro habría intentado tirarles caño a las cinco solo por orgullo." | Why: `nutmegging` = `tirarles caño`. | Alt: "Hace un mes habría intentado hacerles un caño a las cinco solo para demostrar algo." (GO WITH ALT HERE)

---

## 3. Mara Route (`src/i18n/es/maraStory.es.ts`)
- **[story_mara_prologue / mp3]**: EN: "Smart choice. Put it on my right foot, clear my lane, and try to keep up." → ES draft: "Buena elección. Pónganmela en la derecha, límpienme el carril y traten de seguirme el ritmo." | Why: Mara's commanding futsal register (`carril` for lane). | Alt: "Bien elegido. Déjenmela en la derecha, ábranme el carril y sigan el ritmo si pueden." GO WITH ALT HERE
- **[story_mara_prologue / mp4]**: EN: "Wait, she gets captain just for calling dibs on the ball?!" → ES draft: "¡¿O sea que le dan la capitanía solo por pedir la pelota primero?!" | Why: Natural 12yo protest for "calling dibs". | Alt: "¡¿O sea que es capitana solo por pedir la pelota?!" GO WITH ALT HERE
- **[story_mara_skit_entourage / ms1_2]**: EN: "I grabbed that hair clip you liked yesterday, here!" → ES draft: "Ah, te compré el broche que te gustó ayer, ¡toma!" | Why: `broche` avoids regional hair-clip words (`hebilla`/`pinza`/`pasador`). | Alt: "Ah, traje la pinza que te gustó ayer, ¡ten!" GO WITH DRAFT
- **[story_mara_skit_dive / ms2_1]**: EN: "launches herself flat onto the floor." → ES draft: "se lanza de plancha al piso." | Why: Futsal dive slang (`de plancha` / `de clavado`). | Alt: "se tira de frente al piso." GO WITH ALT
- **[story_mara_skit_dive / ms2_4]**: EN: "You might actually win an award for that one, Mara~" → ES draft: "Con esa actuación hasta te dan un premio, Mara~" | Why: Sarcastic Gio teasing. | Alt: "Te llevas el Óscar con ese clavado, Mara~" GO WITH ORIGINAL DRAFT
- **[story_mara_skit_dive / ms2_10]**: EN: "Nobody wins anything carrying weight that panics under pressure!" → ES draft: "¡Nadie gana nada cargando lastre que entra en pánico bajo presión!" | Why: "Carrying weight" → `cargando lastre`. | Alt: "¡Nadie gana cargando a alguien que se congela!" CHANGE TO "Nadie gana cargando a una 10 que se hace pis apenas le hacen sombra"
- **[story_mara_skit_dive / ms2_16 & ms2_18]**: EN: "Her elders ride the clouds... Hired shadows keep the rooms, not blood." → ES draft: "Sus mayores viven entre las nubes... Sombras a sueldo cuidan los cuartos, no su sangre." | Why: Nastya's cryptic foreshadowing of Mara's absent parents and hired staff. | Alt: "Sus mayores andan en las nubes... Sirvientes a sueldo cuidan los cuartos, no su familia." GO WITH ORIGINAL DRAFT
- **[story_mara_skit_chocolate_blowup / ms3_6]**: EN: "a group of broke losers" → ES draft: "un grupo de perdedoras sin un peso" | Why: Mara's cruel class jab without regionalisms (`sin un mango` / `sin feria`). | Alt: "unas perdedoras sin dinero" GO WITH MAIN DRAFT
- **[story_mara_ch2_isolation / mc2_8]**: EN: "She forged her own winter. Still walks back to an unlit hearth." → ES draft: "Ella misma forjó su invierno. Pero igual vuelve a un hogar apagado." | Why: `hogar` carries both "home" and "hearth". | Alt: "Ella forjó su propio invierno. Igual vuelve a un fuego apagado." GO WITH ALT
- **[story_mara_ch3_lindqvist / mc3_12]**: EN: "she’s gonna haunt the locker room all week!" → ES draft: "¡o nos va a penar por el vestuario toda la semana!" | Why: `penar` (haunt like a ghost) fits Gio's exaggeration. | Alt: "¡que va a asustar todo el vestuario la semana entera!" GO WITH MAIN DRAFT
- **[story_mara_skit_birthday / ms5_5]**: EN: "¥900 supermarket cake... “#5 EX-TYRANT”" → ES draft: "Torta de supermercado de ¥900... “#5 EX-DICTADORA”" | Why: `pastel` (neutral) vs `torta` (South Cone). | Alt: "torta de supermercado de ¥900..." GO WITH MAIN DRAFT
- **[story_mara_skit_dirty_work / ms6_5]**: EN: "Hollow bells ringing from the old court?" → ES draft: "¿Campanas huecas desde tu antigua corte?" | Why: "Court" = royal court / social clique (`corte`, not `cancha`). | Alt: "¿Campanas vacías de la vieja corte?" GO WITH MAIN DRAFT
- **[story_mara_finale / mf3]**: EN: "Let ’em double me. I’ll drag both wide to the touchline. Nara, slip Giovanna straight down the seam." → ES draft: "Que me doblen la marca. Me llevo a las dos pegadas a la banda. Nara, filtra a Giovanna directo por el hueco." | Why: Authentic 5v5 futsal terms (`doblar la marca`, `banda`, `filtrar por el hueco`). | Alt: "Que me hagan dos contra uno. Las arrastro a la raya. Nara, filtra a Giovanna por el medio." GO WITH MAIN DRAFT

---

## 4. Nara Route (`src/i18n/es/naraStory.es.ts`)
- **[story_nara_ch1_part1 / c1_2]**: EN: "Sorry, didn’t know you were in here. I’ll go lace up!" → ES draft: "Perdón, no sabía que estaba acá. ¡Ya voy a atarme los botines!" | Why: `acá` + `botines` (note `acá` vs `aquí` consistency check). | Alt: "Perdón, no sabía que estaba aquí. ¡Voy a calzarme!"
- **[story_nara_ch1_library1 / lib1_9]**: EN: "Relax, Soares. Ten extra minutes of jogging tomorrow..." → ES draft: "Baja un cambio, Soares. Diez minutos extra de trote mañana..." | Why: Natural LatAm coaching idiom (`baja un cambio`). | Alt: "Cálmate, Soares. Mañana trotas diez minutos extra..." GO WITH ALT
- **[story_nara_ch1_interlude / int1]**: EN: "Two weeks into Grassroots..." → ES draft: "A dos semanas de arrancar en Barrial..." | Why: `Grassroots` localized as `Barrial` (check if you prefer `Liga Barrial` or `Amateur`). | Alt: "Tras dos semanas en Liga Barrial..."  GO WITH ALT
- **[story_nara_library / lib2_6]**: EN: "She reads giant bricks of text with zero pictures..." → ES draft: "Ella lee ladrillos gigantes de puro texto sin un solo dibujo..." | Why: Vivid literal translation of "bricks of text". | Alt: "Ella lee libracos enormes sin dibujos..." GO WITH ORIGINAL
- **[story_nara_ch2_legend / leg4]**: EN: "while Nara innocently sets her off is gold." → ES draft: "mientras Nara la hace pisar el palito sin querer no tiene precio." | Why: `hacer pisar el palito` (baiting someone into a reaction). | Alt: "mientras Nara la hace explotar sin querer no tiene precio." GO WITH ALT
- **[story_nara_ch2_legend / leg10]**: EN: "Pastries for you two, empanadas for me." → ES draft: "Medialunas para ustedes dos, empanadas para mí." | Why: `Medialunas` pairs naturally with `empanadas` and `flan con dulce de leche`. | Alt: "Facturas para ustedes dos, empanadas para mí."
- **[story_nara_pivot / piv2 & piv4 & piv12]**: EN: "central pocket... far pívot... clips a silky left-footed lob... TOP CORNER!" → ES draft: "bolsillo central... pívot lejana... mete un globito sedoso de zurda... ¡AL ÁNGULO!" | Why: Peak Spanish futsal commentary phrasing. | Alt: "...zona central... pívot... pica un pase suave de zurda... ¡AL ÁNGULO!" GO WITH ALT
- **[story_nara_skit_semifinal / semi2]**: EN: "stay tight on restarts. Gio, watch my shoulder check; if their pivot bites, I’m slipping you weak-side." → ES draft: "quédense cerradas en los reinicios. Gio, mírame el amague de hombro; si su pívot muerde, te la filtro al lado débil." | Why: Exact futsal tactical calls (`reinicios`, `amague de hombro`, `lado débil`). | Alt: "...cierren bien en pelota parada. Gio, atenta a mi perfil; si su pívot sale, te la filtro al segundo palo." GO WITH ALT

---

## 5. Nastya Route (`src/i18n/es/nastyaStory.es.ts`)
- **[story_nastya_prologue / na1_9–na1_12]**: EN: "Gate. Behind! …Shadow, left!" / "WHAT GATE?! Just say “back post,” weirdo!!" / "She meant weak side." → ES draft: "Puerta. ¡Atrás! ...¡Sombra, izquierda!" / "¿¡QUÉ PUERTA?! ¡Di “segundo palo”, bicho raro!!" / "Quiso decir lado débil." | Why: Keeps `Puerta` cryptic so Gio's `segundo palo` complaint and Sofia's `lado débil` clarification land. | Alt: "Portal. ¡Atrás!" / "¡Solo di “segundo palo”, rara!!" GO WITH ALT (Keep "débil")
- **[story_nastya_skit_w1_blackwing7 / nas1_6b]**: EN: "Her wings glitched into every chair." → ES draft: "Sus alas se bugeaban en todas las sillas." | Why: `se bugeaban` = natural 12yo gamer slang. | Alt: "Sus alas se trababan en todas las sillas." GO WITH ORIGINAL
- **[story_nastya_skit_w2_index_cards / nas2_6]**: EN: "You’re scaring her, fortune cookie!" → ES draft: "¡La estás asustando, galleta de la fortuna!" | Why: Gio's teasing nickname for Nastya's proverbs. | Alt: "¡La estás asustando, galleta de la suerte!" GO WITH ALT
- **[story_nastya_ch2_silent_box / na2_5]**: EN: "Are we playing charades now?!" → ES draft: "¿Ahora jugamos a las dígalo con mímica?!" | Why: LatAm game equivalent (`dígalo con mímica` — note typo check: `"al dígalo con mímica"` vs `"a las dígalo"` -> recommend `"¿Ahora jugamos al dígalo con mímica?!"`). | Alt: "¿Ahora jugamos a las señas?!" GO WITH ALT
- **[story_nastya_ch3_one_word / na3_10 & na3_17]**: EN: "Flying-keeper drill... step, drop, switch, man on, mine." → ES draft: "Ejercicio de arquera-jugadora... sal, baja, cambio, marca, mía." | Why: Authentic futsal `arquera-jugadora` and crisp 1-word commands. | Alt: "Práctica de arquera volante... sal, baja, cambio, marca, mía." GO WITH ORIGINAL
- **[story_nastya_ch4_finale / na4_8 & na4_12]**: EN: "Wildfire, lioness: stretch their wall..." / "Seams are tight, BlackWing7." → ES draft: "Fuego salvaje, leona: estiren su muro..." / "Costuras cerradas, BlackWing7." | Why: Preserves Nastya's squad codenames and Sofia's tailoring callback. | Alt: "Llama salvaje, leona..." / "Líneas cerradas, BlackWing7." GO WITH ORIGINAL

---

## 6. Sofia Route (`src/i18n/es/sofiaStory.es.ts`)
- **[story_sofia_prologue / sp1]**: EN: "build around the Fixo who throws her ribs in front of shots first" → ES draft: "armas todo alrededor de la cierre que mete las costillas primero frente al disparo" | Why: `Fixo` localized as `la cierre` here (check consistency with `Fixo` elsewhere). | Alt: "...alrededor de la fixo que pone las costillas..." GO WITH ORIGINAL
- **[story_sofia_prologue / sp9]**: EN: "What kind of brick was that, Sofia?!" → ES draft: "¡¿Qué clase de ladrillazo fue ese, Sofia?!" | Why: `brick` = `ladrillazo` (overhit pass). | Alt: "¡¿Qué clase de piedra fue esa, Sofia?!" GO WITH ALT
- **[story_sofia_skit_w1_supernova / ss1_1]**: EN: "Eighty degrees and bright sun" → ES draft: "Casi treinta grados y un sol fuerte" | Why: Converted 80°F to natural Celsius. | Alt: "Veintisiete grados y un sol fuerte" GO WITH ORIGINAL
- **[story_sofia_skit_w2_hospital_pass / ss2_5]**: EN: "You practically fed her into a woodchipper!" → ES draft: "¡Prácticamente la tiraste a una trituradora!" | Why: Blunt 12yo exaggeration. | Alt: "¡La mandaste al matadero!" GO WITH ALT
- **[story_sofia_skit_w2_hospital_pass / ss2_15]**: EN: "Frostbite isn’t malice. Some hands only know how to hold ice." → ES draft: "El frío que quema no es maldad. Hay manos que solo saben sostener hielo." | Why: Double sense of `frostbite` in Nastya's aphoristic tone. | Alt: "La quemadura del frío no es malicia." GO WITH ORIGINAL
- **[story_sofia_skit_w2_hospital_pass / ss2_20]**: EN: "hospital passes during it." → ES draft: "los pases suicidas durante el juego." | Why: `pases suicidas` / `pases comprometidos`. | Alt: "los pases comprometidos durante el juego." GO WITH ALT
- **[story_sofia_skit_w4_wrong_foot / ss4_7 & ss4_8]**: EN: "loudmouth shrimp?!" / "you spoiled snow-queen bi—" → ES draft: "enana bocona?!" / "reina de hielo mimada, per—" | Why: Preserves genuine mid-word cutoff (`per—`) before Mara tackles Gio. | Alt: "enana gritona?!" / "princesa consentida, filha da—" GO WITH ALT
- **[story_sofia_ch3_tailored / sc3_8 & sc3_17]**: EN: "Tailor the ball... lays it back de cara to Sofia" → ES draft: "Ajusta el pase a la medida... se la deja de cara a Sofia" | Why: Preserves sewing motif (`a la medida`) + native Spanish futsal `de cara`. | Alt: "Cose el pase a la medida..." GO WITH ALT
- **[story_sofia_skit_w9_extending_hand / ss5_8]**: EN: "Careful with the forehead, goth-mom!" → ES draft: "¡Cuidado con la frente, mamá gótica!" | Why: Punchy teasing nickname. | Alt: "¡Cuidado con la frente, mami gótica!" GO WITH ALT

---

## 7. Champion Epilogues & Game Overs (`src/i18n/es/endings.es.ts`)
- **[epilogue_nara_champion / nep_4]**: EN: "Yoink! Hand over the notebook, Cap." → ES draft: "¡Mío! Pasa el cuaderno, Capi." | Why: Abrupt snatching exclamation + `Capi`. | Alt: "¡Zas! Pasa la libreta, Capi." GO WITH ORIGINAL
- **[epilogue_sofia_champion / sep_7]**: EN: "Sounds like the fit held." → ES draft: "Parece que el calce aguantó." | Why: Tailoring pun (`el calce`) answering Mara's critique. | Alt: "Se ve que la costura aguantó." GO WITH ALT
- **[epilogue_sofia_champion / sep_10]**: EN: "Don’t make me leave you at the curb." → ES draft: "No me haga dejarlo en la vereda." | Why: `vereda` (South Cone) vs `banqueta` (MX) / `acera` (neutral). | Alt: "No me haga dejarlo en la acera." GO WITH ORIGINAL
- **[epilogue_mara_champion / mep_7]**: EN: "Zero dives, full sprints back." → ES draft: "Cero simulaciones, piques completos de vuelta." | Why: `simulaciones` / `piques`. | Alt: "Cero piscinazos, repliegues a fondo." GO WITH ALT
- **[gameover_gio_late / gogl3]**: EN: "You ran both flanks raw all night." → ES draft: "Te quemaste las dos bandas toda la noche." | Why: Punchy futsal idiom (`quemarse las dos bandas`). | Alt: "Te dejaste la piel por las dos bandas toda la noche." GO WITH ALT
- **[gameover_nastya_late / gonal2]**: EN: "at the final bell, Míster." → ES draft: "con la chicharra final, Míster." | Why: Indoor futsal buzzer = `chicharra`. | Alt: "al sonar el silbato, Míster." GO WITH ALT

---

## 8. Training Micro-Skits (`trainingMicroSkitsA.es.ts` & `trainingMicroSkitsB.es.ts`)
- **[ms_gio_cone_skip / mg1_2 & mg1_win]**: EN: "Snitch!... Oh, it’s ON, headband... dusting you by a full stride!" → ES draft: "¡Acusona!... Uy, ahora sí, vincha... ¡Te saco un cuerpo entero!" | Why: `vincha` (South Cone) vs `cintillo` / `diadema`. | Alt: "¡Chismosa!... ¡Te dejo atrás por un cuerpo!" GO WITH ALT but add the "Vincha"
- **[ms_gio_nutmeg_miss / mg2_win]**: EN: "Wait till you hear this lace snap!" → ES draft: "¡Escucha cómo cruje el empeine!" | Why: Crisp ball-strike sound on the laces. | Alt: "¡Ya vas a escuchar cómo suena este empeine!" Go with alt
- **[ms_gio_mara_dare / mg4_2 & mg4_win]**: EN: "Step-over, elastic—" / "Bounce pass straight off Nara’s toe. Bag’s yours, Mara!" → ES draft: "Bicicleta, elástica—" / "¡Ja! Pared directa contra el pie de Nara. ¡El bolsón es tuyo, Mara!" | Why: Futsal skill names + `bolsón` for ball bag. | Alt: "...¡Te toca cargar el bolso, Mara!" GO WITH ALT
- **[ms_nara_first_call / mn5_1]**: EN: "call the switch" → ES draft: "pedir la permuta" | Why: Futsal rotation term (`permuta` vs `cambio`). | Alt: "cantar el cambio" GO WITH ALT
- **[ms_sofia_shin_bruise / ms3_c2]**: EN: "Stop mothering them." → ES draft: "Deja de hacer de mamá." | Why: Colloquial and sharp. | Alt: "Deja de cuidarlas como madre." GO WITH ORIGINAL
- **[ms_mara_bad_pass / mm2_2]**: EN: "stop throwing hospital passes" → ES draft: "dejen de tirar ladrillos cortos" | Why: Football slang for dangerous/short passes. | Alt: "dejen de mandar pases comprometidos" GO WITH ALT
- **[ms_mara_phantom_foul / mm4_2]**: EN: "Míster! Call that! She took my whole hip!" → ES draft: "¡Míster! ¡Cobre eso! ¡Me llevó puesta la cadera!" | Why: Natural foul protest (`¡Cobre eso!`). | Alt: "¡Míster! ¡Pite eso! ¡Me chocó toda la cadera!" GO WITH ORIGINAL
- **[ms_gio_cap_u15_test / mgc6_2]**: EN: "Watch me cook their Fixo!" → ES draft: "¡Mire cómo bailo a su Fixo!" | Why: `bailar` = LatAm football slang for cooking a defender. | Alt: "¡Mire cómo dejo pintado a su cierre!" GO WITH ORIGINAL
- **[ms_gio_cap_corridor / mgc7_1]**: EN: "{TEAM}’s #9 only plays highlights" → ES draft: "la 9 de {TEAM} solo juega para la foto" | Why: `juega para la foto` = showboating without grit. | Alt: "la 9 de {TEAM} solo hace jugadas lindas" GO WITH ORIGINAL
- **[ms_nara_cap_bleachers / mnc2_cha]**: EN: "why am I always catching strays?!" → ES draft: "¡¿por qué siempre me caen los palos a mí?!" | Why: Natural LatAm idiom for catching stray criticism. | Alt: "¡¿por qué siempre ligo yo?!" GO WITH ALT
- **[ms_sofia_cap_chalkboard / msc3_cha]**: EN: "Calling their preferred foot" → ES draft: "Pedirles su perfil bueno" | Why: Natural futsal parlance (`perfil bueno`). | Alt: "Preguntarles a qué pie la quieren" GO WITH ORIGINAL
- **[ms_mara_cap_corridor / mmc7_1]**: EN: "a rich-girl stat-padder who folds" → ES draft: "una niña rica inflanúmeros que se borra" | Why: `inflanúmeros` + `se borra` (disappears under pressure). | Alt: "una nena rica busca-estadísticas que desaparece si la aprietan" GO WITH ORIGINAL
- **[ms_nastya_cap_calls / ms_na_calls_1]**: EN: "Step, drop, switch" → ES draft: "Paso, bajo, cambio" | Why: Crisp 1-2 syllable futsal commands (check consistency with `sal, baja, cambio` in `nastyaStory`). | Alt: "Salgo, bajo, cambio" GO WITH ORIGINAL
