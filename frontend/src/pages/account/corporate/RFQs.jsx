import "../accountTypography.css";
import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import api from "../../../api/api.js";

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

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ");

const RFQs = () => {
  const [rfqs, setRfqs] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadRFQs = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } =
        await api.get("/rfqs/mine");

      setRfqs(data.rfqs || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load RFQs"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRFQs();
  }, []);

  return (
    <main className="rfqs-page">
      <style>{LIST_CSS}</style>
      <header className="cl-toolbar">
        <h1 className="cl-sr-only sr-only">Bulk requests</h1>
        <span className="cl-count">{loading ? "Loading…" : error ? "" : `${rfqs.length} request${rfqs.length === 1 ? "" : "s"}`}</span>
        <Link to="/account/corporate/rfqs/new" className="cl-btn cl-primary"><ListIcon name="plus" /> New request</Link>
      </header>
      {error && <div className="cl-error" role="alert"><ListIcon name="alert" />{error}</div>}
      {loading ? <ListLoading /> : error ? null : rfqs.length === 0 ? <EmptyList /> : (
        <section aria-label="Bulk requests">
          <div className="cl-table-head" aria-hidden="true"><span>Request</span><span>Requirement</span><span>Quantity</span><span>Delivery</span><span>Status</span><span>Action</span></div>
          <div className="cl-list">
            {rfqs.map((rfq) => <RFQRow key={rfq._id} rfq={rfq} />)}
          </div>
        </section>
      )}
    </main>
  );
};

const RFQRow = ({ rfq }) => {
  const detailUrl = `/account/corporate/rfqs/${rfq._id}`;
  return (
    <article className="cl-row">
      <div className="cl-cell cl-identity">
        <span className="cl-id">{rfq.rfqId || "—"}</span>
        <span className="cl-secondary">{formatDate(rfq.createdAt)}</span>
      </div>
      <div className="cl-cell cl-requirement">
        <h2 className="cl-title" data-type="small"><Link to={detailUrl}>{rfq.title || "Bulk Gifting Requirement"}</Link></h2>
        {rfq.companyName && <span className="cl-secondary">{rfq.companyName}</span>}
      </div>
      <div className="cl-cell"><span className="cl-label">Quantity</span><span className="cl-value">{rfq.quantity || "—"}</span></div>
      <div className="cl-cell"><span className="cl-label">Delivery</span><span className="cl-value">{formatDate(rfq.requiredDeliveryDate)}</span></div>
      <div className="cl-cell"><span className="cl-label">Status</span><ListStatus status={rfq.status} /></div>
      <div className="cl-action"><Link className="cl-btn" to={detailUrl}>View request <ListIcon /></Link></div>
    </article>
  );
};

const ListStatus = ({ status }) => {
  const value = normalizeStatus(status);
  let tone = "neutral";
  if (["approved", "accepted", "completed"].some((word) => value.includes(word))) tone = "success";
  else if (["rejected", "cancel"].some((word) => value.includes(word))) tone = "danger";
  else if (["quoted", "review"].some((word) => value.includes(word))) tone = "info";
  else if (["draft", "submitted", "pending"].some((word) => value.includes(word))) tone = "warning";
  return <span className={`cl-status cl-status--${tone}`}>{String(status || "Pending").replace(/[_-]/g, " ")}</span>;
};

