import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { audioEngine } from '../audio/audioEngine';
import ameliaIdleUrl from '../characters/Amelia/ameliaidlehd.webp';
import { getTypewriterConfig, useGameSettings } from '../GameSettingsContext';
import { localizeTactic, tr, useLanguage } from '../i18n';
import type { FormationType, OnboardingStepId, TacticalStyle } from '../types';

function useIsDesktopViewport() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return isDesktop;
}

function useTypewriterText(fullText: string, enabled: boolean) {
  const { settings } = useGameSettings();
  const typewriter = getTypewriterConfig(settings.textSpeed);
  const initialCount = !enabled || typewriter.instant ? fullText.length : 0;
  const [typingState, setTypingState] = useState<{
    text: string;
    count: number;
  }>({
    text: fullText,
    count: initialCount,
  });

  const typedCount =
    typingState.text === fullText ? typingState.count : initialCount;

  useEffect(() => {
    if (!enabled || !fullText || typewriter.instant) return;
    if (typedCount >= fullText.length) return;
    const timer = window.setTimeout(() => {
      audioEngine.playSfx('dialogue_blip');
      setTypingState((prev) => {
        const base = prev.text === fullText ? prev.count : initialCount;
        return {
          text: fullText,
          count: Math.min(fullText.length, base + typewriter.chunkSize),
        };
      });
    }, typewriter.intervalMs);
    return () => window.clearTimeout(timer);
  }, [
    enabled,
    fullText,
    initialCount,
    typedCount,
    typewriter.chunkSize,
    typewriter.instant,
    typewriter.intervalMs,
  ]);

  const visibleText = enabled
    ? typewriter.instant
      ? fullText
      : fullText.slice(0, typedCount)
    : fullText;
  const isTyping = Boolean(
    enabled && !typewriter.instant && typedCount < fullText.length
  );
  const revealAll = () =>
    setTypingState({ text: fullText, count: fullText.length });

  return { visibleText, isTyping, revealAll };
}

export type TutorialBubbleTail =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-center'
  | 'left-top';

export interface AmeliaTutorialGuideProps {
  step: OnboardingStepId;
  selectedFormation: FormationType;
  selectedTactic: TacticalStyle;
  avgStamina: number;
  opponentName?: string;
  opponentTactic?: TacticalStyle;
  opponentFormation?: FormationType;
  focusActive?: boolean;
  variant?: 'desktop' | 'mobile-stage' | 'mobile-halftime';
  onStart: () => void;
  onNext: (nextStep?: OnboardingStepId) => void;
  onSkip: () => void;
}

export interface AmeliaSpeechBubbleProps {
  step: OnboardingStepId;
  selectedFormation: FormationType;
  avgStamina: number;
  opponentName?: string;
  opponentTactic?: TacticalStyle;
  opponentFormation?: FormationType;
  onNext: (nextStep?: OnboardingStepId) => void;
  onSkip: () => void;
  tail?: TutorialBubbleTail;
  className?: string;
}

const STEP_INDEX: Record<Exclude<OnboardingStepId, 'invite' | 'drill_ready' | 'done'>, number> = {
  scout_preview: 1,
  stat_attack: 2,
  stat_defense: 3,
  stat_technique: 4,
  stat_captaincy_1: 5,
  stat_captaincy_2: 6,
  drill_pick: 7,
  drill_energy_1: 8,
  drill_energy_2: 9,
  friendly_stance: 10,
  friendly_shape: 11,
  friendly_prep_video: 12,
  friendly_prep_cryo: 13,
  friendly_prep_media: 14,
  friendly_ht: 15,
  friendly_ft: 16,
  friendly_ft_2: 17,
};
const TOTAL_STEPS = 17;

