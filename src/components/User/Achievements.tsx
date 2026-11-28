import React, { useMemo } from 'react';
import { Tooltip } from 'react-tooltip';

interface UserAchievement {
  achievement_id: number;
  achieved_at: string;
}

interface AchievementsProps {
  userAchievements?: UserAchievement[] | unknown[];
}

// Comprehensive achievement data from backend
const ACHIEVEMENTS: Record<number, { name: string; description: string; assets_id: string; category: string }> = {
  // Skill-based achievements (Skill & Dedication)
  1: { name: 'First Spark', description: 'Your first step under the Torii gate.', assets_id: 'osu-skill-pass-1', category: 'Skill & Dedication' },
  2: { name: 'Twin Orbits', description: 'Two stars circling into rhythm.', assets_id: 'osu-skill-pass-2', category: 'Skill & Dedication' },
  3: { name: 'Crescent Rise', description: 'Finding calm precision under the moon.', assets_id: 'osu-skill-pass-3', category: 'Skill & Dedication' },
  4: { name: 'Comet Trail', description: 'Cutting cleanly through faster patterns.', assets_id: 'osu-skill-pass-4', category: 'Skill & Dedication' },
  5: { name: 'Radiant Star', description: 'Shining steady through five-star storms.', assets_id: 'osu-skill-pass-5', category: 'Skill & Dedication' },
  6: { name: 'Winged Crest', description: 'Soaring past the six-star threshold.', assets_id: 'osu-skill-pass-6', category: 'Skill & Dedication' },
  7: { name: 'Crossed Katanas', description: 'Sharp aim and blades in sync.', assets_id: 'osu-skill-pass-7', category: 'Skill & Dedication' },
  8: { name: 'Beacon Halo', description: 'Eight stars of focused clarity.', assets_id: 'osu-skill-pass-8', category: 'Skill & Dedication' },
  9: { name: 'Rising Phoenix', description: 'Reborn through nine-star intensity.', assets_id: 'osu-skill-pass-9', category: 'Skill & Dedication' },
  10: { name: 'Torii Zenith', description: 'Standing at the ten-star summit.', assets_id: 'osu-skill-pass-10', category: 'Skill & Dedication' },
  11: { name: 'Diamond Spark', description: 'A spotless first full combo.', assets_id: 'osu-skill-fc-1', category: 'Skill & Dedication' },
  12: { name: 'Twin Rings', description: 'Two unbroken circles locked together.', assets_id: 'osu-skill-fc-2', category: 'Skill & Dedication' },
  13: { name: 'Laurel Arc', description: 'Crowned in three-star consistency.', assets_id: 'osu-skill-fc-3', category: 'Skill & Dedication' },
  14: { name: 'Starblade', description: 'Four stars sliced without a break.', assets_id: 'osu-skill-fc-4', category: 'Skill & Dedication' },
  15: { name: 'Faceted Jewel', description: 'Five stars held with crystal precision.', assets_id: 'osu-skill-fc-5', category: 'Skill & Dedication' },
  16: { name: 'Blade Wings', description: 'Six-star full combo in full flight.', assets_id: 'osu-skill-fc-6', category: 'Skill & Dedication' },
  17: { name: 'Royal Crown', description: 'Seven stars conquered without a miss.', assets_id: 'osu-skill-fc-7', category: 'Skill & Dedication' },
  18: { name: 'Tremolo', description: 'You\'re not just mashing; you\'re farming.', assets_id: 'osu-skill-fc-8', category: 'Skill & Dedication' },
  19: { name: 'Dragon Crest', description: 'Nine stars tamed from start to finish.', assets_id: 'osu-skill-fc-9', category: 'Skill & Dedication' },
  20: { name: 'Ren\'ai Syndrome', description: 'All the streaming glory and nothing more.', assets_id: 'osu-skill-fc-10', category: 'Skill & Dedication' },
  
  // Combo achievements
  21: { name: '500x Spark', description: '500 hits linked without breaking stride.', assets_id: 'osu-combo-500', category: 'Combo Milestones' },
  22: { name: '750x Surge', description: '750 notes chained in clean rhythm.', assets_id: 'osu-combo-750', category: 'Combo Milestones' },
  23: { name: '1000x Storm', description: 'A thousand consecutive hits.', assets_id: 'osu-combo-1000', category: 'Combo Milestones' },
  24: { name: '2000 Combo', description: 'Two thousand times you\'ve clicked your way to glory!', assets_id: 'osu-combo-2000', category: 'Combo Milestones' },
  
  // Mod introduction achievements
  89: { name: 'Last Breath', description: 'One slip and the run is over.', assets_id: 'all-intro-suddendeath', category: 'Mod Introduction' },
  90: { name: 'Crowned Precision', description: 'Nothing short of perfection.', assets_id: 'all-intro-perfect', category: 'Mod Introduction' },
  91: { name: 'Cracked Crystal', description: 'Sharper edges, tighter windows.', assets_id: 'all-intro-hardrock', category: 'Mod Introduction' },
  92: { name: 'Twin Velocity', description: 'Push the tempo past its normal limits.', assets_id: 'all-intro-doubletime', category: 'Mod Introduction' },
  93: { name: 'Winged Tempo', description: 'Higher pitch, faster pulse.', assets_id: 'all-intro-nightcore', category: 'Mod Introduction' },
  94: { name: 'Blind Strike', description: 'Trust your instincts when the circles fade.', assets_id: 'all-intro-hidden', category: 'Mod Introduction' },
  95: { name: 'Lantern Beam', description: 'A narrow cone of light in the dark.', assets_id: 'all-intro-flashlight', category: 'Mod Introduction' },
  96: { name: 'Feather Touch', description: 'A gentler pace to find your footing.', assets_id: 'all-intro-easy', category: 'Mod Introduction' },
  97: { name: 'Heart Shield', description: 'Keep playing even when the pressure mounts.', assets_id: 'all-intro-nofail', category: 'Mod Introduction' },
  98: { name: 'Snail Drift', description: 'Slow the world down and read every note.', assets_id: 'all-intro-halftime', category: 'Mod Introduction' },
  99: { name: 'Idle Spiral', description: 'Let the spinners turn on their own.', assets_id: 'all-intro-spunout', category: 'Mod Introduction' },
  100: { name: 'Gear Swap', description: 'Reforge the map to your favorite discipline.', assets_id: 'all-intro-conversion', category: 'Mod Introduction' },
  101: { name: 'Arcade Spark', description: 'Just here for the pure fun of it.', assets_id: 'all-intro-fun', category: 'Mod Introduction' },
  
  // Daily Challenge (streak medals)
  102: { name: 'First Seed', description: 'Day one at the shrine.', assets_id: 'all-skill-dc-1', category: 'Daily Challenge' },
  103: { name: 'Growing Branch', description: 'Seven days of steady rhythm.', assets_id: 'all-skill-dc-7', category: 'Daily Challenge' },
  104: { name: 'Shrine Canopy', description: 'Thirty days rooted in the dojo.', assets_id: 'all-skill-dc-30', category: 'Daily Challenge' },

  // Secret achievements (Hush-Hush)
  105: { name: 'Shrine Fortune', description: 'Three auspicious stars aligned.', assets_id: 'all-secret-jackpot', category: 'Hush-Hush' },
  106: { name: 'Unbroken Flame', description: 'No pauses, no mercy, pure stamina.', assets_id: 'all-secret-nonstop', category: 'Hush-Hush' },
  107: { name: 'Warped Hourglass', description: 'Time bends differently inside the shrine.', assets_id: 'all-secret-tidi', category: 'Hush-Hush' },
  109: { name: 'Third Sight', description: 'Three digits etched into your peripheral vision.', assets_id: 'all-secret-when-you-see-it', category: 'Hush-Hush' },
  110: { name: 'Bullseye Drill', description: 'Practice shot right through the heart.', assets_id: 'all-secret-prepared', category: 'Hush-Hush' },
  111: { name: 'Shattered Guard', description: 'Throw defense to the wind and brace for impact.', assets_id: 'all-secret-reckless', category: 'Hush-Hush' },
  112: { name: 'Moonlit Lantern', description: 'The lantern dims; only rhythm lights the way.', assets_id: 'all-secret-lightsout', category: 'Hush-Hush' },
  113: { name: 'Shutter Dodge', description: 'Too quick for the lens to catch.', assets_id: 'all-secret-uguushy', category: 'Hush-Hush' },
  114: { name: 'Eclipsed Sun', description: 'A brilliant run cracked right at the edge.', assets_id: 'all-secret-nuked', category: 'Hush-Hush' },
  116: { name: 'Shell Pace', description: 'Slow, steady, and unshakeable.', assets_id: 'all-secret-slowandsteady', category: 'Hush-Hush' },
  117: { name: 'Winged Chrono', description: 'Outrunning the clock before it ticks.', assets_id: 'all-secret-ntts', category: 'Hush-Hush' },
  120: { name: 'Pure Facet', description: 'Cut clean, sharp, and without a single flaw.', assets_id: 'all-secret-impeccable', category: 'Hush-Hush' },
  121: { name: 'Orbiting Astrolabe', description: 'Ancient cycles spinning in your memory.', assets_id: 'all-secret-aeon', category: 'Hush-Hush' },
  129: { name: 'Even Scales', description: 'Measured precision weighed in the balance.', assets_id: 'all-secret-deliberation', category: 'Hush-Hush' },
  130: { name: 'Refracted Beam', description: 'One clean strike split into pure light.', assets_id: 'all-secret-clarity', category: 'Hush-Hush' },
  131: { name: 'Clockwork Lotus', description: 'Mechanical harmony blooming on its own.', assets_id: 'all-secret-autocreation', category: 'Hush-Hush' },
  132: { name: 'Unique Seal', description: 'Leave your own mark on every note.', assets_id: 'all-secret-identity', category: 'Hush-Hush' },
  133: { name: 'Hairline Edge', description: "Separated from disaster by a blade's width.", assets_id: 'all-secret-skinoftheteeth', category: 'Hush-Hush' },
  134: { name: 'Triad Vortex', description: 'Three swirling currents pulled into chaos.', assets_id: 'all-secret-meticulousmayhem', category: 'Hush-Hush' },
  135: { name: 'Can He Even Hear Anything?', description: 'Tuned to the heavens — for better or for much, much worse.', assets_id: 'torii-secret-pitch-high', category: 'Hush-Hush' },
  136: { name: 'From The Abyss', description: 'Tuned to depths the surface was never meant to hear.', assets_id: 'torii-secret-pitch-low', category: 'Hush-Hush' },
};

