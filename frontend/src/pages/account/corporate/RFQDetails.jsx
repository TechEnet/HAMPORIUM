import "../accountTypography.css";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import api from "../../../api/api.js";
import StatusBadge from "../../../components/StatusBadge.jsx";
import CustomHamperRequestCard from "../../../components/CustomHamperRequestCard.jsx";

const getEntityId = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value;
  }

  return value._id || "";
};

const paymentLabel = (status) => {
  if (!status || status === "not_started") return "Not started";
  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const RFQDetails = () => {
  const { id } = useParams();

  const [rfq, setRfq] = useState(null);
  const [quote, setQuote] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [approvalComments, setApprovalComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const rfqResponse = await api.get(`/rfqs/${id}`);
      setRfq(rfqResponse.data.rfq);

      try {
        const quoteResponse = await api.get(`/quotes/rfq/${id}`);
        setQuote(quoteResponse.data.quote);
      } catch (quoteError) {
        if (quoteError.response?.status === 404) {
          setQuote(null);
        } else {
          throw quoteError;
        }
      }

      const documentResponse = await api.get(
        `/documents/entity/rfq/${id}`
      );
      setDocuments(documentResponse.data.documents || []);

      const approvalResponse = await api.get("/approvals/mine");
      setApprovals(
        (approvalResponse.data.approvals || []).filter(
          (approval) => getEntityId(approval.rfq) === id
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load RFQ"
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitRFQ = async () => {
    try {
      setBusy(true);
      setError("");

      await api.post(`/rfqs/${id}/submit`);
      setSuccess("RFQ submitted successfully.");
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit RFQ"
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelRFQ = async () => {
    const reason = window.prompt("Reason for cancellation");

    if (reason === null) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this RFQ?"
    );

    if (!confirmed) return;

    try {
      setBusy(true);
      setError("");

      await api.post(`/rfqs/${id}/cancel`, { reason });
      setSuccess("RFQ cancelled.");
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to cancel RFQ"
      );
    } finally {
      setBusy(false);
    }
  };

  const setApprovalComment = (approvalId, value) => {
    setApprovalComments((previous) => ({
      ...previous,
      [approvalId]: value,
    }));
  };

  const approvalAction = async (approvalId, action) => {
    const comment = approvalComments[approvalId] || "";

    if (action === "request-changes" && !comment.trim()) {
      setError("Please describe the changes required.");
      return;
    }

    try {
      setBusy(true);
      setError("");
      setSuccess("");

      if (action === "approve") {
        await api.post(`/approvals/${approvalId}/approve`, {
          comment,
        });
        setSuccess("Proof approved successfully.");
      }

      if (action === "request-changes") {
        await api.post(`/approvals/${approvalId}/request-changes`, {
          comment: comment.trim(),
        });
        setSuccess("Change request submitted.");
      }

      if (action === "comment") {
        if (!comment.trim()) return;

        await api.post(`/approvals/${approvalId}/comment`, {
          comment: comment.trim(),
        });
        setSuccess("Comment added.");
      }

      if (action === "call") {
        await api.post(`/approvals/${approvalId}/ask-for-call`, {
          comment:
            comment.trim() ||
            "Please call me regarding this proof.",
        });
        setSuccess("Call request submitted.");
      }

      setApprovalComment(approvalId, "");
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to complete action"
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingState label="Loading request" />;
  if (!rfq) return <MissingState error={error} text="Request not found." to="/account/corporate/rfqs" back="All requests" />;

  const cancellable = ["draft", "submitted", "under_review", "quoted", "quote_change_requested"].includes(rfq.status);
  const isCustomHamperRFQ = rfq.sourceType === "custom_hamper" && Boolean(rfq.customHamperRequest);
  const finalOrderId = rfq.order?._id || rfq.order || quote?.order?._id || quote?.order || "";

  return (
    <main className="hcd-page hcd-rfq">
      <style>{DETAILS_CSS}</style>
      <h1 className="hcd-sr-only sr-only">Request details</h1>
      <nav className="hcd-nav" aria-label="Request navigation">
        <Link to="/account/corporate/rfqs" className="hcd-back"><DetailsIcon name="back" /> All requests</Link>
        <div className="hcd-actions">
          {rfq.status === "draft" && <button type="button" disabled={busy} onClick={submitRFQ} className="hcd-btn hcd-primary">Submit request <DetailsIcon name="arrow" size={15} /></button>}
          {cancellable && <button type="button" disabled={busy} onClick={cancelRFQ} className="hcd-btn hcd-danger">Cancel request</button>}
        </div>
      </nav>
      <Feedback error={error} success={success} />
      <section className="hcd-overview" aria-label="Request summary">
        <div className="hcd-overview-main">
          <div className="hcd-identity">
            <span className="hcd-id">{rfq.rfqId || "Request"}</span>
            <h2 className="hcd-title" data-type="small">{rfq.title || "Bulk gifting request"}</h2>
            <div className="hcd-meta"><Badge status={rfq.status} />{rfq.companyName && <span>{rfq.companyName}</span>}{isCustomHamperRFQ && <span className="hcd-chip">Custom hamper bulk</span>}</div>
          </div>
        </div>
        <div className="hcd-metrics">
          <InfoCard label="Quantity" value={rfq.quantity} />
          <InfoCard label={isCustomHamperRFQ ? "Payment" : "Budget / gift"} value={isCustomHamperRFQ ? paymentLabel(rfq.commercialPaymentStatus) : `₹${Number(rfq.budgetPerGift || 0).toLocaleString("en-IN")}`} />
          <InfoCard label="Delivery date" value={rfq.requiredDeliveryDate ? new Date(rfq.requiredDeliveryDate).toLocaleDateString("en-IN") : "Not set"} />
          <InfoCard label="Next action" value={rfq.nextAction || "—"} />
        </div>
      </section>
      <div className="hcd-split">
        <section className="hcd-card">
          <SectionTitle icon="list">Requirement</SectionTitle>
          <div className="hcd-pad"><dl className="hcd-dl">
            <Detail label="Objective" value={rfq.objective} />
            <Detail label="Occasion" value={rfq.occasion} />
            <Detail label="Recipients" value={rfq.recipientType} />
            <Detail label="Locations" value={rfq.deliveryLocations?.join(", ")} />
            <Detail label="Delivery model" value={rfq.addressModel?.replaceAll("_", " ")} />
            <Detail label="Packaging" value={rfq.packagingRequirements} />
            <Detail label="Personalization" value={rfq.personalizationRequirements} />
            <Detail label="Notes" value={rfq.notes} />
          </dl></div>
        </section>
        <section className="hcd-card">
          <SectionTitle icon="file">Quotation</SectionTitle>
          <div className="hcd-pad hcd-stack">
            {!quote ? <EmptyState>HAMPORIUM has not published a quotation yet.</EmptyState> : <>
              <div className="hcd-subcard hcd-soft">
                <div className="hcd-card-top"><div><span className="hcd-id">{quote.quoteId}</span><span className="hcd-secondary">Current version V{quote.currentVersionNumber}</span></div><Badge status={quote.status} /></div>
              </div>
              <div className="hcd-actions">
                <Link to={`/account/corporate/quotes/${quote._id}`} className="hcd-btn hcd-primary">{quote.status === "accepted" && !finalOrderId ? "Review & pay quotation" : "Review quotation"}<DetailsIcon name="arrow" size={15} /></Link>
                {finalOrderId && <Link to={`/account/orders/${finalOrderId}`} className="hcd-btn">View order <DetailsIcon name="arrow" size={15} /></Link>}
              </div>
            </>}
          </div>
        </section>
      </div>
      {isCustomHamperRFQ && <div className="hcd-hamper"><CustomHamperRequestCard request={rfq.customHamperRequest} quantity={rfq.quantity} /></div>}
      <section className="hcd-card">
        <SectionTitle icon="file" extra={documents.length}>Documents &amp; proofs</SectionTitle>
        <div className="hcd-pad">
          {documents.length === 0 ? <EmptyState>No documents uploaded yet.</EmptyState> : <div className="hcd-docs">
            {documents.map((document) => <article key={document._id} className="hcd-subcard">
              <div className="hcd-card-top"><div><span className="hcd-id">{String(document.documentType || "Document").replaceAll("_", " ")}</span><h3 className="hcd-subtitle" data-type="small">{document.title || document.fileName}</h3><span className="hcd-secondary">Version {document.version}</span></div><Badge status={document.status} /></div>
              {document.url && <a href={document.url} target="_blank" rel="noopener noreferrer" className="hcd-link">Open file <DetailsIcon name="arrow" size={15} /></a>}
            </article>)}
          </div>}
        </div>
      </section>
      <section className="hcd-card">
        <SectionTitle icon="check" extra={approvals.length}>Proof approvals</SectionTitle>
        <div className="hcd-pad hcd-stack">
          {approvals.length === 0 ? <EmptyState>No approval request yet.</EmptyState> : approvals.map((approval) => <article key={approval._id} className="hcd-subcard">
            <div className="hcd-card-top"><div><span className="hcd-id">{approval.approvalId}</span><h3 className="hcd-subtitle" data-type="small">{approval.title}</h3><span className="hcd-secondary">{approval.subjectType} · Approval V{approval.version}</span></div><Badge status={approval.status} /></div>
            {approval.document && <div className="hcd-subcard hcd-soft"><span className="hcd-value">{approval.document.title || approval.document.fileName}</span><span className="hcd-secondary">Document V{approval.document.version}</span>{approval.document.url && <a href={approval.document.url} target="_blank" rel="noopener noreferrer" className="hcd-link">Open proof <DetailsIcon name="arrow" size={15} /></a>}</div>}
            {approval.status === "pending" && <>
              <label className="hcd-stack"><span className="hcd-label">Approval note or requested changes</span><textarea className="hcd-textarea" rows={3} value={approvalComments[approval._id] || ""} onChange={(event) => setApprovalComment(approval._id, event.target.value)} placeholder="Add a note..." /></label>
              <div className="hcd-actions">
                <button type="button" disabled={busy} onClick={() => approvalAction(approval._id, "approve")} className="hcd-btn hcd-primary">Approve</button>
                <button type="button" disabled={busy} onClick={() => approvalAction(approval._id, "request-changes")} className="hcd-btn">Request changes</button>
                <button type="button" disabled={busy} onClick={() => approvalAction(approval._id, "comment")} className="hcd-btn">Comment</button>
                <button type="button" disabled={busy} onClick={() => approvalAction(approval._id, "call")} className="hcd-btn">Ask for call</button>
              </div>
            </>}
          </article>)}
        </div>
      </section>
    </main>
  );
};
const InfoCard = ({ label, value }) => <div className="hcd-metric"><span className="hcd-label">{label}</span><span className="hcd-value">{value === "" || value == null ? "—" : value}</span></div>;

const DetailsIcon = ({ name, size = 18 }) => {
  const paths = {
    back: <path d="m15 5-7 7 7 7M8 12h12" />,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    file: <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6" /></>,
    gift: <><path d="M4 10h16v10H4zM3 6h18v4H3zM12 6v14" /><path d="M12 6C5 6 6 1 9 3l3 3c7 0 6-5 3-3l-3 3Z" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
    message: <path d="M4 4h16v12H9l-5 4V4Z" />,
    history: <><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2" /></>,
    wallet: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M15 15h3" /></>,
    list: <><path d="M9 5h11M9 12h11M9 19h11M4 5h.01M4 12h.01M4 19h.01" /></>,
    alert: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.file}</svg>;
};
const SectionTitle = ({ icon, children, extra }) => (
  <div className="hcd-section-head">
    <span className="hcd-icon"><DetailsIcon name={icon} /></span>
    <h2 data-type="small" className="hcd-heading">{children}</h2>
    {extra != null && <span className="hcd-section-extra">{extra}</span>}
  </div>
);
const Badge = ({ status }) => <span className="hcd-badge-wrap"><StatusBadge status={status} /></span>;
const EmptyState = ({ children }) => <div className="hcd-empty"><DetailsIcon name="file" /> <span>{children}</span></div>;
const Feedback = ({ error, success }) => <>{error && <div className="hcd-feedback is-error" role="alert"><DetailsIcon name="alert" />{error}</div>}{success && <div className="hcd-feedback is-success" role="status"><DetailsIcon name="check" />{success}</div>}</>;
const LoadingState = ({ label }) => <main className="hcd-page"><style>{DETAILS_CSS}</style><div className="hcd-skeleton hcd-skeleton-short" role="status" aria-label={label} /><div className="hcd-skeleton" aria-hidden="true" /><div className="hcd-skeleton" aria-hidden="true" /></main>;
const MissingState = ({ error, text, to, back }) => <main className="hcd-page"><style>{DETAILS_CSS}</style><Link className="hcd-back" to={to}><DetailsIcon name="back" />{back}</Link><section className="hcd-card"><Feedback error={error} /><EmptyState>{text}</EmptyState></section></main>;
const Detail = ({ label, value }) => <div className="hcd-detail"><dt>{label}</dt><dd>{value ?? "—"}{value === "" ? "—" : null}</dd></div>;
const DETAILS_CSS = `
  .hcd-page{--hcd-ink:#252923;--hcd-muted:#5f665f;--hcd-rule:#e1e1db;--hcd-warm:#f8f5ee;width:100%;min-width:0;max-width:1420px;margin:0 auto;padding:0 0 36px;display:grid;gap:14px;container:hcd/inline-size;color:var(--hcd-ink);font-size:var(--hat-body) !important;line-height:1.5;overflow-wrap:anywhere}
  .hcd-page *,.hcd-page *::before,.hcd-page *::after{box-sizing:border-box}
  .hcd-page .hcd-sr-only{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}
  .hcd-page .hcd-nav,.hcd-page .hcd-actions,.hcd-page .hcd-meta,.hcd-page .hcd-inline{display:flex;align-items:center;flex-wrap:wrap;gap:9px 12px;min-width:0}
  .hcd-page .hcd-nav{justify-content:space-between;gap:8px;margin-bottom:0}
  .hcd-page .hcd-back,.hcd-page .hcd-link{display:inline-flex;align-items:center;gap:7px;color:#725522;font-size:var(--hat-action)!important;font-weight:600!important;line-height:1.5!important;text-decoration:none;letter-spacing:0!important;min-height:34px;max-width:100%}
  .hcd-page .hcd-back:hover,.hcd-page .hcd-link:hover{text-decoration:underline;text-underline-offset:3px}
  .hcd-page .hcd-card,.hcd-page .hcd-overview{min-width:0;background:#fff;border:1px solid var(--hcd-rule);border-radius:11px;overflow:hidden;box-shadow:0 2px 8px rgba(35,34,28,.025)}
  .hcd-page .hcd-overview{background:linear-gradient(105deg,#faf7f0,#fff 76%)}
  .hcd-page .hcd-overview-main{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px 22px;padding:18px}
  .hcd-page .hcd-identity{flex:1 1 230px;min-width:0;display:grid;gap:5px}
  .hcd-page .hcd-id{font-size:var(--hat-meta)!important;font-weight:600!important;color:#725522;line-height:1.45!important}
  html body #root .hcd-page .hcd-title,.hcd-page .hcd-title{font-family:inherit!important;font-size:var(--hat-heading)!important;font-weight:600!important;line-height:1.45!important;letter-spacing:0!important;text-wrap:wrap!important;margin:0!important;color:var(--hcd-ink)}
  .hcd-page .hcd-secondary,.hcd-page .hcd-meta{font-size:var(--hat-meta)!important;line-height:1.5!important;color:var(--hcd-muted);font-weight:400!important;letter-spacing:0!important}
  .hcd-page .hcd-meta{margin-top:3px}
  .hcd-page .hcd-badge-wrap{display:inline-flex;min-width:0;max-width:100%;vertical-align:middle}
  html body #root .hcd-page .hcd-badge-wrap > span,.hcd-page .hcd-badge-wrap > span{font-size:var(--hat-status)!important;font-weight:600!important;line-height:1.4!important;letter-spacing:0!important;text-transform:none!important;white-space:normal;max-width:100%;border-radius:6px;padding:5px 9px}
  .hcd-page .hcd-chip{background:#f4eddf;color:#725522;border-radius:6px;padding:5px 9px;font-size:var(--hat-status)!important;font-weight:600!important}
  .hcd-page .hcd-btn{display:inline-flex;justify-content:center;align-items:center;gap:8px;max-width:100%;min-height:42px;padding:9px 14px;border:1px solid #d8d7d0;border-radius:8px;color:#343930;background:#fff;font-family:inherit!important;font-size:var(--hat-action)!important;font-weight:600!important;line-height:1.4!important;letter-spacing:0!important;text-transform:none!important;text-align:center;text-decoration:none;white-space:normal;cursor:pointer;transition:background .18s,border-color .18s}
  .hcd-page .hcd-btn:hover:not(:disabled){background:#f8f5ee;border-color:#b8a27b}
  .hcd-page .hcd-primary{background:#292d26;color:white!important;border-color:#292d26}
  .hcd-page .hcd-primary:hover:not(:disabled){background:#454a3e;border-color:#454a3e}
  .hcd-page .hcd-danger{color:#a63232;border-color:#ead1cd;background:#fff}
  .hcd-page .hcd-danger:hover:not(:disabled){background:#fff0ef;border-color:#d3a39e}
  .hcd-page .hcd-btn:disabled{opacity:.5;cursor:not-allowed}
  .hcd-page svg{flex-shrink:0}
  .hcd-page :is(a,button,textarea):focus-visible{outline:2px solid #967342;outline-offset:3px}
  .hcd-page .hcd-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--hcd-rule);background:#fff;gap:1px;background-color:var(--hcd-rule)}
  .hcd-page .hcd-metric{background:#fff;min-width:0;display:grid;align-content:start;gap:5px;padding:13px 16px}
  .hcd-page .hcd-label,.hcd-page .hcd-detail dt{color:var(--hcd-muted);font-size:var(--hat-meta)!important;font-weight:500!important;line-height:1.5!important;letter-spacing:0!important}
  .hcd-page .hcd-value,.hcd-page .hcd-detail dd{color:#30372f;font-size:var(--hat-body)!important;font-weight:600!important;line-height:1.5!important;margin:0;min-width:0}
  .hcd-page .hcd-section-head{display:flex;align-items:center;gap:10px;padding:13px 16px;border-bottom:1px solid #eeede9;min-width:0}
  .hcd-page .hcd-icon{display:grid;place-items:center;width:32px;height:32px;flex:0 0 32px;border-radius:8px;background:#f4eddf;color:#866737}
  html body #root .hcd-page .hcd-heading,.hcd-page .hcd-heading{margin:0!important;flex:1;min-width:0;color:var(--hcd-ink);font-family:inherit!important;font-size:var(--hat-heading)!important;font-weight:600!important;line-height:1.45!important;letter-spacing:0!important;text-wrap:wrap!important}
  .hcd-page .hcd-section-extra{font-size:var(--hat-status)!important;color:var(--hcd-muted);flex-shrink:0}
  .hcd-page .hcd-pad{padding:16px;min-width:0}
  .hcd-page .hcd-stack{display:grid;gap:12px;min-width:0;align-content:start}
  .hcd-page .hcd-split{display:grid;gap:14px;min-width:0;align-items:start;grid-template-columns:minmax(0,1fr)}
  .hcd-page .hcd-dl{margin:0;display:grid;gap:0;min-width:0}
  .hcd-page .hcd-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:12px;padding:11px 0;border-bottom:1px solid #eeede9;min-width:0;align-items:start}
  .hcd-page .hcd-detail:first-child{padding-top:0}
  .hcd-page .hcd-detail:last-child{border-bottom:0;padding-bottom:0}
  .hcd-page .hcd-detail dd{text-align:right;white-space:pre-wrap}
  .hcd-page .hcd-empty{display:flex;align-items:center;gap:10px;min-width:0;background:#f8f8f5;border:1px dashed #e1e1db;border-radius:8px;padding:14px;color:var(--hcd-muted);font-size:var(--hat-body)!important;line-height:1.6!important}
  .hcd-page .hcd-empty svg{color:#866737}
  .hcd-page .hcd-subcard{min-width:0;border:1px solid var(--hcd-rule);border-radius:9px;padding:14px;background:#fff;display:grid;gap:10px}
  .hcd-page .hcd-soft{background:#f8f7f3}
  .hcd-page .hcd-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;min-width:0}
  .hcd-page .hcd-card-top > div{min-width:0;flex:1 1 140px;display:grid;gap:4px}
  html body #root .hcd-page .hcd-subtitle,.hcd-page .hcd-subtitle{font-size:var(--hat-heading)!important;font-weight:600!important;line-height:1.45!important;letter-spacing:0!important;margin:0!important;color:var(--hcd-ink);font-family:inherit!important;text-wrap:wrap!important}
  .hcd-page .hcd-docs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:12px}
  .hcd-page .hcd-textarea{width:100%;min-width:0;min-height:90px;resize:vertical;display:block;background:#fff;border:1px solid #d8d7d0;border-radius:8px;padding:11px 12px;font-family:inherit!important;color:var(--hcd-ink);font-size:var(--hat-field)!important;line-height:1.6!important;outline:none}
  .hcd-page .hcd-textarea:focus{border-color:#967342;box-shadow:0 0 0 2px rgba(150,115,66,.12)}
  .hcd-page .hcd-textarea::placeholder{color:#777e75}
  .hcd-page .hcd-feedback{display:flex;align-items:flex-start;gap:10px;padding:13px 15px;border:1px solid;border-radius:8px;font-size:var(--hat-body)!important;line-height:1.5!important;min-width:0}
  .hcd-page .hcd-feedback.is-error{background:#fff0ef;color:#a63232;border-color:#ead1cd}
  .hcd-page .hcd-feedback.is-success{background:#eaf5ed;color:#236540;border-color:#d5e9da}
  .hcd-page .hcd-total{display:grid;gap:3px;min-width:0}
  .hcd-page .hcd-amount{font-size:var(--hat-price)!important;font-weight:600!important;line-height:1.4!important;color:#292d26;font-variant-numeric:tabular-nums;letter-spacing:0!important}
  .hcd-page .hcd-table-wrap{min-width:0;overflow-x:auto}
  .hcd-page .hcd-table{width:100%;border-collapse:collapse;table-layout:fixed;text-align:left;font-size:var(--hat-body) !important;line-height:1.5;overflow-wrap:anywhere}
  .hcd-page .hcd-table th{background:#f8f7f3;padding:11px 12px;color:var(--hcd-muted);font-size:var(--hat-meta)!important;font-weight:600!important;text-align:left}
  .hcd-page .hcd-table td{padding:13px 12px;border-bottom:1px solid #eeede9;vertical-align:top;font-size:var(--hat-body)!important;color:#30372f}
  .hcd-page .hcd-table :is(th,td):last-child{text-align:right}
  .hcd-page .hcd-table .hcd-product{font-size:var(--hat-body)!important;font-weight:600!important;line-height:1.5!important;color:var(--hcd-ink)}
  .hcd-page .hcd-table .hcd-secondary{display:block;margin-top:4px;font-size:var(--hat-body)!important}
  .hcd-page .hcd-table .hcd-line-total{font-weight:600!important;font-variant-numeric:tabular-nums}
  .hcd-page .hcd-price-row{display:flex;justify-content:space-between;gap:12px;align-items:start;font-size:var(--hat-body)!important;line-height:1.5!important}
  .hcd-page .hcd-price-row > :last-child{text-align:right;font-weight:600!important;min-width:0;font-variant-numeric:tabular-nums}
  .hcd-page .hcd-price-final{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-top:1px solid var(--hcd-rule);padding-top:12px;margin-top:2px;font-weight:600!important}
  .hcd-page .hcd-history-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid #eeede9}
  .hcd-page .hcd-history-row:first-child{padding-top:0}
  .hcd-page .hcd-history-row:last-child{padding-bottom:0;border-bottom:0}
  .hcd-page .hcd-history-row > div{min-width:0}
  .hcd-page .hcd-copy{font-size:var(--hat-body)!important;line-height:1.65!important;white-space:pre-wrap;color:#454d43}
  .hcd-page .hcd-skeleton{height:142px;border:1px solid var(--hcd-rule);border-radius:11px;background:linear-gradient(100deg,#f2f1ed 10%,#fafaf8 35%,#f2f1ed 60%);background-size:200% 100%;animation:hcd-shimmer 1.6s linear infinite}
  .hcd-page .hcd-skeleton-short{height:88px}
  @keyframes hcd-shimmer{to{background-position:-200% 0}}
  /* Preserve the shared hamper snapshot component; scope its typography to these two pages. */
  .hcd-page .hcd-hamper{min-width:0;overflow-wrap:anywhere;container:hcd-hamper/inline-size}
  .hcd-page .hcd-hamper > section{border-color:var(--hcd-rule);border-radius:11px;min-width:0}
  html body #root .hcd-page .hcd-hamper h2,.hcd-page .hcd-hamper h2{font-size:var(--hat-heading)!important;line-height:1.45!important;font-weight:600!important;letter-spacing:0!important;text-wrap:wrap!important}
  html body #root .hcd-page .hcd-hamper h3,.hcd-page .hcd-hamper h3{font-size:var(--hat-heading)!important;line-height:1.5!important;font-weight:600!important;letter-spacing:0!important}
  html body #root .hcd-page .hcd-hamper .text-slate-400,.hcd-page .hcd-hamper .text-slate-400{color:#626961!important}
  .hcd-page .hcd-hamper :is(.text-xl,.text-lg){font-size:var(--hat-price)!important;line-height:1.45!important}
  .hcd-page .hcd-hamper .truncate{white-space:normal;overflow-wrap:anywhere}
  @container hcd-hamper (max-width:550px){.hcd-page .hcd-hamper > section > .grid{grid-template-columns:minmax(0,1fr)!important}.hcd-page .hcd-hamper > section > div:first-child{flex-direction:column!important;align-items:stretch!important}.hcd-page .hcd-hamper .p-5{padding:14px!important}.hcd-page .hcd-hamper .flex.items-center.gap-3{flex-wrap:wrap}.hcd-page .hcd-hamper .flex.items-center.gap-3 > .min-w-0{flex-basis:100px}}
  @container hcd (min-width:670px){.hcd-page .hcd-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}.hcd-page .hcd-split{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}.hcd-page .hcd-split-equal{grid-template-columns:repeat(2,minmax(0,1fr))}.hcd-page .hcd-overview-main{padding:20px}.hcd-page .hcd-pad{padding:18px}.hcd-page .hcd-total{text-align:right}}
  @container hcd (max-width:599px){.hcd-page .hcd-table{display:block}.hcd-page .hcd-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.hcd-page .hcd-table tbody{display:grid;gap:10px;padding:12px}.hcd-page .hcd-table tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;padding:12px;border:1px solid var(--hcd-rule);border-radius:8px;min-width:0}.hcd-page .hcd-table td{display:block;padding:0;border:0;text-align:left;min-width:0}.hcd-page .hcd-table td:first-child,.hcd-page .hcd-table td:last-child{grid-column:1/-1}.hcd-page .hcd-table td:not(:first-child)::before{display:block;content:attr(data-label);font-size:var(--hat-meta) !important;color:var(--hcd-muted);margin-bottom:3px}.hcd-page .hcd-table td:last-child{border-top:1px solid #eeede9;padding-top:10px;text-align:left}}
  @container hcd (max-width:380px){.hcd-page .hcd-overview-main,.hcd-page .hcd-pad{padding:13px}.hcd-page .hcd-metric{padding:12px}.hcd-page .hcd-actions > .hcd-btn{flex:1 1 100%}.hcd-page .hcd-detail{grid-template-columns:minmax(0,1fr);gap:3px}.hcd-page .hcd-detail dd{text-align:left}.hcd-page .hcd-section-head{padding:12px}.hcd-page .hcd-table tbody{padding:9px}}
  @media(max-width:640px){.hcd-page .hcd-textarea{font-size:var(--hat-field)!important}}
  @media(prefers-reduced-motion:reduce){.hcd-page *{animation:none!important;transition:none!important}}
`;

export default RFQDetails;
