import { useState } from 'react';
import {
  Disc3,
  Globe,
  Mic,
  Music,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useGameAudio } from '../audio/AudioContext';
import { audioEngine } from '../audio/audioEngine';
import {
  CHARACTER_DUAL_SINGLES,
  CHARACTER_OST_GROUPS,
  getTrackRotationPoolTag,
  JUKEBOX_CLUB_SINGLES,
  localizeBgmMood,
  OST_TRACKS,
  SOFIA_RANDOM_MIX_GROUP,
  type OstTrackId,
} from '../audio/ostCatalog';
import { useGameSettings } from '../GameSettingsContext';
import { tr } from '../i18n';

function RotationPoolBadge({
  trackId,
  language,
}: {
  trackId: OstTrackId;
  language: 'en' | 'es' | 'ja';
}) {
  const poolTag = getTrackRotationPoolTag(trackId);
  if (!poolTag) return null;
  if (poolTag === 'match') {
    return (
      <span className="font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm bg-[#e11d48] text-white border border-[#0c120f]">
        {tr(language, 'Match Hype', 'Partido Hype', '試合ハイプ')}
      </span>
    );
  }
  if (poolTag === 'daily') {
    return (
      <span className="font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm bg-[#15803d] text-white border border-[#0c120f]">
        {tr(language, 'Hub Chill', 'Hub Relax', 'ハブ・チル')}
      </span>
    );
  }
  return (
    <span className="font-mono text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm bg-[#334155] text-[#e2e8f0] border border-[#0c120f]">
      {tr(language, 'Dark / Slow', 'Lenta / Oscura', 'ダーク / スロー')}
    </span>
  );
}

