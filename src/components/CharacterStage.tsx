import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { audioEngine } from '../audio/audioEngine';
import { getTypewriterConfig, useGameSettings } from '../GameSettingsContext';
import { useViewportMode } from '../hooks/useViewportMode';
import { formatSpeakerDisplayName, tr } from '../i18n';
import {
  buildAmeliaPostMatchComment,
  DialogueContextSnapshot,
  pickCharacterLine,
  PickedCharacterDialogue,
} from '../dialogueEngine';
import {
  calculatePlayerPositionalRating,
  normalizePosition,
} from '../simulationEngine';
import type { CharacterExpression, Player } from '../types';
import type { StoryCharacterFocus } from './StoryConversationCanvas';
import {
  getSpeakerBadgeStyle,
  getStatLetterGrade,
  getUnifiedMoodPill,
} from './uiPrimitives';
import { SQUAD_ART } from '../characters/squadArt';
import type { SquadId } from './home/homeFeatured';

function getPlayerChibiSrc(playerId: string): string | null {
  return (SQUAD_ART as Partial<Record<SquadId, { chibi: string }>>)[
    playerId as SquadId
  ]?.chibi ?? null;
}
import giovannaWebmUrl from '../characters/giovanna/giovanna_transparent.webm';
import giovanaFiredUpWebmUrl from '../characters/giovanna/giovanafiredup_transparent.webm';
import giovanaMadWebmUrl from '../characters/giovanna/giovanamad_transparent.webm';
import giovanaSadWebmUrl from '../characters/giovanna/giovanasad_transparent.webm';
import giovanaTiredWebmUrl from '../characters/giovanna/giovanatired_transparent.webm';
import giovannaNeutralUrl from '../characters/giovanna/giovannaneutral_transparent.webp';
import giovanaHappyUrl from '../characters/giovanna/giovannahappyhd.webp';
import giovanaCelebrateUrl from '../characters/giovanna/giovannahappyclosed.webp';
import giovanaFiredUpUrl from '../characters/giovanna/giovanafiredup_transparent.webp';
import giovanaMadUrl from '../characters/giovanna/giovanamad_transparent.webp';
import giovanaSadUrl from '../characters/giovanna/giovanasad_transparent.webp';
import giovanaTiredUrl from '../characters/giovanna/giovanatired_transparent.webp';
import giovanaConfusedUrl from '../characters/giovanna/giovannaconfusedhd.webp';
import giovanaSurprisedUrl from '../characters/giovanna/giovannasurprisedhd.webp';
import naraIdleWebmUrl from '../characters/nara/naraidle_transparent.webm';
import naraHappyWebmUrl from '../characters/nara/narahappy_transparent.webm';
import naraAngryWebmUrl from '../characters/nara/naraangry_transparent.webm';
import naraTiredWebmUrl from '../characters/nara/naratired_transparent.webm';
import naraIdleUrl from '../characters/nara/naraidle_transparent.webp';
import naraHappyUrl from '../characters/nara/narahappy_transparent.webp';
import naraCelebrateUrl from '../characters/nara/narahappyclosed.webp';
import naraAngryUrl from '../characters/nara/naraangry_transparent.webp';
import naraTiredUrl from '../characters/nara/naratired_transparent.webp';
import naraSadUrl from '../characters/nara/Narasadhd.webp';
import naraConfusedUrl from '../characters/nara/naraconfusedhd.webp';
import naraSurprisedUrl from '../characters/nara/narasurprisedhd.webp';
import maraIdleWebmUrl from '../characters/Mara/maraidle_transparent.webm';
import maraHappyWebmUrl from '../characters/Mara/marahappy_transparent.webm';
import maraTiredWebmUrl from '../characters/Mara/maratired_transparent.webm';
import maraIdleUrl from '../characters/Mara/maraidle_transparent.webp';
import maraHappyUrl from '../characters/Mara/marahappy_transparent.webp';
import maraCelebrateUrl from '../characters/Mara/marahappyclosed.webp';
import maraSeriousUrl from '../characters/Mara/maraserioushd.webp';
import maraAnnoyedUrl from '../characters/Mara/maraannoyedhd.webp';
import maraFiredUpUrl from '../characters/Mara/marafireduphd.webp';
import maraTiredUrl from '../characters/Mara/maratired_transparent.webp';
import maraSadUrl from '../characters/Mara/Marasadhd.webp';
import maraConfusedUrl from '../characters/Mara/maraconfusedhd.webp';
import maraSurprisedUrl from '../characters/Mara/marasurprisedhd.webp';
import sofiaIdleWebmUrl from '../characters/sofia/sofiaidle_transparent.webm';
import sofiaHappyWebmUrl from '../characters/sofia/sofiahappy_transparent.webm';
import sofiaAngryWebmUrl from '../characters/sofia/sofiaangry_transparent.webm';
import sofiaTiredWebmUrl from '../characters/sofia/sofiatired_transparent.webm';
import sofiaIdleUrl from '../characters/sofia/sofiaidlenobg.webp';
import sofiaHappyUrl from '../characters/sofia/sofiahappynobg.webp';
import sofiaCelebrateUrl from '../characters/sofia/sofiahappyclosed.webp';
import sofiaAngryUrl from '../characters/sofia/sofiaangrynobg.webp';
import sofiaTiredUrl from '../characters/sofia/sofiatirednobg.webp';
import sofiaConfusedUrl from '../characters/sofia/sofiaconfusedhd.webp';
import sofiaSurprisedUrl from '../characters/sofia/sofiasurprisedhd.webp';
import nastyaIdleWebmUrl from '../characters/Nastya/nastyaidle_transparent.webm';
import nastyaIdleUrl from '../characters/Nastya/nastyaidle.webp';
import nastyaHappyUrl from '../characters/Nastya/nastyahappy.webp';
import nastyaCelebrateUrl from '../characters/Nastya/nastyahappyclosed.webp';
import nastyaAngryUrl from '../characters/Nastya/nastyaangry.webp';
import nastyaSadUrl from '../characters/Nastya/nastyasad.webp';
import nastyaTiredUrl from '../characters/Nastya/nastyatired.webp';
import nastyaConfusedUrl from '../characters/Nastya/nastyaconfused.webp';
import nastyaSurprisedUrl from '../characters/Nastya/nastyasurprised.webp';
import ameliaIdleUrl from '../characters/Amelia/ameliaidlehd.webp';
import chloeBossUrl from '../characters/Bosses/chloe.webp';
import gretaBossUrl from '../characters/Bosses/greta.webp';
import letiziaBossUrl from '../characters/Bosses/letizia.webp';
import luciaBossUrl from '../characters/Bosses/lucia.webp';
import vittoriaBossUrl from '../characters/Bosses/vittoria.webp';
import chloeMobUrl from '../characters/Mobs/chloe_mob.webp';
import gretaMobUrl from '../characters/Mobs/greta_mob.webp';
import letiziaMobUrl from '../characters/Mobs/letizia_mob.webp';
import luciaMobUrl from '../characters/Mobs/lucia_mob.webp';
import student1MobUrl from '../characters/Mobs/Student1.webp';
import student2MobUrl from '../characters/Mobs/Student2.webp';
import vittoriaMobUrl from '../characters/Mobs/vittoria_mob.webp';
import sceneApartmentBg from '../assets/scenes/scene_apartment.jpg';
import sceneArenaTunnelBg from '../assets/scenes/scene_arena_tunnel.jpg';
import sceneBookstoreCafeBg from '../assets/scenes/scene_bookstore_cafe.jpg';
import sceneCoachOfficeBg from '../assets/scenes/scene_coach_office.jpg';
import sceneCourtyardBg from '../assets/scenes/scene_courtyard.jpg';
import sceneGymCourtBg from '../assets/scenes/scene_gym_court.jpg';
import sceneGymCourtNeglectedBg from '../assets/scenes/scene_gym_court_neglected.jpg';
import sceneGymCourtNeglectedLitBg from '../assets/scenes/scene_gym_court_neglected_lit.jpg';
import sceneGymEntranceNeglectedBg from '../assets/scenes/scene_gym_entrance_neglected.jpg';
import sceneLockerRoomBg from '../assets/scenes/scene_locker_room.jpg';
import sceneTransitDuskBg from '../assets/scenes/scene_transit_dusk.jpg';

const SOFIA_SPRITE_CONFIG = {
  defaultImage: sofiaIdleUrl,
  portraitImage: sofiaIdleUrl,
  heightClass: 'h-[182%]',
  stageHeightClass: 'h-[783px] sm:h-[892px] lg:h-[1019px]',
  expressions: {
    neutral: sofiaIdleUrl,
    happy: sofiaHappyUrl,
    celebrate: sofiaCelebrateUrl,
    serious: sofiaAngryUrl,
    fired_up: sofiaAngryUrl,
    tired: sofiaTiredUrl,
    sad: sofiaTiredUrl,
    confused: sofiaConfusedUrl,
    surprised: sofiaSurprisedUrl,
  },
  expressionWebms: {
    neutral: sofiaIdleWebmUrl,
    happy: sofiaHappyWebmUrl,
    serious: sofiaAngryWebmUrl,
    fired_up: sofiaAngryWebmUrl,
    tired: sofiaTiredWebmUrl,
    sad: sofiaTiredWebmUrl,
  },
};

const LIVE2D_VIDEO_ASSETS: Record<
  string,
  {
    webm?: string;
    defaultImage?: string;
    portraitImage?: string;
    heightClass?: string;
    stageHeightClass?: string;
    expressions?: Partial<Record<CharacterExpression, string>>;
    expressionWebms?: Partial<Record<CharacterExpression, string>>;
  }
