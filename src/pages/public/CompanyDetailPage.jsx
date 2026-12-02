import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Typography, Stack, Container, Paper, Skeleton, Button } from "@mui/material";
import { CheckCircle, PlaceOutlined, Language, LinkedIn, SearchOff } from "@mui/icons-material";
import { C, FONT } from "../landing/theme";
import { FadeUp } from "../landing/primitives";
import PublicLayout, { PageHero } from "./PublicLayout";
import { JobCard } from "./BrowseJobsPage";
import NetworkError from "@/components/common/NetworkError";
import { usePublicCompany } from "@/services/api/publicJobsService";

/* /companies/:id — one company: header + Jobs / Overview tabs.
   Jobs reuse the exact JobCard from Verified Openings.                  */

const safeUrl = (u) => (u && /^https?:\/\//i.test(u) ? u : null);

function Tag({ children }) {
  return (
    <Box sx={{ fontFamily: FONT, fontSize: 13, color: C.ink, bgcolor: "#fff", borderRadius: "999px", px: 1.5, py: 0.5 }}>{children}</Box>
  );
}

function Fact({ label, value }) {
  if (!value) return null;
  return (
    <Box>
      <Typography sx={{ fontFamily: FONT, fontSize: 12, letterSpacing: "1.2px", textTransform: "uppercase", color: C.muted }}>{label}</Typography>
      <Typography sx={{ fontFamily: FONT, fontSize: 15, color: C.ink, mt: 0.25 }}>{value}</Typography>
    </Box>
  );
}

export default function CompanyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company, jobs, loading, error, reload } = usePublicCompany(id);
  const [tab, setTab] = useState("jobs");
  const [savedIds, setSavedIds] = useState([]);

  const notFound = !loading && error?.response?.status === 404;

  if (loading || !company) {
    return (
      <PublicLayout>
        <PageHero eyebrow="Company" title={loading ? "Loading…" : notFound ? "Company not found" : "Couldn't load company"}
          back={{ to: "/companies", label: "All companies" }} />
        <Container maxWidth="lg" sx={{ my: 6 }}>
          {loading ? (
            <Stack spacing={2}><Skeleton height={40} width="40%" /><Skeleton height={120} /><Skeleton height={120} /></Stack>
          ) : notFound ? (
            <Stack sx={{ alignItems: "center", textAlign: "center", py: 6 }}>
              <SearchOff sx={{ fontSize: 44, color: C.muted }} />
              <Typography sx={{ fontFamily: FONT, fontSize: 17, fontWeight: 700, color: C.ink, mt: 1.5 }}>This company has no open roles right now</Typography>
              <Button onClick={() => navigate("/companies")} sx={{ mt: 2, fontFamily: FONT, textTransform: "none", color: C.sageDark }}>Browse other companies →</Button>
            </Stack>
          ) : (
            <NetworkError variant="embedded" onRetry={() => reload().catch(() => {})} />
          )}
        </Container>
      </PublicLayout>
    );
  }

  const c = company;
  const tabs = [{ key: "jobs", label: `Jobs (${jobs.length})` }, { key: "overview", label: "Overview" }];

  return (
    <PublicLayout>
      <PageHero eyebrow="Company" title={c.name} back={{ to: "/companies", label: "All companies" }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1.5 }}>
          {c.logoUrl ? (
            <Box component="img" src={c.logoUrl} alt={`${c.name} logo`} sx={{ width: 72, height: 72, borderRadius: "16px", objectFit: "contain", bgcolor: "#fff" }} />
          ) : (
            <Box sx={{ width: 72, height: 72, borderRadius: "16px", bgcolor: c.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 700, fontSize: 24 }}>{c.initials}</Box>
          )}
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
            {c.isVerified && (
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", bgcolor: C.sageSoft, borderRadius: "999px", px: 1.5, py: 0.5 }}>
                <CheckCircle sx={{ fontSize: 16, color: C.sageDark }} />
                <Typography sx={{ fontFamily: FONT, fontSize: 13, fontWeight: 600, color: C.sageDark }}>Verified</Typography>
              </Stack>
            )}
            {c.types.map((t) => <Tag key={t}>{t}</Tag>)}
            {c.industries.slice(0, 2).map((i) => <Tag key={i}>{i}</Tag>)}
            {c.city && <Tag><PlaceOutlined sx={{ fontSize: 14, verticalAlign: "-2px", mr: 0.25 }} />{c.city}</Tag>}
          </Stack>
        </Stack>
      </PageHero>

      <Container maxWidth="lg" sx={{ mt: { xs: 3, md: 4 }, mb: { xs: 6, md: 9 } }}>
        <Stack direction="row" role="tablist" spacing={3} sx={{ borderBottom: `1px solid ${C.line}` }}>
          {tabs.map((t) => (
            <Box key={t.key} component="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
              sx={{
                border: 0, bgcolor: "transparent", cursor: "pointer", px: 0.5, pb: 1.25, pt: 0.5,
                fontFamily: FONT, fontSize: 17, fontWeight: tab === t.key ? 700 : 500,
                color: tab === t.key ? C.ink : C.muted,
                borderBottom: `3px solid ${tab === t.key ? C.ink : "transparent"}`, mb: "-1px",
              }}>{t.label}</Box>
          ))}
        </Stack>

        {tab === "jobs" ? (
          <>
            <Typography sx={{ fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.ink, mt: 3 }}>
              {jobs.length} open {jobs.length === 1 ? "role" : "roles"} at {c.name}
            </Typography>
            <Box sx={{ display: "grid", gap: 2.5, mt: 2.5, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" } }}>
              {jobs.map((j, i) => (
                <FadeUp key={j.id} delay={Math.min(i, 6) * 0.05} sx={{ height: "100%", minWidth: 0 }}>
                  <JobCard j={j} saved={savedIds.includes(j.id)}
                    onSave={(jid) => setSavedIds((p) => (p.includes(jid) ? p.filter((x) => x !== jid) : [...p, jid]))} />
                </FadeUp>
              ))}
            </Box>
          </>
        ) : (
          <Paper elevation={0} sx={{ mt: 3, p: { xs: 2.5, md: 3.5 }, borderRadius: "16px", bgcolor: "#fff", boxShadow: "0 12px 28px rgba(2,33,36,0.06)" }}>
            <Typography sx={{ fontFamily: FONT, fontSize: 18, fontWeight: 700, color: C.ink }}>About {c.name}</Typography>
            <Typography sx={{ fontFamily: FONT, fontSize: 15, lineHeight: 1.7, color: C.text, mt: 1, whiteSpace: "pre-line" }}>
              {c.about || "This company hasn't added an about section yet."}
            </Typography>
            <Box sx={{ display: "grid", gap: 2.5, mt: 3, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" } }}>
              <Fact label="Founded" value={c.established} />
              <Fact label="Company size" value={c.employeeRange ? `${c.employeeRange} employees` : null} />
              <Fact label="Headquarters" value={c.city} />
              <Fact label="Offices" value={c.locations} />
            </Box>
            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              {safeUrl(c.website) && (
                <Button component="a" href={safeUrl(c.website)} target="_blank" rel="noopener noreferrer" startIcon={<Language />}
                  sx={{ fontFamily: FONT, textTransform: "none", color: C.sageDark }}>Website</Button>
              )}
              {safeUrl(c.linkedin) && (
                <Button component="a" href={safeUrl(c.linkedin)} target="_blank" rel="noopener noreferrer" startIcon={<LinkedIn />}
                  sx={{ fontFamily: FONT, textTransform: "none", color: C.sageDark }}>LinkedIn</Button>
              )}
            </Stack>
          </Paper>
        )}
      </Container>
    </PublicLayout>
  );
}