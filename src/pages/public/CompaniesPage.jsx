import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, Typography, Stack, Container, Paper, Checkbox, Skeleton, Button } from "@mui/material";
import { CheckCircle, ArrowForward, SearchOff, Search, PlaceOutlined } from "@mui/icons-material";
import { C, FONT } from "../landing/theme";
import { FadeUp } from "../landing/primitives";
import PublicLayout, { PageHero } from "./PublicLayout";
import NetworkError from "@/components/common/NetworkError";
import { usePublicCompanies, COMPANY_TYPE_OPTIONS } from "@/services/api/publicJobsService";

/* /companies — public company directory.
   URL drives every filter, so menu tabs deep-link straight in:
     ?type=Start-up   ?group=it   ?industry=Fintech   ?verified=1   ?q=acme
   `type` and `industry` accept comma-separated multi-select.
   `group` is a keyword family — the job form's industry field is free text,
   so "IT Services", "Software", "Information Technology" all count as IT. */

const norm = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const GROUPS = {
  it: { title: "IT & software companies hiring now", test: (n) => /\b(it|ites|information technology|software|saas|technology|tech)\b/i.test(n) },
};
const csv = (v) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);

function heroCopy(types, industries, verified, group) {
  if (group && !types.length && !industries.length) return group.title;
  if (types.length === 1) {
    const t = COMPANY_TYPE_OPTIONS.find((o) => norm(o.value) === norm(types[0]));
    return `${t ? t.label : types[0]} companies hiring on iEvalX`;
  }
  if (industries.length === 1 && !types.length) return `${industries[0]} companies hiring now`;
  if (verified && !types.length && !industries.length) return "Verified companies hiring now";
  return "Explore Companies Hiring Now";
}

function RailGroup({ title, children }) {
  return (
    <Box sx={{ py: 1.75, borderBottom: `1px solid ${C.line}` }}>
      <Typography sx={{ fontFamily: FONT, fontSize: 15, fontWeight: 700, color: C.ink, mb: 0.75 }}>{title}</Typography>
      {children}
    </Box>
  );
}

function RailOption({ label, checked, onChange, count }) {
  return (
    <Stack component="label" direction="row" sx={{ alignItems: "center", cursor: "pointer", ml: -1 }}>
      <Checkbox size="small" checked={checked} onChange={onChange}
        sx={{ color: C.line, "&.Mui-checked": { color: C.sage } }} />
      <Typography sx={{ fontFamily: FONT, fontSize: 14, color: C.ink, flex: 1 }}>{label}</Typography>
      {count != null && <Typography sx={{ fontFamily: FONT, fontSize: 12.5, color: C.muted }}>{count}</Typography>}
    </Stack>
  );
}

function Logo({ c, size = 52 }) {
  return c.logoUrl ? (
    <Box component="img" src={c.logoUrl} alt="" sx={{
      width: size, height: size, borderRadius: "12px", objectFit: "contain",
      bgcolor: "#fff", border: `1px solid ${C.line}`, flexShrink: 0,
    }} />
  ) : (
    <Box sx={{
      width: size, height: size, borderRadius: "12px", bgcolor: c.color, color: "#fff", flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: FONT, fontWeight: 700, fontSize: size * 0.32,
    }}>{c.initials}</Box>
  );
}

