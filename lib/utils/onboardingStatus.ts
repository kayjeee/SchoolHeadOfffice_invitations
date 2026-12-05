// Single source of truth for "is this admin's onboarding finished?" and "where do we resume?".
// Reuses the fields already stored on the User document (no schema change):
//   onboarding_completed, onboarding_status.completion_percentage,
//   onboarding_status.completed_steps, onboarding_status.skipped_steps

export const ADMIN_ONBOARDING_STEPS = [
  'create_grades',
  'upload_learners',
  'send_invites',
] as const;

export type AdminOnboardingStep = (typeof ADMIN_ONBOARDING_STEPS)[number];

export interface OnboardingStatusLike {
  onboarding_completed?: boolean | null;
  onboardingCompleted?: boolean | null;
  completion_percentage?: number | string | null;
  completionPercentage?: number | string | null;
  completed_steps?: unknown[] | null;
  skipped_steps?: unknown[] | null;
}

function toNumber(value: unknown): number {
  const parsed =
    typeof value === 'number' ? value : parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Skips are stored either as plain step names or as { step, reason, skipped_at } hashes. */
export function getSkippedStepNames(
  status?: OnboardingStatusLike | null
): string[] {
  const skipped = Array.isArray(status?.skipped_steps)
    ? status?.skipped_steps ?? []
    : [];

  return skipped
    .map((entry) => {
      if (typeof entry === 'string') return entry;
      if (entry && typeof entry === 'object') {
        const record = entry as Record<string, unknown>;
        const name = record.step ?? record.name ?? record.step_name;
        return typeof name === 'string' ? name : null;
      }
      return null;
    })
    .filter((name): name is string => Boolean(name));
}

export function getCompletedStepNames(
  status?: OnboardingStatusLike | null
): string[] {
  const completed = Array.isArray(status?.completed_steps)
    ? status?.completed_steps ?? []
    : [];

  return completed.filter((entry): entry is string => typeof entry === 'string');
}

/**
 * FINISHED RULE (define once, reuse everywhere):
 * onboarding_completed === true OR completion_percentage >= 100.
 */
export function isOnboardingFinished(
  status?: OnboardingStatusLike | null
): boolean {
  if (!status) return false;

  if (status.onboarding_completed === true || status.onboardingCompleted === true) {
    return true;
  }

  const percentage = toNumber(
    status.completion_percentage ?? status.completionPercentage
  );

  return percentage >= 100;
}

/** First admin step that is neither completed nor skipped (null when none is left). */
export function getResumeStep(
  status?: OnboardingStatusLike | null
): AdminOnboardingStep | null {
  if (!status) return ADMIN_ONBOARDING_STEPS[0];

  const done = new Set<string>([
    ...getCompletedStepNames(status),
    ...getSkippedStepNames(status),
  ]);

  return ADMIN_ONBOARDING_STEPS.find((step) => !done.has(step)) ?? null;
}

/**
 * Index of the onboarding screen to resume on.
 * The admin wizard renders: Create Grades (0), Upload Learners (1),
 * Send Invites (2), Completion (3).
 */
export function getResumeStepIndex(
  status?: OnboardingStatusLike | null
): number {
  if (isOnboardingFinished(status)) return ADMIN_ONBOARDING_STEPS.length;

  const step = getResumeStep(status);
  if (!step) return ADMIN_ONBOARDING_STEPS.length;

  return ADMIN_ONBOARDING_STEPS.indexOf(step);
}

/** School slug used by /admin/[schoolSlug]; mirrors backend schoolName.parameterize. */
export function getSchoolSlug(
  school?: Record<string, any> | null
): string | null {
  if (!school) return null;

  const explicit = school.slug || school.school_slug;
  if (typeof explicit === 'string' && explicit.trim()) return explicit.trim();

  const name = school.schoolName || school.school_name || school.name;
  if (typeof name !== 'string' || !name.trim()) return null;

  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
