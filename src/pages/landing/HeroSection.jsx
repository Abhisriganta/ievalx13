import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Typography, Stack, Container, Paper } from "@mui/material";
import { C, FONT, REDUCED } from "./theme";
import { useCounter, useInView } from "./hooks";
import { FadeUp } from "./primitives";
import { HERO_PERSON } from "./data";
import heroPersonArt from "../../assets/images/Herosection.png";
import JobSearchBar from "./JobSearchBar";
import HeroVideoShowcase from "./HeroVideoShowcase";


/* Headline jobs figure on the stat card — one place to change it. */
const HERO_JOBS_STAT = { value: 5, suffix: " lakh+", label: "Jobs to explore", icon: "💼" };

/* Popular search chips under the search bar (Naukri-style).
   Each opens /jobs with the matching filter. */
const POPULAR_SEARCHES = [
  { label: "Fresher",          params: { exp: "Fresher" } },
  { label: "Remote",           params: { q: "Remote" } },
  { label: "Software",         params: { q: "Software" } },
  { label: "Internship",       params: { q: "Intern" } },
  { label: "Data",             params: { q: "Data" } },
  { label: "Sales",            params: { q: "Sales" } },
  { label: "Marketing",        params: { q: "Marketing" } },
  { label: "HR",               params: { q: "HR" } },
  { label: "Finance",          params: { q: "Finance" } },
  { label: "Design",           params: { q: "Design" } },
  { label: "Engineering",      params: { q: "Engineering" } },
  { label: "Customer Support", params: { q: "Customer Support" } },
  { label: "Banking",          params: { q: "Banking" } },
  { label: "Healthcare",       params: { q: "Healthcare" } },
];


/* ══ HERO VIEWS — "For Jobseekers" / "For Companies" toggle ═══════════════
   Each view has its own 3 benchmark headlines, sub-line and buttons.
   The headline rotates through its 3 quotes, then the toggle flips to the
   other view by itself. Every number is a real product figure:
   100 JDs (IRS) · 6 competencies (CIR) · 37 proctoring checks · IAEM on
   every live interview · 5 lakh+ jobs (HERO_JOBS_STAT). */
const HERO_VIEWS = {
  seeker: {
    tab: "For Jobseekers",
   quotes: [
      { bold: "Find the Right", accent: "Opportunity.", light: "Show What You're Capable Of." },
      { bold: "Your Skills.",   accent: "Your Score.",  light: "Your Next Opportunity." },
      { bold: "5 Lakh+ Jobs",   accent: "One Search",   light: "At Verified Companies" },
      { bold: "Earn Your",      accent: "TrueScore.",   light: "Unlock the Career You Deserve." },
    ],
    subs: [
      "Upload your resume for an instant |IRS| score, take one AI interview for your |CIR|, and get matched to real jobs at verified companies.",
      "One |proctored| AI interview scores you on |6 competencies|. Your |CIR| travels with every application — no repeat rounds.",
      "|IRS| matches your profile to |5 lakh+ jobs| instantly. Every company is verified, every role is |IAEM|-audited.",
      "Your |CIR| is proof of what you can do. |IAEM|-audited, |proctored|, and bias-free — companies trust it, so should you.",
    ],
  },
  company: {
    tab: "For Companies",
    quotes: [
      { bold: "Hire on Proof",           accent: "35+ Checks",                 light: "In Every AI Interview" },
      { bold: "Every Candidate Scored.", accent: "Every Interviewer Audited.", light: "Every Hire Defensible." },
      { bold: "Don't Just Fill",         accent: "Positions.",                 light: "Build the Right Teams." },
      { bold: "Get 100% of the",        accent: "Outcomes.",                   light: "With 0% of the Efforts." },
    ],
    subs: [
      "Every AI interview runs |35+ proctoring checks|. |IAEM| audits the interviewer before you even see the shortlist.",
      "Every candidate gets a |CIR| score. Every interviewer is |IAEM|-reviewed. Your hiring decision is backed by data, not gut feel.",
      "|IRS| brings matched CVs the moment you post a JD. Ranked by |CIR| score, filtered by skill — build teams that last.",
      "Post a JD, |IRS| matches instantly. Candidates complete |proctored| AI rounds, |IAEM| audits every interview — you just pick the best.",
    ],
  },
};
const HERO_VIEW_ORDER = ["seeker", "company"];


/* Feature chips (company view, in place of the job search) — each opens its page */
const HERO_FEATURES = [
  { label: "IRS Instant Match", to: "/platform/resume-builder" },
  { label: "Quick Interview",   to: "/platform/quick-interview" },
  { label: "AI Interview",      to: "/services/ai-interviews" },
  { label: "IAEM Audit",        to: "/platform/iaem" },
  { label: "Proctoring",        to: "/services/assessments" },
  { label: "CIR",               to: "/platform/quick-interview" },
];