export function CompanyCard({ c }) {
  const navigate = useNavigate();
  const open = () => navigate(`/companies/${c.id}`);
  const tags = [...c.types.slice(0, 2), ...c.industries.slice(0, 1)];
  return (
    <Paper elevation={0} onClick={open} role="link" tabIndex={0} aria-label={`View ${c.name}`}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); open(); } }}
      sx={{
        p: "18px 20px", borderRadius: "16px", bgcolor: "#fff", cursor: "pointer", height: "100%",
        boxShadow: "0 12px 28px rgba(2,33,36,0.08)", outline: "none",
        transition: "transform .25s ease, box-shadow .25s ease",
        "&:hover, &:focus-visible": { transform: "translateY(-4px)", boxShadow: "0 18px 36px rgba(2,33,36,0.14)" },
      }}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
        <Logo c={c} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Typography noWrap sx={{ fontFamily: FONT, fontSize: 17, fontWeight: 700, color: C.ink }}>{c.name}</Typography>
            {c.isVerified && <CheckCircle aria-label="Verified" sx={{ fontSize: 17, color: C.sage }} />}
          </Stack>
          {c.city && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.25 }}>
              <PlaceOutlined sx={{ fontSize: 15, color: C.muted }} />
              <Typography sx={{ fontFamily: FONT, fontSize: 13, color: C.muted }}>{c.city}</Typography>
            </Stack>
          )}
        </Box>
        <ArrowForward sx={{ fontSize: 18, color: C.muted }} />
      </Stack>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75, mt: 1.75 }}>
        {tags.map((t) => (
          <Box key={t} sx={{ fontFamily: FONT, fontSize: 12, color: C.text, border: `1px solid ${C.line}`, borderRadius: "999px", px: 1.25, py: 0.35 }}>{t}</Box>
        ))}
      </Stack>
      <Typography sx={{ fontFamily: FONT, fontSize: 14, fontWeight: 700, color: C.sageDark, mt: 1.75 }}>
        {c.openRoles} open {c.openRoles === 1 ? "role" : "roles"} →
      </Typography>
    </Paper>
  );
}

function CardSkeleton() {
  return (
    <Paper elevation={0} sx={{ p: "18px 20px", borderRadius: "16px", bgcolor: "#fff", boxShadow: "0 12px 28px rgba(2,33,36,0.08)" }}>
      <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
        <Skeleton variant="rounded" width={52} height={52} sx={{ borderRadius: "12px" }} />
        <Box sx={{ flex: 1 }}><Skeleton width="60%" /><Skeleton width="35%" /></Box>
      </Stack>
      <Skeleton width="50%" sx={{ mt: 1.5 }} /><Skeleton width="30%" />
    </Paper>
  );
}

