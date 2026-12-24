export interface SkillScore {
  correct: number;
  wrong: number;
}

export interface ProgressState {
  skills: Record<string, SkillScore>;
  answered: string[];
  guided: string[];
  missions: string[];
}

export const emptyProgress: ProgressState = { skills: {}, answered: [], guided: [], missions: [] };

const KEY = "nordicgrid-progress-v1";

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return emptyProgress;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyProgress;
    const parsed = JSON.parse(raw) as ProgressState;
    return {
      skills: parsed.skills ?? {},
      answered: parsed.answered ?? [],
      guided: parsed.guided ?? [],
      missions: parsed.missions ?? [],
    };
  } catch {
    return emptyProgress;
  }
}

export function saveProgress(progress: ProgressState) {
  window.localStorage.setItem(KEY, JSON.stringify(progress));
}

export function skillRatio(progress: ProgressState, skill: string): number {
  const score = progress.skills[skill];
  if (!score || score.correct + score.wrong === 0) return 0;
  return score.correct / (score.correct + score.wrong);
}

export function readiness(progress: ProgressState, skills: string[]): number {
  if (skills.length === 0) return 0;
  const total = skills.reduce((sum, skill) => sum + skillRatio(progress, skill), 0);
  return Math.round((total / skills.length) * 100);
}