const AchievementMedal: React.FC<{
  achievementId: number;
  achieved: boolean;
  achievedAt?: string;
}> = ({ achievementId, achieved, achievedAt }) => {
  const ach = ACHIEVEMENTS[achievementId];
  if (!ach) return null;

  const tooltipId = `ach-${achievementId}`;
  const awardedDate = achievedAt ? new Date(achievedAt).toLocaleDateString() : '';
  const imageUrl = `/image/achievement_images/${ach.assets_id}@2x.png`;

  return (
    <div className="relative">
      <button
        className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center transition-all duration-150 cursor-help ${
          achieved
            ? 'hover:scale-105'
            : 'opacity-40 grayscale saturate-50'
        }`}
        data-tooltip-id={tooltipId}
        data-tooltip-content={`${ach.name}${awardedDate ? '\n' + awardedDate : ''}`}
      >
        <img
          src={imageUrl}
          alt={ach.name}
          className="w-full h-full object-contain"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/image/logos/torii-512.png';
          }}
        />
      </button>
      <Tooltip id={tooltipId} place="top" style={{ maxWidth: '220px', padding: '8px 12px' }} />
    </div>
  );
};

const Achievements: React.FC<AchievementsProps> = ({ userAchievements = [] }) => {
  const normalizedAchievements: UserAchievement[] = Array.isArray(userAchievements)
    ? userAchievements.filter(
      (a): a is UserAchievement =>
        typeof a === 'object' &&
        a !== null &&
        typeof (a as UserAchievement).achievement_id === 'number' &&
        typeof (a as UserAchievement).achieved_at === 'string',
    )
    : [];

  const achievedIds = new Set(normalizedAchievements.map((a) => a.achievement_id));
  const achievedMap = new Map(normalizedAchievements.map((a) => [a.achievement_id, a.achieved_at]));

  // Get all available achievement IDs
  const allIds = Object.keys(ACHIEVEMENTS).map(Number).sort((a, b) => a - b);

  // Group by category
  const categories = useMemo(() => {
    const grouped: Record<string, number[]> = {};
    for (const id of allIds) {
      const ach = ACHIEVEMENTS[id];
      if (!grouped[ach.category]) grouped[ach.category] = [];
      grouped[ach.category].push(id);
    }
    return grouped;
  }, [allIds]);

  // Get latest 3 achieved
  const latestAchieved = useMemo(() => {
    return [...normalizedAchievements]
      .sort((a, b) => new Date(b.achieved_at).getTime() - new Date(a.achieved_at).getTime())
      .slice(0, 3);
  }, [normalizedAchievements]);

  return (
    <div className="w-full space-y-6">
      {/* Latest Section */}
      {latestAchieved.length > 0 && (
        <div className="border-t border-blue-400/50 pt-3">
          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-3">Latest</h3>
          <div className="flex flex-wrap gap-2">
            {latestAchieved.map((ach, idx: number) => (
              <AchievementMedal
                key={`latest-${idx}`}
                achievementId={ach.achievement_id}
                achieved={true}
                achievedAt={ach.achieved_at}
              />
            ))}
          </div>
        </div>
      )}

      {/* Category Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(categories).map(([category, ids]) => (
          <div key={category} className="border-t border-blue-400/50 pt-3 space-y-2">
            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 tracking-wide">
              {category}
            </h4>
            <div className="flex flex-wrap gap-2">
              {ids.map((id) => (
                <AchievementMedal
                  key={`${category}-${id}`}
                  achievementId={id}
                  achieved={achievedIds.has(id)}
                  achievedAt={achievedMap.get(id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Achievements;

