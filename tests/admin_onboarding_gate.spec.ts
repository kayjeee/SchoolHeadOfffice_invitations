import { test, expect } from '@playwright/test';
import {
  isOnboardingFinished,
  getResumeStep,
  getResumeStepIndex,
  getSchoolSlug,
} from '../lib/utils/onboardingStatus';

// Pure helper tests for the /admin onboarding gate. No browser needed.
test.describe('Admin onboarding gate helpers', () => {
  test('finished when onboarding_completed is true even if percentage is below 100', () => {
    expect(
      isOnboardingFinished({ onboarding_completed: true, completion_percentage: 66.67 })
    ).toBe(true);
  });

  test('finished when completion_percentage reaches 100', () => {
    expect(
      isOnboardingFinished({ onboarding_completed: false, completion_percentage: 100 })
    ).toBe(true);
  });

  test('not finished when neither flag nor percentage says so', () => {
    expect(
      isOnboardingFinished({ onboarding_completed: false, completion_percentage: 66.67 })
    ).toBe(false);
    expect(isOnboardingFinished(null)).toBe(false);
  });

  test('resume step is the first step that is neither completed nor skipped', () => {
    expect(
      getResumeStep({ completed_steps: ['create_grades', 'upload_learners'], skipped_steps: [] })
    ).toBe('send_invites');

    expect(getResumeStep({ completed_steps: [], skipped_steps: [] })).toBe('create_grades');

    expect(
      getResumeStep({
        completed_steps: ['create_grades'],
        skipped_steps: [{ step: 'upload_learners', reason: 'later' }],
      })
    ).toBe('send_invites');

    expect(
      getResumeStepIndex({ completed_steps: ['create_grades'], skipped_steps: [] })
    ).toBe(1);
  });

  test('resume index lands on the completion screen when finished', () => {
    expect(getResumeStepIndex({ onboarding_completed: true })).toBe(3);
  });

  test('school slug prefers the backend slug and otherwise derives it from the name', () => {
    expect(getSchoolSlug({ schoolName: 'Far North Secondary School' })).toBe(
      'far-north-secondary-school'
    );
    expect(getSchoolSlug({ slug: 'cached-slug', schoolName: 'Ignored Name' })).toBe('cached-slug');
    expect(getSchoolSlug(null)).toBeNull();
  });
});