export function JukeboxModal({ onClose }: { onClose: () => void }) {
  const {
    autoTrackId,
    manualTrackId,
    activeTrackId,
    activeMood,
    isPaused,
    setManualTrackId,
    nextTrack,
    togglePause,
  } = useGameAudio();
  const { settings, setIsMuted } = useGameSettings();
  const language = settings.language;
  const [variantByChar, setVariantByChar] = useState<
    Record<string, 'vocal' | 'instrumental'>
  >({});
  const [dualEditionById, setDualEditionById] = useState<
    Record<string, 'primary' | 'secondary'>
  >({});

  const activeTrack = activeTrackId ? OST_TRACKS[activeTrackId] : null;
  const autoTrack = autoTrackId ? OST_TRACKS[autoTrackId] : null;
  const isManual = manualTrackId !== null;

  const selectTrack = (trackId: OstTrackId) => {
    audioEngine.playSfx('ui_click');
    setManualTrackId(trackId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Northstar Soundtrack Jukebox"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#14110f]/85"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90dvh] flex flex-col bg-[#2b2724] border-2 border-[#0c120f] rounded shadow-[6px_6px_0_#14110f] overflow-hidden text-[#f4efe6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b-2 border-[#0c120f] bg-[#1e1b18] shrink-0">
          <div className="flex items-center gap-2.5">
            <Disc3 className="w-5 h-5 text-[#fde68a] animate-spin [animation-duration:8s]" />
            <h2 className="font-display text-base font-black uppercase tracking-wide">
              Jukebox
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('ui_click');
                setIsMuted(!settings.isMuted);
              }}
              title={settings.isMuted ? 'Unmute Audio' : 'Mute Audio'}
              className={`p-1.5 rounded-sm border border-[#0c120f] cursor-pointer transition ${
                settings.isMuted
                  ? 'bg-[#e11d48] text-white'
                  : 'bg-[#3d3630] hover:bg-[#4a423b] text-[#fde68a]'
              }`}
            >
              {settings.isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Jukebox"
              className="p-1.5 rounded-sm bg-[#3d3630] hover:bg-[#4a423b] border border-[#0c120f] text-[#f4efe6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Now Playing Bar */}
        <div className="px-5 py-3 bg-[#191614] border-b border-[#524942] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {activeTrack?.coverUrl ? (
              <img
                src={activeTrack.coverUrl}
                alt={activeTrack.title}
                className="w-11 h-11 rounded-sm object-cover border border-[#0c120f] shrink-0"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-sm border border-[#0c120f] flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeTrack?.accentHex ?? '#36302b' }}
              >
                <Music className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-sm bg-[#fde68a] text-[#161e29]">
                  {isManual
                    ? tr(language, 'Jukebox Override', 'Jukebox Manual', 'ジュークボックス手動')
                    : `${tr(language, 'Auto', 'Auto', 'オート')} · ${localizeBgmMood(activeMood, language)}`}
                </span>
                {activeTrack && (
                  <span className="font-mono text-[10px] text-[#b5aba0] uppercase">
                    {activeTrack.moodTag}
                  </span>
                )}
              </div>
              <div className="font-display text-sm font-black truncate text-white mt-0.5">
                {activeTrack ? activeTrack.title : 'Dramatic Silence'}
              </div>
              <div className="font-mono text-[11px] text-[#d8cfc4] truncate">
                {activeTrack
                  ? activeTrack.subtitle.replace(/\bInstrumental\b/gi, 'BGM')
                  : 'Music paused for this story moment'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('ui_click');
                togglePause();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#fde68a] hover:bg-[#fcd34d] border-2 border-[#0c120f] text-[#161e29] font-mono text-xs font-bold uppercase cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  Pause
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('ui_click');
                nextTrack();
              }}
              title="Skip to next track"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#36302b] hover:bg-[#4a423b] border border-[#524942] text-[#f4efe6] font-mono text-xs font-bold uppercase cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Next
            </button>

            {isManual && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('ui_click');
                  setManualTrackId(null);
                }}
                title={`Return to scene track: ${autoTrack?.title ?? 'Silence'}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#36302b] hover:bg-[#4a423b] border border-[#524942] text-[#f4efe6] font-mono text-xs font-bold uppercase cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Auto-Sync
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Track Grid */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="space-y-3">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CHARACTER_OST_GROUPS.map((group) => {
                const isVocalPlaying = activeTrackId === group.vocalTrackId;
                const isInstPlaying = activeTrackId === group.instrumentalTrackId;
                const isPlayingThisGroup = isVocalPlaying || isInstPlaying;
                const selectedVariant =
                  variantByChar[group.characterId] ??
                  (isInstPlaying ? 'instrumental' : 'vocal');
                const targetTrackId =
                  selectedVariant === 'vocal'
                    ? group.vocalTrackId
                    : group.instrumentalTrackId;

                return (
                  <div
                    key={group.characterId}
                    className={`rounded-sm border-2 overflow-hidden bg-[#1e1b18] transition flex flex-col ${
                      isPlayingThisGroup
                        ? 'border-[#fde68a] shadow-[3px_3px_0_#0c120f]'
                        : 'border-[#524942] hover:border-[#b5aba0]'
                    }`}
                  >
                    <div className="relative aspect-square bg-[#14110f] overflow-hidden">
                      <img
                        src={group.coverUrl}
                        alt={`${group.characterName} — ${group.songTitle}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-transparent to-transparent opacity-90" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span
                          className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-sm text-white border border-[#0c120f]"
                          style={{ backgroundColor: group.accentHex }}
                        >
                          #{group.shirtNum}
                        </span>
                        <RotationPoolBadge trackId={targetTrackId} language={language} />
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <div className="font-display text-base font-black text-white leading-tight truncate">
                          {group.songTitle}
                        </div>
                        <div className="font-mono text-[11px] text-[#d8cfc4] truncate">
                          {group.characterName}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 space-y-2 mt-auto">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setVariantByChar((prev) => ({
                              ...prev,
                              [group.characterId]: 'vocal',
                            }));
                            selectTrack(group.vocalTrackId);
                          }}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm border font-mono text-[11px] font-bold uppercase cursor-pointer transition ${
                            selectedVariant === 'vocal'
                              ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                              : 'bg-[#2b2724] border-[#524942] text-[#d8cfc4] hover:border-[#b5aba0]'
                          }`}
                        >
                          <Mic className="w-3 h-3" />
                          Vocal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVariantByChar((prev) => ({
                              ...prev,
                              [group.characterId]: 'instrumental',
                            }));
                            selectTrack(group.instrumentalTrackId);
                          }}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm border font-mono text-[11px] font-bold uppercase cursor-pointer transition ${
                            selectedVariant === 'instrumental'
                              ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                              : 'bg-[#2b2724] border-[#524942] text-[#d8cfc4] hover:border-[#b5aba0]'
                          }`}
                        >
                          <Radio className="w-3 h-3" />
                          Inst.
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => selectTrack(targetTrackId)}
                        className={`w-full py-1.5 px-3 rounded-sm border-2 border-[#0c120f] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          activeTrackId === targetTrackId && !isPaused
                            ? 'bg-[#15803d] text-white'
                            : 'bg-[#36302b] hover:bg-[#4a423b] text-[#f4efe6]'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {activeTrackId === targetTrackId && !isPaused
                          ? 'Now Playing'
                          : 'Play Track'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {CHARACTER_DUAL_SINGLES.map((group) => {
                const isPrimaryPlaying = activeTrackId === group.primaryTrackId;
                const isSecondaryPlaying =
                  activeTrackId === group.secondaryTrackId;
                const isPlayingThisGroup =
                  isPrimaryPlaying || isSecondaryPlaying;
                const selectedEdition =
                  dualEditionById[group.id] ??
                  (isSecondaryPlaying ? 'secondary' : 'primary');
                const targetTrackId =
                  selectedEdition === 'primary'
                    ? group.primaryTrackId
                    : group.secondaryTrackId;
                const displayTitle =
                  selectedEdition === 'primary'
                    ? group.primaryLabel
                    : group.secondaryLabel;

                return (
                  <div
                    key={group.id}
                    className={`rounded-sm border-2 overflow-hidden bg-[#1e1b18] transition flex flex-col ${
                      isPlayingThisGroup
                        ? 'border-[#fde68a] shadow-[3px_3px_0_#0c120f]'
                        : 'border-[#524942] hover:border-[#b5aba0]'
                    }`}
                  >
                    <div className="relative aspect-square bg-[#14110f] overflow-hidden">
                      <img
                        src={group.coverUrl}
                        alt={`${group.characterName} — ${displayTitle}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-transparent to-transparent opacity-90" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span
                          className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-sm text-white border border-[#0c120f]"
                          style={{ backgroundColor: group.accentHex }}
                        >
                          #{group.shirtNum}
                        </span>
                        <RotationPoolBadge trackId={targetTrackId} language={language} />
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <div className="font-display text-base font-black text-white leading-tight truncate">
                          {displayTitle}
                        </div>
                        <div className="font-mono text-[11px] text-[#d8cfc4] truncate">
                          {group.characterName}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 space-y-2 mt-auto">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDualEditionById((prev) => ({
                              ...prev,
                              [group.id]: 'primary',
                            }));
                            selectTrack(group.primaryTrackId);
                          }}
                          title={group.primaryLabel}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm border font-mono text-[10px] font-bold uppercase cursor-pointer transition min-w-0 ${
                            selectedEdition === 'primary'
                              ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                              : 'bg-[#2b2724] border-[#524942] text-[#d8cfc4] hover:border-[#b5aba0]'
                          }`}
                        >
                          <Globe className="w-3 h-3 shrink-0" />
                          <span className="truncate">{group.primaryLabel}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDualEditionById((prev) => ({
                              ...prev,
                              [group.id]: 'secondary',
                            }));
                            selectTrack(group.secondaryTrackId);
                          }}
                          title={group.secondaryLabel}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-sm border font-mono text-[10px] font-bold uppercase cursor-pointer transition min-w-0 ${
                            selectedEdition === 'secondary'
                              ? 'bg-[#fde68a] border-[#0c120f] text-[#161e29]'
                              : 'bg-[#2b2724] border-[#524942] text-[#d8cfc4] hover:border-[#b5aba0]'
                          }`}
                        >
                          <Globe className="w-3 h-3 shrink-0" />
                          <span className="truncate">{group.secondaryLabel}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => selectTrack(targetTrackId)}
                        className={`w-full py-1.5 px-3 rounded-sm border-2 border-[#0c120f] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          activeTrackId === targetTrackId && !isPaused
                            ? 'bg-[#15803d] text-white'
                            : 'bg-[#36302b] hover:bg-[#4a423b] text-[#f4efe6]'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {activeTrackId === targetTrackId && !isPaused
                          ? 'Now Playing'
                          : 'Play Track'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {SOFIA_RANDOM_MIX_GROUP.trackIds.map((trackId) => {
                const track = OST_TRACKS[trackId];
                const isPlayingThisTrack = activeTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`rounded-sm border-2 overflow-hidden bg-[#1e1b18] transition flex flex-col ${
                      isPlayingThisTrack
                        ? 'border-[#fde68a] shadow-[3px_3px_0_#0c120f]'
                        : 'border-[#524942] hover:border-[#b5aba0]'
                    }`}
                  >
                    <div className="relative aspect-square bg-[#14110f] overflow-hidden">
                      <img
                        src={track.coverUrl}
                        alt={`${track.characterName ?? 'Sofia Varga'} — ${track.title}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-transparent to-transparent opacity-90" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span
                          className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-sm text-white border border-[#0c120f]"
                          style={{
                            backgroundColor: SOFIA_RANDOM_MIX_GROUP.accentHex,
                          }}
                        >
                          #{SOFIA_RANDOM_MIX_GROUP.shirtNum}
                        </span>
                        <RotationPoolBadge trackId={track.id} language={language} />
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <div className="font-display text-base font-black text-white leading-tight truncate">
                          {track.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#d8cfc4] truncate">
                          {track.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 mt-auto">
                      <button
                        type="button"
                        onClick={() => selectTrack(track.id)}
                        className={`w-full py-1.5 px-3 rounded-sm border-2 border-[#0c120f] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          isPlayingThisTrack && !isPaused
                            ? 'bg-[#15803d] text-white'
                            : 'bg-[#36302b] hover:bg-[#4a423b] text-[#f4efe6]'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {isPlayingThisTrack && !isPaused
                          ? 'Now Playing'
                          : 'Play Track'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {JUKEBOX_CLUB_SINGLES.map((track) => {
                const isPlayingThisTrack = activeTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    className={`rounded-sm border-2 overflow-hidden bg-[#1e1b18] transition flex flex-col ${
                      isPlayingThisTrack
                        ? 'border-[#fde68a] shadow-[3px_3px_0_#0c120f]'
                        : 'border-[#524942] hover:border-[#b5aba0]'
                    }`}
                  >
                    <div className="relative aspect-square bg-[#14110f] overflow-hidden">
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-transparent to-transparent opacity-90" />
                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span
                          className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded-sm text-white border border-[#0c120f]"
                          style={{ backgroundColor: track.accentHex }}
                        >
                          OST
                        </span>
                        <RotationPoolBadge trackId={track.id} language={language} />
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <div className="font-display text-base font-black text-white leading-tight truncate">
                          {track.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#d8cfc4] truncate">
                          {track.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 mt-auto">
                      <button
                        type="button"
                        onClick={() => selectTrack(track.id)}
                        className={`w-full py-1.5 px-3 rounded-sm border-2 border-[#0c120f] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          isPlayingThisTrack && !isPaused
                            ? 'bg-[#15803d] text-white'
                            : 'bg-[#36302b] hover:bg-[#4a423b] text-[#f4efe6]'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {isPlayingThisTrack && !isPaused
                          ? 'Now Playing'
                          : 'Play Track'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
