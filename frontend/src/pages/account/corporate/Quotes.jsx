import "../accountTypography.css";
import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import api from "../../../api/api.js";

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ");

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const Quotes = () => {
  const [quotes, setQuotes] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let active = true;

    const loadQuotes = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } =
          await api.get(
            "/quotes/mine"
          );

        if (!active) {
          return;
        }

        setQuotes(
          data.quotes || []
        );
      } catch (
        requestError
      ) {
        if (!active) {
          return;
        }

        setError(
          requestError.response
            ?.data?.message ||
            "Unable to load quotations"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadQuotes();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="quotes-page">
      <style>{LIST_CSS}</style>
      <header className="cl-toolbar">
        <h1 className="cl-sr-only sr-only">My quotations</h1>
        <span className="cl-count">{loading ? "Loading…" : error ? "" : `${quotes.length} quotation${quotes.length === 1 ? "" : "s"}`}</span>
        <Link to="/account/corporate/rfqs" className="cl-btn"><ListIcon name="arrow" /> Bulk requests</Link>
      </header>
      {error && <div className="cl-error" role="alert"><ListIcon name="alert" />{error}</div>}
      {loading ? <ListLoading /> : error ? null : quotes.length === 0 ? <EmptyList /> : (
        <section aria-label="My quotations">
          <div className="cl-table-head" aria-hidden="true"><span>Quotation</span><span>Requirement</span><span>Version</span><span>Status</span><span>Action</span></div>
          <div className="cl-list">
            {quotes.map((quote) => <QuoteRow key={quote._id} quote={quote} />)}
          </div>
        </section>
      )}
    </main>
  );
};

const QuoteRow = ({ quote }) => {
  const detailUrl = `/account/corporate/quotes/${quote._id}`;
  return (
    <article className="cl-row">
      <div className="cl-cell cl-identity">
        <span className="cl-id">{quote.quoteId || "—"}</span>
        <span className="cl-secondary">{formatDate(quote.createdAt)}</span>
      </div>
      <div className="cl-cell cl-requirement">
        <h2 className="cl-title" data-type="small"><Link to={detailUrl}>{quote.rfq?.title || "Corporate Quotation"}</Link></h2>
        {quote.rfq?.rfqId && <span className="cl-secondary">{quote.rfq?.rfqId}</span>}
      </div>
      <div className="cl-cell"><span className="cl-label">Version</span><span className="cl-value">V{quote.currentVersionNumber || 1}</span></div>
      <div className="cl-cell"><span className="cl-label">Status</span><ListStatus status={quote.status} /></div>
      <div className="cl-action"><Link className="cl-btn" to={detailUrl}>Review quote <ListIcon /></Link></div>
    </article>
  );
};

const ListStatus = ({ status }) => {
  const value = normalizeStatus(status);
  let tone = "neutral";
  if (["accepted", "paid", "completed"].some((word) => value.includes(word))) tone = "success";
  else if (["rejected", "expired", "cancel"].some((word) => value.includes(word))) tone = "danger";
  else if (["sent", "review"].some((word) => value.includes(word))) tone = "info";
  else if (["change", "draft", "pending"].some((word) => value.includes(word))) tone = "warning";
  return <span className={`cl-status cl-status--${tone}`}>{String(status || "Pending").replace(/[_-]/g, " ")}</span>;
};

const EmptyList = () => (
  <div className="cl-empty">
    <span className="cl-empty-icon"><ListIcon name="file" size={32} /></span>
    <h2 className="cl-empty-title" data-type="small">No quotations yet</h2>
    <span className="cl-secondary">Your quotations will appear after your bulk requests are reviewed.</span>
    <Link to="/account/corporate/rfqs" className="cl-btn cl-primary">View requests <ListIcon /></Link>
  </div>
);

const ListLoading = () => (
  <div className="cl-list" role="status" aria-label="Loading">
    {[1, 2, 3].map((item) => <div className="cl-skeleton" key={item} aria-hidden="true" />)}
  </div>
);