const EmptyList = () => (
  <div className="cl-empty">
    <span className="cl-empty-icon"><ListIcon name="file" size={32} /></span>
    <h2 className="cl-empty-title" data-type="small">No requests yet</h2>
    <span className="cl-secondary">Create a bulk gifting request to receive a quotation.</span>
    <Link to="/account/corporate/rfqs/new" className="cl-btn cl-primary">Create request <ListIcon /></Link>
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
  .rfqs-page { width:100%; max-width:1420px; min-width:0; margin:0 auto; padding:0 0 36px; color:#252923; container-type:inline-size; container-name:corp-list; font-size:var(--hat-body) !important; }
  .rfqs-page *, .rfqs-page *::before, .rfqs-page *::after { box-sizing:border-box; }
  .rfqs-page .cl-sr-only { position:absolute!important; width:1px!important; height:1px!important; padding:0!important; margin:-1px!important; overflow:hidden!important; clip:rect(0,0,0,0)!important; clip-path:inset(50%)!important; white-space:nowrap!important; border:0!important; }
  .rfqs-page .cl-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin:0 0 14px; }
  .rfqs-page .cl-count { color:#555c55; font-size:var(--hat-meta)!important; line-height:1.5; font-weight:500!important; }
  .rfqs-page .cl-btn { display:inline-flex; justify-content:center; align-items:center; gap:8px; min-height:42px; max-width:100%; padding:10px 15px; border:1px solid #d8d7d0; border-radius:8px; background:#fff; color:#343930; text-decoration:none; font-size:var(--hat-action)!important; font-weight:600!important; line-height:1.4!important; letter-spacing:0!important; text-transform:none; text-align:center; cursor:pointer; transition:background .18s,border-color .18s; }
  .rfqs-page .cl-btn svg { flex-shrink:0; }
  .rfqs-page .cl-btn:hover { background:#f8f5ee; border-color:#b8a27b; }
  .rfqs-page .cl-primary { background:#292d26; border-color:#292d26; color:#fff!important; }
  .rfqs-page .cl-primary:hover { background:#454a3e; border-color:#454a3e; }
  .rfqs-page a:focus-visible { outline:2px solid #967342; outline-offset:3px; }
  .rfqs-page .cl-list { display:grid; gap:12px; min-width:0; }
  .rfqs-page .cl-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px 18px; min-width:0; padding:16px; border:1px solid #e1e1db; border-radius:11px; background:#fff; align-items:start; transition:border-color .18s,box-shadow .18s; }
  .rfqs-page .cl-row:hover { border-color:#c7bba5; box-shadow:0 4px 16px rgba(35,34,28,.04); }
  .rfqs-page .cl-cell { min-width:0; display:flex; flex-direction:column; align-items:flex-start; gap:4px; overflow-wrap:anywhere; }
  .rfqs-page .cl-identity { grid-column:1/-1; padding-bottom:12px; border-bottom:1px solid #eeede9; flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:5px 12px; }
  .rfqs-page .cl-requirement { grid-column:1/-1; }
  .rfqs-page .cl-action { grid-column:1/-1; padding-top:12px; border-top:1px solid #eeede9; }
  .rfqs-page .cl-action .cl-btn { width:100%; }
  .rfqs-page .cl-label { color:#646961; font-size:var(--hat-meta)!important; line-height:1.4!important; font-weight:500!important; letter-spacing:0!important; }
  .rfqs-page .cl-id { color:#725522; font-size:var(--hat-meta)!important; font-weight:600!important; line-height:1.5!important; }
  .rfqs-page .cl-secondary { color:#5f665f; font-size:var(--hat-body)!important; line-height:1.5!important; font-weight:400!important; letter-spacing:0!important; overflow-wrap:anywhere; }
  html body #root .rfqs-page .cl-title, .rfqs-page .cl-title { margin:0!important; color:#252923; font-family:inherit!important; font-size:var(--hat-heading)!important; line-height:1.45!important; font-weight:600!important; letter-spacing:0!important; text-wrap:wrap!important; overflow-wrap:anywhere; }
  .rfqs-page .cl-title a { color:inherit; text-decoration:none; }
  .rfqs-page .cl-title a:hover { color:#785b29; text-decoration:underline; text-underline-offset:3px; }
  .rfqs-page .cl-value { color:#30372f; font-size:var(--hat-body)!important; font-weight:600!important; line-height:1.5!important; }
  .rfqs-page .cl-status { display:inline-flex; align-items:center; gap:6px; max-width:100%; padding:5px 9px; border:1px solid transparent; border-radius:6px; font-size:var(--hat-status)!important; line-height:1.45!important; font-weight:600!important; text-transform:capitalize; overflow-wrap:anywhere; }
  .rfqs-page .cl-status::before { content:''; flex:0 0 6px; width:6px; height:6px; background:currentColor; border-radius:50%; }
  .rfqs-page .cl-status--success { color:#236540; background:#eaf5ed; border-color:#d5e9da; }
  .rfqs-page .cl-status--danger { color:#a63232; background:#fff0ef; border-color:#f5d8d6; }
  .rfqs-page .cl-status--info { color:#255d94; background:#edf4fb; border-color:#dce8f4; }
  .rfqs-page .cl-status--warning { color:#865312; background:#fff4df; border-color:#f3e3c6; }
  .rfqs-page .cl-status--neutral { color:#59615a; background:#f0f2ef; border-color:#e2e5e0; }
  .rfqs-page .cl-table-head { display:none; }
  .rfqs-page .cl-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; text-align:center; min-height:240px; padding:30px 18px; background:#fff; border:1px solid #e1e1db; border-radius:11px; }
  .rfqs-page .cl-empty-icon { width:62px; height:62px; border:1px solid #e9decb; border-radius:17px; background:#f8f3e9; color:#8a6b37; display:grid; place-items:center; }
  html body #root .rfqs-page .cl-empty-title, .rfqs-page .cl-empty-title { margin:0!important; font-size:var(--hat-heading)!important; font-weight:600!important; line-height:1.45!important; letter-spacing:0!important; color:#252923; }
  .rfqs-page .cl-empty .cl-secondary { max-width:390px; margin:0; }
  .rfqs-page .cl-empty .cl-btn { margin-top:4px; }
  .rfqs-page .cl-error { display:flex; align-items:flex-start; gap:9px; padding:13px 15px; margin:0 0 14px; border:1px solid #f1ceca; border-radius:8px; background:#fff5f4; color:#9d302c; font-size:var(--hat-body)!important; line-height:1.5; }
  .rfqs-page .cl-error svg { flex-shrink:0; }
  .rfqs-page .cl-skeleton { height:96px; border:1px solid #e5e5df; border-radius:11px; background:linear-gradient(100deg,#f2f1ee 20%,#faf9f6 40%,#f2f1ee 60%); background-size:220% 100%; animation:cl-shimmer 1.5s linear infinite; }
  @keyframes cl-shimmer { to {background-position:-220% 0;} }
  @container corp-list (min-width:860px) {
    .rfqs-page .cl-table-head, .rfqs-page .cl-row { grid-template-columns:minmax(108px,1fr) minmax(160px,1.65fr) minmax(64px,.55fr) minmax(100px,.9fr) minmax(112px,1fr) minmax(122px,auto); gap:12px; align-items:center; }
    .rfqs-page .cl-table-head { display:grid; padding:0 17px 9px; color:#62685f; font-size:var(--hat-meta)!important; line-height:1.4; font-weight:600!important; }
    .rfqs-page .cl-row { padding:17px 16px; }
    .rfqs-page .cl-identity, .rfqs-page .cl-requirement, .rfqs-page .cl-action { grid-column:auto; padding:0; border:0; }
    .rfqs-page .cl-identity { flex-direction:column; align-items:flex-start; justify-content:flex-start; gap:4px; }
    .rfqs-page .cl-row .cl-label { display:none; }
    .rfqs-page .cl-action .cl-btn { width:100%; padding:9px 10px; }
  }
  @container corp-list (max-width:340px) {
    .rfqs-page .cl-row { padding:13px; gap:12px; }
    .rfqs-page .cl-btn { padding:9px 11px; }
  }
  @media (prefers-reduced-motion:reduce) { .rfqs-page *, .rfqs-page *::before, .rfqs-page *::after { animation:none!important; transition:none!important; } }
`;

export default RFQs;