export default function CompaniesPage() {
  const [params, setParams] = useSearchParams();
  const { companies, loading, error, reload } = usePublicCompanies();

  const types = csv(params.get("type"));
  const industries = csv(params.get("industry"));
  const verified = ["1", "true"].includes(params.get("verified") || "");
  const q = params.get("q") || "";
  const group = GROUPS[params.get("group") || ""] || null;

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === "" || value == null || (Array.isArray(value) && !value.length)) next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(",") : value);
    setParams(next, { replace: true });
  };
  const toggle = (key, list, value) =>
    update(key, list.some((x) => norm(x) === norm(value)) ? list.filter((x) => norm(x) !== norm(value)) : [...list, value]);

  const all = useMemo(() => companies || [], [companies]);
  const industryOptions = useMemo(() => {
    const counts = {};
    all.forEach((c) => c.industries.forEach((i) => { counts[i] = (counts[i] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [all]);
  const typeCount = (v) => all.filter((c) => c.types.some((t) => norm(t) === norm(v))).length;

  const results = all.filter((c) =>
    (!types.length || c.types.some((t) => types.some((w) => norm(w) === norm(t)))) &&
    (!industries.length || c.industries.some((i) => industries.some((w) => norm(w) === norm(i)))) &&
    (!verified || c.isVerified) &&
    (!group || c.industries.some((i) => group.test(i))) &&
    (!q || c.name.toLowerCase().includes(q.toLowerCase())),
  );
  const activeCount = types.length + industries.length + (verified ? 1 : 0) + (q ? 1 : 0) + (group ? 1 : 0);

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Companies"
        title={heroCopy(types, industries, verified, group)}
        subtitle="Every company is verified before its first job goes live. Pick one to see all its open roles."
        back={{ to: "/", label: "Back to Home" }}
      >
        <Stack direction="row" sx={{
          maxWidth: 560, alignItems: "center", bgcolor: "#fff", borderRadius: "999px",
          px: 2.5, height: 56, boxShadow: "0 10px 30px rgba(2,33,36,0.08)",
        }}>
          <Search sx={{ color: C.muted, mr: 1.25 }} />
          <Box component="input" value={q} onChange={(e) => update("q", e.target.value)}
            placeholder="Search a company by name" aria-label="Search companies"
            sx={{ flex: 1, border: 0, outline: 0, fontFamily: FONT, fontSize: 15.5, color: C.ink, bgcolor: "transparent" }} />
        </Stack>
      </PageHero>

      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 5.5 }, mb: { xs: 6, md: 9 } }}>
        <Box sx={{ display: "grid", gap: 3.5, alignItems: "start", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "260px minmax(0, 1fr)" } }}>
          <Paper elevation={0} sx={{ p: "6px 20px 14px", borderRadius: "16px", bgcolor: "#fff", boxShadow: "0 12px 28px rgba(2,33,36,0.06)", alignSelf: "start" }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1.5, borderBottom: `1px solid ${C.line}` }}>
              <Typography sx={{ fontFamily: FONT, fontSize: 16, fontWeight: 700, color: C.ink }}>All Filters</Typography>
              {activeCount > 0 && (
                <Button size="small" onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  sx={{ fontFamily: FONT, textTransform: "none", color: C.sageDark }}>Reset</Button>
              )}
            </Stack>
            <RailGroup title="Company type">
              {COMPANY_TYPE_OPTIONS.map((o) => (
                <RailOption key={o.value} label={o.label} count={typeCount(o.value)}
                  checked={types.some((t) => norm(t) === norm(o.value))}
                  onChange={() => toggle("type", types, o.value)} />
              ))}
            </RailGroup>
            {industryOptions.length > 0 && (
              <RailGroup title="Industry">
                {industryOptions.map(([name, count]) => (
                  <RailOption key={name} label={name} count={count}
                    checked={industries.some((i) => norm(i) === norm(name))}
                    onChange={() => toggle("industry", industries, name)} />
                ))}
              </RailGroup>
            )}
            <RailGroup title="Trust">
              <RailOption label="Verified only" checked={verified} onChange={() => update("verified", verified ? "" : "1")} />
            </RailGroup>
          </Paper>

          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.ink }}>
              {loading ? "Loading companies…" : `Showing ${results.length} ${results.length === 1 ? "company" : "companies"}`}
            </Typography>

            {error && !loading ? (
              <Box sx={{ mt: 3 }}><NetworkError variant="embedded" onRetry={() => reload().catch(() => {})} /></Box>
            ) : loading ? (
              <Box sx={{ display: "grid", gap: 2.5, mt: 2.5, gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" } }}>
                {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
              </Box>
            ) : results.length ? (
              <Box sx={{ display: "grid", gap: 2.5, mt: 2.5, gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" } }}>
                {results.map((c, i) => (
                  <FadeUp key={c.id} delay={Math.min(i, 6) * 0.05} sx={{ height: "100%", minWidth: 0 }}>
                    <CompanyCard c={c} />
                  </FadeUp>
                ))}
              </Box>
            ) : (
              <Stack sx={{ alignItems: "center", textAlign: "center", py: 8 }}>
                <SearchOff sx={{ fontSize: 44, color: C.muted }} />
                <Typography sx={{ fontFamily: FONT, fontSize: 17, fontWeight: 700, color: C.ink, mt: 1.5 }}>No companies match these filters</Typography>
                <Typography sx={{ fontFamily: FONT, fontSize: 14, color: C.muted, mt: 0.5 }}>Try removing a filter or clearing the search.</Typography>
              </Stack>
            )}
          </Box>
        </Box>
      </Container>
    </PublicLayout>
  );
}