/* Trust bar under the hero content */
const HERO_TRUST = [
  { value: "5 lakh+",  label: "Jobs to explore" },
  { value: "Verified", label: "Companies only" },
  { value: "35+",      label: "Proctoring checks" },
  { value: "Every",    label: "Interviewer audited" },
];


/* Company logo circles — swap per toggle.
   Jobseeker → MNC / service companies + Lanciere.
   Company   → product-based companies. */
const HERO_LOGOS_SEEKER = [
  { name: "Accenture",             domain: "accenture.com",  fallback: "#A100FF" },
  { name: "Tata",                  domain: "tata.com",       fallback: "#486AAE" },
  { name: "Wipro",                 domain: "wipro.com",      fallback: "#44225D" },
  { name: "Lanciere Technologies", src: "/lanciere-logo.png", fallback: "#1E88E5" },
  { name: "HCL",                   domain: "hcl.com",     fallback: "#0B57A0" },
  { name: "CGI",                   domain: "cgi.com",        fallback: "#E31937" },
  { name: "Deloitte",              domain: "deloitte.com",   fallback: "#86BC25" },
  { name: "EY",                    domain: "ey.com",         fallback: "#FFE600" },
];
const HERO_LOGOS_COMPANY = [
  { name: "Microsoft",   domain: "microsoft.com",  fallback: "#5E5E5E" },
  { name: "Google",       domain: "google.com",     fallback: "#4285F4" },
  { name: "Amazon",       domain: "amazon.com",     fallback: "#FF9900" },
  { name: "Wells Fargo",  domain: "wellsfargo.com", fallback: "#D71E28" },
  { name: "Oracle",       domain: "oracle.com",     fallback: "#F80000" },
  { name: "Apple",        domain: "apple.com",      fallback: "#555555" },
  { name: "SAP",          domain: "sap.com",        fallback: "#008FD3" },
];
const QUOTE_MS = 4600;

/* Render "|keyword|" segments as highlighted spans (sage bold) */
function HighlightedSub({ text }) {
  const parts = text.split(/\|([^|]+)\|/);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <Box key={i} component="span" sx={{ fontWeight: 700, color: C.sageDark }}>{part}</Box>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}



function HeroQuoteRotator({ quotes, idx, quoteKey, onPick, pausedRef, dark }) {
  const q = quotes[idx];

  return (
    <Box
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
    >
      <Typography component="h1" sx={{ fontFamily: FONT, color: C.ink, m: 0 }}>
        <Box
          key={quoteKey}
          sx={{
            minHeight: { xs: 96, sm: 120, md: 150, lg: 166 },
            "@keyframes heroLineIn": {
              from: { opacity: 0, transform: "translateY(26px)" },
              to:   { opacity: 1, transform: "translateY(0)" },
            },
            "@keyframes heroRuleIn": {
              from: { transform: "scaleX(0)" },
              to:   { transform: "scaleX(1)" },
            },
          }}
        >
          {/* bold line 1 */}
          <Box component="span" sx={{
            display: "block", fontWeight: 800,
            fontSize: { xs: 30, sm: 38, md: 48, lg: 54 }, lineHeight: 1.06,
            letterSpacing: "-1px", whiteSpace: "nowrap",
            animation: REDUCED ? "none" : "heroLineIn .65s cubic-bezier(0.22,1,0.36,1) both",
          }}>
            {q.bold}
          </Box>
          {/* bold line 2 — the sage accent words */}
          <Box component="span" sx={{
            display: "block", fontWeight: 800,
            fontSize: { xs: 30, sm: 38, md: 48, lg: 54 }, lineHeight: 1.06,
            letterSpacing: "-1px", whiteSpace: "nowrap",
            animation: REDUCED ? "none" : "heroLineIn .65s cubic-bezier(0.22,1,0.36,1) .1s both",
          }}>
            <Box component="span" sx={{
              position: "relative", display: "inline-block",
              fontStyle: "italic", color: C.sageDark, pr: "0.06em",
              "&::after": {
                content: '""', position: "absolute", left: "2%", right: "4%",
                bottom: { xs: 2, md: 5 }, height: { xs: 4, md: 6 },
                borderRadius: 999, bgcolor: C.sage, opacity: 0.45,
                transformOrigin: "left center",
                animation: REDUCED ? "none" : "heroRuleIn .5s cubic-bezier(0.22,1,0.36,1) .5s both",
              },
            }}>
              {q.accent}
            </Box>
          </Box>
          {/* light line 3 */}
          <Box component="span" sx={{
            display: "block", fontWeight: 400,
           fontSize: { xs: 22, sm: 28, md: 36, lg: 40 }, lineHeight: 1.14,
            whiteSpace: "nowrap",
            animation: REDUCED ? "none" : "heroLineIn .65s cubic-bezier(0.22,1,0.36,1) .2s both",
          }}>
            {q.light}
          </Box>
        </Box>
      </Typography>

      {/* quote dots — jump anywhere; active pill is sage (jobseekers) or ink (companies) */}
      <Stack direction="row" spacing={0.875} sx={{ mt: 2.25, alignItems: "center" }}>
        {quotes.map((hq, i) => {
          const on = idx === i;
          const activeBg = dark ? C.ink : C.sage;
          return (
            <Box
              key={`${hq.bold}-${i}`}
              onClick={() => onPick(i)}
              role="button" tabIndex={0}
              aria-label={`Show headline ${i + 1}`}
              aria-current={on || undefined}
              onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(i); } }}
              sx={{
                height: 7, borderRadius: 999, cursor: "pointer", outline: "none",
                width: on ? 22 : 7,
                bgcolor: on ? activeBg : "rgba(31,31,31,0.18)",
                transition: REDUCED ? "none" : "all .35s cubic-bezier(0.22,1,0.36,1)",
                "&:hover, &:focus-visible": { bgcolor: on ? activeBg : "rgba(31,31,31,0.38)" },
              }}
            />
          );
        })}
      </Stack>
    </Box>
  );
}