function buildAmeliaStepContent({
  language,
  step,
  selectedFormation,
  opponentName,
  opponentTactic,
  opponentFormation,
}: {
  language: ReturnType<typeof useLanguage>['language'];
  step: Exclude<OnboardingStepId, 'invite' | 'drill_ready' | 'done'>;
  selectedFormation: FormationType;
  opponentName?: string;
  opponentTactic?: TacticalStyle;
  opponentFormation?: FormationType;
}) {
  const stepNum = STEP_INDEX[step];

  const formationBlurb: Partial<Record<FormationType, string>> = {
    '1-2-2': tr(
      language,
      '1-2-2 Box: Steady passing, beats Pyramid, weak in midfield vs Diamond.',
      '1-2-2 Caja: Pases claros y le gana a Pirámide, pero sufre el medio contra Rombo.',
      '1-2-2 ボックス：パスが安定しピラミッドに強いが、ダイヤには中盤で押されます。'
    ),
    '1-1-2-1': tr(
      language,
      '1-1-2-1 Diamond: Owns midfield and beats Box, leaves one defender at the back.',
      '1-1-2-1 Rombo: Domina el medio y rompe Caja, pero deja una sola defensora atrás.',
      '1-1-2-1 ダイヤ：中盤を制してボックスに強い反面、最終ラインが1枚になります。'
    ),
    '1-2-1-1': tr(
      language,
      '1-2-1-1 Pyramid: Strongest defense vs Diamond and Twin-Striker, lone forward up top.',
      '1-2-1-1 Pirámide: La mejor defensa contra Rombo y Doble Punta, con una delantera sola.',
      '1-2-1-1 ピラミッド：ダイヤや2トップに固い守備を誇りますが、前線は1トップになります。'
    ),
    '1-1-1-2': tr(
      language,
      '1-1-1-2 Twin-Striker: Best firepower vs Box and Diamond, thin defense behind.',
      '1-1-1-2 Doble Punta: Máximo ataque contra Caja y Rombo, pero deja huecos atrás.',
      '1-1-1-2 2トップ：ボックスとダイヤに強い決定力がありますが、後ろは薄くなります。'
    ),
  };

  const teamLabel = opponentName || 'Riverside 5';
  const tacticLabel = localizeTactic(opponentTactic ?? 'Balanced', language);
  const shapeLabel = opponentFormation ?? '1-2-2';

  let mainLine = '';
  let showNextButton = false;
  let nextLabel = tr(language, 'Next', 'Siguiente', '次へ');

  if (step === 'scout_preview') {
    mainLine = tr(
      language,
      `We're facing ${teamLabel}. They are going to play a ${tacticLabel} ${shapeLabel}.`,
      `Nos toca enfrentar a ${teamLabel}. Van a jugar ${tacticLabel} ${shapeLabel}.`,
      `次の相手は${teamLabel}です。${tacticLabel}の${shapeLabel}で来ます。`
    );
    showNextButton = true;
  } else if (step === 'stat_attack') {
    mainLine = tr(
      language,
      'Attack: Improves our direct goal chances.',
      'Ataque: Mejora nuestras chances directas de gol.',
      '攻撃（ATK）：ゴールを直接決める確率を高めます。'
    );
    showNextButton = true;
  } else if (step === 'stat_defense') {
    mainLine = tr(
      language,
      'Defense: Reduces the chances of us receiving goals.',
      'Defensa: Reduce las chances de recibir goles.',
      '守備（DEF）：相手にゴールを許す確率を減らします。'
    );
    showNextButton = true;
  } else if (step === 'stat_technique') {
    mainLine = tr(
      language,
      'Technique: Helps us control the game, feed our attackers with scoring chances, and avoid dangerous situations against our rivals.',
      'Técnica: Nos ayuda a controlar el partido, asistir a nuestras atacantes con chances de gol y evitar jugadas peligrosas del rival.',
      '技術（TEC）：試合を組み立て、前線に好機を作り、相手の危険な展開を防ぎます。'
    );
    showNextButton = true;
  } else if (step === 'stat_captaincy_1') {
    mainLine = tr(
      language,
      "Captaincy: The influence your captain has on the team. It's divided in three: Confidence, Passion, and Charisma.",
      'Capitanía: La influencia que tu capitana tiene en el equipo. Se divide en tres: Confianza, Pasión y Carisma.',
      '統率（CAP）：キャプテンがチームに与える影響力です。自信・情熱・カリスマの3つに分かれます。'
    );
    showNextButton = true;
  } else if (step === 'stat_captaincy_2') {
    mainLine = tr(
      language,
      'Confidence makes your training gains bigger. Passion makes your stamina drop less, and Charisma makes your girls happier and less stressed.',
      'Confianza agranda lo que ganan entrenando. Pasión hace que pierdan menos energía, y Carisma las mantiene más contentas y con menos estrés.',
      '自信は練習の伸びを増やし、情熱はスタミナ減少を抑え、カリスマは機嫌を上げてストレスを減らします。'
    );
    showNextButton = true;
  } else if (step === 'drill_pick') {
    mainLine = tr(
      language,
      'Tap a drill to preview who grows on ATK, DEF, TEC, and CAP above. ★ Pick gives extra gains.',
      'Toca un ejercicio para ver quién sube arriba en ATQ, DEF, TÉC y CAP. ★ Sugerencia da bono.',
      '練習を選ぶと上のATK・DEF・TEC・CAPの伸びが分かります。★推薦は追加ボーナス付きです。'
    );
    showNextButton = true;
  } else if (step === 'drill_energy_1') {
    mainLine = tr(
      language,
      'Rest & Recovery: Tired girls cannot perform well. The less stamina you have, the greater the chances you fail a training and lose points on your stats.',
      'Descanso y Recuperación: Chicas cansadas no rinden bien. Cuanta menos energía tengan, mayor es el riesgo de fallar un entreno y perder puntos.',
      '休養＆リカバリー：疲れた選手は力を出せません。スタミナが低いほど練習失敗の確率が上がり、能力も下がってしまいます。'
    );
    showNextButton = true;
  } else if (step === 'drill_energy_2') {
    mainLine = tr(
      language,
      "It will also influence your performance on the pitch, Míster. Girls can't play on an empty tank. Run a drill or rest to begin our scrimmage.",
      'También va a pesar en la cancha, Míster. No pueden jugar con el tanque vacío. Elige un ejercicio o descansa y entrena para arrancar el amistoso.',
      '試合のパフォーマンスにも影響します、ミスター。ガス欠のままでは戦えません。練習か休養を実行して練習試合へ進みましょう。'
    );
    showNextButton = true;
    nextLabel = tr(language, 'Got it', 'Entendido', '了解');
  } else if (step === 'friendly_stance') {
    mainLine = tr(
      language,
      'They start Balanced, Míster. Pick Attacking to break Balanced, then continue.',
      'Arrancan Equilibrada, Míster. Elige Ofensiva para romperla y seguimos.',
      '相手はバランス型です、ミスター。攻撃的を選んで崩し、次へ進みましょう。'
    );
    showNextButton = true;
  } else if (step === 'friendly_shape') {
    mainLine = tr(
      language,
      'Now pick our shape, Míster. Tap any formation to compare.',
      'Ahora elige el dibujo, Míster. Toca cada formación para comparar.',
      '次は陣形です、ミスター。各フォーメーションを押し比べてみてください。'
    );
    showNextButton = true;
  } else if (step === 'friendly_prep_video') {
    mainLine = tr(
      language,
      "Video Review: We can analyze our rivals' strategy, giving us 8% extra across all stats.",
      'Análisis de video: Podemos estudiar la táctica rival y sumar un 8% extra en todas las áreas.',
      'ビデオ分析：相手の戦術を分析して、全ステータスを8%底上げできます。'
    );
    showNextButton = true;
  } else if (step === 'friendly_prep_cryo') {
    mainLine = tr(
      language,
      'Cryo Bath: The girls get to rest in a cool bath, giving us extra stamina for the game.',
      'Baño de hielo: Las chicas descansan en agua fría y llegan con más energía al partido.',
      'アイスバス：冷たいお風呂で体を休め、試合に向けたスタミナを回復できます。'
    );
    showNextButton = true;
  } else if (step === 'friendly_prep_media') {
    mainLine = tr(
      language,
      'Media Hype: We can sell more tickets promoting on social media, giving us more money after the game. Hit Kickoff when ready!',
      'Prensa y hype: Promocionamos en redes para vender más entradas y ganar más dinero tras el partido. ¡Dale a Iniciar cuando quieras!',
      'メディアPR：SNSで宣伝してチケットを多く売り、試合後の収入を増やせます。準備ができたらキックオフしましょう！'
    );
  } else if (step === 'friendly_ht') {
    mainLine = tr(
      language,
      'Halftime, Míster. They switched to Attacking. Flip to Counter and finish the match.',
      'Entretiempo, Míster. Pasaron a Ofensiva. Cambia a Contragolpe y cerramos el partido.',
      'ハーフタイムです、ミスター。相手が攻撃的に切り替えました。カウンターに変えて締めましょう。'
    );
  } else if (step === 'friendly_ft') {
    mainLine = tr(
      language,
      'Nice work, Míster. Good Technique feeds our Attack, and Scout reveals rivals before kickoff.',
      'Bien hecho, Míster. Buena Técnica alimenta al Ataque, y Espionaje revela al rival antes de jugar.',
      'お疲れさまです、ミスター。高い技術が攻撃の好機を作り、偵察で事前に対策できます。'
    );
    showNextButton = true;
  } else if (step === 'friendly_ft_2') {
    mainLine = tr(
      language,
      'Remember: Attack beats Balanced, Balanced beats Counter, and Counter beats Attack. Let us rest up and start the season.',
      'Recuerda: Ofensiva gana a Equilibrada, Equilibrada a Contra y Contra a Ofensiva. Descansemos y arrancamos.',
      '覚えておいてください。攻撃的はバランスに、バランスはカウンターに、カウンターは攻撃的に有利です。体を休めて開幕しましょう。'
    );
    showNextButton = true;
    nextLabel = tr(language, 'Start Season', 'Iniciar temporada', 'シーズン開始');
  }

  return {
    language,
    stepNum,
    mainLine,
    showNextButton,
    nextLabel,
    formationBlurb: formationBlurb[selectedFormation] ?? formationBlurb['1-2-2'],
  };
}

