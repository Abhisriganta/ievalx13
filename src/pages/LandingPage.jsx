import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, GlobalStyles } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import publicSageTheme from "@/theme/publicSageTheme";

import { C, FONT, REDUCED } from "./landing/theme";
import { OffcanvasPanel } from "./landing/CardNav";
import MegaNav from "./landing/MegaNav";
import { usePublicJobs } from "@/services/api/publicJobsService";
import useApplyNavigation from "@/hooks/useApplyNavigation";

import HeroSection from "./landing/HeroSection";
import PartnerMarquee from "./landing/PartnerMarquee";
import HiringBanner from "./landing/HiringBanner";
import TopIndustries from "./landing/TopIndustries";
import TopCompanies from "./landing/TopCompanies";
import EasyFind from "./landing/EasyFind";
import HowItWorksPreview from "./landing/HowItWorksPreview";
import FeatureJobs from "./landing/FeatureJobs";
import Cta40 from "./landing/Cta40";
import TestimonialsSection from "./landing/Testimonials";
import FaqSection from "./landing/FaqSection";
import BlogsSection from "./landing/Blogs";
import FooterSection from "./landing/Footer";



const LandingPage = () => {
  const navigate = useNavigate();
  const [panelOpen, setPanelOpen] = useState(false);

 
  const { goToAIInterview, goToAssessments, isJobseeker, isAuthenticated } = useApplyNavigation();

  // Jobseeker-only pages: jobseeker → page · guest → /auth (returns after login) · others → /what-we-offer
  const goSeeker = (path) => {
    if (isJobseeker) return navigate(path);
    if (!isAuthenticated) return navigate("/auth", { state: { from: { pathname: path } } });
    return navigate("/what-we-offer");
  };

  // Live PUBLISHED + APPROVED job count for the MegaNav "Jobs" featured tile
  // (shared cached fetch — same request Feature Jobs / Categories use).
  const { jobs: liveJobs } = usePublicJobs();
  const liveCount = liveJobs ? liveJobs.length : null;

  const howRef     = useRef(null);
  const catRef     = useRef(null);
  const jobsRef    = useRef(null);
  const blogRef    = useRef(null);
  const testiRef   = useRef(null);
  const compRef    = useRef(null);

  const scrollTo = (ref) =>
    ref?.current?.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });

  // Arrived from another page via the "How hiring works" menu link → scroll to that section
  const location = useLocation();
  useEffect(() => {
    if (location.state?.scrollTo === "companies") {
      const t = setTimeout(() => scrollTo(compRef), 300);
      return () => clearTimeout(t);
    }
    if (location.state?.scrollTo === "industries") {
      const t = setTimeout(() => scrollTo(catRef), 300);
      return () => clearTimeout(t);
    }
    if (location.state?.scrollTo === "how") {
      const t = setTimeout(() => scrollTo(howRef), 300);
      return () => clearTimeout(t);
    }
  }, [location.state]);

  const SECTIONS = [
    /* ── 1. JOBS (moved to first — instant job-portal signal) ── */
    {
      label: "Jobs", match: ["/jobs", "/categories"],
      groups: [
        { head: "Find work", links: [
          { label: "Browse jobs",       onClick: () => navigate("/jobs") },
          { label: "Jobs by industry",  onClick: () => navigate("/categories") },
          { label: "Featured openings", onClick: () => scrollTo(jobsRef) },
        ]},
        { head: "Employers", links: [
          { label: "Post a job",         onClick: () => navigate("/auth?view=register-company") },
          { label: "Instant shortlists",      onClick: () => navigate("/services/smart-shortlisting") },
          { label: "Online & offline drives", onClick: () => navigate("/services/campus-drive") },
        ]},
      ],
      featured: {
        title: liveCount == null
          ? "Verified openings live"
          : `${liveCount} verified opening${liveCount === 1 ? "" : "s"} live`,
        desc: "Every role is approved by a verified company. Apply with your CIR, not just your CV.",
        cta: "Browse jobs", onClick: () => navigate("/jobs"),
      },
    },
    /* ── 2. PLATFORM (added missing seeker + employer features) ── */
    {
      label: "Platform", match: ["/platform"],
      groups: [
        { head: "Know the platform", links: [
          { label: "About iEvalX", onClick: () => navigate("/platform/about-ievalx") },
          { label: "How hiring works", onClick: () => scrollTo(howRef) },
        ]},
      ],
      featured: {
        title: "One interview. Six scores. Zero guesswork.",
        desc: "Skill-gap search, 10-minute AI interviews, verified CIR scores and audited interviewers.",
        cta: "See how it works", onClick: () => navigate("/platform/about-ievalx"),
      },
    },
    /* ── 3. SERVICES (added proctoring, background verification, campus drives) ── */
    {
      label: "Services", match: ["/support", "/services"],
      wide: true, // 5 link columns (max 4 links each) + featured strip below
      groups: [
        { head: "For jobseekers", links: [
          { label: "Quick Interview & CIR", onClick: () => navigate("/platform/quick-interview") },
          { label: "IRS Resume Builder",    onClick: () => navigate("/platform/resume-builder") },
          { label: "Instant Job Matches",   onClick: () => navigate("/services/instant-job-matches") },
          { label: "Application Tracker",   onClick: () => navigate("/services/application-tracker") },
        ]},
        { head: "", links: [
          { label: "AI Practice Interview", onClick: () => navigate("/platform/ai-practice-interview") },
          { label: "AI Interviews",         onClick: () => navigate("/services/ai-interviews") },
          { label: "Assessments",           onClick: () => navigate("/services/assessments") },
          { label: "Live Interviews",       onClick: () => navigate("/services/live-interviews") },
        ]},
        { head: "For companies", links: [
          { label: "Verified Hiring",       onClick: () => navigate("/services/verified-hiring") },
          { label: "Employer Suite",        onClick: () => navigate("/services/employer-suite") },
          { label: "Smart Shortlisting",    onClick: () => navigate("/services/smart-shortlisting") },
          { label: "Interview Scheduling",       onClick: () => navigate("/platform/hiring-pipeline") },
          { label: "Assessment Builder",    onClick: () => navigate("/platform/assessment-builder") },
        ]},
        { head: "", links: [
          { label: "Campus Drive",             onClick: () => navigate("/services/campus-drive") },
          { label: "Interviewer Suite (IAEM)", onClick: () => navigate("/platform/iaem") },
          { label: "Compliance Suite",         onClick: () => navigate("/services/compliance") },
          { label: "Proctoring & Security",    onClick: () => navigate("/platform/proctoring-security") },
        ]},
      ],
      featured: {
        title: "Shortlist in hours, not weeks",
        desc: "Every applicant arrives with a match score and a CIR score, ready to compare.",
        cta: "Get started", onClick: () => navigate("/auth?view=register-company"),
      },
    },
    /* ── 4. COMPANY (moved to last) ── */
    {
      label: "Company", match: ["/our-story", "/what-we-offer", "/blogs", "/companies"],
      wide: true,
      groups: [
        { head: "Know us", links: [
          { label: "Our Story",     onClick: () => navigate("/our-story") },
          { label: "What we Offer", onClick: () => navigate("/what-we-offer") },
          { label: "Testimonials",  onClick: () => scrollTo(testiRef) },
          { label: "Blog",          onClick: () => scrollTo(blogRef) },
          { label: "Support",       onClick: () => navigate("/support") },
        ]},
        { head: "Explore companies", links: [
          { label: "Startups",           onClick: () => navigate("/companies?type=Start-up") },
          { label: "MNCs",               onClick: () => navigate("/companies?type=MNC") },
          { label: "Product-based",      onClick: () => navigate("/companies?type=Product-based") },
          { label: "Service-based",      onClick: () => navigate("/companies?type=Service-based") },
        ]},
        { head: "Explore collections", links: [
          { label: "Top companies",           onClick: () => scrollTo(compRef) },
          { label: "IT & software companies", onClick: () => navigate("/companies?group=it") },
          { label: "All industries",          onClick: () => scrollTo(catRef) },
        ]},
      ],
      featured: {
        title: "Hiring you can audit",
        desc: "Every interview scored, every interviewer reviewed. Read why we built iEvalX.",
        cta: "Our Story", onClick: () => navigate("/our-story"),
      },
    },
  ];

  return (
    /* Scoped sage theme — replaces the app-wide BLUE dashboard theme for the
       whole public landing subtree (drawers, checkboxes, inputs, selects). */
    <ThemeProvider theme={publicSageTheme}>
    <Box sx={{ fontFamily: FONT, color: C.text, bgcolor: C.cream }}>
    
      <GlobalStyles
        styles={{
         
          "html, body": {
            overflowX: "clip",
            "@supports not (overflow: clip)": { overflowX: "hidden" },
          },
        }}
      />

  
      <MegaNav
        sections={SECTIONS}
        alignLogoToHero
        onLogoClick={() => window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" })}
        ctaLabel="Sign In"
        onCtaClick={() => navigate("/auth")}
        onDotsClick={() => setPanelOpen(true)}
      />

      {/* ── OFFCANVAS (fixed; outside the clip-path hero wrapper) ── */}
      <OffcanvasPanel open={panelOpen} onClose={() => setPanelOpen(false)} />

      <HeroSection onHowItWorks={() => scrollTo(howRef)} onCompaniesClick={() => scrollTo(compRef)} />
      <PartnerMarquee />
      <HiringBanner />
      <TopIndustries catRef={catRef} />
      <TopCompanies compRef={compRef} />
      <HowItWorksPreview howRef={howRef} />
      <FeatureJobs jobsRef={jobsRef} />
      <Cta40 />
      <TestimonialsSection testiRef={testiRef} />
      <FaqSection />
      <BlogsSection blogRef={blogRef} />
      <FooterSection />
    </Box>
    </ThemeProvider>
  );
};

export default LandingPage;