/* ══ floating info cards around the person (desktop only) ═══════════════
   Shown per view; the hidden view's cards fade out in place. */
function HeroInfoCard({ show, sx, glow = false, children }) {
  return (
    <Paper elevation={0} aria-hidden={!show} sx={{
      position: "absolute", zIndex: 6, display: { xs: "none", md: "block" },
      bgcolor: "#fff", borderRadius: 3.5, p: "16px 18px", textAlign: "left",
      boxShadow: glow
        ? "0 0 0 6px rgba(63,209,122,0.12), 0 0 50px rgba(63,209,122,0.45), 0 24px 55px rgba(31,49,43,0.25)"
        : "0 18px 45px rgba(31,49,43,0.18)",
      border: glow ? "2px solid rgba(63,209,122,0.55)" : "none",
      opacity: show ? 1 : 0,
      pointerEvents: show ? "auto" : "none",
      translate: show ? "0 0" : "0 14px",
      transition: REDUCED ? "none" : "opacity .45s cubic-bezier(0.22,1,0.36,1), translate .45s cubic-bezier(0.22,1,0.36,1)",
      ...sx,
    }}>
      {children}
    </Paper>
  );
}

function CardTitle({ icon, children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      {icon && (
        <Box component="span" aria-hidden="true" sx={{
          width: 28, height: 28, borderRadius: "9px", bgcolor: C.sageSoft,
          display: "grid", placeItems: "center", fontSize: 14, flexShrink: 0,
        }}>{icon}</Box>
      )}
      <Typography sx={{ fontFamily: FONT, fontSize: 14, fontWeight: 700, color: C.ink }}>{children}</Typography>
    </Stack>
  );
}

function CardText({ children, sx }) {
  return <Typography sx={{ fontFamily: FONT, fontSize: 12.5, color: C.muted, lineHeight: 1.45, mt: 0.625, ...sx }}>{children}</Typography>;
}