const ListIcon = ({ name = "arrow", size = 16 }) => {
  const paths = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    file: <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6" /></>,
    alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 4h.01" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const LIST_CSS = `
  .quotes-page { width:100%; max-width:1420px; min-width:0; margin:0 auto; padding:0 0 36px; color:#252923; container-type:inline-size; container-name:corp-list; font-size:var(--hat-body) !important; }
  .quotes-page *, .quotes-page *::before, .quotes-page *::after { box-sizing:border-box; }
  .quotes-page .cl-sr-only { position:absolute!important; width:1px!important; height:1px!important; padding:0!important; margin:-1px!important; overflow:hidden!important; clip:rect(0,0,0,0)!important; clip-path:inset(50%)!important; white-space:nowrap!important; border:0!important; }
  .quotes-page .cl-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin:0 0 14px; }
  .quotes-page .cl-count { color:#555c55; font-size:var(--hat-meta)!important; line-height:1.5; font-weight:500!important; }
  .quotes-page .cl-btn { display:inline-flex; justify-content:center; align-items:center; gap:8px; min-height:42px; max-width:100%; padding:10px 15px; border:1px solid #d8d7d0; border-radius:8px; background:#fff; color:#343930; text-decoration:none; font-size:var(--hat-action)!important; font-weight:600!important; line-height:1.4!important; letter-spacing:0!important; text-transform:none; text-align:center; cursor:pointer; transition:background .18s,border-color .18s; }
  .quotes-page .cl-btn svg { flex-shrink:0; }
  .quotes-page .cl-btn:hover { background:#f8f5ee; border-color:#b8a27b; }
  .quotes-page .cl-primary { background:#292d26; border-color:#292d26; color:#fff!important; }
  .quotes-page .cl-primary:hover { background:#454a3e; border-color:#454a3e; }
  .quotes-page a:focus-visible { outline:2px solid #967342; outline-offset:3px; }
  .quotes-page .cl-list { display:grid; gap:12px; min-width:0; }
  .quotes-page .cl-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px 18px; min-width:0; padding:16px; border:1px solid #e1e1db; border-radius:11px; background:#fff; align-items:start; transition:border-color .18s,box-shadow .18s; }
  .quotes-page .cl-row:hover { border-color:#c7bba5; box-shadow:0 4px 16px rgba(35,34,28,.04); }
  .quotes-page .cl-cell { min-width:0; display:flex; flex-direction:column; align-items:flex-start; gap:4px; overflow-wrap:anywhere; }
  .quotes-page .cl-identity { grid-column:1/-1; padding-bottom:12px; border-bottom:1px solid #eeede9; flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:5px 12px; }
  .quotes-page .cl-requirement { grid-column:1/-1; }
  .quotes-page .cl-action { grid-column:1/-1; padding-top:12px; border-top:1px solid #eeede9; }
  .quotes-page .cl-action .cl-btn { width:100%; }
  .quotes-page .cl-label { color:#646961; font-size:var(--hat-meta)!important; line-height:1.4!important; font-weight:500!important; letter-spacing:0!important; }
  .quotes-page .cl-id { color:#725522; font-size:var(--hat-meta)!important; font-weight:600!important; line-height:1.5!important; }
  .quotes-page .cl-secondary { color:#5f665f; font-size:var(--hat-body)!important; line-height:1.5!important; font-weight:400!important; letter-spacing:0!important; overflow-wrap:anywhere; }
  html body #root .quotes-page .cl-title, .quotes-page .cl-title { margin:0!important; color:#252923; font-family:inherit!important; font-size:var(--hat-heading)!important; line-height:1.45!important; font-weight:600!important; letter-spacing:0!important; text-wrap:wrap!important; overflow-wrap:anywhere; }
  .quotes-page .cl-title a { color:inherit; text-decoration:none; }
  .quotes-page .cl-title a:hover { color:#785b29; text-decoration:underline; text-underline-offset:3px; }
  .quotes-page .cl-value { color:#30372f; font-size:var(--hat-body)!important; font-weight:600!important; line-height:1.5!important; }
  .quotes-page .cl-status { display:inline-flex; align-items:center; gap:6px; max-width:100%; padding:5px 9px; border:1px solid transparent; border-radius:6px; font-size:var(--hat-status)!important; line-height:1.45!important; font-weight:600!important; text-transform:capitalize; overflow-wrap:anywhere; }
  .quotes-page .cl-status::before { content:''; flex:0 0 6px; width:6px; height:6px; background:currentColor; border-radius:50%; }
  .quotes-page .cl-status--success { color:#236540; background:#eaf5ed; border-color:#d5e9da; }
  .quotes-page .cl-status--danger { color:#a63232; background:#fff0ef; border-color:#f5d8d6; }
  .quotes-page .cl-status--info { color:#255d94; background:#edf4fb; border-color:#dce8f4; }
  .quotes-page .cl-status--warning { color:#865312; background:#fff4df; border-color:#f3e3c6; }
  .quotes-page .cl-status--neutral { color:#59615a; background:#f0f2ef; border-color:#e2e5e0; }
  .quotes-page .cl-table-head { display:none; }
  .quotes-page .cl-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; text-align:center; min-height:240px; padding:30px 18px; background:#fff; border:1px solid #e1e1db; border-radius:11px; }
  .quotes-page .cl-empty-icon { width:62px; height:62px; border:1px solid #e9decb; border-radius:17px; background:#f8f3e9; color:#8a6b37; display:grid; place-items:center; }
  html body #root .quotes-page .cl-empty-title, .quotes-page .cl-empty-title { margin:0!important; font-size:var(--hat-heading)!important; font-weight:600!important; line-height:1.45!important; letter-spacing:0!important; color:#252923; }
  .quotes-page .cl-empty .cl-secondary { max-width:390px; margin:0; }
  .quotes-page .cl-empty .cl-btn { margin-top:4px; }
  .quotes-page .cl-error { display:flex; align-items:flex-start; gap:9px; padding:13px 15px; margin:0 0 14px; border:1px solid #f1ceca; border-radius:8px; background:#fff5f4; color:#9d302c; font-size:var(--hat-body)!important; line-height:1.5; }
  .quotes-page .cl-error svg { flex-shrink:0; }
  .quotes-page .cl-skeleton { height:96px; border:1px solid #e5e5df; border-radius:11px; background:linear-gradient(100deg,#f2f1ee 20%,#faf9f6 40%,#f2f1ee 60%); background-size:220% 100%; animation:cl-shimmer 1.5s linear infinite; }
  @keyframes cl-shimmer { to {background-position:-220% 0;} }
  @container corp-list (min-width:720px) {
    .quotes-page .cl-table-head, .quotes-page .cl-row { grid-template-columns:minmax(110px,1fr) minmax(185px,1.9fr) minmax(56px,.5fr) minmax(115px,1fr) minmax(126px,auto); gap:12px; align-items:center; }
    .quotes-page .cl-table-head { display:grid; padding:0 17px 9px; color:#62685f; font-size:var(--hat-meta)!important; line-height:1.4; font-weight:600!important; }
    .quotes-page .cl-row { padding:17px 16px; }
    .quotes-page .cl-identity, .quotes-page .cl-requirement, .quotes-page .cl-action { grid-column:auto; padding:0; border:0; }
    .quotes-page .cl-identity { flex-direction:column; align-items:flex-start; justify-content:flex-start; gap:4px; }
    .quotes-page .cl-row .cl-label { display:none; }
    .quotes-page .cl-action .cl-btn { width:100%; padding:9px 10px; }
  }
  @container corp-list (max-width:340px) {
    .quotes-page .cl-row { padding:13px; gap:12px; }
    .quotes-page .cl-btn { padding:9px 11px; }
  }
  @media (prefers-reduced-motion:reduce) { .quotes-page *, .quotes-page *::before, .quotes-page *::after { animation:none!important; transition:none!important; } }
`;

export default Quotes;
