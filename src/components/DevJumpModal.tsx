import { useEffect, useMemo, useState } from 'react';
import { FastForward, MapPin, Play, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import type { GameState } from '../GameStateContext';
import type { CampaignStatus } from '../types';
import type { StoryScene } from '../story/naraStory';
import { resolveRouteCaptainId } from '../story/routeRegistry';
import type { StoryBeatJumpTarget } from './StoryConversationCanvas';
import {
  buildDevJumpState,
  DEV_CAPTAIN_OPTIONS,
  getDevSceneCatalog,
  type DevCaptainId,
  type DevEnergyPreset,
  type DevSceneCatalogEntry,
  type DevStorySuppression,
  type DevWeekPhase,
} from '../dev/devJumpTools';
import { isGymRestored } from './CharacterStage';

interface DevJumpModalProps {
  state: GameState;
  screenMode: 'home' | 'playing';
  currentScene: StoryScene | null;
  currentBeatJump: StoryBeatJumpTarget | null;
  onApplyState: (
    nextState: GameState,
    opts?: {
      screenMode?: 'home' | 'playing';
      replayPrologue?: boolean;
      clearManualScene?: boolean;
    }
  ) => void;
  onLaunchSceneAtBeat: (
    scene: StoryScene,
    beatIdx: number,
    captainId?: DevCaptainId
  ) => void;
  onJumpBeatInCurrentScene: (beatIdx: number) => void;
  onOpenHome: () => void;
  onOpenCredits: () => void;
  onClose: () => void;
}

type CategoryFilter =
  | 'all'
  | 'prologue'
  | 'player_01'
  | 'player_02'
  | 'player_03'
  | 'player_04'
  | 'player_05'
  | 'micro_skit'
  | 'ending';

const WEEK_NOTES: Record<number, string> = {
  1: 'Ch.1 Start',
  2: 'Skit 2',
  3: 'Skit 3',
  4: 'Skit 4',
  5: 'Ch.2 Regionals',
  6: 'Mid Cut (10+)',
  7: 'Ch.3 Fresh Gym',
  9: 'KO Cutoff (18+)',
  10: 'Quarterfinal',
  11: 'Semifinal',
  12: 'Grand Finale',
};

export function DevJumpModal({
  state,
  screenMode,
  currentScene,
  currentBeatJump,
  onApplyState,
  onLaunchSceneAtBeat,
  onJumpBeatInCurrentScene,
  onOpenHome,
  onOpenCredits,
  onClose,
}: DevJumpModalProps) {
  const catalog = useMemo(() => getDevSceneCatalog(), []);
  const activeCap = resolveRouteCaptainId(state) as DevCaptainId;

  const [tab, setTab] = useState<'state' | 'scenes'>(
    currentScene ? 'scenes' : 'state'
  );
  const [captainId, setCaptainId] = useState<DevCaptainId>(activeCap);
  const [week, setWeek] = useState<number>(Math.min(12, Math.max(1, state.week)));
  const [phase, setPhase] = useState<DevWeekPhase>(
    state.hasPlayedMatchThisWeek
      ? 'post_match'
      : state.hasRunCampThisWeek
        ? 'post_camp'
        : 'start'
  );
  const [leaguePoints, setLeaguePoints] = useState<number>(state.leaguePoints);
  const [campaignStatus, setCampaignStatus] = useState<CampaignStatus>(
    state.campaignStatus
  );
  const [energyPreset, setEnergyPreset] = useState<DevEnergyPreset>('keep');
  const [storySuppression, setStorySuppression] =
    useState<DevStorySuppression>('all_triggered');

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntryKey, setSelectedEntryKey] = useState<string>(() => {
    if (currentScene) {
      const match = catalog.find((c) => c.scene.id === currentScene.id);
      if (match) return match.key;
    }
    return catalog[0]?.key ?? '';
  });
  const [selectedBeatIdx, setSelectedBeatIdx] = useState<number>(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((entry) => {
      if (categoryFilter === 'prologue' && entry.category !== 'prologue') {
        return false;
      }
      if (categoryFilter === 'micro_skit' && entry.category !== 'micro_skit') {
        return false;
      }
      if (categoryFilter === 'ending' && entry.category !== 'ending') {
        return false;
      }
      if (
        categoryFilter.startsWith('player_') &&
        (entry.category !== 'route' || entry.captainId !== categoryFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.scene.title.toLowerCase().includes(q) ||
        entry.scene.chapterLabel.toLowerCase().includes(q) ||
        entry.scene.id.toLowerCase().includes(q) ||
        entry.captainLabel.toLowerCase().includes(q)
      );
    });
  }, [catalog, categoryFilter, searchQuery]);

  const selectedEntry: DevSceneCatalogEntry | undefined =
    catalog.find((c) => c.key === selectedEntryKey) ?? filteredCatalog[0];

  useEffect(() => {
    setSelectedBeatIdx(0);
  }, [selectedEntry?.key]);

  const gymStateLabel = isGymRestored(
    state.week,
    currentScene?.chapterLabel
  )
    ? 'Restored Sunlit Gym'
    : 'Neglected Gym';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Developer Jump Panel"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-[#0c120f]/88"
      onClick={onClose}
    >
      <div
        style={{ contain: 'layout style paint' }}
        className="w-full max-w-5xl max-h-[90dvh] flex flex-col bg-[#1e1b18] border-2 border-[#fde68a] rounded shadow-[8px_8px_0_#0c120f] text-[#f4efe6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#14110f] border-b-2 border-[#3d3630]">
          <div className="flex items-center gap-2.5">
            <span className="font-mono px-2 py-0.5 rounded-sm bg-[#fde68a] text-[#14110f] text-[11px] font-black uppercase tracking-wider">
              DEV JUMP
            </span>
            <span className="font-mono text-xs text-[#d8cfc4]">
              Screen: <strong className="text-[#fde68a]">{screenMode}</strong> •
              W{state.week} • {leaguePoints} PTS • {gymStateLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-mono text-[10px] text-[#94a3b8]">
              Shortcut: Ctrl+Shift+D / Alt+D
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Dev Jump Panel"
              className="p-1.5 rounded-sm bg-[#2b2724] hover:bg-[#3d3630] border border-[#524942] text-[#f4efe6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Scene Beat Scrubber */}
        {currentScene && (
          <div className="px-4 py-2.5 bg-[#26211d] border-b border-[#3d3630] space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-mono text-[11px] font-bold uppercase text-[#fde68a] flex items-center gap-1.5">
                <FastForward className="w-3.5 h-3.5" />
                Live Scene Beat Jump — {currentScene.chapterLabel}: {currentScene.title}
              </div>
              <span className="font-mono text-[10px] text-[#94a3b8]">
                {currentScene.beats.length} beats
              </span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {currentScene.beats.map((b, idx) => {
                const isTargeted =
                  currentBeatJump?.sceneId === currentScene.id &&
                  currentBeatJump.beatIdx === idx;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onJumpBeatInCurrentScene(idx);
                      onClose();
                    }}
                    title={`${b.id} (${b.speakerName}): ${b.text}`}
                    className={`shrink-0 font-mono text-[11px] px-2 py-1 rounded-sm border text-left transition cursor-pointer ${
                      isTargeted
                        ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a] font-bold'
                        : 'bg-[#1e1b18] hover:bg-[#332d28] text-[#e6decb] border-[#4a423b]'
                    }`}
                  >
                    <span className="text-[10px] opacity-75">#{idx + 1}</span>{' '}
                    <strong>{b.id}</strong>
                    {b.trackId ? ` ♪${b.trackId}` : b.mood ? ` ♪${b.mood}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex items-center gap-1 px-4 pt-2.5 bg-[#1e1b18] border-b border-[#3d3630]">
          <button
            type="button"
            onClick={() => setTab('state')}
            className={`font-mono px-3 py-1.5 text-xs font-bold uppercase rounded-t border-t border-x cursor-pointer ${
              tab === 'state'
                ? 'bg-[#2b2724] text-[#fde68a] border-[#524942]'
                : 'bg-[#14110f] text-[#94a3b8] border-transparent hover:text-[#f4efe6]'
            }`}
          >
            1. Week & Campaign State
          </button>
          <button
            type="button"
            onClick={() => setTab('scenes')}
            className={`font-mono px-3 py-1.5 text-xs font-bold uppercase rounded-t border-t border-x cursor-pointer ${
              tab === 'scenes'
                ? 'bg-[#2b2724] text-[#fde68a] border-[#524942]'
                : 'bg-[#14110f] text-[#94a3b8] border-transparent hover:text-[#f4efe6]'
            }`}
          >
            2. Launch Any Scene / Beat ({catalog.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#2b2724]">
          {tab === 'state' ? (
            <div className="space-y-4">
              {/* Instant Screen Shortcuts */}
              <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#3d3630]">
                <span className="font-mono text-[11px] font-bold uppercase text-[#94a3b8] mr-1">
                  Quick Screens:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onOpenHome();
                    onClose();
                  }}
                  className="font-mono px-2.5 py-1 rounded-sm bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-xs font-bold cursor-pointer"
                >
                  Title / Home
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = buildDevJumpState(state, {
                      target: 'prologue',
                      week: 1,
                      captainId,
                      phase: 'start',
                      leaguePoints: 0,
                      campaignStatus: 'in_progress',
                      energyPreset: 'keep',
                      storySuppression: 'none',
                    });
                    onApplyState(next, {
                      screenMode: 'playing',
                      replayPrologue: false,
                      clearManualScene: true,
                    });
                    onClose();
                  }}
                  className="font-mono px-2.5 py-1 rounded-sm bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-xs font-bold text-[#fde68a] cursor-pointer"
                >
                  Opening Prologue (Fresh)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = buildDevJumpState(state, {
                      target: 'captain_select',
                      week: 1,
                      captainId,
                      phase: 'start',
                      leaguePoints,
                      campaignStatus: 'in_progress',
                      energyPreset,
                      storySuppression: 'none',
                    });
                    onApplyState(next, {
                      screenMode: 'playing',
                      replayPrologue: false,
                      clearManualScene: true,
                    });
                    onClose();
                  }}
                  className="font-mono px-2.5 py-1 rounded-sm bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-xs font-bold text-[#93c5fd] cursor-pointer"
                >
                  Captain Select
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenCredits();
                    onClose();
                  }}
                  className="font-mono px-2.5 py-1 rounded-sm bg-[#1e1b18] hover:bg-[#3d3630] border border-[#524942] text-xs font-bold text-[#86efac] cursor-pointer"
                >
                  Champion Credits Roll
                </button>
              </div>

              {/* Captain Selector */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] font-bold uppercase text-[#d8cfc4]">
                  Captain / Story Route
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {DEV_CAPTAIN_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCaptainId(c.id)}
                      className={`font-mono px-2.5 py-2 rounded-sm border text-xs font-bold cursor-pointer transition ${
                        captainId === c.id
                          ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                          : 'bg-[#1e1b18] hover:bg-[#332d28] text-[#f4efe6] border-[#4a423b]'
                      }`}
                    >
                      {c.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Week Picker */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] font-bold uppercase text-[#d8cfc4]">
                  Target Week (Weeks 1–6 = Neglected Gym • Weeks 7–12 = Sunlit Restored Gym)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((w) => {
                    const restored = w >= 7;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeek(w)}
                        className={`font-mono px-2 py-2 rounded-sm border text-left cursor-pointer transition ${
                          week === w
                            ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                            : restored
                              ? 'bg-[#1f2922] hover:bg-[#2a382e] text-[#f4efe6] border-[#3d5243]'
                              : 'bg-[#1e1b18] hover:bg-[#332d28] text-[#f4efe6] border-[#4a423b]'
                        }`}
                      >
                        <div className="text-xs font-black">WEEK {w}</div>
                        <div className="text-[10px] opacity-80 truncate">
                          {WEEK_NOTES[w] ?? (restored ? 'Restored' : 'District')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phase + Points + Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#d8cfc4]">
                    Week Phase
                  </label>
                  <div className="flex flex-col gap-1.5">
                    {(
                      [
                        { id: 'start', label: 'Start of Week (0/3 Training)' },
                        { id: 'post_camp', label: 'Post-Camp (Pre-Match)' },
                        { id: 'post_match', label: 'Post-Match (Ready to Advance)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPhase(opt.id)}
                        className={`font-mono px-2.5 py-1.5 rounded-sm border text-xs font-bold text-left cursor-pointer ${
                          phase === opt.id
                            ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                            : 'bg-[#1e1b18] text-[#e6decb] border-[#4a423b]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#d8cfc4]">
                    League Points & Squad Energy
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 8, 12, 18, 24, 30].map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => setLeaguePoints(pts)}
                        className={`font-mono px-2 py-1 rounded-sm border text-xs font-bold cursor-pointer ${
                          leaguePoints === pts
                            ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                            : 'bg-[#1e1b18] text-[#e6decb] border-[#4a423b]'
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={leaguePoints}
                      onChange={(e) => setLeaguePoints(Number(e.target.value) || 0)}
                      className="w-16 font-mono px-2 py-1 rounded-sm bg-[#14110f] border border-[#524942] text-xs text-[#fde68a] font-bold"
                    />
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    {(
                      [
                        { id: 'keep', label: 'Keep Energy' },
                        { id: 'fresh', label: 'Fresh 100' },
                        { id: 'tired', label: 'Low 35' },
                      ] as const
                    ).map((eOpt) => (
                      <button
                        key={eOpt.id}
                        type="button"
                        onClick={() => setEnergyPreset(eOpt.id)}
                        className={`font-mono px-2 py-1 rounded-sm border text-[11px] font-bold cursor-pointer ${
                          energyPreset === eOpt.id
                            ? 'bg-[#93c5fd] text-[#14110f] border-[#93c5fd]'
                            : 'bg-[#1e1b18] text-[#e6decb] border-[#4a423b]'
                        }`}
                      >
                        {eOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#d8cfc4]">
                    Campaign Status & Auto-Story
                  </label>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'in_progress', label: 'Active' },
                        { id: 'eliminated', label: 'Cut/Out' },
                        { id: 'champion', label: 'Champion' },
                      ] as const
                    ).map((sOpt) => (
                      <button
                        key={sOpt.id}
                        type="button"
                        onClick={() => setCampaignStatus(sOpt.id)}
                        className={`font-mono px-2 py-1 rounded-sm border text-[11px] font-bold cursor-pointer ${
                          campaignStatus === sOpt.id
                            ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                            : 'bg-[#1e1b18] text-[#e6decb] border-[#4a423b]'
                        }`}
                      >
                        {sOpt.label}
                      </button>
                    ))}
                  </div>
                  <select
                    value={storySuppression}
                    onChange={(e) =>
                      setStorySuppression(e.target.value as DevStorySuppression)
                    }
                    className="w-full font-mono mt-1 px-2 py-1.5 rounded-sm bg-[#14110f] border border-[#524942] text-xs text-[#f4efe6]"
                  >
                    <option value="all_triggered">
                      Land on Clean Dashboard (mark triggered scenes seen)
                    </option>
                    <option value="prior_weeks">
                      Trigger Week {week}&apos;s New Story (mark W1–W{Math.max(1, week - 1)} seen)
                    </option>
                    <option value="none">Leave all route scenes unseen</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#3d3630]">
                <button
                  type="button"
                  onClick={() => {
                    const next = buildDevJumpState(state, {
                      target: 'campaign',
                      week,
                      captainId,
                      phase,
                      leaguePoints,
                      campaignStatus,
                      energyPreset,
                      storySuppression,
                    });
                    onApplyState(next, {
                      screenMode: 'playing',
                      replayPrologue: false,
                      clearManualScene: true,
                    });
                    onClose();
                  }}
                  className="font-mono inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#fde68a] hover:bg-[#fef3c7] text-[#14110f] border-2 border-[#0c120f] text-xs font-black uppercase shadow-[3px_3px_0_#0c120f] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Apply Jump → W{week} ({DEV_CAPTAIN_OPTIONS.find((c) => c.id === captainId)?.shortLabel})
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Filters + Scene Picker */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by title, chapter, id (e.g. bleachers, gs1, prologue)..."
                    className="w-full font-mono pl-8 pr-3 py-1.5 rounded-sm bg-[#14110f] border border-[#524942] text-xs text-[#f4efe6] placeholder:text-[#7f91ad]"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ['all', 'All'],
                      ['prologue', 'Prologue'],
                      ['player_01', 'Giovanna'],
                      ['player_02', 'Nara'],
                      ['player_03', 'Sofia'],
                      ['player_04', 'Mara'],
                      ['player_05', 'Nastya'],
                      ['micro_skit', 'Micro-Skits'],
                      ['ending', 'Endings'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCategoryFilter(id)}
                      className={`font-mono px-2 py-0.5 rounded-sm text-[11px] font-bold border cursor-pointer ${
                        categoryFilter === id
                          ? 'bg-[#fde68a] text-[#14110f] border-[#fde68a]'
                          : 'bg-[#1e1b18] text-[#d8cfc4] border-[#4a423b]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="max-h-[46dvh] overflow-y-auto space-y-1.5 pr-1">
                  {filteredCatalog.map((entry) => {
                    const isSelected = selectedEntry?.key === entry.key;
                    return (
                      <button
                        key={entry.key}
                        type="button"
                        onClick={() => setSelectedEntryKey(entry.key)}
                        className={`w-full text-left p-2 rounded-sm border transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#3d342b] border-[#fde68a]'
                            : 'bg-[#1e1b18] hover:bg-[#26211d] border-[#3d3630]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase text-[#fde68a]">
                            {entry.captainLabel} • {entry.scene.chapterLabel}
                          </span>
                          <span className="font-mono text-[10px] text-[#94a3b8]">
                            {entry.scene.beats.length} beats
                          </span>
                        </div>
                        <div className="font-display text-sm font-bold text-[#f4efe6] truncate">
                          {entry.scene.title}
                        </div>
                        <div className="font-mono text-[10px] text-[#94a3b8]">
                          {entry.scene.id}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Beat Picker for Selected Scene */}
              <div className="lg:col-span-6 flex flex-col bg-[#1e1b18] border border-[#4a423b] rounded-sm p-3">
                {selectedEntry ? (
                  <>
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#3d3630]">
                      <div>
                        <div className="font-mono text-[10px] font-bold uppercase text-[#fde68a]">
                          {selectedEntry.scene.chapterLabel} • {selectedEntry.scene.id}
                        </div>
                        <div className="font-display text-base font-black text-[#f4efe6]">
                          {selectedEntry.scene.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onLaunchSceneAtBeat(
                            selectedEntry.scene,
                            selectedBeatIdx,
                            selectedEntry.captainId
                          );
                          onClose();
                        }}
                        className="shrink-0 font-mono inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#fde68a] hover:bg-[#fef3c7] text-[#14110f] border border-[#0c120f] text-xs font-black uppercase cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Play Beat #{selectedBeatIdx + 1}
                      </button>
                    </div>

                    <div className="flex-1 max-h-[46dvh] overflow-y-auto space-y-1.5 pt-2.5 pr-1">
                      {selectedEntry.scene.beats.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBeatIdx(idx)}
                          onDoubleClick={() => {
                            onLaunchSceneAtBeat(
                              selectedEntry.scene,
                              idx,
                              selectedEntry.captainId
                            );
                            onClose();
                          }}
                          className={`w-full text-left p-2 rounded-sm border transition cursor-pointer ${
                            selectedBeatIdx === idx
                              ? 'bg-[#332c24] border-[#fde68a]'
                              : 'bg-[#14110f] hover:bg-[#26211d] border-[#332d28]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
                            <span className="font-bold text-[#fde68a]">
                              #{idx + 1} ({b.id}) • {b.speakerName}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#94a3b8]">
                              <MapPin className="w-3 h-3" />
                              {b.location}
                              {b.trackId ? ` • ♪${b.trackId}` : b.mood ? ` • ♪${b.mood}` : ''}
                            </span>
                          </div>
                          <p className="text-xs text-[#e6decb] line-clamp-2 mt-0.5">
                            {b.text}
                          </p>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="font-mono text-xs text-[#94a3b8] p-4 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" />
                    No matching scenes.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
