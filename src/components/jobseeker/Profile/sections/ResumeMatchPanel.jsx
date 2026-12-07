import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box, Stack, Typography, Chip, Button, Alert, Skeleton, CircularProgress,
  LinearProgress, Tooltip, IconButton, Collapse,
} from '@mui/material';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import ExpandLessOutlined from '@mui/icons-material/ExpandLessOutlined';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import RemoveCircleRounded from '@mui/icons-material/RemoveCircleRounded';
import CancelRounded from '@mui/icons-material/CancelRounded';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';

import { FONTS } from '@/constants/profileConstants';

const C = {
  sage: '#7F9E7E',
  sageTint: '#7F9E7E1A',
  amber: '#C8913A',
  amberTint: '#C8913A1A',
  rose: '#B5615B',
  roseTint: '#B5615B1A',
  charcoal: '#273238',
  charcoalMid: '#27323880',
  charcoalSub: '#273238B3',
  border: '#2732381F',
  offWhite: '#F7F7F7',
  surface: '#FFFFFF',
};

const FIT = {
  STRONG:   { label: 'Strong fit',   color: C.sage,  tint: C.sageTint },
  MODERATE: { label: 'Moderate fit', color: C.amber, tint: C.amberTint },
  LOW:      { label: 'Low fit',      color: C.rose,  tint: C.roseTint },
};
const SEVERITY = {
  HIGH:   { label: 'High',   color: C.rose,  tint: C.roseTint },
  MEDIUM: { label: 'Medium', color: C.amber, tint: C.amberTint },
  LOW:    { label: 'Low',    color: C.sage,  tint: C.sageTint },
};
const STATUS = {
  MET:     { Icon: CheckCircleRounded,  color: C.sage,  label: 'Met' },
  PARTIAL: { Icon: RemoveCircleRounded, color: C.amber, label: 'Partly met' },
  MISSING: { Icon: CancelRounded,       color: C.rose,  label: 'Missing' },
};
const DIMENSION_LABELS = {
  responsibilities: 'Responsibilities',
  skills: 'Skills',
  experience: 'Experience',
  education: 'Education',
  domain: 'Domain',
};

const colorFor = (score) => (score >= 75 ? C.sage : score >= 50 ? C.amber : C.rose);

const text = (size, weight = 400, color = C.charcoal) => ({
  fontFamily: FONTS.body, fontSize: size, fontWeight: weight, color, lineHeight: 1.45,
});

const Label = ({ children, sx }) => (
  <Typography sx={{ ...text('0.8125rem', 700), ...sx }}>{children}</Typography>
);

function Pill({ label, color, tint }) {
  return (
    <Chip
      label={label}
      size="small"
      sx={{ ...text('0.6875rem', 600, color), bgcolor: tint, height: 20, '& .MuiChip-label': { px: 1 } }}
    />
  );
}

function ScoreRing({ score, size = 84 }) {
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <CircularProgress variant="determinate" value={100} size={size} thickness={4}
        sx={{ color: C.border, position: 'absolute', inset: 0 }} />
      <CircularProgress variant="determinate" value={score} size={size} thickness={4}
        sx={{ color: colorFor(score), position: 'absolute', inset: 0, '& circle': { strokeLinecap: 'round' } }} />
      <Stack sx={{ alignItems: 'center', justifyContent: 'center', position: 'absolute', inset: 0 }}>
        <Typography sx={text('1.375rem', 700)}>{score}</Typography>
        <Typography sx={text('0.625rem', 600, C.charcoalMid)}>/ 100</Typography>
      </Stack>
    </Box>
  );
}

function Bar({ value }) {
  return (
    <LinearProgress
      variant="determinate"
      value={value}
      sx={{
        height: 4, borderRadius: 2, bgcolor: C.border,
        '& .MuiLinearProgress-bar': { bgcolor: colorFor(value), borderRadius: 2 },
      }}
    />
  );
}

/* ── Lacking areas (aggregated across reviewed JDs) ───────────────────── */