> = {
  avatar_vance_fwd: {
    defaultImage: giovannaNeutralUrl,
    portraitImage: giovannaNeutralUrl,
    heightClass: 'h-[178%]',
    stageHeightClass: 'h-[765px] sm:h-[872px] lg:h-[997px]',
    expressions: {
      neutral: giovannaNeutralUrl,
      happy: giovanaHappyUrl,
      celebrate: giovanaCelebrateUrl,
      fired_up: giovanaFiredUpUrl,
      serious: giovanaMadUrl,
      sad: giovanaSadUrl,
      tired: giovanaTiredUrl,
      confused: giovanaConfusedUrl,
      surprised: giovanaSurprisedUrl,
    },
    expressionWebms: {
      neutral: giovannaWebmUrl,
      fired_up: giovanaFiredUpWebmUrl,
      serious: giovanaMadWebmUrl,
      sad: giovanaSadWebmUrl,
      tired: giovanaTiredWebmUrl,
    },
  },
  avatar_silva_fwd: {
    defaultImage: naraIdleUrl,
    portraitImage: naraIdleUrl,
    heightClass: 'h-[188%]',
    stageHeightClass: 'h-[808px] sm:h-[921px] lg:h-[1053px]',
    expressions: {
      neutral: naraIdleUrl,
      happy: naraHappyUrl,
      celebrate: naraCelebrateUrl,
      serious: naraAngryUrl,
      fired_up: naraAngryUrl,
      tired: naraTiredUrl,
      sad: naraSadUrl,
      confused: naraConfusedUrl,
      surprised: naraSurprisedUrl,
    },
    expressionWebms: {
      neutral: naraIdleWebmUrl,
      happy: naraHappyWebmUrl,
      serious: naraAngryWebmUrl,
      fired_up: naraAngryWebmUrl,
      tired: naraTiredWebmUrl,
    },
  },
  avatar_aoyama_def: {
    defaultImage: maraIdleUrl,
    portraitImage: maraIdleUrl,
    heightClass: 'h-[182%]',
    stageHeightClass: 'h-[783px] sm:h-[892px] lg:h-[1019px]',
    expressions: {
      neutral: maraIdleUrl,
      serious: maraSeriousUrl,
      annoyed: maraAnnoyedUrl,
      fired_up: maraFiredUpUrl,
      happy: maraHappyUrl,
      celebrate: maraCelebrateUrl,
      tired: maraTiredUrl,
      sad: maraSadUrl,
      confused: maraConfusedUrl,
      surprised: maraSurprisedUrl,
    },
    expressionWebms: {
      neutral: maraIdleWebmUrl,
      happy: maraHappyWebmUrl,
      tired: maraTiredWebmUrl,
    },
  },
  avatar_sofia_def: SOFIA_SPRITE_CONFIG,
  avatar_takahashi_def: SOFIA_SPRITE_CONFIG,
  avatar_lindqvist_gk: {
    defaultImage: nastyaIdleUrl,
    portraitImage: nastyaIdleUrl,
    heightClass: 'h-[182%]',
    stageHeightClass: 'h-[783px] sm:h-[892px] lg:h-[1019px]',
    expressions: {
      neutral: nastyaIdleUrl,
      serious: nastyaAngryUrl,
      fired_up: nastyaAngryUrl,
      happy: nastyaHappyUrl,
      celebrate: nastyaCelebrateUrl,
      sad: nastyaSadUrl,
      tired: nastyaTiredUrl,
      confused: nastyaConfusedUrl,
      surprised: nastyaSurprisedUrl,
    },
    expressionWebms: {
      neutral: nastyaIdleWebmUrl,
    },
  },
  avatar_amelia_advisor: {
    defaultImage: ameliaIdleUrl,
    portraitImage: ameliaIdleUrl,
    heightClass: 'h-[182%]',
    stageHeightClass: 'h-[783px] sm:h-[892px] lg:h-[1019px]',
    expressions: {
      neutral: ameliaIdleUrl,
      happy: ameliaIdleUrl,
      serious: ameliaIdleUrl,
      fired_up: ameliaIdleUrl,
      tired: ameliaIdleUrl,
      sad: ameliaIdleUrl,
      confused: ameliaIdleUrl,
      surprised: ameliaIdleUrl,
    },
  },
};

/**
 * Phase 3 art hook: When adding `.webp` / `.png` standing portraits under
 * `public/portraits/<avatarKey>/<expression>.webp`, register the avatarKey here
 * (or serve a manifest) so <CharacterStage /> switches seamlessly without 404s.
 */
const ENABLED_IMAGE_PORTRAIT_KEYS = new Set<string>();

/**
 * Art hook for the 5 rival boss managers and generic visiting student captains.
 * Set `imageUrl` once each sprite asset is ready to replace the silhouette placeholder.
 */
const RIVAL_STAGE_META: Record<
  string,
  {
    roleSubtitle: string;
    silhouetteVariant: 'ponytail' | 'bob';
    imageUrl?: string;
    label: string;
    offsetXClass?: string;
  }
> = {
  avatar_boss_lucia: {
    roleSubtitle: 'Instituto San Telmo Manager',
    silhouetteVariant: 'ponytail',
    imageUrl: luciaBossUrl,
    label: 'Lucia Pignolo',
    offsetXClass: 'translate-x-[10%]',
  },
  avatar_boss_letizia: {
    roleSubtitle: 'Atlético Estrela Manager',
    silhouetteVariant: 'ponytail',
    imageUrl: letiziaBossUrl,
    label: 'Letizia Fernandes',
  },
  avatar_boss_vittoria: {
    roleSubtitle: 'Accademia Bastione Manager',
    silhouetteVariant: 'bob',
    imageUrl: vittoriaBossUrl,
    label: 'Vittoria Benedetta',
  },
  avatar_boss_chloe: {
    roleSubtitle: 'Académie Clairmont Manager',
    silhouetteVariant: 'bob',
    imageUrl: chloeBossUrl,
    label: 'Chloé Moré',
  },
  avatar_boss_greta: {
    roleSubtitle: 'Kronstadt Manager',
    silhouetteVariant: 'ponytail',
    imageUrl: gretaBossUrl,
    label: 'Greta Fliek',
  },
  avatar_mob_lucia: {
    roleSubtitle: 'Visiting Team Captain',
    silhouetteVariant: 'bob',
    imageUrl: luciaMobUrl,
    label: 'Visiting Captain',
  },
  avatar_mob_letizia: {
    roleSubtitle: 'Visiting Team Captain',
    silhouetteVariant: 'ponytail',
    imageUrl: letiziaMobUrl,
    label: 'Visiting Captain',
  },
  avatar_mob_vittoria: {
    roleSubtitle: 'Visiting Team Captain',
    silhouetteVariant: 'bob',
    imageUrl: vittoriaMobUrl,
    label: 'Visiting Captain',
  },
  avatar_mob_chloe: {
    roleSubtitle: 'Visiting Team Captain',
    silhouetteVariant: 'bob',
    imageUrl: chloeMobUrl,
    label: 'Visiting Captain',
  },
  avatar_mob_greta: {
    roleSubtitle: 'Visiting Team Captain',
    silhouetteVariant: 'bob',
    imageUrl: gretaMobUrl,
    label: 'Visiting Captain',
  },
  avatar_mob_student: {
    roleSubtitle: 'Academy Schoolmate',
    silhouetteVariant: 'bob',
    imageUrl: student1MobUrl,
    label: 'Schoolmate A',
  },
  avatar_mob_student_1: {
    roleSubtitle: 'Academy Schoolmate',
    silhouetteVariant: 'bob',
    imageUrl: student1MobUrl,
    label: 'Schoolmate A',
  },
  avatar_mob_student_2: {
    roleSubtitle: 'Academy Schoolmate',
    silhouetteVariant: 'ponytail',
    imageUrl: student2MobUrl,
    label: 'Schoolmate B',
  },
  avatar_coach_generic: {
    roleSubtitle: 'Visiting Manager',
    silhouetteVariant: 'ponytail',
    label: 'Visiting Manager',
  },
};

export function hasCustomCharacterSprite(avatarKey: string): boolean {
  return Boolean(
    LIVE2D_VIDEO_ASSETS[avatarKey] || ENABLED_IMAGE_PORTRAIT_KEYS.has(avatarKey)
  );
}

function resolveExpressionImage(
  asset: (typeof LIVE2D_VIDEO_ASSETS)[string],
  expression: CharacterExpression
): string | undefined {
  return (
    asset.expressions?.[expression] ??
    (expression === 'annoyed' ? asset.expressions?.serious : undefined) ??
    asset.defaultImage ??
    asset.portraitImage
  );
}

export function getCharacterMedia(
  avatarKey: string,
  expression: CharacterExpression = 'neutral'
): {
  imageSrc?: string;
  staticImageSrc?: string;
  webm?: string;
  heightClass: string;
} | null {
  const asset = LIVE2D_VIDEO_ASSETS[avatarKey];
  if (!asset) return null;
  const staticImageSrc = resolveExpressionImage(asset, expression);
  const webm = asset.expressionWebms?.[expression] ?? asset.webm;
  return {
    imageSrc: webm ? undefined : staticImageSrc,
    staticImageSrc,
    webm,
    heightClass: asset.heightClass ?? 'h-[178%]',
  };
}

export function getPortraitAssetUrl(
  avatarKey: string,
  expression: CharacterExpression
): string {
  return `/portraits/${avatarKey}/${expression}.webp`;
}

interface CharacterPalette {
  kitMain: string;
  kitTrim: string;
  hair: string;
  skin: string;
  auraGlow: string;
}

const PLAYER_VISUAL_PALETTES: Record<string, CharacterPalette> = {
  avatar_vance_fwd: {
    kitMain: '#e11d48',
    kitTrim: '#fbbf24',
    hair: '#1e293b',
    skin: '#f5d0b5',
    auraGlow: 'from-rose-500/20 via-[#241b35] to-[#161321]',
  },
  avatar_silva_fwd: {
    kitMain: '#059669',
    kitTrim: '#6ee7b7',
    hair: '#292524',
    skin: '#e8b994',
    auraGlow: 'from-emerald-500/20 via-[#221c35] to-[#161321]',
  },
  avatar_sofia_def: {
    kitMain: '#be123c',
    kitTrim: '#6ee7b7',
    hair: '#111827',
    skin: '#f8e7e4',
    auraGlow: 'from-emerald-500/18 via-[#26192c] to-[#161321]',
  },
  avatar_takahashi_def: {
    kitMain: '#be123c',
    kitTrim: '#6ee7b7',
    hair: '#111827',
    skin: '#f8e7e4',
    auraGlow: 'from-emerald-500/18 via-[#26192c] to-[#161321]',
  },
  avatar_aoyama_def: {
    kitMain: '#4f46e5',
    kitTrim: '#38bdf8',
    hair: '#1e1b4b',
    skin: '#f5d3bc',
    auraGlow: 'from-violet-500/22 via-[#241c38] to-[#161321]',
  },
  avatar_lindqvist_gk: {
    kitMain: '#d97706',
    kitTrim: '#fef08a',
    hair: '#d4a359',
    skin: '#fae0cb',
    auraGlow: 'from-amber-500/20 via-[#251d32] to-[#161321]',
  },
};

