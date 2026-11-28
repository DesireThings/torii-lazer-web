import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import { beatmapAPI } from '../utils/api';
import { API_BASE_URL } from '../utils/apiBaseUrl';
import type { Beatmapset, Beatmap } from '../types';
import { formatDuration, formatNumber } from '../utils/format';
import { GAME_MODE_NAMES } from '../types';
import { AudioPlayButton, AudioPlayerControls } from '../components/UI/AudioPlayer';
import BeatmapLeaderboard from '../components/Score/BeatmapLeaderboard';
import toast from 'react-hot-toast';
import { isAiSet } from '../utils/beatmapFlags';

const BeatmapPage: React.FC = () => {
  const { beatmapId, beatmapsetId } = useParams<{ beatmapId?: string; beatmapsetId?: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [beatmapset, setBeatmapset] = useState<Beatmapset | null>(null);
  const [selectedBeatmap, setSelectedBeatmap] = useState<Beatmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBeatmapData = async () => {
      const resolveBeatmapsetByBeatmapId = async (
        targetId: number
      ): Promise<{ beatmapset: Beatmapset; beatmap?: Beatmap }> => {
        try {
          const beatmapset = await beatmapAPI.getBeatmapByBeatmapId(targetId);
          const beatmap = beatmapset.beatmaps.find((b: Beatmap) => b.id === targetId);
          return { beatmapset, beatmap };
        } catch {
          // Fallback for maps that are not returned by beatmapset lookup.
          const beatmap = await beatmapAPI.getBeatmap(targetId);
          const beatmapset = await beatmapAPI.getBeatmapset(beatmap.beatmapset_id);
          const matchedBeatmap = beatmapset.beatmaps.find((b: Beatmap) => b.id === targetId) || beatmap;
          return { beatmapset, beatmap: matchedBeatmap };
        }
      };

      const hashMatch = window.location.hash.match(/#[^/]+\/(\d+)/);
      const hashBeatmapId = hashMatch ? parseInt(hashMatch[1], 10) : null;
      
      const targetBeatmapId = beatmapId ? parseInt(beatmapId, 10) : hashBeatmapId;
      const targetBeatmapsetId = beatmapsetId ? parseInt(beatmapsetId, 10) : null;

      if (!targetBeatmapId && !targetBeatmapsetId) {
        setError(t('beatmap.notFound'));
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        let beatmapsetData: Beatmapset;
        let resolvedBeatmap: Beatmap | undefined;

        if (targetBeatmapsetId) {
          beatmapsetData = await beatmapAPI.getBeatmapset(targetBeatmapsetId);
        } else if (targetBeatmapId) {
          if (isNaN(targetBeatmapId)) {
            throw new Error(t('beatmap.notFound'));
          }
          const resolved = await resolveBeatmapsetByBeatmapId(targetBeatmapId);
          beatmapsetData = resolved.beatmapset;
          resolvedBeatmap = resolved.beatmap;
        } else {
          throw new Error(t('beatmap.notFound'));
        }

        setBeatmapset(beatmapsetData);
        
        let targetBeatmap: Beatmap | undefined;
        
        if (targetBeatmapId) {
          targetBeatmap = beatmapsetData.beatmaps.find(
            (beatmap) => beatmap.id === targetBeatmapId
          ) || resolvedBeatmap;
        }
        
        if (targetBeatmap) {
          setSelectedBeatmap(targetBeatmap);
          const mode = targetBeatmap.mode || 'osu';
          const newUrl = `/beatmapsets/${beatmapsetData.id}#${mode}/${targetBeatmap.id}`;
          if (window.location.pathname + window.location.hash !== newUrl) {
            navigate(newUrl, { replace: true });
          }
        } else {
          const firstBeatmap = beatmapsetData.beatmaps[0];
          if (firstBeatmap) {
            setSelectedBeatmap(firstBeatmap);
            const mode = firstBeatmap.mode || 'osu';
            const newUrl = `/beatmapsets/${beatmapsetData.id}#${mode}/${firstBeatmap.id}`;
            navigate(newUrl, { replace: true });
          }
        }

      } catch (error: any) {
        console.error('Failed to fetch beatmap data:', error);
        const message = error?.message === 'Beatmap not found'
          ? t('beatmap.notFound')
          : (error.message || t('beatmap.error'));
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchBeatmapData();
  }, [beatmapId, beatmapsetId, navigate, t]);

  const handleDifficultySelect = (beatmap: Beatmap) => {
    setSelectedBeatmap(beatmap);
    if (beatmapset) {
      const mode = beatmap.mode || 'osu';
      navigate(`/beatmapsets/${beatmapset.id}#${mode}/${beatmap.id}`, { replace: true });
    }
  };

  const formatBPM = (bpm: number) => {
    return Number.isInteger(bpm) ? bpm.toString() : bpm.toFixed(1);
  };

  const getDifficultyColor = (stars: number) => {
    if (stars < 1.5) return 'text-gray-500';
    if (stars < 2.25) return 'text-blue-500';
    if (stars < 3.75) return 'text-green-500';
    if (stars < 5.25) return 'text-yellow-500';
    if (stars < 6.75) return 'text-orange-500';
    return 'text-red-500';
  };

  const getDifficultyPinkShade = (stars: number) => {
    if (stars < 2) return '#FFF0F4';
    if (stars < 3) return '#FFD9E5';
    if (stars < 4) return '#FFC2D6';
    if (stars < 5) return '#FFABC7';
    if (stars < 6) return '#ED8EA6';
    if (stars < 7) return '#E06B8A';
    if (stars < 8) return '#D34871';
    return '#C62558';
  };

  const getDifficultyTextColor = (stars: number) => {
    if (stars < 4) return '#9D2449';
    return '#FFFFFF';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-torii" role="status">
          <span className="sr-only">{t('common.loading', { defaultValue: 'Loading' })}</span>
        </div>
      </div>
    );
  }

  if (error || !beatmapset || !selectedBeatmap) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center max-w-md rounded-2xl border border-white/10 bg-card p-8 shadow-elev-2">
          <h1 className="text-xl sm:text-2xl font-bold text-red-400 mb-4">
            {error || t('beatmap.notFound')}
          </h1>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/beatmaps" className="torii-btn-primary text-sm">
              {t('nav.beatmaps', { defaultValue: 'Browse Beatmaps' })}
            </Link>
            <button type="button" onClick={() => navigate(-1)} className="torii-btn-glass text-sm">
              {t('beatmap.goBack')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const coverUrl = beatmapset.covers?.cover ?? '';
  const safeCoverUrl = coverUrl ? encodeURI(coverUrl).replace(/"/g, '%22') : '';
  const heroBackground = safeCoverUrl
    ? `linear-gradient(rgba(3,0,20,0.45), rgba(3,0,20,0.78)), url("${safeCoverUrl}")`
    : 'linear-gradient(rgba(15,23,42,0.85), rgba(15,23,42,0.95))';
  const apiBaseUrl = API_BASE_URL;
  const selectedMode = selectedBeatmap?.mode || 'osu';
  const downloadUrl = `${apiBaseUrl}/api/v2/beatmapsets/${beatmapset.id}/download?noVideo=true`;

  return (
    <div className="min-h-screen torii-page-stage">
      {/* Hero Section Container */}
      <div className="px-4 sm:px-6 lg:px-8 pt-2 pb-6">
        <div className="max-w-7xl 3xl:max-w-[1536px] mx-auto">
          <div 
            className="relative min-h-[16rem] sm:h-72 overflow-hidden rounded-3xl shadow-elev-2 border border-white/10"
            style={{
              backgroundImage: heroBackground,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#030014]/75" />
            <div className="relative px-5 sm:px-6 lg:px-8 py-6 min-h-[16rem] sm:h-full flex flex-col justify-end">
              <div className="text-white">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-2.5 sm:px-3 py-1 rounded-full torii-badge text-2xs sm:text-xs uppercase tracking-wider bg-torii/90 text-white">
                    {t(`beatmap.status.${beatmapset.status}`, { defaultValue: beatmapset.status })}
                  </span>
                  {beatmapset.video && (
                    <span className="px-2.5 sm:px-3 py-1 bg-red-500/90 text-white rounded-full torii-badge text-2xs sm:text-xs uppercase tracking-wider">
                      VIDEO
                    </span>
                  )}
                  {beatmapset.storyboard && (
                    <span className="px-2.5 sm:px-3 py-1 bg-purple-500/90 text-white rounded-full torii-badge text-2xs sm:text-xs uppercase tracking-wider">
                      STORYBOARD
                    </span>
                  )}
                  {beatmapset.is_local && (
                    <span className="px-2.5 sm:px-3 py-1 bg-red-600/90 text-white rounded-full torii-badge text-2xs sm:text-xs uppercase tracking-wider">
                      {t('beatmap.toriiBadge', { defaultValue: 'Torii' })}
                    </span>
                  )}
                  {isAiSet(beatmapset) && (
                    <span className="px-2.5 sm:px-3 py-1 bg-sky-500/90 text-white rounded-full torii-badge text-2xs sm:text-xs uppercase tracking-wider">
                      {t('beatmap.aiGenBadge', { defaultValue: 'AI gen' })}
                    </span>
                  )}
                </div>
                
                {/* Title and Artist */}
                <div className="flex items-end justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold mb-1 truncate">
                      {beatmapset.title_unicode || beatmapset.title}
                    </h1>
                    <p className="text-base sm:text-xl opacity-95 mb-1 truncate">
                      {t('beatmap.by', { defaultValue: 'by' })} <span className="font-semibold">{beatmapset.artist_unicode || beatmapset.artist}</span>
                    </p>
                    <p className="text-sm sm:text-base opacity-85 truncate">
                      {t('beatmap.mappedByPrefix', { defaultValue: 'mapped by' })}{' '}
                      {beatmapset.user_id ? (
                        <Link
                          to={`/users/${beatmapset.user_id}?mode=${selectedMode}`}
                          className="font-medium hover:text-torii transition-colors underline decoration-white/30 underline-offset-2"
                        >
                          {beatmapset.creator}
                        </Link>
                      ) : (
                        <span className="font-medium">{beatmapset.creator}</span>
                      )}
                    </p>
                  </div>
                  
                  {/* Audio Preview Button */}
                  {beatmapset.preview_url && (
                    <div className="flex-shrink-0">
                      <AudioPlayButton
                        audioUrl={beatmapset.preview_url}
                        size="lg"
                        showProgress={true}
                        className="shadow-2xl hover:scale-105 transition-transform"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl 3xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Difficulty Selection - Horizontal List */}
            <div className="card-standard overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-white/[0.03]">
                <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                  <span className="text-torii">●</span>
                  {t('beatmap.difficulties')}
                </h2>
              </div>
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  {[...beatmapset.beatmaps]
                    .sort((a, b) => a.difficulty_rating - b.difficulty_rating)
                    .map((beatmap) => {
                      const isSelected = selectedBeatmap?.id === beatmap.id;
                      const bgColor = getDifficultyPinkShade(beatmap.difficulty_rating);
                      const textColor = getDifficultyTextColor(beatmap.difficulty_rating);
                      
                      return (
                        <button
                          key={beatmap.id}
                          onClick={() => handleDifficultySelect(beatmap)}
                          data-tooltip-id="difficulty-tooltip"
                          data-tooltip-content={`${beatmap.version} - ${beatmap.difficulty_rating.toFixed(2)}★`}
                          className={`group relative px-4 py-2.5 rounded-full torii-badge transition-all duration-200 font-medium text-sm border-2 ${
                            isSelected
                              ? 'border-torii shadow-lg scale-105'
                              : 'border-transparent hover:border-torii/30 hover:scale-102'
                          }`}
                          style={{
                            backgroundColor: bgColor,
                            color: textColor,
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-base">
                                {beatmap.difficulty_rating.toFixed(2)}
                              </span>
                              <span className="text-sm">★</span>
                            </div>
                            
                          </div>
                          
                          {isSelected && (
                            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 rotate-45 border-r-2 border-b-2 border-torii"
                                 style={{ backgroundColor: bgColor }}
                            />
                          )}
                        </button>
                      );
                    })}
                </div>
                
                <Tooltip 
                  id="difficulty-tooltip"
                  place="top"
                  style={{
                    backgroundColor: '#1e293b',
                    color: '#fff',
                    borderRadius: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  }}
                />
              </div>
            </div>

            {/* Selected Beatmap Details */}
            {selectedBeatmap && (
              <div className="card-standard overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-torii/10 to-transparent">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold text-text-primary">
                      {selectedBeatmap.version}
                    </h2>
                    <span className={`text-xl font-bold tabular-nums ${getDifficultyColor(selectedBeatmap.difficulty_rating)}`}>
                      {selectedBeatmap.difficulty_rating.toFixed(2)}★
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Main Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-white/[0.04] border border-white/10 rounded-xl">
                      <div className="text-2xl font-bold text-torii mb-1 tabular-nums">
                        {formatDuration(selectedBeatmap.total_length)}
                      </div>
                      <div className="text-xs text-text-muted uppercase tracking-wide">
                        {t('beatmap.length')}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-white/[0.04] border border-white/10 rounded-xl">
                      <div className="text-2xl font-bold text-torii mb-1 tabular-nums">
                        {formatBPM(selectedBeatmap.bpm)}
                      </div>
                      <div className="text-xs text-text-muted uppercase tracking-wide">
                        {t('beatmap.bpm')}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-white/[0.04] border border-white/10 rounded-xl">
                      <div className="text-2xl font-bold text-torii mb-1 tabular-nums">
                        {formatNumber(selectedBeatmap.max_combo)}
                      </div>
                      <div className="text-xs text-text-muted uppercase tracking-wide">
                        {t('beatmap.maxCombo')}
                      </div>
                    </div>
                    <div className="text-center p-4 bg-white/[0.04] border border-white/10 rounded-xl">
                      <div className="text-2xl font-bold text-torii mb-1">
                        {GAME_MODE_NAMES[selectedBeatmap.mode as keyof typeof GAME_MODE_NAMES] || selectedBeatmap.mode}
                      </div>
                      <div className="text-xs text-text-muted uppercase tracking-wide">
                        {t('beatmap.mode')}
                      </div>
                    </div>
                  </div>

                  {/* Difficulty Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 border border-white/10 bg-white/[0.02] rounded-xl">
                      <div className="text-lg font-semibold text-text-primary mb-1 tabular-nums">
                        {selectedBeatmap.cs}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {t('beatmap.circleSize')}
                      </div>
                    </div>
                    <div className="text-center p-3 border border-white/10 bg-white/[0.02] rounded-xl">
                      <div className="text-lg font-semibold text-text-primary mb-1 tabular-nums">
                        {selectedBeatmap.ar}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {t('beatmap.approachRate')}
                      </div>
                    </div>
                    <div className="text-center p-3 border border-white/10 bg-white/[0.02] rounded-xl">
                      <div className="text-lg font-semibold text-text-primary mb-1 tabular-nums">
                        {selectedBeatmap.accuracy}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {t('beatmap.overallDifficulty')}
                      </div>
                    </div>
                    <div className="text-center p-3 border border-white/10 bg-white/[0.02] rounded-xl">
                      <div className="text-lg font-semibold text-text-primary mb-1 tabular-nums">
                        {selectedBeatmap.drain}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {t('beatmap.hpDrain')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedBeatmap && (
              <div className="card-standard overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-white/[0.03]">
                  <h2 className="font-heading text-lg font-bold text-text-primary flex items-center gap-2">
                    <span className="text-torii">●</span>
                    {t('beatmap.leaderboard') || 'Leaderboard'}
                  </h2>
                </div>
                <div className="p-0">
                  <BeatmapLeaderboard beatmapId={selectedBeatmap.id} beatmap={selectedBeatmap} />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Beatmapset Info */}
            <div className="card-standard overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-torii/15 to-transparent">
                <h3 className="font-heading text-lg font-bold text-text-primary">
                  {t('beatmap.information')}
                </h3>
              </div>
              <div className="p-6 space-y-4 text-sm">
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.creator')}</span>
                  <span className="font-semibold text-text-primary hover:text-torii transition-colors cursor-pointer">
                    {beatmapset.creator}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.source')}</span>
                  <span className="font-semibold text-text-primary text-right">
                    {beatmapset.source || 'N/A'}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.submitted')}</span>
                  <span className="font-semibold text-text-primary tabular-nums">
                    {new Date(beatmapset.submitted_date).toLocaleDateString()}
                  </span>
                </div>
                {beatmapset.ranked_date && (
                  <>
                    <div className="h-px bg-white/10" />
                    <div className="flex justify-between items-start">
                      <span className="text-text-muted font-medium">{t('beatmap.ranked')}</span>
                      <span className="font-semibold text-text-primary tabular-nums">
                        {new Date(beatmapset.ranked_date).toLocaleDateString()}
                      </span>
                    </div>
                  </>
                )}
                <div className="h-px bg-white/10" />
                
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.lastUpdated')}</span>
                  <span className="font-semibold text-text-primary tabular-nums">
                    {new Date(beatmapset.last_updated).toLocaleDateString()}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.playCount')}</span>
                  <span className="font-semibold text-torii tabular-nums">
                    {formatNumber(beatmapset.play_count)}
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                
                <div className="flex justify-between items-start">
                  <span className="text-text-muted font-medium">{t('beatmap.favouriteCount')}</span>
                  <span className="font-semibold text-torii flex items-center gap-1 tabular-nums">
                    <span>❤</span>
                    {formatNumber(beatmapset.favourite_count)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tags */}
            {beatmapset.tags && (
              <div className="card-standard overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10">
                  <h3 className="font-heading text-lg font-bold text-text-primary">
                    {t('beatmap.tags')}
                  </h3>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap gap-2">
                    {beatmapset.tags.split(' ').filter(tag => tag.trim()).map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-white/[0.06] border border-white/10 text-text-secondary rounded-full text-xs font-medium hover:bg-torii/15 hover:border-torii/30 hover:text-torii transition-colors cursor-pointer"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="card-standard overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10">
                <h3 className="font-heading text-lg font-bold text-text-primary">
                  {t('beatmap.actions')}
                </h3>
              </div>
              <div className="p-6 space-y-3">
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="torii-btn-primary w-full"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t('beatmap.download')}
                </a>
                {beatmapset.preview_url && (
                  <a
                    href={beatmapset.preview_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="torii-btn-glass w-full"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                    {t('beatmap.preview')}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Audio Player Controls */}
      <AudioPlayerControls />
    </div>
  );
};

export default BeatmapPage;