function LackingArea({ area, jobsReviewed }) {
  const sev = SEVERITY[area.severity] || SEVERITY.MEDIUM;
  return (
    <Box sx={{ p: 1.75, border: `1px solid ${C.border}`, borderLeft: `3px solid ${sev.color}`,
      borderRadius: 1.5, bgcolor: C.surface }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.75, flexWrap: 'wrap' }}>
        <Typography sx={text('0.875rem', 700)}>{area.category}</Typography>
        <Pill label={`${sev.label} priority`} color={sev.color} tint={sev.tint} />
        <Typography sx={{ ...text('0.75rem', 500, C.charcoalMid), ml: 'auto' }}>
          in {area.jobs_count} of {jobsReviewed} jobs
        </Typography>
      </Stack>
      <Stack sx={{ gap: 1 }}>
        {area.items.map((item) => (
          <Box key={item.area}>
            <Typography sx={text('0.8125rem', 600)}>{item.area}</Typography>
            {item.detail && <Typography sx={text('0.8125rem', 400, C.charcoalSub)}>{item.detail}</Typography>}
            {item.suggestion && (
              <Stack direction="row" sx={{ gap: 0.5, alignItems: 'flex-start', mt: 0.25 }}>
                <LightbulbOutlined sx={{ fontSize: 15, color: C.amber, mt: '2px' }} />
                <Typography sx={text('0.75rem', 500, C.charcoalSub)}>{item.suggestion}</Typography>
              </Stack>
            )}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

/* ── One JD's in-depth review ─────────────────────────────────────────── */

function JobReview({ job }) {
  const [open, setOpen] = useState(false);
  const meta = [job.company_name, job.job_city, job.experience_required].filter(Boolean).join('  ·  ');
  const dims = Object.entries(job.dimensions || {}).filter(([, d]) => d?.score != null);

  return (
    <Box sx={{ border: `1px solid ${C.border}`, borderRadius: 1.5, bgcolor: C.surface, overflow: 'hidden' }}>
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen((v) => !v))}
        sx={{ p: 1.75, cursor: 'pointer', '&:hover': { bgcolor: C.offWhite } }}
      >
        <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.5 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ ...text('0.875rem', 600), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {job.job_title}
            </Typography>
            {meta && <Typography sx={text('0.75rem', 400, C.charcoalMid)}>{meta}</Typography>}
          </Box>
          {job.method === 'SKILLS_ONLY' && (
            <Tooltip arrow title="The detailed AI review was unavailable, so this score covers required skills only.">
              <span><Pill label="Skills only" color={C.charcoalSub} tint={C.border} /></span>
            </Tooltip>
          )}
          <Typography sx={{ ...text('0.9375rem', 700, colorFor(job.score)), flexShrink: 0 }}>{job.score}%</Typography>
          {open ? <ExpandLessOutlined sx={{ color: C.charcoalMid }} /> : <ExpandMoreOutlined sx={{ color: C.charcoalMid }} />}
        </Stack>
        <Box sx={{ mt: 1 }}><Bar value={job.score} /></Box>
        {job.verdict && (
          <Typography sx={{ ...text('0.8125rem', 400, C.charcoalSub), mt: 1 }}>{job.verdict}</Typography>
        )}
      </Box>

      <Collapse in={open} unmountOnExit>
        <Stack sx={{ gap: 2, p: 1.75, pt: 0.5, borderTop: `1px solid ${C.border}` }}>
          {/* Score breakdown */}
          {dims.length > 0 && (
            <Box sx={{ pt: 1.25 }}>
              <Label sx={{ mb: 1 }}>Score breakdown</Label>
              <Stack sx={{ gap: 1.25 }}>
                {dims.map(([key, d]) => (
                  <Box key={key}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography sx={text('0.75rem', 600, C.charcoalSub)}>{DIMENSION_LABELS[key] || key}</Typography>
                      <Typography sx={text('0.75rem', 700, colorFor(d.score))}>{d.score}%</Typography>
                    </Stack>
                    <Bar value={d.score} />
                    {d.summary && (
                      <Typography sx={{ ...text('0.75rem', 400, C.charcoalMid), mt: 0.5 }}>{d.summary}</Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {/* Responsibility-by-responsibility */}
          {job.responsibilities?.length > 0 && (
            <Box>
              <Label sx={{ mb: 1 }}>Roles & responsibilities</Label>
              <Stack sx={{ gap: 1 }}>
                {job.responsibilities.map((r) => {
                  const st = STATUS[r.status] || STATUS.MISSING;
                  return (
                    <Stack key={r.requirement} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
                      <Tooltip arrow title={st.label}>
                        <st.Icon sx={{ fontSize: 18, color: st.color, mt: '1px', flexShrink: 0 }} />
                      </Tooltip>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={text('0.8125rem', 600)}>{r.requirement}</Typography>
                        {r.evidence && <Typography sx={text('0.75rem', 400, C.charcoalMid)}>{r.evidence}</Typography>}
                      </Box>
                    </Stack>
                  );
                })}
              </Stack>
            </Box>
          )}

          {job.strengths?.length > 0 && (
            <Box>
              <Label sx={{ mb: 0.75 }}>Strengths for this job</Label>
              <Stack component="ul" sx={{ m: 0, pl: 2.25, gap: 0.5 }}>
                {job.strengths.map((s) => (
                  <Typography component="li" key={s} sx={text('0.8125rem', 400, C.charcoalSub)}>{s}</Typography>
                ))}
              </Stack>
            </Box>
          )}

          {job.gaps?.length > 0 && (
            <Box>
              <Label sx={{ mb: 0.75 }}>Where you fall short</Label>
              <Stack sx={{ gap: 1 }}>
                {job.gaps.map((g) => {
                  const sev = SEVERITY[g.severity] || SEVERITY.MEDIUM;
                  return (
                    <Box key={`${g.category}-${g.area}`}>
                      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography sx={text('0.8125rem', 600)}>{g.area}</Typography>
                        <Pill label={sev.label} color={sev.color} tint={sev.tint} />
                      </Stack>
                      {g.detail && <Typography sx={text('0.75rem', 400, C.charcoalSub)}>{g.detail}</Typography>}
                      {g.suggestion && (
                        <Stack direction="row" sx={{ gap: 0.5, alignItems: 'flex-start', mt: 0.25 }}>
                          <LightbulbOutlined sx={{ fontSize: 15, color: C.amber, mt: '2px' }} />
                          <Typography sx={text('0.75rem', 500, C.charcoalSub)}>{g.suggestion}</Typography>
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}

          <Button
            component={RouterLink}
            to={`/jobseeker/job/${job.job_id}`}
            size="small"
            sx={{ ...text('0.8125rem', 600, C.sage), textTransform: 'none', alignSelf: 'flex-start', px: 0 }}
          >
            View job →
          </Button>
        </Stack>
      </Collapse>
    </Box>
  );
}

function LoadingState() {
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
        <Skeleton variant="circular" width={84} height={84} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width="45%" />
          <Skeleton width="75%" />
        </Box>
      </Stack>
      <Typography sx={text('0.8125rem', 400, C.charcoalMid)}>
        Finding every job that matches your headline and reviewing your resume against each one. Results appear as each batch finishes.
      </Typography>
      <Skeleton variant="rounded" height={72} />
      <Skeleton variant="rounded" height={72} />
    </Stack>
  );
}

const VISIBLE_AREAS = 3;
const VISIBLE_JOBS = 5;

const shorten = (value, max = 70) => (value && value.length > max ? `${value.slice(0, max - 1).trim()}…` : value);

export default function ResumeMatchPanel({ match }) {
  const { data, loading, reviewing, error, refresh, resume } = match;
  const [showAllAreas, setShowAllAreas] = useState(false);
  const [showAllJobs, setShowAllJobs] = useState(false);

  const title = data?.query?.text && data.query.source !== 'RESUME_SKILLS' && !data.query.broad
    ? `How your resume fits “${shorten(data.query.text)}” jobs`
    : 'How your resume fits open jobs';

  const wrapper = (children) => (
    <Box sx={{ p: 2.25, border: `1px solid ${C.border}`, borderRadius: 2, bgcolor: C.offWhite }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.75 }}>
        <Typography sx={text('0.9375rem', 700)}>{title}</Typography>
        <Tooltip title="Review again" arrow>
          <span>
            <IconButton size="small" onClick={refresh} disabled={reviewing} aria-label="Review again">
              <RefreshOutlined sx={{ fontSize: 18 }} />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
      {children}
    </Box>
  );

  if (loading && !data) return wrapper(<LoadingState />);
  if (error && !data) {
    return wrapper(
      <Alert severity="warning" sx={text('0.8125rem')}
        action={<Button size="small" onClick={refresh}>Try again</Button>}>
        {error}
      </Alert>,
    );
  }
  if (!data) return null;

  const fit = FIT[data.fit_level] || FIT.LOW;
  const evaluations = data.evaluations || [];
  const areas = data.lacking_areas || [];
  const missing = data.missing_skills || [];

  const notes = [];
  if (data.query?.source === 'RESUME_SKILLS') {
    notes.push('You haven\'t added a resume headline, so jobs were picked using the skills on your resume. Add a headline such as “Backend developer with experience in Python and databases” to target the roles you want.');
  }
  if (data.query?.broad === 'GENERIC_HEADLINE') {
    notes.push(`Your headline “${shorten(data.query.text, 50)}” is very general, so jobs were matched on its plain words. Add your field or main skills (for example “Backend developer with Python and SQL”) for a sharper match.`);
  }
  if (data.jobs_excluded_experience > 0) {
    const n = data.jobs_excluded_experience;
    notes.push(`${n} matching ${n === 1 ? 'job needs' : 'jobs need'} far more experience than your${
      data.candidate_years != null ? ` ${data.candidate_years} ${data.candidate_years === 1 ? 'year' : 'years'}` : ''
    } and ${n === 1 ? 'was' : 'were'} left out.`);
  }
  const skillsOnly = (data.jobs_reviewed || 0) - (data.ai_reviewed || 0);
  if (skillsOnly > 0 && !reviewing && !(data.jobs_pending > 0)) {
    notes.push(`The detailed AI review wasn't available for ${skillsOnly} ${skillsOnly === 1 ? 'job' : 'jobs'}, so ${
      skillsOnly === 1 ? 'its score covers' : 'their scores cover'} required skills only. Use the refresh button to try again later.`);
  }

  const pending = data.jobs_pending || 0;
  const total = (data.jobs_reviewed || 0) + pending;
  const progress = reviewing && pending > 0 && (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
        <Typography sx={text('0.8125rem', 600, C.charcoalSub)}>
          Reviewed {data.jobs_reviewed} of {total} matching jobs…
        </Typography>
        <Typography sx={text('0.75rem', 500, C.charcoalMid)}>Scores update as each job is reviewed</Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={total ? (100 * data.jobs_reviewed) / total : 0}
        sx={{ height: 6, borderRadius: 3, bgcolor: C.border, '& .MuiLinearProgress-bar': { bgcolor: C.sage } }}
      />
    </Box>
  );

  const stalled = !reviewing && pending > 0 && (
    <Alert
      severity="info"
      sx={text('0.8125rem')}
      action={<Button size="small" onClick={resume}>Continue</Button>}
    >
      {pending} matching {pending === 1 ? 'job hasn\'t' : 'jobs haven\'t'} been reviewed yet.
    </Alert>
  );

  if (!evaluations.length && progress) return wrapper(<Stack sx={{ gap: 2 }}>{progress}<LoadingState /></Stack>);
  if (!evaluations.length && stalled) return wrapper(stalled);
  if (!evaluations.length) {
    let message = 'There are no open jobs to compare against right now.';
    if (data.jobs_open && data.jobs_excluded_experience > 0 && !data.jobs_relevant) {
      message = `All the jobs matching “${shorten(data.query?.text, 50)}” need far more experience than your resume shows. Check back as new jobs are posted.`;
    } else if (data.jobs_open) {
      message = `No open jobs match “${shorten(data.query?.text, 50)}” yet. Try a broader headline, or check back as new jobs are posted.`;
    }
    return wrapper(<Typography sx={text('0.8125rem', 400, C.charcoalSub)}>{message}</Typography>);
  }

  return wrapper(
    <Stack sx={{ gap: 2.5, opacity: loading ? 0.6 : 1, transition: 'opacity 140ms ease' }}>
      {error && <Alert severity="warning" sx={text('0.8125rem')}>{error}</Alert>}
      {notes.map((n) => <Alert key={n} severity="info" sx={text('0.8125rem')}>{n}</Alert>)}
      {progress}
      {stalled}

      {/* ── Overall ───────────────────────────────────────────── */}
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
        <ScoreRing score={data.overall_score} />
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'center', mb: 0.75 }}>
            <Pill label={fit.label} color={fit.color} tint={fit.tint} />
            <Typography sx={text('0.75rem', 500, C.charcoalMid)}>Best match {data.best_score}%</Typography>
          </Stack>
          <Typography sx={text('0.8125rem', 400, C.charcoalSub)}>
            {data.jobs_relevant} open {data.jobs_relevant === 1 ? 'job matches' : 'jobs match'} your{' '}
            {data.query?.source === 'RESUME_SKILLS' ? 'resume skills' : 'headline'}. Your resume is compared with the full description of every one of
            them: responsibilities, skills, experience, education and domain.
            {data.jobs_capped > 0 && ` (The ${data.jobs_reviewed + pending} most relevant are reviewed.)`}
          </Typography>
        </Box>
      </Stack>

      {/* ── Areas lacking ─────────────────────────────────────── */}
      {areas.length > 0 && (
        <Box>
          <Label>Areas you're lacking</Label>
          <Typography sx={{ ...text('0.75rem', 400, C.charcoalMid), mb: 1 }}>
            What these jobs expect that your resume doesn't show yet, most common first
          </Typography>
          <Stack sx={{ gap: 1 }}>
            {areas.slice(0, VISIBLE_AREAS).map((a) => (
              <LackingArea key={a.category} area={a} jobsReviewed={data.jobs_reviewed} />
            ))}
            <Collapse in={showAllAreas} unmountOnExit>
              <Stack sx={{ gap: 1 }}>
                {areas.slice(VISIBLE_AREAS).map((a) => (
                  <LackingArea key={a.category} area={a} jobsReviewed={data.jobs_reviewed} />
                ))}
              </Stack>
            </Collapse>
          </Stack>
          {areas.length > VISIBLE_AREAS && (
            <Button size="small" onClick={() => setShowAllAreas((v) => !v)}
              endIcon={showAllAreas ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
              sx={{ ...text('0.8125rem', 600, C.sage), textTransform: 'none', mt: 0.75 }}>
              {showAllAreas ? 'Show fewer' : `Show all ${areas.length} areas`}
            </Button>
          )}
        </Box>
      )}

      {/* ── Missing skills ────────────────────────────────────── */}
      {missing.length > 0 && (
        <Box>
          <Label sx={{ mb: 1 }}>Skills these jobs ask for that your resume lacks</Label>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>
            {missing.map((s) => (
              <Tooltip key={s.skill} arrow title={`Asked for by ${s.jobs_count} of ${data.jobs_reviewed} jobs`}>
                <Chip label={`${s.skill} · ${s.jobs_count}`} size="small"
                  sx={{ ...text('0.75rem', 500, C.rose), bgcolor: C.roseTint, border: `1px solid ${C.rose}33`, height: 24 }} />
              </Tooltip>
            ))}
          </Stack>
        </Box>
      )}

      {/* ── Job-by-job ────────────────────────────────────────── */}
      <Box>
        <Label>Job-by-job review</Label>
        <Typography sx={{ ...text('0.75rem', 400, C.charcoalMid), mb: 1 }}>
          Open a job to see each responsibility checked against your resume
        </Typography>
        <Stack sx={{ gap: 1 }}>
          {evaluations.slice(0, VISIBLE_JOBS).map((job) => <JobReview key={job.job_id} job={job} />)}
          <Collapse in={showAllJobs} unmountOnExit>
            <Stack sx={{ gap: 1 }}>
              {evaluations.slice(VISIBLE_JOBS).map((job) => <JobReview key={job.job_id} job={job} />)}
            </Stack>
          </Collapse>
        </Stack>
        {evaluations.length > VISIBLE_JOBS && (
          <Button size="small" onClick={() => setShowAllJobs((v) => !v)}
            endIcon={showAllJobs ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
            sx={{ ...text('0.8125rem', 600, C.sage), textTransform: 'none', mt: 0.75 }}>
            {showAllJobs ? 'Show fewer' : `Show all ${evaluations.length} jobs`}
          </Button>
        )}
      </Box>
    </Stack>,
  );
}