export function AmeliaSpeechBubble({
  step,
  selectedFormation,
  avgStamina,
  opponentName,
  opponentTactic,
  opponentFormation,
  onNext,
  onSkip,
  tail = 'top-left',
  className = '',
}: AmeliaSpeechBubbleProps) {
  const { language } = useLanguage();
  const isDesktop = useIsDesktopViewport();
  const content =
    step === 'done' || step === 'invite' || step === 'drill_ready'
      ? null
      : buildAmeliaStepContent({
          language,
          step,
          selectedFormation,
          opponentName,
          opponentTactic,
          opponentFormation,
        });
  const { visibleText, isTyping, revealAll } = useTypewriterText(
    content?.mainLine ?? '',
    Boolean(content && isDesktop)
  );

  if (!content) {
    return null;
  }

  const tailClass: Record<TutorialBubbleTail, string> = {
    'top-left':
      '-top-[7px] left-6 border-t-2 border-l-2 border-[#161e29]',
    'top-center':
      '-top-[7px] left-1/2 -translate-x-1/2 border-t-2 border-l-2 border-[#161e29]',
    'top-right':
      '-top-[7px] right-6 border-t-2 border-l-2 border-[#161e29]',
    'bottom-center':
      '-bottom-[7px] left-1/2 -translate-x-1/2 border-b-2 border-r-2 border-[#161e29]',
    'left-top':
      '-left-[7px] top-6 border-b-2 border-l-2 border-[#161e29]',
  };

  return (
    <div
      role="dialog"
      aria-label={tr(language, 'Amelia Tip', 'Consejo de Amelia', 'アメリアの案内')}
      onClick={(e) => {
        e.stopPropagation();
        if (isTyping) {
          revealAll();
        }
      }}
      className={`pointer-events-auto max-w-[calc(100vw-1.5rem)] rounded bg-[#fef3c7] text-[#161e29] border-2 border-[#161e29] border-l-[5px] border-l-[#d97706] shadow-[4px_4px_0_#0c120f] px-3.5 py-2.5 space-y-2 animate-club-popover-in ${isTyping ? 'cursor-pointer' : ''} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute w-3 h-3 rotate-45 bg-[#fef3c7] ${tailClass[tail]}`}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono px-2 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a] text-[10px] font-bold uppercase">
            {tr(language, 'Amelia', 'Amelia', 'アメリア')} · {content.stepNum}/{TOTAL_STEPS}
          </span>
        </div>

        {step !== 'friendly_ft_2' && (
          <button
            type="button"
            onClick={onSkip}
            className="font-mono px-2 py-0.5 rounded-sm bg-white/90 hover:bg-[#fde68a] border border-[#161e29] text-[10px] font-bold text-[#161e29] cursor-pointer transition"
          >
            {tr(language, 'Skip', 'Saltar', 'スキップ')}
          </button>
        )}
      </div>

      <p className="text-[13px] font-semibold leading-snug text-[#161e29]">
        {visibleText}
      </p>

      {step === 'friendly_stance' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#ebe3d3] border border-[#0c120f] text-[#161e29]">
            {tr(
              language,
              'Attacking > Balanced > Counter > Attacking',
              'Ofensiva > Equilibrada > Contra > Ofensiva',
              '攻撃的 ＞ バランス ＞ カウンター ＞ 攻撃的'
            )}
          </span>
          {avgStamina < 58 && (
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm bg-[#ffe4e6] border border-[#e11d48] text-[#9f1239]">
              {tr(language, 'Low Stamina: Attacking drains more', 'Energía baja: Ofensiva cansa más', 'スタミナ低下中：攻撃的は消耗大')}
            </span>
          )}
        </div>
      )}

      {step === 'friendly_shape' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[11px] font-bold text-[#1e3a8a] bg-white/90 border border-[#0c120f]/40 rounded-sm px-2 py-1 leading-snug">
            {content.formationBlurb}
          </span>
        </div>
      )}

      {content.showNextButton && (
        <div className="flex items-center justify-end pt-0.5">
          <button
            type="button"
            onClick={() => {
              if (step === 'friendly_ft_2') {
                onSkip();
              } else {
                onNext();
              }
            }}
            className="font-mono px-3.5 py-1 rounded-sm bg-[#15803d] hover:bg-[#166534] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-[11px] font-black text-white cursor-pointer transition active:translate-y-0.5"
          >
            {content.nextLabel} ▶
          </button>
        </div>
      )}
    </div>
  );
}