function StylizedCharacterStandee({
  player,
  expression,
}: {
  player: Player;
  expression: CharacterExpression;
}) {
  const palette = PLAYER_VISUAL_PALETTES[player.avatarKey] ?? {
    kitMain: '#10b981',
    kitTrim: '#a7f3d0',
    hair: '#1e293b',
    skin: '#f4cfb6',
    auraGlow: 'from-emerald-500/25 via-slate-900 to-slate-950',
  };
  const isGK = normalizePosition(player.position) === 'GK';
  const shirtNum = player.shirtNumber ?? '?';

  const hairPath =
    player.avatarKey === 'avatar_aoyama_def'
      ? 'M68 62 C68 30, 132 28, 134 62 L140 54 L132 76 L126 52 L114 48 L104 60 L96 47 L84 58 L74 49 L64 72 Z'
      : player.avatarKey === 'avatar_lindqvist_gk'
        ? 'M69 66 C66 28, 134 28, 132 66 L126 52 L114 57 L102 45 L88 55 L74 50 Z'
        : player.avatarKey === 'avatar_silva_fwd'
          ? 'M70 64 C68 29, 132 30, 131 64 C122 50, 106 45, 92 49 C80 52, 75 56, 70 64 Z'
          : 'M68 65 C68 27, 132 27, 132 65 L127 51 L115 56 L104 44 L92 55 L80 48 L72 56 Z';

  return (
    <svg
      viewBox="0 0 200 245"
      className="w-full h-full max-h-[255px] drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)] select-none"
      role="img"
      aria-label={`${player.name} (${expression})`}
    >
      <defs>
        <linearGradient id={`jersey_${player.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.kitMain} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Expression Aura Accent */}
      {expression === 'fired_up' && (
        <ellipse
          cx="100"
          cy="142"
          rx="74"
          ry="84"
          fill="#f59e0b"
          opacity="0.14"
        />
      )}
      {expression === 'happy' && (
        <g fill="#fde68a" opacity="0.85">
          <path d="M156 48 L159 55 L166 58 L159 61 L156 68 L153 61 L146 58 L153 55 Z" />
          <path d="M40 74 L42 79 L47 81 L42 83 L40 88 L38 83 L33 81 L38 79 Z" />
        </g>
      )}
      {expression === 'tired' && (
        <path
          d="M138 66 C142 74, 145 81, 141 85 C137 88, 133 84, 135 76 Z"
          fill="#38bdf8"
          opacity="0.88"
        />
      )}

      {/* Shoulders & Torso Jersey */}
      <path
        d="M44 245 L50 158 C52 135, 68 124, 86 122 L114 122 C132 124, 148 135, 150 158 L156 245 Z"
        fill={`url(#jersey_${player.id})`}
        stroke={palette.kitTrim}
        strokeWidth="2.5"
      />
      {/* Collar & Shoulder Stripe */}
      <path
        d="M78 123 L100 140 L122 123"
        fill="none"
        stroke={palette.kitTrim}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M55 150 L72 132" stroke={palette.kitTrim} strokeWidth="3.5" />
      <path d="M145 150 L128 132" stroke={palette.kitTrim} strokeWidth="3.5" />

      {/* Captain Armband */}
      {player.isCaptain && (
        <g transform="translate(46, 174)">
          <rect
            x="0"
            y="0"
            width="17"
            height="14"
            rx="3"
            fill="#fbbf24"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <text
            x="8.5"
            y="10.5"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="900"
            fill="#0f172a"
            fontFamily="monospace"
          >
            C
          </text>
        </g>
      )}

      {/* Keeper Gloves Trim */}
      {isGK && (
        <g>
          <rect
            x="38"
            y="206"
            width="18"
            height="28"
            rx="7"
            fill="#fef08a"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <rect
            x="144"
            y="206"
            width="18"
            height="28"
            rx="7"
            fill="#fef08a"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </g>
      )}

      {/* Shirt Number */}
      <text
        x="100"
        y="194"
        textAnchor="middle"
        fontSize="36"
        fontWeight="900"
        fontFamily="monospace"
        fill="#ffffff"
        opacity="0.92"
      >
        {shirtNum}
      </text>

      {/* Neck & Head */}
      <rect x="89" y="102" width="22" height="24" rx="8" fill={palette.skin} />
      <ellipse cx="100" cy="76" rx="30" ry="33" fill={palette.skin} />

      {/* Hair */}
      <path d={hairPath} fill={palette.hair} />

      {/* Eyes & Brows by Expression */}
      {expression === 'happy' ? (
        <>
          <path
            d="M81 74 Q87 67 93 74"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M107 74 Q113 67 119 74"
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : expression === 'tired' ? (
        <>
          <line
            x1="81"
            y1="74"
            x2="92"
            y2="76"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="108"
            y1="76"
            x2="119"
            y2="74"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M80 68 L92 65"
            stroke={palette.hair}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M108 65 L120 68"
            stroke={palette.hair}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <ellipse cx="87" cy="75" rx="4.2" ry="5" fill="#0f172a" />
          <ellipse cx="113" cy="75" rx="4.2" ry="5" fill="#0f172a" />
          <circle cx="88.5" cy="73.2" r="1.4" fill="#ffffff" />
          <circle cx="114.5" cy="73.2" r="1.4" fill="#ffffff" />
          {expression === 'fired_up' || expression === 'serious' ? (
            <>
              <path
                d="M80 65 L93 69"
                stroke={palette.hair}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M120 65 L107 69"
                stroke={palette.hair}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M81 66 Q87 63 93 66"
                fill="none"
                stroke={palette.hair}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M107 66 Q113 63 119 66"
                fill="none"
                stroke={palette.hair}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}
        </>
      )}

      {/* Mouth by Expression */}
      {expression === 'happy' ? (
        <path
          d="M91 90 Q100 99 109 90"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : expression === 'fired_up' ? (
        <path
          d="M92 91 Q100 97 109 89"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : expression === 'tired' ? (
        <path
          d="M93 94 Q100 89 107 94"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : (
        <line
          x1="93"
          y1="92"
          x2="107"
          y2="92"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export interface TrainingReactionState {
  outcome: 'recovery' | 'breakthrough' | 'success' | 'slump';
  key: number;
}

export interface CharacterStageProps {
  players: Player[];
  featuredPlayerId: string;
  onSelectFeaturedPlayer: (playerId: string) => void;
  dialogueContext: DialogueContextSnapshot;
  storyOverride?: StoryCharacterFocus | null;
  trainingReaction?: TrainingReactionState | null;
  goalCelebration?: { playerId: string; key: number } | null;
  goalConceded?: { playerId: string; key: number } | null;
  gkSaveReaction?: { playerId: string; key: number } | null;
  rivalSkipReaction?: {
    playerId: string;
    trigger: 'rival_skip' | 'rival_ignored' | 'open_net_ignored' | 'duo_pass';
    key: number;
  } | null;
  shotMissReaction?: { playerId: string; key: number } | null;
  dribbleWinReaction?: { playerId: string; key: number } | null;
  tackleWinReaction?: { playerId: string; key: number } | null;
  pauseLiveVideo?: boolean;
  hideCharacter?: boolean;
  suppressDialogueBlip?: boolean;
  /** Full-bleed edge-to-edge portrait stage (Uma Musume style) with zero card frame. */
  portraitFrameless?: boolean;
  /** Hide the stage's built-in dialogue box when an external overlay (e.g., Story VN box or Match Prep) occupies the bottom. */
  hideBuiltInDialogueCard?: boolean;
  /** Bottom offset class for the floating portrait speech bubble (default: bottom-[168px]). */
  dialogueBottomClass?: string;
}

const SCENE_BACKDROP_RULES: Array<{
  keywords: string[];
  src: string;
  alt: string;
}> = [
    {
      keywords: ['apartment'],
      src: sceneApartmentBg,
      alt: 'Quiet apartment studio room',
    },
    {
      keywords: ['bookstore', 'café', 'cafe'],
      src: sceneBookstoreCafeBg,
      alt: 'Warm second-floor bookstore café corner',
    },
    {
      keywords: ['arena tunnel', 'court entrance', 'pre-kickoff', 'tunnel'],
      src: sceneArenaTunnelBg,
      alt: 'Spotlight-lit arena tunnel leading onto the pitch',
    },
    {
      keywords: ['locker room', 'hallway'],
      src: sceneLockerRoomBg,
      alt: 'Sports club locker room and corridor',
    },
    {
      keywords: ['coach’s office', "coach's office", 'video room'],
      src: sceneCoachOfficeBg,
      alt: "Coach's tactical office and film review desk",
    },
    {
      keywords: ['gymnasium • entrance', 'gymnasium • doorway'],
      src: sceneGymEntranceNeglectedBg,
      alt: 'Neglected Northstar gymnasium entrance with peeling paint and empty trophy case',
    },
    {
      keywords: ['courtyard'],
      src: sceneCourtyardBg,
      alt: 'Northstar school courtyard at midday',
    },
    {
      keywords: [
        'train',
        'fast-food',
        'district',
        'avenue',
        'bakery',
        'arcade',
        'crosswalk',
        'street',
        'academy gate',
        '→',
      ],
      src: sceneTransitDuskBg,
      alt: 'City street corner and dusk transit avenue',
    },
  ];

const RESTORED_GYM_START_WEEK = 7;

export function isGymRestored(
  week: number,
  chapterLabel?: string | null
): boolean {
  if (chapterLabel) {
    const upper = chapterLabel.toUpperCase();
    if (
      upper.includes('PROLOGUE') ||
      upper.includes('CHAPTER 1') ||
      upper.includes('CHAPTER 2') ||
      upper.includes('MID-SEASON CUT')
    ) {
      return false;
    }
    const weekMatch = upper.match(/WEEK\s+(\d+)/);
    if (weekMatch) {
      return Number(weekMatch[1]) >= RESTORED_GYM_START_WEEK;
    }
    if (
      upper.includes('CHAPTER 3') ||
      upper.includes('CHAPTER 4') ||
      upper.includes('EPILOGUE')
    ) {
      return true;
    }
  }
  return week >= RESTORED_GYM_START_WEEK;
}

function shouldUseDimNeglectedGym(
  chapterLabel?: string | null,
  location?: string | null
): boolean {
  const upperChapter = (chapterLabel ?? '').toUpperCase();
  const lowerLoc = (location ?? '').toLowerCase();
  return (
    upperChapter.includes('PROLOGUE') ||
    upperChapter.includes('MID-SEASON CUT') ||
    lowerLoc.includes('darkened') ||
    lowerLoc.includes('night') ||
    lowerLoc.includes('after-hours')
  );
}

function getCourtStageBackdrop(
  week = 1,
  chapterLabel?: string | null,
  location?: string | null
): {
  src: string;
  alt: string;
  haloOpacityClass: string;
} {
  if (isGymRestored(week, chapterLabel)) {
    return {
      src: sceneGymCourtBg,
      alt: 'Northstar indoor futsal court',
      haloOpacityClass: 'opacity-60',
    };
  }
  if (shouldUseDimNeglectedGym(chapterLabel, location)) {
    return {
      src: sceneGymCourtNeglectedBg,
      alt: 'Dimly lit neglected Northstar indoor futsal court with peeling floorboards',
      haloOpacityClass: 'opacity-20',
    };
  }
  return {
    src: sceneGymCourtNeglectedLitBg,
    alt: 'Neglected Northstar indoor futsal court with overhead lights on and peeling floorboards',
    haloOpacityClass: 'opacity-35',
  };
}

function CourtStageBackdrop({ week }: { week: number }) {
  const backdrop = getCourtStageBackdrop(week);
  return (
    <>
      <img
        src={backdrop.src}
        alt={backdrop.alt}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14110f]/38 via-[#14110f]/20 to-[#0c120f]/72"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 stage-warm-halo ${backdrop.haloOpacityClass}`}
      />
    </>
  );
}

function resolveStorySceneVisual(
  location: string,
  week = 1,
  chapterLabel?: string | null
): {
  src: string;
  alt: string;
  moodTintClass: string;
} {
  const courtBackdrop = getCourtStageBackdrop(week, chapterLabel, location);
  const lower = location.toLowerCase();
  const matched = SCENE_BACKDROP_RULES.find((rule) =>
    rule.keywords.some((kw) => lower.includes(kw))
  ) ?? {
    src: courtBackdrop.src,
    alt: courtBackdrop.alt,
  };

  let moodTintClass = 'bg-[#1e1b18]/15';
  if (lower.includes('late night') || lower.includes('night')) {
    moodTintClass =
      'bg-gradient-to-b from-[#0f172a]/55 via-[#1e1b18]/35 to-[#0c120f]/75';
  } else if (lower.includes('dusk') || lower.includes('evening')) {
    moodTintClass =
      'bg-gradient-to-b from-[#431407]/25 via-transparent to-[#0c120f]/70';
  } else if (lower.includes('6:00 am') || lower.includes('morning')) {
    moodTintClass =
      'bg-gradient-to-b from-[#fef3c7]/10 via-transparent to-[#0c120f]/65';
  } else {
    moodTintClass =
      'bg-gradient-to-b from-black/20 via-transparent to-[#0c120f]/70';
  }

  return {
    src: matched.src,
    alt: matched.alt,
    moodTintClass,
  };
}

/**
 * Clean anime NPC silhouette reserved for non-squad supporting characters
 * (e.g. classmates in Mara's route) who do not have bespoke sprite art.
 */
function NpcStageSilhouette({ variant }: { variant: 'ponytail' | 'bob' }) {
  return (
    <svg
      viewBox="0 0 240 340"
      className="w-60 sm:w-64 h-80 sm:h-[360px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`npcSil_${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26221e" />
          <stop offset="65%" stopColor="#161412" />
          <stop offset="100%" stopColor="#0c0b0a" />
        </linearGradient>
      </defs>
      {variant === 'ponytail' ? (
        <g
          fill={`url(#npcSil_${variant})`}
          stroke="#fde68a"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        >
          {/* Side ponytail + head */}
          <path d="M148 56 C174 52, 186 78, 178 118 C170 144, 154 152, 144 134 C154 116, 152 84, 142 74 Z" />
          <path d="M84 114 C80 78, 92 48, 120 46 C148 48, 160 76, 156 114 C150 132, 136 144, 120 144 C104 144, 90 132, 84 114 Z" />
          {/* Neck & Academy Blazer Shoulders */}
          <path d="M107 140 L105 162 C82 167, 56 184, 48 222 L38 338 L202 338 L192 222 C184 184, 158 167, 135 162 L133 140 Z" />
        </g>
      ) : (
        <g
          fill={`url(#npcSil_${variant})`}
          stroke="#fde68a"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        >
          {/* Medium layered bob + head */}
          <path d="M78 134 C72 86, 86 46, 120 44 C154 46, 168 86, 162 134 C154 148, 142 152, 136 144 C132 146, 108 146, 104 144 C98 152, 86 148, 78 134 Z" />
          {/* Neck & Blazer Torso */}
          <path d="M107 142 L105 163 C80 168, 55 186, 46 226 L36 338 L204 338 L194 226 C185 186, 160 168, 135 163 L133 142 Z" />
        </g>
      )}
    </svg>
  );
}

const PREDECODED_IMAGE_CACHE = new Map<string, HTMLImageElement>();

const StageDialogueText = memo(function StageDialogueText({
  fullText,
  lineKey,
  revealSeq,
  canPlayBlip,
  isTypingRef,
  className,
  cursorClassName,
}: {
  fullText: string;
  lineKey: string;
  revealSeq: number;
  canPlayBlip: boolean;
  isTypingRef: { current: boolean };
  className: string;
  cursorClassName: string;
}) {
  const { settings } = useGameSettings();
  const typewriter = getTypewriterConfig(settings.textSpeed);
  const initialCount = typewriter.instant ? fullText.length : 0;

  const [typingState, setTypingState] = useState<{
    lineKey: string;
    seenRevealSeq: number;
    count: number;
  }>({
    lineKey,
    seenRevealSeq: revealSeq,
    count: initialCount,
  });

  const typedCount =
    typingState.lineKey !== lineKey
      ? initialCount
      : typingState.seenRevealSeq !== revealSeq
        ? fullText.length
        : typingState.count;
  const isTyping = !typewriter.instant && typedCount < fullText.length;

  isTypingRef.current = isTyping;

  useEffect(() => {
    return () => {
      isTypingRef.current = false;
    };
  }, [isTypingRef]);

  useEffect(() => {
    if (!fullText || !isTyping) return;
    const timer = window.setTimeout(() => {
      if (canPlayBlip) {
        audioEngine.playSfx('dialogue_blip');
      }
      setTypingState((prev) => {
        const base =
          prev.lineKey !== lineKey
            ? initialCount
            : prev.seenRevealSeq !== revealSeq
              ? fullText.length
              : prev.count;
        return {
          lineKey,
          seenRevealSeq: revealSeq,
          count: Math.min(fullText.length, base + typewriter.chunkSize),
        };
      });
    }, typewriter.intervalMs);
    return () => window.clearTimeout(timer);
  }, [
    canPlayBlip,
    fullText,
    initialCount,
    isTyping,
    lineKey,
    revealSeq,
    typedCount,
    typewriter.chunkSize,
    typewriter.intervalMs,
  ]);

  const visibleText = typewriter.instant
    ? fullText
    : fullText.slice(0, typedCount);

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {fullText}
      </span>
      <p aria-hidden="true" className={className}>
        “{visibleText}”
        {isTyping && <span className={cursorClassName} />}
      </p>
    </>
  );
});

/**
 * Uma Musume-inspired Standing Character Menu Stage:
 * Renders the featured squad member waist-up with reactive expression,
 * typewriter dialogue bubble, tap interaction, and speaker switcher.
 */
export const CharacterStage = memo(function CharacterStage({
  players,
  featuredPlayerId,
  onSelectFeaturedPlayer,
  dialogueContext,
  storyOverride = null,
  trainingReaction = null,
  goalCelebration = null,
  goalConceded = null,
  gkSaveReaction = null,
  rivalSkipReaction = null,
  shotMissReaction = null,
  dribbleWinReaction = null,
  tackleWinReaction = null,
  pauseLiveVideo = false,
  hideCharacter = false,
  suppressDialogueBlip = false,
  portraitFrameless = false,
  hideBuiltInDialogueCard = false,
  dialogueBottomClass = 'bottom-[168px]',
}: CharacterStageProps) {
  const displayPlayers = useMemo(() => {
    const withSprites = players.filter((p) =>
      hasCustomCharacterSprite(p.avatarKey)
    );
    return withSprites.length > 0 ? withSprites : players;
  }, [players]);

  const storySpeaker = storyOverride?.avatarKey
    ? players.find((p) => p.avatarKey === storyOverride.avatarKey)
    : undefined;
  const speaker =
    storySpeaker ??
    displayPlayers.find((p) => p.id === featuredPlayerId) ??
    displayPlayers.find((p) => p.isCaptain) ??
    displayPlayers[0];

  const [currentDialogue, setCurrentDialogue] =
    useState<PickedCharacterDialogue | null>(null);
  const [dialogueSeq, setDialogueSeq] = useState(0);
  const [revealSeq, setRevealSeq] = useState(0);
  const stageTypingRef = useRef(false);
  const [tapAnimating, setTapAnimating] = useState(false);
  const [showAmeliaDebrief, setShowAmeliaDebrief] = useState(false);
  const lastLineIdRef = useRef<string | null>(null);

  const postMatchAvailable = Boolean(
    !storyOverride &&
    dialogueContext.hasPlayedMatchThisWeek &&
    dialogueContext.latestMatch
  );
  const latestMatchId = dialogueContext.latestMatch?.id ?? null;

  useEffect(() => {
    if (postMatchAvailable && latestMatchId) {
      setShowAmeliaDebrief(true);
      setDialogueSeq((s) => s + 1);
    } else {
      setShowAmeliaDebrief(false);
    }
  }, [latestMatchId, postMatchAvailable]);

  const isPostMatchAmelia = postMatchAvailable && showAmeliaDebrief;

  const { settings } = useGameSettings();
  const language = settings.language;
  const { isPhonePortrait } = useViewportMode();
  const isCompactPhone = isPhonePortrait && !portraitFrameless;
  const phoneSpriteHeightClass = isCompactPhone ? 'h-[420px]' : '';
  const phoneViewportBoxClass = isCompactPhone
    ? 'h-[235px] shrink-0 overflow-hidden'
    : '';

  const ameliaBriefText = useMemo(() => {
    if (!postMatchAvailable || !dialogueContext.latestMatch) return '';
    return buildAmeliaPostMatchComment(
      dialogueContext.latestMatch,
      dialogueContext.fixture,
      language
    );
  }, [dialogueContext.fixture, dialogueContext.latestMatch, language, postMatchAvailable]);

  const contextKey = useMemo(
    () =>
      [
        language,
        speaker?.id ?? 'none',
        dialogueContext.week,
        dialogueContext.hasRunCampThisWeek,
        dialogueContext.hasPlayedMatchThisWeek,
        Boolean(dialogueContext.isMatchLive),
        dialogueContext.lastCampOutcome ?? 'none',
        dialogueContext.latestMatch?.id ?? 'none',
        (dialogueContext.completedCampsThisWeek ?? []).join(','),
        dialogueContext.weeklySpotlights.map((s) => `${s.campId}:${s.kind}`).join(','),
      ].join('|'),
    [language, speaker?.id, dialogueContext]
  );

  // Pick a fresh contextual line whenever speaker or weekly stage shifts
  useEffect(() => {
    if (!speaker) return;
    if (goalCelebration && speaker.id === goalCelebration.playerId) return;
    if (goalConceded && speaker.id === goalConceded.playerId) return;
    if (gkSaveReaction && speaker.id === gkSaveReaction.playerId) return;
    if (rivalSkipReaction && speaker.id === rivalSkipReaction.playerId) return;
    if (shotMissReaction && speaker.id === shotMissReaction.playerId) return;
    if (dribbleWinReaction && speaker.id === dribbleWinReaction.playerId) return;
    if (tackleWinReaction && speaker.id === tackleWinReaction.playerId) return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextKey]);

  // Show a goal-scored celebration line for outfield scorers (excluding GK Nastya)
  useEffect(() => {
    if (
      !goalCelebration ||
      !speaker ||
      speaker.id !== goalCelebration.playerId ||
      speaker.position === 'GK' ||
      speaker.avatarKey === 'avatar_lindqvist_gk'
    ) {
      return;
    }
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'goal_scored',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalCelebration?.key, speaker?.id]);

  // Show an immediate cryptic conceded-goal line when Northstar concedes
  useEffect(() => {
    if (!goalConceded || !speaker || speaker.id !== goalConceded.playerId) return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'opp_goal',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goalConceded?.key, speaker?.id]);

  // Show an immediate cryptic save/parry line when our keeper makes a stop
  useEffect(() => {
    if (!gkSaveReaction || !speaker || speaker.id !== gkSaveReaction.playerId)
      return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'gk_save',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gkSaveReaction?.key, speaker?.id]);

  // Show an immediate tension line when Mara or Giovanna refuses to pass to her rival
  useEffect(() => {
    if (
      !rivalSkipReaction ||
      !speaker ||
      speaker.id !== rivalSkipReaction.playerId
    )
      return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: rivalSkipReaction.trigger,
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rivalSkipReaction?.key, speaker?.id]);

  // Show an immediate reaction line when a home attacker's shot misses or is stopped
  useEffect(() => {
    if (
      !shotMissReaction ||
      !speaker ||
      speaker.id !== shotMissReaction.playerId
    )
      return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'shot_miss',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shotMissReaction?.key, speaker?.id]);

  // Show an immediate reaction line when a home player beats her marker 1v1
  useEffect(() => {
    if (
      !dribbleWinReaction ||
      !speaker ||
      speaker.id !== dribbleWinReaction.playerId
    )
      return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'dribble_win',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dribbleWinReaction?.key, speaker?.id]);

  // Show an immediate reaction line when a home player wins a defensive tackle
  useEffect(() => {
    if (
      !tackleWinReaction ||
      !speaker ||
      speaker.id !== tackleWinReaction.playerId
    )
      return;
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'auto',
      triggerOverride: 'tackle_win',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tackleWinReaction?.key, speaker?.id]);
  const fullText = isPostMatchAmelia
    ? ameliaBriefText
    : currentDialogue?.text ?? '';
  const canPlayStageBlip = !storyOverride && !hideCharacter && !suppressDialogueBlip;

  // Warm browser cache & pre-decode RGBA bitmaps during idle time (squad sprites first, then scenes)
  useEffect(() => {
    if (pauseLiveVideo || typeof Image === 'undefined') return;
    const urls = new Set<string>();
    const activeAvatarKey = storySpeaker?.avatarKey ?? speaker?.avatarKey;
    const asset = activeAvatarKey ? LIVE2D_VIDEO_ASSETS[activeAvatarKey] : undefined;
    if (asset?.expressions) {
      for (const u of Object.values(asset.expressions)) {
        if (u) urls.add(u);
      }
    }
    for (const entry of Object.values(LIVE2D_VIDEO_ASSETS)) {
      const idleUrl = entry.expressions?.neutral ?? entry.defaultImage;
      if (idleUrl) urls.add(idleUrl);
    }
    for (const sceneUrl of [
      sceneGymCourtBg,
      sceneGymCourtNeglectedBg,
      sceneGymCourtNeglectedLitBg,
      sceneLockerRoomBg,
      sceneCoachOfficeBg,
      sceneCourtyardBg,
      sceneArenaTunnelBg,
    ]) {
      urls.add(sceneUrl);
    }
    const queue = Array.from(urls).filter((u) => !PREDECODED_IMAGE_CACHE.has(u));
    if (queue.length === 0) return;
    let cancelled = false;
    let idx = 0;
    const loadNext = () => {
      if (cancelled || idx >= queue.length) return;
      const src = queue[idx++]!;
      const img = new Image();
      img.decoding = 'async';
      PREDECODED_IMAGE_CACHE.set(src, img);
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => { }).finally(loadNext);
      } else {
        img.onload = loadNext;
        img.onerror = loadNext;
      }
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(loadNext, { timeout: 2500 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = window.setTimeout(loadNext, 2200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pauseLiveVideo, speaker?.avatarKey, storySpeaker?.avatarKey]);

  if (storyOverride && !storySpeaker) {
    const sceneSpeakerStyle = getSpeakerBadgeStyle(
      storyOverride.speakerName,
      storyOverride.avatarKey
    );
    const speakerLower = storyOverride.speakerName.toLowerCase();
    const isCoachOrNarrator =
      speakerLower.includes('narrator') || speakerLower === 'coach';
    const isAmelia =
      storyOverride.avatarKey === 'avatar_amelia_advisor' ||
      speakerLower.includes('amelia');
    const isElena =
      storyOverride.avatarKey === 'avatar_elena_mob' ||
      speakerLower.includes('elena');
    const rivalMeta = storyOverride.avatarKey
      ? RIVAL_STAGE_META[storyOverride.avatarKey]
      : undefined;
    const isSupportingNpc =
      !isAmelia && !isElena && (!isCoachOrNarrator || Boolean(rivalMeta));
    const npcVariant =
      rivalMeta?.silhouetteVariant ?? (speakerLower.includes('b') ? 'bob' : 'ponytail');
    const roleSubtitle = isCoachOrNarrator
      ? tr(
        settings.language,
        'Matchday & Off-Court Narration',
        'Narración de partido y vestuario',
        '試合日・オフコートのナレーション'
      )
      : rivalMeta
        ? rivalMeta.roleSubtitle
        : isAmelia
          ? tr(settings.language, 'Northstar Club Advisor', 'Asesora del club Northstar', 'ノーススター・クラブ顧問')
          : isElena
            ? tr(settings.language, 'Academy Prospect', 'Promesa de academia', 'アカデミー有望株')
            : tr(settings.language, 'Supporting NPC', 'Personaje secundario', 'サブキャラクター');
    const sceneVisual = resolveStorySceneVisual(
      storyOverride.rawLocation ?? storyOverride.location,
      dialogueContext.week,
      storyOverride.rawChapterLabel ?? storyOverride.chapterLabel
    );

    if (portraitFrameless) {
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#14110f]">
          <img
            src={sceneVisual.src}
            alt={sceneVisual.alt}
            className="absolute inset-0 w-full h-full object-cover select-none"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${sceneVisual.moodTintClass}`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0c120f]/24"
          />
          <span className="font-mono absolute z-10 left-3 top-2.5 px-2 py-0.5 rounded-full bg-[#161e29]/80 border border-[#fde68a]/40 text-[10px] font-bold text-[#f4efe6] uppercase">
            {storyOverride.location}
          </span>
          {isSupportingNpc && (
            rivalMeta?.imageUrl ? (
              <div className="absolute inset-x-0 top-[64px] bottom-0 overflow-hidden pointer-events-none flex items-start justify-center">
                <img
                  key={storyOverride.avatarKey}
                  src={rivalMeta.imageUrl}
                  alt={rivalMeta.label}
                  decoding="async"
                  className={`h-[116dvh] min-h-[780px] w-auto max-w-none shrink-0 object-contain object-top pointer-events-none ${rivalMeta.offsetXClass ?? ''} ${storyOverride.avatarKey?.startsWith('avatar_boss_')
                    ? 'animate-sprite-fade-in'
                    : ''
                    }`}
                />
              </div>
            ) : (
              <div className="absolute inset-x-0 top-14 bottom-0 flex items-start justify-center pointer-events-none">
                <NpcStageSilhouette variant={npcVariant} />
              </div>
            )
          )}
          {(isAmelia || isElena) && (
            <div className="absolute inset-x-0 top-[64px] bottom-0 overflow-hidden pointer-events-none flex items-start justify-center">
              <img
                src={isElena ? chloeMobUrl : ameliaIdleUrl}
                alt={isElena ? 'Elena' : 'Amelia'}
                decoding="async"
                className="h-[116dvh] min-h-[780px] w-auto max-w-none shrink-0 object-contain object-top pointer-events-none"
              />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] z-10 bg-gradient-to-t from-[#14110f]/95 via-[#14110f]/45 to-transparent"
          />
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden rounded border-2 border-[#0c120f] bg-[#1e1b18] flex flex-col justify-between h-full ${isCompactPhone ? '' : 'min-h-[520px] lg:min-h-0'
          } shadow-[4px_4px_0_#0c120f]`}
      >
        {/* Manila Header Tab */}
        <div className="relative z-20 flex items-center justify-end gap-2 px-3.5 py-2 bg-[#e6decb] border-b-2 border-[#161e29] text-[#161e29]">
          <span className="font-mono text-[10px] font-bold uppercase text-[#475569]">
            {roleSubtitle}
          </span>
        </div>

        {/* Scene Art Canvas (Atmospheric Background + Optional NPC Silhouette / Amelia Placeholder) */}
        <div
          className={`relative ${isCompactPhone
            ? phoneViewportBoxClass
            : 'flex-1 min-h-[320px] sm:min-h-[360px] lg:min-h-0 overflow-hidden'
            } flex items-end justify-center`}
        >
          <img
            src={sceneVisual.src}
            alt={sceneVisual.alt}
            className="absolute inset-0 w-full h-full object-cover select-none"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${sceneVisual.moodTintClass}`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0c120f]/28"
          />

          {isSupportingNpc && (
            <>
              <span className="font-mono absolute z-10 left-3.5 top-2.5 px-2 py-0.5 rounded-sm bg-[#1e1b18]/90 border border-[#695f56] text-[10px] font-semibold text-[#d8cfc4] uppercase">
                {storyOverride.location}
              </span>
              {rivalMeta?.imageUrl ? (
                <div className="absolute inset-x-0 top-1 bottom-0 overflow-hidden pointer-events-none flex items-start justify-center">
                  <img
                    key={storyOverride.avatarKey}
                    src={rivalMeta.imageUrl}
                    alt={rivalMeta.label}
                    decoding="async"
                    className={`${isCompactPhone
                      ? `${phoneSpriteHeightClass} ${storyOverride.avatarKey?.startsWith('avatar_boss_')
                        ? 'animate-sprite-fade-in'
                        : ''
                      }`
                      : storyOverride.avatarKey?.startsWith('avatar_boss_')
                        ? 'h-[783px] sm:h-[892px] lg:h-[1019px] animate-sprite-fade-in'
                        : 'h-[765px] sm:h-[872px] lg:h-[997px]'
                      } w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none ${rivalMeta.offsetXClass ?? ''}`}
                  />
                </div>
              ) : (
                <div className="relative z-10 flex items-end justify-center pt-6">
                  <NpcStageSilhouette variant={npcVariant} />
                </div>
              )}
            </>
          )}

          {(isAmelia || isElena) && (
            <>
              <span className="font-mono absolute z-10 left-3.5 top-2.5 px-2 py-0.5 rounded-sm bg-[#1e1b18]/90 border border-[#695f56] text-[10px] font-semibold text-[#d8cfc4] uppercase">
                {storyOverride.location}
              </span>
              <div className="absolute inset-x-0 top-1 bottom-0 overflow-hidden pointer-events-none flex items-start justify-center">
                <img
                  src={isElena ? chloeMobUrl : ameliaIdleUrl}
                  alt={isElena ? 'Elena' : 'Amelia'}
                  decoding="async"
                  className={
                    isCompactPhone
                      ? `${phoneSpriteHeightClass} w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none`
                      : isElena
                        ? 'h-[765px] sm:h-[872px] lg:h-[997px] w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none'
                        : 'h-[783px] sm:h-[892px] lg:h-[1019px] w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none'
                  }
                />
              </div>
            </>
          )}
        </div>

        {/* Compact Bottom Manila Card */}
        <div
          className={`relative z-20 rounded bg-[#f5f0e6] text-[#161e29] border-2 border-[#161e29] border-l-[6px] ${sceneSpeakerStyle.accentBorderClass} shadow-[3px_3px_0_#0c120f] ${isCompactPhone
            ? 'mt-0 mx-2 mb-2 px-3.5 pt-4 pb-2.5'
            : '-mt-5 mx-3 mb-3 px-4 pt-5 pb-3'
            }`}
        >
          <div className="absolute -top-3.5 left-3.5">
            <span
              className={`font-mono px-3 py-0.5 rounded-sm border-2 text-xs font-bold shadow-[2px_2px_0_#0c120f] ${sceneSpeakerStyle.tagClass}`}
            >
              {storyOverride.speakerName}
            </span>
          </div>
          <div className="h-[4.25rem] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#e11d48] shrink-0" />
            <p className="font-mono text-xs text-[#334155] font-semibold">
              {isAmelia
                ? `Northstar Club Advisor • ${storyOverride.location}`
                : isElena
                  ? `Míster Cardona Academy Prospect • ${storyOverride.location}`
                  : isSupportingNpc
                    ? `${storyOverride.speakerName} • ${storyOverride.location}`
                    : storyOverride.location}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isPostMatchAmelia && speaker) {
    const ameliaStyle = getSpeakerBadgeStyle('Amelia');

    if (portraitFrameless) {
      return (
        <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#61584f] to-[#14110f]">
          <CourtStageBackdrop week={dialogueContext.week} />
          <button
            type="button"
            onClick={() => {
              if (stageTypingRef.current) {
                setRevealSeq((s) => s + 1);
              }
            }}
            aria-label="Amelia Post-Match Debrief"
            className="absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none"
          >
            <div className="absolute inset-x-0 top-[68px] bottom-0 overflow-hidden pointer-events-none flex justify-center items-start">
              <img
                src={ameliaIdleUrl}
                alt="Amelia"
                decoding="async"
                className="h-[116dvh] min-h-[780px] w-auto max-w-none shrink-0 object-contain object-top pointer-events-none"
              />
            </div>
          </button>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] z-10 bg-gradient-to-t from-[#14110f]/95 via-[#14110f]/45 to-transparent"
          />

          {/* Left-edge floating rail */}
          <div className="absolute left-2.5 top-[88px] z-20 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAmeliaDebrief(true)}
              className="w-9 h-9 rounded-full font-mono text-[9px] font-black uppercase bg-[#fde68a] text-[#161e29] border-2 border-[#0c120f] shadow-[0_2px_8px_rgba(0,0,0,0.5)] cursor-pointer"
            >
              FT
            </button>
            {displayPlayers.slice(0, 5).map((p) => {
              const chibiSrc = getPlayerChibiSrc(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={p.name}
                  title={p.name}
                  onClick={() => {
                    setShowAmeliaDebrief(false);
                    onSelectFeaturedPlayer(p.id);
                  }}
                  className="w-10 h-10 rounded-full overflow-hidden bg-[#1e1b18]/90 text-[#f4efe6] border border-[#f4efe6]/35 shadow-[0_2px_8px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,border-color] duration-150 ease-out active:scale-95 flex items-center justify-center"
                >
                  {chibiSrc ? (
                    <img
                      src={chibiSrc}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  ) : (
                    <span className="text-xs font-bold">#{p.shirtNumber ?? '?'}</span>
                  )}
                </button>
              );
            })}
          </div>

          {!hideBuiltInDialogueCard && (
            <div
              onClick={() => {
                if (stageTypingRef.current) {
                  setRevealSeq((s) => s + 1);
                }
              }}
              className={`absolute inset-x-3 ${dialogueBottomClass} z-20 rounded-xl bg-[#161e29]/82 backdrop-blur-md text-[#f4efe6] border border-[#fde68a]/45 px-3.5 pt-3 pb-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.55)] cursor-pointer`}
            >
              <div className="absolute -top-3 left-3 flex items-center gap-1.5">
                <span
                  className={`font-mono px-2.5 py-0.5 rounded-full border text-[10px] font-bold shadow-sm ${ameliaStyle.tagClass}`}
                >
                  Amelia • Club Advisor
                </span>
              </div>
              <div className="min-h-[2.75rem] max-h-[4.25rem] flex overflow-y-auto pt-0.5">
                <StageDialogueText
                  fullText={fullText}
                  lineKey={`amelia:${latestMatchId ?? 'none'}:${dialogueSeq}`}
                  revealSeq={revealSeq}
                  canPlayBlip={!suppressDialogueBlip}
                  isTypingRef={stageTypingRef}
                  className="my-auto text-xs text-[#f4efe6] font-medium leading-snug"
                  cursorClassName="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#fde68a] animate-pulse"
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden rounded border-2 border-[#0c120f] bg-gradient-to-b from-[#61584f] to-[#423c36] flex flex-col justify-between h-full ${isCompactPhone ? '' : 'min-h-[460px] lg:min-h-0'
          } shadow-[4px_4px_0_#0c120f]`}
      >
        <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 py-2 bg-[#e6decb] border-b-2 border-[#161e29] text-[#161e29]">
          <span className="font-mono px-2 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a] text-[11px] font-bold uppercase">
            Post-Match Debrief
          </span>
          <span className="font-mono text-[10px] font-bold uppercase text-[#475569]">
            Technical Report
          </span>
        </div>

        <CourtStageBackdrop week={dialogueContext.week} />

        <button
          type="button"
          onClick={() => {
            if (stageTypingRef.current) {
              setRevealSeq((s) => s + 1);
            }
          }}
          aria-label="Amelia Post-Match Debrief"
          className={`relative z-10 ${isCompactPhone
            ? phoneViewportBoxClass
            : 'flex-1 min-h-[240px] sm:min-h-[280px] lg:min-h-0'
            } flex items-end justify-center pt-1 px-4 cursor-pointer focus:outline-none`}
        >
          <div className="absolute inset-x-0 top-1 bottom-0 overflow-hidden pointer-events-none flex justify-center items-start">
            <img
              src={ameliaIdleUrl}
              alt="Amelia"
              decoding="async"
              className={`${isCompactPhone
                ? phoneSpriteHeightClass
                : 'h-[783px] sm:h-[892px] lg:h-[1019px]'
                } w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none`}
            />
          </div>
        </button>

        <div
          className={`relative z-20 rounded bg-[#f5f0e6] text-[#161e29] border-2 border-[#161e29] border-l-[6px] ${ameliaStyle.accentBorderClass} shadow-[3px_3px_0_#0c120f] space-y-2 ${isCompactPhone
            ? 'mt-0 mx-2 mb-2 px-3.5 pt-4 pb-2.5'
            : '-mt-4 mx-3 mb-2.5 px-3.5 pt-5 pb-2.5'
            }`}
        >
          <div className="absolute -top-3.5 left-3.5 flex items-center gap-1.5">
            <span
              className={`font-mono px-3 py-0.5 rounded-sm border-2 text-xs font-bold shadow-[2px_2px_0_#0c120f] ${ameliaStyle.tagClass}`}
            >
              Amelia • Club Advisor
            </span>
          </div>

          <div
            onClick={() => {
              if (stageTypingRef.current) {
                setRevealSeq((s) => s + 1);
              }
            }}
            className="h-[3.5rem] flex overflow-y-auto cursor-pointer pr-1"
          >
            <StageDialogueText
              fullText={fullText}
              lineKey={`amelia:${latestMatchId ?? 'none'}:${dialogueSeq}`}
              revealSeq={revealSeq}
              canPlayBlip={!suppressDialogueBlip}
              isTypingRef={stageTypingRef}
              className="my-auto text-xs sm:text-[13px] text-[#161e29] font-medium leading-snug"
              cursorClassName="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#e11d48] animate-pulse"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-dashed border-[#94a3b8]">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setShowAmeliaDebrief(true)}
                className={`font-mono rounded-sm text-[11px] font-bold bg-[#161e29] text-[#fde68a] border border-[#161e29] ${isCompactPhone ? 'min-h-[32px] px-2.5 py-1' : 'px-2 py-0.5'
                  }`}
              >
                Debrief
              </button>
              {displayPlayers.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setShowAmeliaDebrief(false);
                    onSelectFeaturedPlayer(p.id);
                  }}
                  title={`Check ${p.name}'s post-match reaction`}
                  className={`font-mono rounded-sm text-[11px] font-bold transition border bg-[#ebe3d3] hover:bg-white text-[#334155] border-[#94a3b8] cursor-pointer ${isCompactPhone ? 'min-h-[32px] px-2.5 py-1' : 'px-2 py-0.5'
                    }`}
                >
                  #{p.shirtNumber ?? '?'}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10px] font-bold text-[#475569] uppercase shrink-0">
              FT Analysis
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!speaker) return null;

  const triggerTapDialogue = () => {
    if (storyOverride) return;
    if (stageTypingRef.current) {
      setRevealSeq((s) => s + 1);
      return;
    }
    const picked = pickCharacterLine(speaker, dialogueContext, {
      mode: 'tap',
      excludeLineId: lastLineIdRef.current,
      language,
    });
    lastLineIdRef.current = picked.lineId;
    setCurrentDialogue(picked);
    setDialogueSeq((s) => s + 1);
    setTapAnimating(false);
    window.requestAnimationFrame(() => setTapAnimating(true));
  };

  const isGoalCelebrating = Boolean(
    !storyOverride && goalCelebration && speaker.id === goalCelebration.playerId
  );
  const isGoalConceded = Boolean(
    !storyOverride && goalConceded && speaker.id === goalConceded.playerId
  );
  const isGkSave = Boolean(
    !storyOverride && gkSaveReaction && speaker.id === gkSaveReaction.playerId
  );
  const isRivalSkip = Boolean(
    !storyOverride &&
    rivalSkipReaction &&
    speaker.id === rivalSkipReaction.playerId
  );
  const isShotMiss = Boolean(
    !storyOverride &&
    shotMissReaction &&
    speaker.id === shotMissReaction.playerId
  );
  const isDribbleWin = Boolean(
    !storyOverride &&
    dribbleWinReaction &&
    speaker.id === dribbleWinReaction.playerId
  );
  const isTackleWin = Boolean(
    !storyOverride &&
    tackleWinReaction &&
    speaker.id === tackleWinReaction.playerId
  );
  const activeReaction = !storyOverride ? trainingReaction : null;
  const reactionExpression: CharacterExpression | null = isGoalCelebrating
    ? 'celebrate'
    : isGoalConceded
      ? 'sad'
      : isGkSave
        ? 'happy'
        : isRivalSkip
          ? (currentDialogue?.expression ?? 'serious')
          : isShotMiss
            ? (currentDialogue?.expression ?? 'serious')
            : isDribbleWin
              ? (currentDialogue?.expression ?? 'happy')
              : isTackleWin
                ? (currentDialogue?.expression ?? 'serious')
                : activeReaction?.outcome === 'slump'
                  ? 'tired'
                  : activeReaction &&
                    (activeReaction.outcome === 'success' ||
                      activeReaction.outcome === 'recovery' ||
                      activeReaction.outcome === 'breakthrough')
                    ? 'happy'
                    : null;
  const reactionSpriteClass = isGoalCelebrating
    ? 'animate-character-breakthrough-jump'
    : activeReaction?.outcome === 'breakthrough'
      ? 'animate-character-breakthrough-jump'
      : activeReaction?.outcome === 'slump'
        ? 'animate-character-slump-flash'
        : '';
  const expression: CharacterExpression =
    storyOverride?.expression ??
    reactionExpression ??
    currentDialogue?.expression ??
    'neutral';
  const speakerOvr = calculatePlayerPositionalRating(speaker);
  const gradeInfo = getStatLetterGrade(speakerOvr);
  const mood = getUnifiedMoodPill(speaker.status.stamina, speaker.status.stress, language);
  const speakerStyle = getSpeakerBadgeStyle(speaker.name, speaker.avatarKey);
  const hasImageArt = ENABLED_IMAGE_PORTRAIT_KEYS.has(speaker.avatarKey);
  const live2dAsset = LIVE2D_VIDEO_ASSETS[speaker.avatarKey];
  const storyBg = storyOverride
    ? resolveStorySceneVisual(
      storyOverride.rawLocation ?? storyOverride.location,
      dialogueContext.week,
      storyOverride.rawChapterLabel ?? storyOverride.chapterLabel
    )
    : null;

  if (portraitFrameless) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#61584f] to-[#14110f]">
        {storyBg ? (
          <>
            <img
              src={storyBg.src}
              alt={storyBg.alt}
              className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${storyBg.moodTintClass}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#0c120f]/24"
            />
          </>
        ) : (
          <>
            <CourtStageBackdrop week={dialogueContext.week} />
            {activeReaction?.outcome === 'breakthrough' && (
              <div
                key={`bt-flash-${activeReaction.key}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5] animate-stage-breakthrough-flash bg-[radial-gradient(circle_at_50%_45%,rgba(254,240,138,0.95),rgba(251,191,36,0.55)_45%,transparent_75%)]"
              />
            )}
          </>
        )}

        {/* Full-bleed clickable character stage */}
        <button
          type="button"
          onClick={hideCharacter ? undefined : triggerTapDialogue}
          aria-label={storyOverride ? speaker.name : `Talk with ${speaker.name}`}
          className={`absolute inset-0 z-10 w-full h-full overflow-hidden focus:outline-none ${storyOverride || hideCharacter ? 'cursor-default' : 'cursor-pointer'
            }`}
        >
          {activeReaction?.outcome === 'slump' && (
            <div
              key={`slump-flash-${activeReaction.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 animate-stage-slump-flash bg-[radial-gradient(circle_at_50%_42%,rgba(239,68,68,0.42),rgba(220,38,38,0.28)_60%,rgba(185,28,28,0.18)_100%)]"
            />
          )}
          {storyOverride && (
            <span className="font-mono absolute z-20 left-3 top-2.5 px-2 py-0.5 rounded-full bg-[#161e29]/80 border border-[#fde68a]/40 text-[10px] font-bold text-[#f4efe6] uppercase">
              {storyOverride.location}
            </span>
          )}
          {activeReaction?.outcome === 'breakthrough' && (
            <div
              key={`bt-label-${activeReaction.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute top-24 right-3 z-20 animate-breakthrough-label-float"
            >
              <span className="font-display inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#fde68a] text-[#161e29] border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] text-xs font-black uppercase tracking-wide">
                Breakthrough!
              </span>
            </div>
          )}
          {live2dAsset ? (
            <div
              className={`absolute inset-x-0 top-[76px] bottom-0 overflow-hidden pointer-events-none ${hideCharacter ? 'opacity-20' : ''
                }`}
            >
              <div
                key={isGoalCelebrating ? `goal-jump-${goalCelebration!.key}` : 'stage-sprite'}
                className={`w-full h-full flex justify-center items-start ${reactionSpriteClass || (tapAnimating ? 'animate-character-tap' : '')
                  }`}
                onAnimationEnd={() => setTapAnimating(false)}
              >
                {settings.portraitMotion === 'animated' &&
                  !pauseLiveVideo &&
                  (live2dAsset.expressionWebms?.[expression] ?? live2dAsset.webm) ? (
                  <video
                    key={
                      live2dAsset.expressionWebms?.[expression] ?? live2dAsset.webm
                    }
                    src={
                      live2dAsset.expressionWebms?.[expression] ?? live2dAsset.webm
                    }
                    poster={resolveExpressionImage(live2dAsset, expression)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label={`${speaker.name} (${expression})`}
                    className="h-[116dvh] min-h-[780px] w-auto max-w-none shrink-0 object-contain object-top pointer-events-none"
                  />
                ) : (
                  <img
                    src={resolveExpressionImage(live2dAsset, expression)}
                    alt={`${speaker.name} (${expression})`}
                    decoding="sync"
                    className="h-[116dvh] min-h-[780px] w-auto max-w-none shrink-0 object-contain object-top pointer-events-none"
                  />
                )}
              </div>
            </div>
          ) : (
            <div
              className={`absolute inset-x-0 top-14 bottom-0 flex justify-center items-start pointer-events-none ${hideCharacter ? 'opacity-20' : ''
                } ${reactionSpriteClass ||
                (tapAnimating ? 'animate-character-tap' : 'animate-character-breathe')
                }`}
              onAnimationEnd={() => setTapAnimating(false)}
            >
              {hasImageArt ? (
                <img
                  src={getPortraitAssetUrl(speaker.avatarKey, expression)}
                  alt={speaker.name}
                  decoding="sync"
                  className="h-[70dvh] max-h-[560px] w-auto object-contain object-top"
                />
              ) : (
                <StylizedCharacterStandee player={speaker} expression={expression} />
              )}
            </div>
          )}
        </button>

        {/* Bottom Vignette Gradient for crisp floating text & buttons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] z-10 bg-gradient-to-t from-[#14110f]/95 via-[#14110f]/45 to-transparent"
        />

        {/* Left Edge Floating Rail: Mood Badge + Circular Jersey Switchers */}
        {!storyOverride && (
          <div className="absolute left-2.5 top-[88px] z-20 flex flex-col items-center gap-1.5">
            <span
              title={`Condition: ${mood.label} (${speaker.status.stamina}% Stamina)`}
              className={`font-mono px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase border shadow-[0_2px_8px_rgba(0,0,0,0.45)] ${mood.pillClass}`}
            >
              {mood.icon} {speaker.status.stamina}%
            </span>
            {postMatchAvailable && (
              <button
                type="button"
                onClick={() => {
                  setShowAmeliaDebrief(true);
                  setDialogueSeq((s) => s + 1);
                }}
                title="Return to Amelia's Technical Post-Match Debrief"
                className="w-9 h-9 rounded-full font-mono text-[9px] font-black uppercase bg-[#4c0519]/90 text-[#fde68a] border border-[#fb7185] shadow-[0_2px_8px_rgba(0,0,0,0.5)] cursor-pointer"
              >
                FT
              </button>
            )}
            {displayPlayers.slice(0, 5).map((p) => {
              const active = p.id === speaker.id;
              const chibiSrc = getPlayerChibiSrc(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={p.name}
                  onClick={() => onSelectFeaturedPlayer(p.id)}
                  title={`Hang out with ${p.name}`}
                  className={`w-10 h-10 rounded-full overflow-hidden transition-[transform,border-color,opacity] duration-150 ease-out cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.45)] flex items-center justify-center ${active
                    ? 'bg-[#fef3c7] border-2 border-[#fde68a] ring-2 ring-[#fde68a]/45 scale-105 opacity-100'
                    : 'bg-[#1e1b18]/85 border border-[#f4efe6]/35 opacity-85 hover:opacity-100 active:scale-95'
                    }`}
                >
                  {chibiSrc ? (
                    <img
                      src={chibiSrc}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  ) : (
                    <span className="text-xs font-bold text-[#f4efe6]">
                      #{p.shirtNumber ?? '?'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Sleek Floating Translucent Speech Bubble */}
        {!hideBuiltInDialogueCard && !storyOverride && (
          <div
            onClick={triggerTapDialogue}
            title="Tap to chat"
            className={`absolute inset-x-3 ${dialogueBottomClass} z-20 rounded-xl bg-[#161e29]/82 backdrop-blur-md text-[#f4efe6] border border-[#fde68a]/45 px-3.5 pt-3 pb-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.55)] cursor-pointer`}
          >
            <div className="absolute -top-3 left-3 flex items-center gap-1.5">
              <span
                className={`font-mono px-2.5 py-0.5 rounded-full border text-[10px] font-bold shadow-sm ${speakerStyle.tagClass}`}
              >
                {speaker.name}
              </span>
              {speaker.isCaptain && (
                <span className="font-mono px-1.5 py-0.5 rounded-full bg-[#fde68a] border border-[#161e29] text-[#161e29] text-[9px] font-black">
                  C
                </span>
              )}
              <span className="font-mono px-1.5 py-0.5 rounded-full bg-[#1e1b18]/90 border border-[#524942] text-[#d8cfc4] text-[9px] font-bold">
                {normalizePosition(speaker.position)} · {gradeInfo.grade}
              </span>
            </div>
            <div className="min-h-[2.6rem] max-h-[3.8rem] flex overflow-y-auto pt-0.5">
              <StageDialogueText
                fullText={fullText}
                lineKey={`${speaker.id}:${currentDialogue?.lineId ?? 'none'}:${dialogueSeq}`}
                revealSeq={revealSeq}
                canPlayBlip={canPlayStageBlip}
                isTypingRef={stageTypingRef}
                className="my-auto text-xs text-[#f4efe6] font-medium leading-snug"
                cursorClassName="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#fde68a] animate-pulse"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded border-2 border-[#0c120f] bg-gradient-to-b from-[#61584f] to-[#423c36] flex flex-col justify-between h-full ${isCompactPhone ? '' : 'min-h-[460px] lg:min-h-0'
        } shadow-[4px_4px_0_#0c120f]`}
    >
      {/* Slim Manila Folder Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 py-2 bg-[#e6decb] border-b-2 border-[#161e29] text-[#161e29]">
        <div className="flex items-center gap-1.5">
          <span className="font-mono px-2 py-0.5 rounded-sm bg-[#161e29] text-[#fde68a] text-[11px] font-bold">
            #{speaker.shirtNumber ?? '?'} {normalizePosition(speaker.position)}
          </span>
          <span
            title={`OVR ${Math.round(speakerOvr)}`}
            className={`font-mono px-2 py-0.5 rounded-sm text-[11px] border ${gradeInfo.badgeClass}`}
          >
            {gradeInfo.grade}
          </span>
        </div>

        {!storyOverride && (
          <span
            title={`Condition: ${mood.label} (${speaker.status.stamina}% Stamina)`}
            className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${mood.pillClass}`}
          >
            {mood.icon} {mood.label}
          </span>
        )}
      </div>

      {/* During story dialogs: render location scene backdrop; Training & matchdays use the gym court backdrop */}
      {storyBg ? (
        <>
          <img
            src={storyBg.src}
            alt={storyBg.alt}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${storyBg.moodTintClass}`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#0c120f]/28"
          />
        </>
      ) : (
        <>
          <CourtStageBackdrop week={dialogueContext.week} />
          {activeReaction?.outcome === 'breakthrough' && (
            <div
              key={`bt-flash-${activeReaction.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] animate-stage-breakthrough-flash bg-[radial-gradient(circle_at_50%_45%,rgba(254,240,138,0.95),rgba(251,191,36,0.55)_45%,transparent_75%)]"
            />
          )}
        </>
      )}

      {/* Standing Character Frame (Clickable to Interact) */}
      <button
        type="button"
        onClick={hideCharacter ? undefined : triggerTapDialogue}
        aria-label={storyOverride ? speaker.name : `Talk with ${speaker.name}`}
        className={`relative z-10 overflow-hidden ${isCompactPhone
          ? phoneViewportBoxClass
          : 'flex-1 min-h-[260px] sm:min-h-[300px] lg:min-h-0'
          } flex items-end justify-center pt-1 px-4 group focus:outline-none ${storyOverride || hideCharacter ? 'cursor-default' : 'cursor-pointer'
          }`}
      >
        {activeReaction?.outcome === 'slump' && (
          <div
            key={`slump-flash-${activeReaction.key}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 animate-stage-slump-flash bg-[radial-gradient(circle_at_50%_42%,rgba(239,68,68,0.42),rgba(220,38,38,0.28)_60%,rgba(185,28,28,0.18)_100%)]"
          />
        )}
        {storyOverride && (
          <span className="font-mono absolute z-10 left-3.5 top-2.5 px-2 py-0.5 rounded-sm bg-[#1e1b18]/90 border border-[#695f56] text-[10px] font-semibold text-[#d8cfc4] uppercase">
            {storyOverride.location}
          </span>
        )}
        {activeReaction?.outcome === 'breakthrough' && (
          <div
            key={`bt-label-${activeReaction.key}`}
            aria-hidden="true"
            className="pointer-events-none absolute top-6 right-4 sm:right-6 z-20 animate-breakthrough-label-float"
          >
            <span className="font-display inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-[#fde68a] text-[#161e29] border-2 border-[#0c120f] shadow-[3px_3px_0_#0c120f] text-sm sm:text-base font-black uppercase tracking-wide">
              Breakthrough!
            </span>
          </div>
        )}
        {live2dAsset ? (
          <div
            className={`absolute inset-x-0 top-1 bottom-0 overflow-hidden pointer-events-none ${hideCharacter ? 'lg:hidden' : ''
              }`}
          >
            <div
              key={isGoalCelebrating ? `goal-jump-${goalCelebration!.key}` : 'stage-sprite'}
              className={`w-full h-full flex justify-center items-start ${reactionSpriteClass || (tapAnimating ? 'animate-character-tap' : '')
                }`}
              onAnimationEnd={() => setTapAnimating(false)}
            >
              {settings.portraitMotion === 'animated' &&
                !pauseLiveVideo &&
                (live2dAsset.expressionWebms?.[expression] ??
                  live2dAsset.webm) ? (
                <video
                  key={
                    live2dAsset.expressionWebms?.[expression] ??
                    live2dAsset.webm
                  }
                  src={
                    live2dAsset.expressionWebms?.[expression] ??
                    live2dAsset.webm
                  }
                  poster={resolveExpressionImage(live2dAsset, expression)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label={`${speaker.name} (${expression})`}
                  className={`${isCompactPhone
                    ? phoneSpriteHeightClass
                    : live2dAsset.stageHeightClass ??
                    'h-[765px] sm:h-[872px] lg:h-[997px]'
                    } w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none`}
                />
              ) : (
                <img
                  src={resolveExpressionImage(live2dAsset, expression)}
                  alt={`${speaker.name} (${expression})`}
                  decoding="sync"
                  className={`${isCompactPhone
                    ? phoneSpriteHeightClass
                    : live2dAsset.stageHeightClass ??
                    'h-[765px] sm:h-[872px] lg:h-[997px]'
                    } w-auto max-w-none shrink-0 object-contain object-top -translate-y-1 pointer-events-none`}
                />
              )}
            </div>
          </div>
        ) : (
          <div
            className={`flex justify-center transition-transform ${isCompactPhone
              ? 'w-52 h-full'
              : 'w-60 sm:w-72 h-96 sm:h-[440px] lg:h-[500px]'
              } items-end ${hideCharacter ? 'lg:hidden' : ''
              } ${reactionSpriteClass ||
              (tapAnimating ? 'animate-character-tap' : 'animate-character-breathe')
              }`}
            onAnimationEnd={() => setTapAnimating(false)}
          >
            {hasImageArt ? (
              <img
                src={getPortraitAssetUrl(speaker.avatarKey, expression)}
                alt={speaker.name}
                decoding="sync"
                className="h-full w-auto object-contain object-bottom"
              />
            ) : (
              <StylizedCharacterStandee player={speaker} expression={expression} />
            )}
          </div>
        )}
      </button>

      {/* Bottom Manila Scouting-Note Dialogue Card with Character-Coded Badge */}
      <div
        className={`relative z-20 rounded bg-[#f5f0e6] text-[#161e29] border-2 border-[#161e29] border-l-[6px] ${speakerStyle.accentBorderClass} shadow-[3px_3px_0_#0c120f] space-y-2 ${isCompactPhone
          ? 'mt-0 mx-2 mb-2 px-3.5 pt-4 pb-2.5'
          : '-mt-4 mx-3 mb-2.5 px-3.5 pt-5 pb-2.5'
          }`}
      >
        {/* Floating Speaker Name Stamp */}
        <div className="absolute -top-3.5 left-3.5 flex items-center gap-1.5">
          <span
            className={`font-mono px-3 py-0.5 rounded-sm border-2 text-xs font-bold shadow-[2px_2px_0_#0c120f] ${speakerStyle.tagClass}`}
          >
            {speaker.name}
          </span>
          {speaker.isCaptain && (
            <span className="font-mono px-2 py-0.5 rounded-sm bg-[#fde68a] border-2 border-[#161e29] text-[#161e29] text-[10px] font-black shadow-[2px_2px_0_#0c120f]">
              C
            </span>
          )}
        </div>

        {storyOverride ? (
          <div className="h-[3.5rem] flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase text-[#161e29]">
              {storyOverride.isDirectlySpeaking
                ? tr(settings.language, 'Speaking', 'Hablando', '発言中')
                : tr(
                  settings.language,
                  `Listening · ${formatSpeakerDisplayName(storyOverride.speakerName, settings.language)}`,
                  `Escuchando · ${formatSpeakerDisplayName(storyOverride.speakerName, settings.language)}`,
                  `聞いている · ${formatSpeakerDisplayName(storyOverride.speakerName, settings.language)}`
                )}
            </span>
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-[#ebe3d3] border border-[#161e29] text-[#334155]">
              {expression.replace('_', ' ')}
            </span>
          </div>
        ) : (
          <div
            onClick={triggerTapDialogue}
            title="Click to chat"
            className="h-[3.5rem] flex overflow-y-auto cursor-pointer pr-1"
          >
            <StageDialogueText
              fullText={fullText}
              lineKey={`${speaker.id}:${currentDialogue?.lineId ?? 'none'}:${dialogueSeq}`}
              revealSeq={revealSeq}
              canPlayBlip={canPlayStageBlip}
              isTypingRef={stageTypingRef}
              className="my-auto text-xs sm:text-[13px] text-[#161e29] font-medium leading-snug"
              cursorClassName="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#e11d48] animate-pulse"
            />
          </div>
        )}

        {/* Quick Starter Number Tabs */}
        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-dashed border-[#94a3b8]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {postMatchAvailable && (
              <button
                type="button"
                onClick={() => {
                  setShowAmeliaDebrief(true);
                  setDialogueSeq((s) => s + 1);
                }}
                title="Return to Amelia's Technical Post-Match Debrief"
                className={`font-mono rounded-sm text-[11px] font-bold transition border bg-[#ebe3d3] hover:bg-white text-[#9f1239] border-[#e11d48]/60 cursor-pointer ${isCompactPhone ? 'min-h-[32px] px-2.5 py-1' : 'px-2 py-0.5'
                  }`}
              >
                Debrief
              </button>
            )}
            {displayPlayers.slice(0, 5).map((p) => {
              const active = p.id === speaker.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={Boolean(storyOverride)}
                  onClick={() => onSelectFeaturedPlayer(p.id)}
                  title={storyOverride ? p.name : `Hang out with ${p.name}`}
                  className={`font-mono rounded-sm text-[11px] font-bold transition border ${isCompactPhone ? 'min-h-[32px] px-2.5 py-1' : 'px-2.5 py-0.5'
                    } ${active
                      ? 'bg-[#161e29] text-[#fde68a] border-[#161e29]'
                      : storyOverride
                        ? 'bg-[#ebe3d3] text-[#94a3b8] border-[#cbd5e1] cursor-default opacity-60'
                        : 'bg-[#ebe3d3] hover:bg-white text-[#334155] border-[#94a3b8] cursor-pointer'
                    }`}
                >
                  #{p.shirtNumber ?? '?'}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] font-bold text-[#475569]">
              STA
            </span>
            <div className="w-16 h-2 rounded-sm bg-[#d6ccb8] overflow-hidden border border-[#161e29]">
              <div
                className={`h-full transition-[width] duration-200 ease-out ${mood.barClass}`}
                style={{ width: `${speaker.status.stamina}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#161e29]">
              {speaker.status.stamina}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

