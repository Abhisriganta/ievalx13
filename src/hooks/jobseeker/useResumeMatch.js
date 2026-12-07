import { useCallback, useEffect, useRef, useState } from 'react';
import profileService from '@/services/api/jobseeker/profileService';
import { unwrapError } from '@/utils/apiError';

// Safety stop: never loop more than this many batch requests per run.
const MAX_BATCHES = 40;
// Batches in a row that may make no progress (another tab is reviewing the
// same jobs, or an AI retry is due) before the hook stops and offers Continue.
const MAX_IDLE_BATCHES = 4;

const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/**
 * Resume ↔ every JD matching the resume headline.
 *
 * The server reviews JDs in batches and reports `jobs_pending`; this hook keeps
 * calling until nothing is pending, updating `data` after every batch so the
 * panel fills in progressively. Re-runs whenever `resumeKey` changes (resume
 * updated_at / filename / headline).
 */
export default function useResumeMatch({ candidateId, hasResume, resumeKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);      // nothing to show yet
  const [reviewing, setReviewing] = useState(false);  // more batches still running
  const [error, setError] = useState('');
  const runId = useRef(0);

  const run = useCallback(async ({ refresh = false, keepData = false } = {}) => {
    const id = ++runId.current;
    const current = () => id === runId.current;

    if (!candidateId || !hasResume) {
      setData(null);
      setError('');
      setLoading(false);
      setReviewing(false);
      return;
    }

    if (!keepData) setLoading(true);
    setReviewing(true);
    setError('');
    try {
      let result = await profileService.resume.match(candidateId, { refresh });
      if (!current()) return;
      setData(result);
      setLoading(false);

      let lastReviewed = result?.jobs_reviewed ?? 0;
      let idle = 0;
      for (let i = 0; i < MAX_BATCHES && result && result.jobs_pending > 0; i += 1) {
        // Server asks us to wait (job claimed by another tab / AI retry due).
        if (result.retry_after_sec) await sleep(result.retry_after_sec * 1000);
        if (!current()) return;
        result = await profileService.resume.match(candidateId);
        if (!current()) return;
        setData(result);
        if ((result?.jobs_reviewed ?? 0) > lastReviewed) {
          lastReviewed = result.jobs_reviewed;
          idle = 0;
        } else if (++idle >= MAX_IDLE_BATCHES) {
          break;                                              // stuck — offer Continue
        }
      }
    } catch (err) {
      if (current()) {
        const { message, fieldErrors } = unwrapError(err);
        setError(fieldErrors?.resume || fieldErrors?.resume_headline || message
          || 'Could not review your resume right now.');
      }
    } finally {
      if (current()) {
        setLoading(false);
        setReviewing(false);
      }
    }
  }, [candidateId, hasResume]);

  useEffect(() => {
    run();
    return () => { runId.current += 1; };                     // cancel on change/unmount
  }, [run, resumeKey]);

  return {
    data,
    loading,
    reviewing,
    error,
    refresh: () => run({ refresh: true }),
    resume: () => run({ keepData: true }),                    // continue pending reviews
  };
}