export function AmeliaTutorialGuide({
  step,
  selectedFormation,
  avgStamina,
  opponentName,
  opponentTactic,
  opponentFormation,
  focusActive = true,
  variant = 'desktop',
  onStart,
  onNext,
  onSkip,
}: AmeliaTutorialGuideProps) {
  const { language } = useLanguage();
  const isDesktop = useIsDesktopViewport();
  const floatingAnchorRef = useRef<HTMLDivElement | null>(null);
  const [floatingHeightPx, setFloatingHeightPx] = useState<number | null>(null);

  const inviteLine = tr(
    language,
    'Before the league opens, I booked a quick practice scrimmage, Míster. No points on the line. Want a quick walkthrough?',
    'Antes de que arranque la liga armé un amistoso corto, Míster. Sin puntos en juego. ¿Repasamos rápido el tablero?',
    'リーグ開幕前に練習試合を組みました、ミスター。勝ち点は動きません。軽く流れを確認しますか？'
  );
  const content =
    step === 'done' || step === 'drill_ready' || step === 'invite'
      ? null
      : buildAmeliaStepContent({
          language,
          step,
          selectedFormation,
          opponentName,
          opponentTactic,
          opponentFormation,
        });
  const activeText = step === 'invite' ? inviteLine : content?.mainLine ?? '';
  const shouldPlayTypewriter =
    step === 'invite' ||
    Boolean(content && (variant !== 'desktop' || !isDesktop) && focusActive);
  const { visibleText, isTyping, revealAll } = useTypewriterText(
    activeText,
    shouldPlayTypewriter
  );

  useLayoutEffect(() => {
    if (
      step === 'done' ||
      step === 'drill_ready' ||
      step === 'invite' ||
      !focusActive
    ) {
      return;
    }

    const updateHeight = () => {
      const el = floatingAnchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const parentRect = el.parentElement?.getBoundingClientRect();
      const stageBottomHeight = parentRect
        ? Math.max(0, Math.round(parentRect.bottom - rect.top))
        : 0;
      const viewportBottomHeight = Math.max(
        0,
        Math.floor(window.innerHeight - rect.top) - 1
      );
      setFloatingHeightPx(Math.max(stageBottomHeight, viewportBottomHeight));
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    const parentEl = floatingAnchorRef.current?.parentElement;
    const ro =
      typeof ResizeObserver !== 'undefined' && parentEl
        ? new ResizeObserver(updateHeight)
        : null;
    if (ro && parentEl) ro.observe(parentEl);

    return () => {
      window.removeEventListener('resize', updateHeight);
      ro?.disconnect();
    };
  }, [focusActive, step]);

  if (step === 'done' || step === 'drill_ready') return null;

  if (step === 'invite') {
    if (variant === 'mobile-stage') {
      return (
        <div
          className="fixed inset-0 z-50 bg-[#14110f]/82 backdrop-blur-[2px] flex flex-col justify-end overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={tr(language, 'Practice Scrimmage Briefing', 'Charla del amistoso', '練習試合の案内')}
        >
          {/* Full-bleed Amelia portrait standing above the briefing card */}
          <div className="pointer-events-none select-none absolute inset-x-0 top-6 bottom-0 flex justify-center items-start overflow-hidden">
            <img
              src={ameliaIdleUrl}
              alt="Amelia"
              className="h-[118%] w-auto max-w-none object-contain object-top"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#14110f] via-[#14110f]/85 to-transparent"
          />

          <div
            onClick={() => {
              if (isTyping) revealAll();
            }}
            className={`relative z-20 mx-3 mb-4 rounded-2xl bg-[#181512]/95 backdrop-blur-md border border-[#fde68a]/55 shadow-[0_10px_30px_rgba(0,0,0,0.7)] p-4 space-y-3 ${isTyping ? 'cursor-pointer' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#fde68a] text-[#161e29] text-[11px] font-bold">
                {tr(language, 'Amelia · Pre-Season', 'Amelia · Pretemporada', 'アメリア · プレシーズン')}
              </span>
            </div>
            <p className="text-[14px] font-medium leading-relaxed text-[#f4efe6]">
              {visibleText}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onSkip}
                className="px-3.5 py-2 rounded-xl bg-[#2b2724] border border-[#524942] text-xs font-bold text-[#ded6cc] cursor-pointer active:translate-y-px"
              >
                {tr(language, 'Skip', 'Saltar', 'スキップ')}
              </button>
              <button
                type="button"
                onClick={onStart}
                className="px-4 py-2 rounded-xl bg-[#fde68a] border border-[#0c120f] shadow-[0_2px_0_#0c120f] text-xs font-extrabold text-[#161e29] cursor-pointer active:translate-y-px"
              >
                {tr(language, 'Start Briefing', 'Empezar repaso', '案内を始める')}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110f]/80"
        role="dialog"
        aria-modal="true"
        aria-label={tr(language, 'Practice Scrimmage Briefing', 'Charla del amistoso', '練習試合の案内')}
      >
        <div className="w-full max-w-3xl flex flex-col sm:flex-row items-center justify-center gap-3 lg:gap-5">
          <div className="hidden sm:flex items-center justify-center shrink-0 w-[230px] lg:w-[290px] overflow-visible select-none pointer-events-none">
            <img
              src={ameliaIdleUrl}
              alt="Amelia"
              className="relative z-10 h-[min(78vh,680px)] lg:h-[min(88vh,840px)] w-auto max-w-none object-contain object-bottom"
            />
          </div>
          <div
            onClick={() => {
              if (isTyping) revealAll();
            }}
            className={`relative z-20 w-full max-w-md rounded border-2 border-[#0c120f] bg-[#fef3c7] text-[#161e29] p-4 sm:p-5 shadow-[5px_5px_0_#0c120f] space-y-3 ${isTyping ? 'cursor-pointer' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a]">
                {tr(language, 'Amelia · Pre-Season', 'Amelia · Pretemporada', 'アメリア · プレシーズン')}
              </span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-[#2b2724]">
              {visibleText}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onSkip}
                className="font-mono px-3 py-1.5 rounded-sm bg-[#ebe3d3] hover:bg-white border-2 border-[#0c120f] text-xs font-bold text-[#161e29] cursor-pointer transition"
              >
                {tr(language, 'Skip', 'Saltar', 'スキップ')}
              </button>
              <button
                type="button"
                onClick={onStart}
                className="font-mono px-4 py-1.5 rounded-sm bg-[#15803d] hover:bg-[#166534] border-2 border-[#0c120f] shadow-[2px_2px_0_#0c120f] text-xs font-black text-white cursor-pointer transition active:translate-y-0.5"
              >
                {tr(language, 'Start Briefing', 'Empezar repaso', '案内を始める')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!content) return null;

  if (variant === 'mobile-halftime') {
    if (!focusActive) return null;
    return (
      <div
        role="region"
        aria-label={tr(language, 'Amelia Briefing', 'Consejo de Amelia', 'アメリアの案内')}
        onClick={() => {
          if (isTyping) revealAll();
        }}
        className={`shrink-0 rounded-xl bg-[#181512]/95 border border-[#fde68a]/65 shadow-[0_6px_18px_rgba(0,0,0,0.45)] px-3 py-2.5 flex items-start gap-2.5 ${isTyping ? 'cursor-pointer' : ''}`}
      >
        <img
          src={ameliaIdleUrl}
          alt="Amelia"
          className="w-10 h-10 rounded-full object-cover object-top border border-[#fde68a]/60 bg-[#2b2724] shrink-0"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="px-1.5 py-0.5 rounded bg-[#fde68a] text-[#161e29] text-[10px] font-bold tabular-nums">
              {tr(language, 'Amelia', 'Amelia', 'アメリア')} · {content.stepNum}/{TOTAL_STEPS}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSkip();
              }}
              className="text-[11px] font-semibold text-[#c4bab0] hover:text-[#f4efe6] cursor-pointer"
            >
              {tr(language, 'Skip', 'Saltar', 'スキップ')}
            </button>
          </div>
          <p className="text-xs font-medium leading-snug text-[#f4efe6]">
            {visibleText}
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'mobile-stage') {
    if (!focusActive) return null;
    const isTopTargetStep =
      step === 'scout_preview' ||
      step === 'stat_attack' ||
      step === 'stat_defense' ||
      step === 'stat_technique' ||
      step === 'stat_captaincy_1' ||
      step === 'stat_captaincy_2';
    const isFullTimeStep = step === 'friendly_ft' || step === 'friendly_ft_2';
    const cardPositionClass = isFullTimeStep
      ? 'bottom-[114px]'
      : isTopTargetStep
        ? 'bottom-[214px]'
        : 'top-[88px]';

    return (
      <>
        {/* Subtle dim over court + full-bleed Amelia standing on stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-[#14110f]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-12 bottom-0 z-[16] flex justify-center items-start overflow-hidden"
        >
          <img
            src={ameliaIdleUrl}
            alt="Amelia"
            className="h-[118%] w-auto max-w-none object-contain object-top"
          />
        </div>

        {/* Floating Amelia Briefing Card positioned opposite the spotlighted UI */}
        <div
          role="region"
          aria-label={tr(language, 'Amelia Briefing', 'Consejo de Amelia', 'アメリアの案内')}
          onClick={() => {
            if (isTyping) revealAll();
          }}
          className={`absolute inset-x-2.5 ${cardPositionClass} z-40 rounded-2xl bg-[#181512]/94 backdrop-blur-md border border-[#fde68a]/60 shadow-[0_8px_24px_rgba(0,0,0,0.65)] px-3.5 py-2.5 space-y-2 ${isTyping ? 'cursor-pointer' : ''}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#fde68a] text-[#161e29] text-[10px] font-bold tabular-nums">
              {tr(language, 'Amelia', 'Amelia', 'アメリア')} · {content.stepNum}/{TOTAL_STEPS}
            </span>
            {step !== 'friendly_ft_2' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSkip();
                }}
                className="text-[11px] font-semibold text-[#c4bab0] hover:text-[#f4efe6] cursor-pointer"
              >
                {tr(language, 'Skip', 'Saltar', 'スキップ')}
              </button>
            )}
          </div>

          <p className="text-[13px] font-medium leading-snug text-[#f4efe6]">
            {visibleText}
          </p>

          {step === 'friendly_stance' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#2b2724] border border-[#524942] text-[11px] font-semibold text-[#fde68a]">
                {tr(
                  language,
                  'Attacking > Balanced > Counter > Attacking',
                  'Ofensiva > Equilibrada > Contra > Ofensiva',
                  '攻撃的 ＞ バランス ＞ カウンター ＞ 攻撃的'
                )}
              </span>
              {avgStamina < 58 && (
                <span className="px-2 py-0.5 rounded bg-[#4c0519]/80 border border-[#fb7185]/50 text-[11px] font-semibold text-[#fecdd3]">
                  {tr(
                    language,
                    'Low stamina: Attacking drains more',
                    'Energía baja: Ofensiva cansa más',
                    'スタミナ低下中：攻撃的は消耗大'
                  )}
                </span>
              )}
            </div>
          )}

          {step === 'friendly_shape' && (
            <p className="text-[11px] font-semibold text-[#93c5fd] bg-[#0c120f]/65 border border-[#3b82f6]/35 rounded-lg px-2.5 py-1">
              {content.formationBlurb}
            </p>
          )}

          {content.showNextButton && (
            <div className="flex items-center justify-end pt-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (step === 'friendly_ft_2') {
                    onSkip();
                  } else {
                    onNext();
                  }
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#fde68a] hover:bg-[#fef3c7] border border-[#0c120f] shadow-[0_2px_0_#0c120f] text-xs font-extrabold text-[#161e29] cursor-pointer active:translate-y-px"
              >
                {content.nextLabel} →
              </button>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {/* Desktop: Subtle dim over CharacterStage behind floating Amelia (no enclosing box) */}
      <div
        aria-hidden="true"
        className={`hidden lg:block pointer-events-none absolute inset-0 z-[25] rounded bg-[#14110f]/75 transition-opacity ${
          focusActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Desktop: Floating VN Amelia at her exact stage coordinates, extending down to the viewport bottom */}
      <div
        ref={floatingAnchorRef}
        role="region"
        aria-label={tr(language, 'Amelia Briefing', 'Consejo de Amelia', 'アメリアの案内')}
        style={floatingHeightPx ? { height: `${floatingHeightPx}px` } : undefined}
        className={`hidden lg:flex pointer-events-none absolute inset-x-0 top-[42px] ${
          floatingHeightPx ? '' : 'bottom-0'
        } z-30 justify-center items-start overflow-x-visible overflow-y-hidden select-none transition-opacity ${
          focusActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={ameliaIdleUrl}
          alt="Amelia"
          className="h-[783px] sm:h-[892px] lg:h-[1019px] w-auto max-w-none shrink-0 object-contain object-top -translate-y-1"
        />
      </div>

      {focusActive && (step === 'friendly_ft' || step === 'friendly_ft_2') && (
        <AmeliaSpeechBubble
          key={step}
          step={step}
          selectedFormation={selectedFormation}
          avgStamina={avgStamina}
          opponentName={opponentName}
          opponentTactic={opponentTactic}
          opponentFormation={opponentFormation}
          onNext={onNext}
          onSkip={onSkip}
          tail="left-top"
          className="hidden lg:block absolute top-[72px] left-[64%] z-50 w-[360px] xl:w-[390px]"
        />
      )}

      {/* Mobile / Tablet compact fallback */}
      <div
        role="region"
        aria-label={tr(language, 'Amelia Briefing', 'Consejo de Amelia', 'アメリアの案内')}
        onClick={() => {
          if (isTyping) revealAll();
        }}
        className={`lg:hidden shrink-0 rounded border-2 border-[#0c120f] bg-[#fef3c7] text-[#161e29] px-3 py-2 shadow-[3px_3px_0_#0c120f] flex items-center gap-3 ${isTyping ? 'cursor-pointer' : ''}`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-black uppercase px-1.5 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a]">
              {tr(language, 'Amelia', 'Amelia', 'アメリア')} · {content.stepNum}/{TOTAL_STEPS}
            </span>
            {step === 'friendly_stance' && (
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-[#ebe3d3] border border-[#0c120f] text-[#161e29]">
                {tr(
                  language,
                  'Attacking > Balanced > Counter > Attacking',
                  'Ofensiva > Equilibrada > Contra > Ofensiva',
                  '攻撃的 ＞ バランス ＞ カウンター ＞ 攻撃的'
                )}
              </span>
            )}
            {step === 'friendly_stance' && avgStamina < 58 && (
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-[#ffe4e6] border border-[#e11d48] text-[#9f1239]">
                {tr(language, 'Low Stamina: Attacking drains more', 'Energía baja: Ofensiva cansa más', 'スタミナ低下中：攻撃的は消耗大')}
              </span>
            )}
          </div>
          <p className="text-xs font-semibold leading-snug text-[#161e29]">
            {visibleText}
          </p>
          {step === 'friendly_shape' && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="font-mono text-[11px] font-bold text-[#1e3a8a] bg-white/80 border border-[#0c120f]/30 rounded-sm px-2 py-0.5">
                {content.formationBlurb}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {content.showNextButton && (
            <button
              type="button"
              onClick={() => {
                if (step === 'friendly_ft_2') {
                  onSkip();
                } else {
                  onNext();
                }
              }}
              className="font-mono px-2.5 py-1 rounded-sm bg-[#15803d] hover:bg-[#166534] border border-[#0c120f] text-[11px] font-black text-white cursor-pointer transition"
            >
              {content.nextLabel}
            </button>
          )}
          {step !== 'friendly_ft_2' && (
            <button
              type="button"
              onClick={onSkip}
              className="font-mono px-2 py-1 rounded-sm bg-[#ebe3d3] hover:bg-white border border-[#0c120f] text-[11px] font-bold text-[#161e29] cursor-pointer transition"
            >
              {tr(language, 'Skip', 'Saltar', 'スキップ')}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