/* ══ combined IRS + CIR card (bottom-right) — content follows the toggle ══ */
function ScoreCard({ show, isCompany, sx }) {
  return (
    <HeroInfoCard show={show} sx={{ width: 255, ...sx }}>
      {/* IRS */}
           <CardTitle icon="🔍">{isCompany ? "Match Score" : "IRS: Resume Score"}</CardTitle>
      <CardText>
        {isCompany
          ? "Post a JD, get matched CVs instantly, ranked by Quick Interview score, location and salary."
          : "Scored against the last 100 same-skill JDs."}
      </CardText>
      {!isCompany && (
        <CardText sx={{ color: C.ink, fontWeight: 600, mt: 0.75 }}>Missing: Docker · REST APIs · SQL</CardText>
      )}

      {/* CIR */}
      <Box sx={{
        display: "flex", alignItems: "center", gap: 1.25,
        mt: 1.5, pt: 1.5, borderTop: `1px solid ${C.line}`,
      }}>
        <Box sx={{
          width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
          background: `conic-gradient(${C.sageDark} 87%, #E3EBE7 0)`,
          display: "grid", placeItems: "center",
        }}>
          <Box sx={{
            width: 36, height: 36, borderRadius: "50%", bgcolor: "#fff",
            display: "grid", placeItems: "center",
            fontFamily: FONT, fontWeight: 800, fontSize: 14, color: C.ink,
          }}>87</Box>
        </Box>
        <Box>
          <Typography sx={{ fontFamily: FONT, fontSize: 14, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>CIR Score</Typography>
          <CardText sx={{ mt: 0.25 }}>One interview · 6 competencies scored</CardText>
        </Box>
      </Box>
    </HeroInfoCard>
  );
}

/* ══ hero person ════════════════════════════════════════════════════════
   Frameless by construction — there is NO arch/crop/shadow code path left.
   Source order:
     1. HERO_PERSON.src (optional custom transparent cutout from data.jsx)
     2. the bundled flat illustration (src/assets/hero-person.svg) — shipped
        inside the build, so it can never fail to load
   If a custom cutout errors, we drop to the bundled art, never to a frame. */
function HeroPersonImage() {
  const [failedCustom, setFailedCustom] = useState(false);
  const custom = HERO_PERSON.src && !failedCustom;
  return (
    <Box
      component="img"
      src={custom ? HERO_PERSON.src : heroPersonArt}
      alt={HERO_PERSON.alt}
      loading="eager"
      onError={() => { if (custom) setFailedCustom(true); }}
      sx={{
        display: "block",
        position: "relative", zIndex: 3,
        width: { xs: "min(84vw, 320px)", md: 420, lg: 470 },
        height: "auto",
        maxHeight: { xs: "min(112vw, 430px)", md: 530, lg: 590 },
        objectFit: "contain", objectPosition: "center",
        animation: REDUCED ? "none" : "heroPhotoIn 1.1s cubic-bezier(0.22,1,0.36,1) 0.35s both",
        "@keyframes heroPhotoIn": {
          from: { opacity: 0, transform: "translateY(60px)" },
          to:   { opacity: 1, transform: "translateY(0)" },
        },
      }}
    />
  );
}

function CompanyLogoChip({ name, domain, src, fallback }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <Box component="span" sx={{
      width: 26, height: 26, borderRadius: "50%", bgcolor: fallback,
      color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: FONT, fontSize: 13, fontWeight: 700,
    }}>
      {name.length <= 4 ? name : name[0]}
    </Box>
  ) : (
    <Box
      component="img"
      src={src || `https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
      alt={`${name} logo`}
      loading="lazy"
      onError={() => setFailed(true)}
      sx={{ width: src ? 32 : 26, height: src ? 32 : 26, display: "block", objectFit: "contain" }}
    />
  );
}

function HiredStatCard() {
  const [ref, visible] = useInView(0.3);
  const count = useCounter(HERO_JOBS_STAT.value, 1600, visible);
  const stat = HERO_JOBS_STAT;
  // Each bar: entry height + a gentle continuous "breathe" range + timing offsets.
  const bars = [
    { h: 48, c: C.ink,  amp: 10, dur: 2.6, delay: 0.0 },
    { h: 64, c: C.ink,  amp: 14, dur: 2.9, delay: 0.3 },
    { h: 40, c: C.ink,  amp: 9,  dur: 2.4, delay: 0.6 },
    { h: 86, c: C.sage, amp: 12, dur: 3.1, delay: 0.15 },
    { h: 52, c: C.ink,  amp: 13, dur: 2.7, delay: 0.45 },
    { h: 66, c: C.sage, amp: 15, dur: 3.0, delay: 0.2 },
    { h: 44, c: C.ink,  amp: 10, dur: 2.5, delay: 0.5 },
  ];

  return (
    <Paper
      ref={ref}
      elevation={0}
      sx={{
        position: "absolute", left: { md: 0 }, top: { md: 0 }, display: { xs: "none", md: "block" },
        bgcolor: "#fff", borderRadius: 3.5, p: "16px 22px",
        boxShadow: "0 22px 55px rgba(31,49,43,0.18)", zIndex: 6,
        minWidth: 148, textAlign: "center",
        // Entry: the whole card fades + lifts in.
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(18px) scale(0.94)",
        transition: REDUCED ? "none" : "opacity .6s cubic-bezier(0.22,1,0.36,1), transform .6s cubic-bezier(0.22,1,0.36,1)",
        // Continuous idle float once settled.
        animation: (visible && !REDUCED) ? "statFloat 5s ease-in-out .8s infinite" : "none",
        "@keyframes statFloat": {
          "0%,100%": { transform: "translateY(0) scale(1)" },
          "50%":     { transform: "translateY(-6px) scale(1)" },
        },
      }}
    >
      <Stack direction="row" spacing={0.875} sx={{ justifyContent: "center", alignItems: "center" }}>
        <Typography sx={{
          fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.ink, lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}>
          {`${count}${stat.suffix}`}
        </Typography>
        <Box component="span" sx={{
          fontSize: 16, lineHeight: 1, display: "inline-block",
          transformOrigin: "bottom center",
          animation: (visible && !REDUCED) ? "briefcaseBob 2.4s ease-in-out infinite" : "none",
          "@keyframes briefcaseBob": {
            "0%,100%": { transform: "translateY(0) rotate(0deg)" },
            "30%":     { transform: "translateY(-3px) rotate(-8deg)" },
            "60%":     { transform: "translateY(-1px) rotate(6deg)" },
          },
        }}>
          {stat.icon}
        </Box>
      </Stack>

      <Stack direction="row" spacing={0.625} sx={{ justifyContent: "center", alignItems: "flex-end", my: 1.375, height: 40 }}>
        {bars.map((b, i) => (
          <Box
            key={i}
            sx={{
              width: { xs: "min(72vw, 7px)", sm: 7 }, borderRadius: "3px 3px 0 0",
              bgcolor: b.c,
              transformOrigin: "bottom center",
              // Entry grow from the baseline.
              height: visible ? `${b.h}%` : "10%",
              transition: REDUCED ? "none"
                : `height .7s cubic-bezier(0.34,1.56,0.64,1) ${0.2 + i * 0.07}s`,
              // After entry, breathe forever via scaleY (composited, no layout cost).
              animation: (visible && !REDUCED)
                ? `barBreathe${i} ${b.dur}s ease-in-out ${1 + b.delay}s infinite`
                : "none",
              [`@keyframes barBreathe${i}`]: {
                "0%,100%": { transform: "scaleY(1)" },
                "50%":     { transform: `scaleY(${1 + b.amp / b.h})` },
              },
            }}
          />
        ))}
      </Stack>

      <Typography sx={{ fontFamily: FONT, fontSize: 12, color: "#8A8F8B" }}>
        {stat.label}
      </Typography>
    </Paper>
  );
}

export default function HeroSection({ onHowItWorks, onCompaniesClick }) {
  const navigate = useNavigate();

  /* toggle + headline rotation: 3 quotes per view, then the view flips */
  const [view, setView] = useState("seeker");
  const [qIdx, setQIdx] = useState(0);
  const [cycle, setCycle] = useState(0);
  const pausedRef = useRef(false);
  const V = HERO_VIEWS[view];
  const isCompany = view === "company";

  useEffect(() => {
    const t = setTimeout(() => {
      if (pausedRef.current || document.hidden) { setCycle(c => c + 1); return; }
      if (qIdx < HERO_VIEWS[view].quotes.length - 1) {
        setQIdx(qIdx + 1);
      } else {
        setView(v => HERO_VIEW_ORDER[(HERO_VIEW_ORDER.indexOf(v) + 1) % HERO_VIEW_ORDER.length]);
        setQIdx(0);
      }
    }, QUOTE_MS);
    return () => clearTimeout(t);
  }, [view, qIdx, cycle]);

  const pickView  = (v) => { setView(v); setQIdx(0); setCycle(c => c + 1); };
  const pickQuote = (i) => { setQIdx(i); setCycle(c => c + 1); };



  /* 🔧 SEARCH REDIRECT — the popup results modal is gone. Searching now
     navigates to the dedicated /jobs results page with the filters encoded
     in the URL (?q=&exp=&loc=), Naukri/Indeed-style. */
  const goToResults = ({ query, experience, location }) => {
    const params = new URLSearchParams();
    if (query)      params.set("q",   query);
    if (experience) params.set("exp", experience);
    if (location)   params.set("loc", location);
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : "/jobs");
  };

  return (
    <>
      {/* ══ HERO WRAPPER — pale sage bg with the reference's layered diagonal
             geometry on the right (continuous behind nav + hero) ══ */}
      <Box sx={{
        bgcolor: C.hero, position: "relative",
        clipPath: { md: "polygon(0 0, 100% 0, 100% 92%, 0 100%)" },
        pb: { xs: 6, md: 0 },
        /* 108vh: the bottom clip-path slices ~8% off the left edge, so going
           past 100vh keeps the visible hero filling the entire first fold */
        minHeight: { md: "108vh" },
        display: "flex", flexDirection: "column",
        overflow: "hidden",
      }}>

        {/* ── BACKGROUND GEOMETRY — exact reference construction ──
            · pale base (wrapper bg)
            · translucent mid-sage under-wedge
            · solid sage main diagonal (steep edge, ~63% top → ~40% bottom)
            · lime corner triangle
            · ONE continuous white ribbon looping across the whole zone,
              drawing itself on load, with the company chips sitting ON its
              crests (Slack · Dribbble · Google · Reddit placement grammar) */}
        <Box sx={{
          position: "absolute", inset: 0, pointerEvents: "none",
          display: { xs: "none", md: "block" },
        }}>
          <Box sx={{
            position: "absolute", inset: 0, bgcolor: "rgba(126,158,126,0.42)",
            clipPath: "polygon(56% 0, 100% 0, 100% 100%, 28% 100%)",
          }} />
          <Box sx={{
            position: "absolute", inset: 0, bgcolor: C.sage,
            clipPath: "polygon(63% 0, 100% 0, 100% 56%, 40% 100%, 32% 100%)",
          }} />
          <Box sx={{
            position: "absolute", inset: 0, bgcolor: "#BED58F",
            clipPath: "polygon(64% 100%, 100% 52%, 100% 100%)",
          }} />

          {/* ribbon band — right 58% of the hero; single continuous path */}
          <Box sx={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "58%" }}>
            <Box component="svg" viewBox="0 0 800 760" preserveAspectRatio="xMidYMid slice"
              sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
              <Box component="path"
                d="M -30 345 C 40 200, 120 130, 195 205 C 240 252, 268 300, 310 262 C 352 224, 330 152, 288 172 C 252 190, 268 262, 352 250 C 452 235, 470 128, 590 122 C 682 118, 700 210, 745 268 C 782 316, 810 360, 840 420"
                fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="6.5" strokeLinecap="round"
                pathLength="1"
                sx={{
                  strokeDasharray: 1, strokeDashoffset: REDUCED ? 0 : 1,
                  animation: REDUCED ? "none" : "ribbonDraw 2.4s cubic-bezier(0.45,0,0.2,1) 0.45s forwards",
                  "@keyframes ribbonDraw": { to: { strokeDashoffset: 0 } },
                }}
              />
            </Box>


          </Box>
        </Box>

        {/* ── HERO CONTENT ── */}
        <Container maxWidth="xl" sx={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", pt: { xs: 12, md: 15 } }}>
          <Stack direction={{ xs: "column", md: "row" }}
            spacing={{ xs: 6, md: 2 }} sx={{ alignItems: { md: "stretch" }, width: "100%", flex: 1 }}>

            {/* Left — heading, copy, underline search */}
            <Box sx={{
              flex: 1, minWidth: 0, display: "flex", flexDirection: "column",
             justifyContent: { xs: "center", md: "flex-start" }, pt: { xs: 5, md: 4 }, pb: { md: 4 },
              pl: { md: 2, lg: 5 }, // text block nudged left (was md: 6, lg: 10)
            }}>
              {/* Jobseekers / Companies toggle */}
              <FadeUp>
                <Box role="tablist" aria-label="Choose who you are" sx={{
                  display: "inline-flex", p: 0.5, mb: 2, borderRadius: 999,
                  bgcolor: "rgba(255,255,255,0.75)", border: "1px solid rgba(31,31,31,0.08)",
                }}>
                  {HERO_VIEW_ORDER.map(v => {
                    const on = view === v;
                    return (
                      <Box key={v} component="button" type="button" role="tab" aria-selected={on}
                        onClick={() => pickView(v)}
                        sx={{
                          appearance: "none", border: 0, cursor: "pointer", borderRadius: 999,
                          px: { xs: 2, sm: 2.25 }, py: 1.125,
                          fontFamily: FONT, fontSize: { xs: 13, sm: 14 }, fontWeight: 600,
                          bgcolor: on ? C.ink : "transparent", color: on ? "#fff" : C.ink,
                          transition: REDUCED ? "none" : "background-color .3s, color .3s",
                          "&:focus-visible": { outline: `2px solid ${C.sageDark}`, outlineOffset: 2 },
                        }}>
                        {HERO_VIEWS[v].tab}
                      </Box>
                    );
                  })}
                </Box>
              </FadeUp>

              

              <HeroQuoteRotator
                quotes={V.quotes} idx={qIdx} quoteKey={`${view}-${qIdx}`}
                onPick={pickQuote} pausedRef={pausedRef} dark={isCompany}
              />

              {/* sub-line + buttons — re-fade on every view + quote switch */}
              <Box key={`${view}-${qIdx}`} sx={{
                animation: REDUCED ? "none" : "heroViewIn .5s cubic-bezier(0.22,1,0.36,1) both",
                "@keyframes heroViewIn": {
                  from: { opacity: 0, transform: "translateY(10px)" },
                  to:   { opacity: 1, transform: "translateY(0)" },
                },
              }}>
                 <Typography sx={{
                  fontFamily: FONT, fontSize: { xs: 15, md: 17 }, lineHeight: 1.55,
                  color: "#3E4642", mt: 2.5, maxWidth: 580,
                }}>
                  <HighlightedSub text={V.subs[qIdx]} />
                </Typography>
              </Box>

              {/* ── How iEvalX works — smooth-scrolls to the "How Hiring Works on iEvalX" section ── */}
              <Box
                component="a"
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  /* LandingPage passes onHowItWorks → scrolls via the section's howRef */
                  if (onHowItWorks) { onHowItWorks(); return; }
                  /* fallback: scroll by id (works if HeroSection is used elsewhere) */
                  document.getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
                }}
                sx={{
                  alignSelf: "flex-start", mt: 2.5,
                  display: "inline-flex", alignItems: "center", gap: 1,
                  fontFamily: FONT, fontSize: 15, fontWeight: 600, color: C.sageDark,
                  textDecoration: "none", borderRadius: 1,
                  "&:hover": { textDecoration: "underline", textUnderlineOffset: "3px" },
                  "&:focus-visible": { outline: `2px solid ${C.sageDark}`, outlineOffset: 3 },
                }}
              >
                <Box component="span" aria-hidden="true" sx={{
                  width: 24, height: 24, borderRadius: "50%", bgcolor: C.sageDark, color: "#fff",
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  fontSize: 9, pl: "2px", flexShrink: 0,
                }}>▶</Box>
                See how iEvalX works
                <Box component="span" aria-hidden="true">→</Box>
              </Box>

              {/* ── SEARCH + CHIPS — right under the description, both views.
                     Stretches past the left column so the bar is long. ── */}
              <Box sx={{
                position: "relative", zIndex: 7,
                mt: { xs: 3, md: 6 },
                width: { xs: "100%", md: "calc(100% + 120px)", lg: "calc(100% + 200px)" },
                maxWidth: 1000,
              }}>
                {/* search bar */}
                <Box sx={{ width: "100%", "& > *": { width: "100%", maxWidth: "none" } }}>
                  <JobSearchBar onSearch={goToResults} />
                </Box>

                {/* chips — popular searches (jobseekers) / feature links (companies) */}
                <Box key={view} sx={{
                  display: "flex", flexWrap: "wrap", gap: 1.25, mt: 2,
                  position: "relative", left: { md: 32, lg: 40 }, // keeps chips at their original spot
                  animation: REDUCED ? "none" : "heroChipsIn .5s cubic-bezier(0.22,1,0.36,1) both",
                  "@keyframes heroChipsIn": {
                    from: { opacity: 0, transform: "translateY(8px)" },
                    to:   { opacity: 1, transform: "translateY(0)" },
                  },
                }}>
                  {(isCompany
                    ? HERO_FEATURES.map(f => ({ label: f.label, go: () => navigate(f.to) }))
                    : POPULAR_SEARCHES.map(s => ({ label: s.label, go: () => navigate(`/jobs?${new URLSearchParams(s.params).toString()}`) }))
                  ).map(chip => (
                    <Box
                      key={chip.label} component="button" type="button"
                      onClick={chip.go}
                      sx={{
                        appearance: "none", cursor: "pointer", minHeight: 38,
                        display: "inline-flex", alignItems: "center", gap: 0.5,
                        bgcolor: "rgba(255,255,255,0.85)", border: "1px solid rgba(31,31,31,0.06)",
                        borderRadius: "12px", px: 1.75, py: 0.75,
                        fontFamily: FONT, fontSize: 14, fontWeight: 600, color: C.ink,
                        boxShadow: "0 4px 14px rgba(31,31,31,0.04)",
                        transition: REDUCED ? "none" : "background-color .2s, transform .2s",
                        "&:hover": { bgcolor: "#fff", transform: "translateY(-2px)" },
                        "&:focus-visible": { outline: `2px solid ${C.sageDark}`, outlineOffset: 2 },
                      }}
                    >
                      {chip.label}
                      <Box component="span" aria-hidden="true" sx={{ color: C.sage, fontSize: 16, lineHeight: 1 }}>›</Box>
                    </Box>
                  ))}
                </Box>
              </Box>

            </Box>

            {/* Right — artwork raised and vertically centred so the full
                illustration is always visible above the partner strip */}
            <Box sx={{
              flex: 1, minWidth: 0, position: "relative",
              display: "flex",
              alignItems: { xs: "center", md: "flex-start" },
              justifyContent: { xs: "center", md: "flex-end" },
              pt: { md: 4 },
            }}>
              <Box sx={{
                position: "relative", mt: { xs: 2, md: 0 }, mb: { xs: 4, md: 0 },
                width: { md: 520, lg: 664 }, height: { md: 680 },
              }}>
                {/* Landscape video bite — right side, below the top-left card.
                     Swaps per toggle; re-keyed so the component remounts on view change.
                     TODO: replace company video src once a dedicated clip is ready. */}
                <Box key={view} sx={{ position: { md: "absolute" }, right: { md: 4 }, top: { md: 220 }, zIndex: 3 }}>
                  <HeroVideoShowcase
                    src={isCompany ? "/videos/hero-bite.mp4" : "/videos/hero-bite.mp4"}
                    poster={isCompany ? "/videos/hero-bite-poster.jpg" : "/videos/hero-bite-poster.jpg"}
                  />
                </Box>

                {/* company logo circles — swap set per toggle; click scrolls to Top Companies */}
                {(isCompany ? HERO_LOGOS_COMPANY : HERO_LOGOS_SEEKER).map((co, i) => {
                  const seekerPositions = [
                    { sx: { left: { md: "48%", lg: "42%" }, top: 20 },  d: 0 },
                    { sx: { left: "-20%", top: 10 },                    d: 0.5 },
                    { sx: { left: "88%", top: 24 },                     d: 1.4 },
                    { sx: { left: { md: "4%", lg: "12%" }, top: 200 },  d: 2.6 },
                    { sx: { left: { md: "36%", lg: "34%" }, top: 170 }, d: 0.9 },
                    { sx: { left: { md: "56%", lg: "68%" }, top: -30 },  d: 1.8 },
                    { sx: { left: { md: "92%", lg: "92%" }, top: 130 }, d: 2.0 },
                    { sx: { left: { md: "-8%", lg: "-12%" }, top: 230 }, d: 1.1 },
                  ];
                  const companyPositions = [
                    { sx: { left: { md: "50%", lg: "44%" }, top: 25 },  d: 0 },
                    { sx: { left: "72%", top: -40 },                     d: 0.6 },
                    { sx: { left: "90%", top: 20 },                     d: 1.2 },
                    { sx: { left: { md: "6%", lg: "4%" }, top: 40 },  d: 2.4 },
                    { sx: { left: { md: "82%", lg: "94%" }, top: 165 }, d: 1.6 },
                    { sx: { left: "-20%", top: 15 },                    d: 0.8 },
                    { sx: { left: { md: "16%", lg: "24%" }, top: 150 }, d: 2.0 },
                  ];
                  const positions = isCompany ? companyPositions : seekerPositions;
                  const { sx, d } = positions[i];
                  return (
                  <Box key={`${view}-${co.name}`} title={co.name} onClick={onCompaniesClick} sx={{
                    cursor: "pointer",
                    position: "absolute", ...sx, zIndex: 5,
                    width: 50, height: 50, borderRadius: "50%", bgcolor: "#fff",
                    display: { xs: "none", md: "flex" }, alignItems: "center", justifyContent: "center",
                    boxShadow: "0 12px 30px rgba(31,49,43,0.18)",
                    opacity: REDUCED ? 1 : 0,
                    animation: REDUCED ? "none"
                      : `chipPop .6s cubic-bezier(0.34,1.4,0.5,1) ${1.3 + d * 0.2}s forwards, heroFloat 4.5s ease-in-out ${2 + d}s infinite`,
                    "@keyframes chipPop": {
                      from: { opacity: 0, transform: "scale(0.4) translateY(14px)" },
                      to:   { opacity: 1, transform: "scale(1) translateY(0)" },
                    },
                    "@keyframes heroFloat": {
                      "0%,100%": { transform: "translateY(0)" },
                      "50%":     { transform: "translateY(-9px)" },
                    },
                  }}>
                    <CompanyLogoChip {...co} />
                  </Box>
                  );
                })}

                {/* jobseeker cards */}
                {!isCompany && <HiredStatCard />}
                <ScoreCard show={!isCompany} isCompany={false} sx={{ right: -6, top: { md: 472, lg: 495 } }} />

                {/* company cards */}
                <HeroInfoCard show={isCompany} glow sx={{
                    width: 210, p: "5px 10px", left: { md: -20, lg: -130 }, top: { md: 230, lg: 210 },
                }}>
                                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                    <Box component="svg" viewBox="0 0 44 50" aria-hidden="true" sx={{
                      width: 30, height: 34, flexShrink: 0,
                      filter: "drop-shadow(0 0 10px rgba(63,209,122,0.55))",
                    }}>
                      <path d="M22 2 L40 9 V24 C40 36 32 44 22 48 C12 44 4 36 4 24 V9 Z"
                        fill={C.sageSoft} stroke="#3FD17A" strokeWidth="2.5" />
                      <path d="M14 25 L20 31 L31 19" fill="none" stroke={C.sageDark}
                        strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </Box>
                    <Typography sx={{ fontFamily: FONT, fontSize: 19, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>
                      IAEM Audited
                    </Typography>
                  </Stack>
                  <CardText>Every interviewer reviewed before you shortlist.</CardText>
                  <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 1.25 }}>
                    {["35+ proctoring checks", "Panel fraud detection", "Interviewer score report"].map(t => (
                      <Box component="li" key={t} sx={{
                        display: "flex", alignItems: "center", gap: 1, py: 0.5,
                        borderTop: `1px solid ${C.line}`,
                        fontFamily: FONT, fontSize: 13, color: C.ink,
                      }}>
                        <Box component="span" aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#3FD17A", flexShrink: 0 }} />
                        {t}
                      </Box>
                    ))}
                  </Box>
                </HeroInfoCard>
                <ScoreCard show={isCompany} isCompany sx={{ right: -6, top: { md: 472, lg: 495 } }} />
              </Box>
            </Box>
          </Stack>

          {/* trust bar */}
          <FadeUp delay={0.35} sx={{ mt: { xs: 4, md: 5 }, mb: { xs: 0, md: 13 }, mx: { md: 6, lg: 10 }, position: "relative", zIndex: 4 }}>
            <Box sx={{
              display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
              bgcolor: "#fff", borderRadius: "16px", overflow: "hidden",
              boxShadow: "0 10px 30px rgba(31,49,43,0.08)",
            }}>
              {HERO_TRUST.map((t, i) => (
                <Box key={t.label} sx={{
                  px: { xs: 2, md: 2.5 }, py: 2,
                  borderLeft: { xs: i % 2 ? `1px solid ${C.line}` : "none", md: i ? `1px solid ${C.line}` : "none" },
                  borderTop: { xs: i > 1 ? `1px solid ${C.line}` : "none", md: "none" },
                }}>
                  <Typography sx={{ fontFamily: FONT, fontSize: 20, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>{t.value}</Typography>
                  <Typography sx={{ fontFamily: FONT, fontSize: 12.5, color: C.muted }}>{t.label}</Typography>
                </Box>
              ))}
            </Box>
          </FadeUp>
        </Container>
      </Box>
    </>
  );
}