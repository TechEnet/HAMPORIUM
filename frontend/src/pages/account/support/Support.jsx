import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import api from "../../../api/api.js";
import formatDate from "../../../utils/formatDate.js";

const CATEGORIES = [
  ["order_status", "Order status"],
  ["delivery", "Delivery issue"],
  ["damaged_item", "Damaged item"],
  ["missing_item", "Missing item"],
  ["payment", "Payment issue"],
  ["cancellation", "Cancellation"],
  ["invoice", "Invoice"],
  ["product", "Product issue"],
  ["other", "Other"],
];

const Support = () => {
  const [searchParams] = useSearchParams();
  const preselectedOrderId = searchParams.get("orderId") || "";

  const dialogRef = useRef(null);
  const openButtonRef = useRef(null);
  const [composeOpen, setComposeOpen] = useState(Boolean(preselectedOrderId));
  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [listError, setListError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    category: "order_status",
    subject: "",
    message: "",
    orderId: preselectedOrderId,
  });

  // Ignore outdated responses when the customer switches page or status.
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setListError("");
    api.get("/support/mine", {
      params: { page, limit: 20, ...(status ? { status } : {}) },
      signal: controller.signal,
    }).then((response) => {
      if (!active) return;
      setTickets(Array.isArray(response.data?.tickets) ? response.data.tickets : []);
      setPagination(response.data?.pagination || null);
    }).catch((requestError) => {
      if (!active || requestError.code === "ERR_CANCELED") return;
      setListError(requestError.response?.data?.message || "Unable to load support requests");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [page, status, refreshKey]);

  const loadOrders = async () => {
    try {
      const response = await api.get("/orders/my-orders");
      setOrders(Array.isArray(response.data?.orders) ? response.data.orders : []);
    } catch {
      setOrders([]);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  useEffect(() => {
    if (preselectedOrderId) {
      setForm((current) => ({ ...current, orderId: preselectedOrderId }));
      setComposeOpen(true);
    }
  }, [preselectedOrderId]);


  // Native modal: top layer, keyboard focus containment and Escape support.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (composeOpen && !dialog.open) dialog.showModal();
    if (!composeOpen && dialog.open) dialog.close();
    if (!composeOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [composeOpen]);

  const openComposer = () => { setError(""); setComposeOpen(true); };
  const closeComposer = () => { if (!creating) setComposeOpen(false); };

  const stats = useMemo(
    () => ({
      open: tickets.filter((ticket) => ["open", "in_progress"].includes(ticket.status)).length,
      waiting: tickets.filter((ticket) => ticket.status === "waiting_customer").length,
      resolved: tickets.filter((ticket) => ["resolved", "closed"].includes(ticket.status)).length,
    }),
    [tickets]
  );

  const submitTicket = async (event) => {
    event.preventDefault();
    if (creating) return;
    setNotice("");

    if (form.subject.trim().length < 3) {
      setError("Subject must be at least 3 characters.");
      return;
    }

    if (form.message.trim().length < 5) {
      setError("Please explain your issue in at least 5 characters.");
      return;
    }

    setCreating(true);
    setError("");
    setNotice("");

    try {
      const response = await api.post("/support", {
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
        orderId: form.orderId || null,
      });

      setNotice(response.data?.message || "Support request submitted.");
      setForm({
        category: "order_status",
        subject: "",
        message: "",
        orderId: "",
      });
      setComposeOpen(false);
      setPage(1);
      setStatus("");
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit support request");
    } finally {
      setCreating(false);
    }
  };

  const changeField = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <main id="hmp-support-page" className="hs-page" aria-label="Help and support">
      <style>{SUPPORT_CSS}</style>
      <h1 className="hs-sr-only" data-type="small">Help &amp; Support</h1>
      <div className="hs-layout">
        <section className="hs-action-strip" aria-label="Support actions">
          <div className="hs-action-intro">
            <span className="hs-action-emblem"><Icon name="headset" size={25}/></span>
            <div><p className="hs-action-title">Need assistance?</p><p className="hs-action-copy">Create a request and follow replies here.</p></div>
          </div>
          <button ref={openButtonRef} type="button" className="hs-new-btn" onClick={openComposer}><Icon name="plus" size={18}/> New request <Icon name="arrow" size={17}/></button>
        </section>
        {notice && <div className="hs-alert hs-alert-success" role="status"><Icon name="check" size={17}/><span>{notice}</span></div>}
        <dialog ref={dialogRef} className="hs-card hs-compose hs-dialog" aria-labelledby="hs-new-title"
          onCancel={(event) => { event.preventDefault(); closeComposer(); }}
          onClose={() => { setComposeOpen(false); openButtonRef.current?.focus({ preventScroll:true }); }}>
          <div className="hs-compose-head">
            <span className="hs-emblem"><Icon name="headset" size={24}/></span>
            <div className="hs-grow">
              <h2 id="hs-new-title" data-type="small" className="hs-title">New request</h2>
              <p className="hs-sub">Tell us what you need help with.</p>
            </div>
            <button type="button" className="hs-icon-btn" aria-label="Close request form" disabled={creating} onClick={closeComposer}><Icon name="close" size={19}/></button>
          </div>
          <form onSubmit={submitTicket} className="hs-form" aria-busy={creating}>
            <fieldset className="hs-fields" disabled={creating}>
            <Field id="hs-category" label="Issue type">
              <select id="hs-category" value={form.category} onChange={changeField("category")}>
                {CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            <Field id="hs-order" label="Related order" optional>
              <select id="hs-order" value={form.orderId} onChange={changeField("orderId")}>
                <option value="">No order selected</option>
                {form.orderId && !orders.some((order) => order._id === form.orderId) && (
                  <option value={form.orderId}>Selected order</option>
                )}
                {orders.map((order) => <option key={order._id} value={order._id}>
                  {order.orderNumber || order._id} · {pretty(order.status)}
                </option>)}
              </select>
            </Field>
            <Field id="hs-subject" label="Subject">
              <input id="hs-subject" required minLength={3} maxLength={180} value={form.subject}
                onChange={changeField("subject")} placeholder="What is the issue?" />
            </Field>
            <Field id="hs-message" label="Message">
              <textarea id="hs-message" required minLength={5} rows={5} maxLength={5000} value={form.message}
                onChange={changeField("message")} placeholder="Describe your issue..." />
              <div className="hs-count">{form.message.length.toLocaleString("en-IN")} / 5,000</div>
            </Field>
            </fieldset>
            {error && <div className="hs-alert hs-alert-error" role="alert"><Icon name="info" size={17}/><span>{error}</span></div>}
            <div className="hs-form-actions"><button type="button" className="hs-secondary" disabled={creating} onClick={closeComposer}>Cancel</button>
            <button className="hs-submit" type="submit" disabled={creating}>
              {creating ? "Submitting..." : "Submit request"}<Icon name={creating ? "refresh" : "arrow"} size={17} className={creating ? "hs-spin" : ""}/>
            </button></div>
            <div className="hs-note"><Icon name="message" size={15}/><span>Follow replies in your request history.</span></div>
          </form>
        </dialog>

        <section className="hs-history" aria-labelledby="hs-history-title">
          <div className="hs-card hs-overview" aria-label="Requests on this page">
            <div className="hs-overview-label">Current page overview</div>
            <div className="hs-stats">
              <Stat label="Active" value={loading || listError ? null : stats.open} icon="clock" tone="active"/>
              <Stat label="Awaiting you" value={loading || listError ? null : stats.waiting} icon="message" tone="waiting"/>
              <Stat label="Resolved" value={loading || listError ? null : stats.resolved} icon="check" tone="resolved"/>
            </div>
          </div>
          <div className="hs-card hs-list-card">
            <div className="hs-list-head">
              <div className="hs-grow">
                <h2 id="hs-history-title" data-type="small" className="hs-title">Your requests</h2>
                <p className="hs-sub">{loading ? "Loading conversations..." : listError ? "Conversation history" : `${tickets.length} ${tickets.length === 1 ? "request" : "requests"} on this page`}</p>
              </div>
              <div className="hs-list-tools">
                <select aria-label="Filter requests by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                  <option value="">All statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In progress</option>
                  <option value="waiting_customer">Awaiting you</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
                <button type="button" className="hs-icon-btn" aria-label="Refresh requests" title="Refresh requests" disabled={loading} onClick={() => setRefreshKey((current) => current + 1)}><Icon name="refresh" size={17}/></button>
              </div>
            </div>
            <div aria-busy={loading} className="hs-list">
              {loading ? <div className="hs-loading" role="status" aria-label="Loading support requests">
                {[0,1,2].map((i) => <div key={i} className="hs-skeleton"><span/><div><i/><i/></div></div>)}
              </div> : listError ? <div className="hs-empty" role="alert">
                <span className="hs-empty-art"><Icon name="info" size={27}/></span>
                <h3 data-type="small">Couldn't load requests</h3><p>{listError}</p>
                <button className="hs-secondary" type="button" onClick={() => setRefreshKey((current) => current + 1)}>Try again <Icon name="refresh" size={15}/></button>
              </div> : !tickets.length ? <div className="hs-empty">
                <EmptyArt/>
                <h3 data-type="small">{status ? "No matching requests" : "No support requests yet"}</h3>
                <p>{status ? "Choose another status to see your requests." : "Your support conversations and updates will appear here."}</p>
                {status ? <button type="button" className="hs-secondary" onClick={() => { setStatus(""); setPage(1); }}>Show all requests</button> : <button type="button" className="hs-secondary" onClick={openComposer}>Create a request <Icon name="arrow" size={15}/></button>}
              </div> : tickets.map((ticket) => <TicketRow key={ticket._id} ticket={ticket}/>)}
            </div>
            {!loading && !listError && pagination?.pages > 1 && <nav className="hs-pagination" aria-label="Support request pages">
              <button type="button" className="hs-secondary" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}><Icon name="left" size={15}/> Previous</button>
              <span>Page {pagination.page} of {pagination.pages}</span>
              <button type="button" className="hs-secondary" disabled={page >= pagination.pages} onClick={() => setPage((current) => current + 1)}>Next <Icon name="right" size={15}/></button>
            </nav>}
          </div>
        </section>
      </div>
    </main>
  );
};

const pretty = (value) => String(value || "").replace(/_/g, " ").replace(/^./, (char) => char.toUpperCase());
const STATUS = {
  open: ["Open", "active"], in_progress: ["In progress", "active"],
  waiting_customer: ["Awaiting you", "waiting"], resolved: ["Resolved", "resolved"], closed: ["Closed", "closed"],
};
const categoryLabel = (value) => CATEGORIES.find(([key]) => key === value)?.[1] || pretty(value) || "Other";

const Icon = ({name, size = 18, className = ""}) => {
  const paths = {
    plus: <path d="M12 5v14M5 12h14"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    headset: <><path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h3v6H4a1 1 0 0 1-1-1zM21 13h-3v6h2a1 1 0 0 0 1-1zM18 19c0 2-2 3-5 3h-2"/></>,
    message: <path d="M20 11.5a8 8 0 0 1-8.5 8L4 21l1.5-5A8 8 0 1 1 20 11.5Z"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    left: <path d="m14 6-6 6 6 6"/>, right: <path d="m10 6 6 6-6 6"/>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a7 7 0 0 1 12-3l3 6M4 12l3 6a7 7 0 0 0 12-3"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    package: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4m-9 4v10"/></>,
  };
  return <svg aria-hidden="true" focusable="false" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.message}</svg>;
};
const EmptyArt = () => <svg className="hs-empty-illustration" viewBox="0 0 160 104" width="160" height="104" aria-hidden="true" fill="none">
  <ellipse cx="81" cy="92" rx="51" ry="5" fill="#e9e3d7" opacity=".65"/>
  <circle cx="80" cy="49" r="46" fill="#f7f3eb"/>
  <rect x="40" y="23" width="78" height="58" rx="12" fill="#e6dcc8" transform="rotate(8 79 52)"/>
  <path d="M30 34a10 10 0 0 1 10-10h62a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10H64L48 90V78h-8a10 10 0 0 1-10-10Z" fill="#fff" stroke="#c2a574" strokeWidth="1.5" strokeLinejoin="round"/>
  <path d="M47 43h47M47 54h35M47 65h23" stroke="#c4b69e" strokeWidth="3" strokeLinecap="round"/>
  <circle cx="112" cy="27" r="17" fill="#2c3028" stroke="#fff" strokeWidth="3"/>
  <path d="m105 27 5 5 9-10" stroke="#e6c995" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M19 15v10m-5-5h10M134 67v10m-5-5h10" stroke="#b79b6a" strokeWidth="1.5" strokeLinecap="round"/>
</svg>;
const Field = ({id, label, optional, children}) => <div className="hs-field"><label htmlFor={id}>{label}{optional && <span>Optional</span>}</label>{children}</div>;
const Stat = ({label, value, icon, tone}) => <div className="hs-stat"><span className={`hs-stat-icon hs-tone-${tone}`}><Icon name={icon} size={17}/></span><div className="hs-grow"><span className="hs-stat-number">{value ?? "—"}</span><span className="hs-stat-label">{label}</span></div></div>;
const TicketRow = ({ticket}) => {
  const [label, tone] = STATUS[ticket.status] || [pretty(ticket.status) || "Unknown", "closed"];
  return <Link to={`/account/support/${ticket._id}`} className="hs-ticket">
    <span className="hs-ticket-icon"><Icon name="message" size={20}/></span>
    <div className="hs-ticket-main">
      <div className="hs-ticket-meta"><span>{ticket.ticketNumber}</span><span>{categoryLabel(ticket.category)}</span></div>
      <h3 data-type="small" className="hs-ticket-subject">{ticket.subject}</h3>
      <div className="hs-ticket-foot">
        {ticket.order?.orderNumber && <span><Icon name="package" size={13}/> {ticket.order.orderNumber}</span>}
        {ticket.lastMessageAt && <span>Updated {formatDate(ticket.lastMessageAt, true)}</span>}
      </div>
    </div>
    <div className="hs-ticket-end"><span className={`hs-status hs-tone-${tone}`}><i/>{label}</span><Icon name="right" size={18}/></div>
  </Link>;
};

const SUPPORT_CSS = `
/* HAMPORIUM support - scoped dashboard typography, no global CSS changes. */
.hs-page { --hs-ink:#252823; --hs-muted:#6d7069; --hs-line:#e6e3dc; --hs-paper:#fff; --hs-gold:#947646; --hs-soft:#f6f2ea; width:100%; min-width:0; max-width:1400px; margin:0 auto; padding:0 0 36px; container:hs-support / inline-size; color:var(--hs-ink); font-family:var(--hmp-font,Manrope,Arial,sans-serif); }
.hs-page * { box-sizing:border-box; }
html body #root #hmp-support-page, html body #root #hmp-support-page :is(p,span,div,label,button,input,select,textarea,a,h2,h3) { font-family:var(--hmp-font,Manrope,Arial,sans-serif) !important; letter-spacing:normal !important; }
html body #root #hmp-support-page { font-size:14px !important; line-height:1.5 !important; }
html body #root #hmp-support-page :is(p,span,label,a,button,input,select,textarea) { font-size:13px !important; line-height:1.5 !important; font-weight:400 !important; }
html body #root #hmp-support-page :is(h2,h3) { font-size:16px !important; line-height:1.35 !important; font-weight:600 !important; margin:0; }
html body #root #hmp-support-page .hs-sr-only { position:absolute !important; width:1px !important; height:1px !important; padding:0 !important; margin:-1px !important; overflow:hidden !important; clip:rect(0,0,0,0) !important; white-space:nowrap; border:0 !important; }
.hs-page a { text-decoration:none; color:inherit; }
.hs-page button { cursor:pointer; }
.hs-page button:disabled { cursor:not-allowed; opacity:.48; }
.hs-page svg { display:block; flex-shrink:0; }
.hs-page :is(a,button,input,select,textarea):focus-visible { outline:2px solid #b79b6a; outline-offset:3px; }
.hs-layout { display:grid; grid-template-columns:minmax(0,1fr); align-items:start; gap:18px; }
.hs-card { background:var(--hs-paper); border:1px solid var(--hs-line); border-radius:13px; min-width:0; box-shadow:0 3px 12px #29251a04; }
.hs-compose { overflow:hidden; }
.hs-compose-head { display:flex; align-items:center; gap:12px; padding:18px 20px; border-bottom:1px solid var(--hs-line); background:linear-gradient(115deg,#f7f4ee,#fff 85%); }
.hs-emblem { width:44px; height:44px; border-radius:12px; background:#eee7d9; color:#806237; display:grid; place-items:center; flex:none; }
.hs-grow { flex:1; min-width:0; }
html body #root #hmp-support-page .hs-sub { color:var(--hs-muted); font-size:12px !important; margin:4px 0 0; }
.hs-form { display:grid; gap:15px; padding:19px 20px 17px; }
.hs-field { display:grid; gap:7px; min-width:0; }
html body #root #hmp-support-page .hs-field label { display:flex; align-items:center; justify-content:space-between; gap:8px; font-weight:600 !important; color:var(--hs-ink); }
html body #root #hmp-support-page .hs-field label span { font-size:11px !important; color:var(--hs-muted); }
.hs-page :is(input,select,textarea) { display:block; min-width:0; width:100%; border:1px solid #dddcd5; border-radius:7px; background:#fff; color:var(--hs-ink); margin:0; transition:border-color .2s,box-shadow .2s; }
.hs-page :is(input,select) { min-height:43px; padding:9px 11px; }
html body #root #hmp-support-page :is(input,select,textarea) { font-size:14px !important; }
.hs-page select { padding-right:24px; }
.hs-page textarea { padding:11px; resize:vertical; min-height:108px; }
.hs-page :is(input,textarea)::placeholder { color:#85877f; }
.hs-page :is(input,select,textarea):focus { border-color:#b79b6a; box-shadow:0 0 0 3px #b79b6a18; outline:0; }
html body #root #hmp-support-page .hs-count { text-align:right; font-size:11px !important; color:var(--hs-muted); line-height:1.4; }
.hs-submit { min-height:45px; width:100%; display:flex; align-items:center; justify-content:center; gap:12px; padding:10px 15px; border:1px solid #242720; border-radius:7px; background:#242720; color:#fff; transition:background .2s; }
html body #root #hmp-support-page .hs-submit { font-weight:600 !important; }
.hs-submit:hover:not(:disabled) { background:#45483e; }
.hs-submit svg { color:#dfc696; }
.hs-note { display:flex; align-items:center; justify-content:center; gap:7px; color:var(--hs-muted); }
html body #root #hmp-support-page .hs-note span { font-size:11px !important; }
.hs-alert { display:flex; align-items:flex-start; gap:9px; border:1px solid; border-radius:7px; padding:10px; overflow-wrap:anywhere; }
.hs-alert-error { background:#fff3f1; border-color:#efd2cd; color:#a13e34; }
.hs-alert-success { background:#eff8f0; border-color:#cfe3d4; color:#256b43; }
.hs-history { min-width:0; display:grid; align-content:start; gap:14px; }
.hs-overview { padding:13px 16px 16px; }
html body #root #hmp-support-page .hs-overview-label { font-size:11px !important; color:var(--hs-muted); margin-bottom:11px; }
.hs-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0; }
.hs-stat { display:flex; align-items:center; gap:10px; padding:0 12px; min-width:0; }
.hs-stat:first-child { padding-left:0; }.hs-stat:last-child { padding-right:0; }.hs-stat+.hs-stat { border-left:1px solid var(--hs-line); }
.hs-stat-icon { display:grid; place-items:center; width:32px; height:32px; flex:none; border-radius:9px; }
.hs-tone-active { color:#3d628d; background:#edf3fa; }.hs-tone-waiting { color:#916018; background:#fff3df; }.hs-tone-resolved { color:#256b43; background:#e9f5ed; }.hs-tone-closed { color:#626660; background:#eff0ec; }
html body #root #hmp-support-page .hs-stat-number { display:block; font-size:20px !important; line-height:1.15 !important; font-weight:600 !important; font-variant-numeric:tabular-nums; }
html body #root #hmp-support-page .hs-stat-label { display:block; color:var(--hs-muted); font-size:11px !important; margin-top:3px; overflow-wrap:anywhere; }
.hs-list-card { overflow:hidden; }
.hs-list-head { display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:17px 18px; border-bottom:1px solid var(--hs-line); }
.hs-list-tools { display:flex; align-items:center; gap:8px; min-width:0; }
.hs-list-tools select { width:144px; min-height:37px; padding-block:7px; }
.hs-icon-btn { display:grid; place-items:center; width:37px; height:37px; flex:none; background:#fff; color:var(--hs-muted); border:1px solid var(--hs-line); border-radius:7px; }
.hs-icon-btn:hover:not(:disabled),.hs-secondary:hover:not(:disabled) { background:var(--hs-soft); color:#806237; }
.hs-ticket { display:flex; align-items:center; gap:12px; padding:16px 18px; min-width:0; transition:background .2s; }
.hs-ticket+.hs-ticket { border-top:1px solid var(--hs-line); }
.hs-ticket:hover { background:#faf8f3; }
.hs-ticket-icon { display:grid; place-items:center; flex:none; width:38px; height:38px; border-radius:10px; color:#947646; background:var(--hs-soft); }
.hs-ticket-main { flex:1; min-width:0; }
.hs-ticket-meta,.hs-ticket-foot { display:flex; flex-wrap:wrap; align-items:center; gap:5px 10px; color:var(--hs-muted); overflow-wrap:anywhere; }
html body #root #hmp-support-page :is(.hs-ticket-meta,.hs-ticket-foot) span { font-size:11px !important; }
.hs-ticket-meta span:first-child { color:#866b43; }
html body #root #hmp-support-page .hs-ticket-subject { font-size:14px !important; font-weight:600 !important; margin:5px 0 !important; overflow-wrap:anywhere; }
.hs-ticket-foot span { display:inline-flex; align-items:center; gap:4px; }
.hs-ticket-end { display:flex; align-items:center; gap:9px; flex:none; color:#a49b88; }
html body #root #hmp-support-page .hs-status { display:inline-flex; align-items:center; gap:5px; border-radius:5px; padding:5px 8px; font-size:11px !important; font-weight:600 !important; white-space:nowrap; }
.hs-status i { width:6px; height:6px; border-radius:50%; background:currentColor; flex:none; }
.hs-empty { min-height:260px; display:flex; align-items:center; justify-content:center; flex-direction:column; text-align:center; gap:10px; padding:30px 18px; }
.hs-empty-art { width:62px; height:62px; display:grid; place-items:center; color:#a38652; background:var(--hs-soft); border:1px solid #e8decc; border-radius:18px; margin-bottom:4px; }
html body #root #hmp-support-page .hs-empty p { max-width:300px; color:var(--hs-muted); margin:0 0 5px; font-size:13px !important; overflow-wrap:anywhere; }
.hs-secondary { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:36px; padding:7px 11px; border:1px solid var(--hs-line); border-radius:7px; color:#675337; background:#fff; }
html body #root #hmp-support-page .hs-secondary { font-weight:600 !important; font-size:12px !important; }
.hs-pagination { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:9px; padding:13px 16px; border-top:1px solid var(--hs-line); color:var(--hs-muted); }
html body #root #hmp-support-page .hs-pagination span { font-size:12px !important; }
.hs-skeleton { padding:19px; display:flex; gap:12px; align-items:center; border-bottom:1px solid var(--hs-line); }
.hs-skeleton>span,.hs-skeleton i { display:block; border-radius:7px; background:#eeede8; animation:hs-pulse 1.2s ease-in-out infinite alternate; }
.hs-skeleton>span { width:38px; height:38px; flex:none; }.hs-skeleton>div { flex:1; }.hs-skeleton i { height:11px; width:75%; }.hs-skeleton i+i { width:43%; margin-top:9px; }
.hs-spin { animation:hs-spin .9s linear infinite; } @keyframes hs-spin { to { transform:rotate(360deg); } } @keyframes hs-pulse { to { opacity:.45; } }
@container hs-support (max-width:460px) { .hs-compose-head,.hs-form { padding:15px; }.hs-list-head,.hs-ticket { padding:14px; }.hs-stat { flex-direction:column; align-items:flex-start; gap:7px; padding-inline:9px; }.hs-stat-icon { width:29px; height:29px; }.hs-ticket { display:grid; grid-template-columns:32px minmax(0,1fr); gap:9px; }.hs-ticket-icon { width:32px; height:32px; }.hs-ticket-end { grid-column:2; justify-content:space-between; }.hs-list-head .hs-grow { flex-basis:100%; }.hs-list-tools { width:100%; }.hs-list-tools select { flex:1; width:auto; } }
@media(max-width:640px) { html body #root #hmp-support-page :is(input,textarea,select) { font-size:16px !important; }.hs-layout { gap:14px; } }
@media(prefers-reduced-motion:reduce) { .hs-page *, .hs-page *::before,.hs-page *::after { animation:none !important; transition:none !important; } }

/* V2: requests-first workspace, compact action strip and native composer. */
.hs-page { max-width:1200px; }
.hs-action-strip { position:relative; isolation:isolate; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px; padding:17px 22px; min-width:0; overflow:hidden; background:#252823; border:1px solid #35382e; border-radius:12px; color:#faf8f4; }
.hs-action-strip::after { content:""; position:absolute; z-index:-1; right:12%; top:-90px; width:260px; height:260px; border:1px solid #b79b6a24; border-radius:50%; box-shadow:0 0 0 25px #b79b6a08,0 0 0 50px #b79b6a06; pointer-events:none; }
.hs-action-intro { display:flex; align-items:center; gap:13px; flex:1 1 240px; min-width:0; }
.hs-action-emblem { display:grid; place-items:center; width:45px; height:45px; flex:none; border-radius:10px; background:#ffffff0b; border:1px solid #b79b6a50; color:#dfc696; }
html body #root #hmp-support-page .hs-action-title { font-size:15px !important; font-weight:600 !important; color:#faf8f4; margin:0; }
html body #root #hmp-support-page .hs-action-copy { font-size:12px !important; color:#d0ccc1; margin:3px 0 0; }
.hs-new-btn { display:inline-flex; justify-content:center; align-items:center; gap:9px; min-height:43px; padding:9px 16px; border:1px solid #e5cfaa; border-radius:7px; background:#e5cfaa; color:#252823; transition:background .2s; }
html body #root #hmp-support-page .hs-new-btn { font-weight:600 !important; }
.hs-new-btn:hover { background:#f0dfc2; }.hs-new-btn svg:last-child { margin-left:9px; }
.hs-history { gap:14px; }.hs-overview { padding:16px 22px; }.hs-stat { padding-inline:22px; gap:12px; }.hs-stat-icon { width:38px; height:38px; }
.hs-list-head { padding:18px 22px; }.hs-ticket { padding:17px 22px; }.hs-ticket:hover { box-shadow:inset 3px 0 #b79b6a; }
.hs-empty { min-height:290px; padding:26px 18px 30px; gap:9px; }.hs-empty-illustration { display:block; max-width:100%; margin:0 auto 2px; }
.hs-empty .hs-secondary { margin-top:5px; }.hs-empty p { max-width:380px; }
.hs-dialog { position:fixed; inset:0; margin:auto; padding:0; width:min(560px,calc(100% - 28px)); max-width:560px; max-height:calc(100dvh - 32px); overflow-y:auto; overscroll-behavior:contain; color:var(--hs-ink); background:#fff; box-shadow:0 24px 90px #15161038; }
.hs-dialog:not([open]) { display:none !important; }.hs-dialog[open] { animation:hs-modal-in .22s ease-out both; }.hs-dialog::backdrop { background:#16171588; }
@keyframes hs-modal-in { from { opacity:0; transform:translateY(9px) scale(.99); } to { opacity:1; transform:none; } }
.hs-fields { display:grid; gap:15px; min-width:0; border:0; margin:0; padding:0; }.hs-form-actions { display:grid; grid-template-columns:100px minmax(0,1fr); gap:10px; }.hs-form-actions .hs-secondary { min-height:45px; }
.hs-dialog .hs-compose-head { position:sticky; top:0; z-index:1; background:#faf8f4; }.hs-dialog .hs-form { padding-bottom:20px; }
@container hs-support (min-width:820px) { .hs-layout { grid-template-columns:minmax(0,1fr); gap:16px; } }
@container hs-support (max-width:460px) { .hs-action-strip { padding:15px; gap:13px; }.hs-new-btn { width:100%; }.hs-overview { padding:14px; }.hs-stat { padding-inline:9px; gap:7px; }.hs-stat-icon { width:30px; height:30px; }.hs-list-head,.hs-ticket { padding:14px; }.hs-empty { min-height:260px; } }
@media(max-width:640px) { .hs-dialog { width:calc(100% - 20px); max-height:calc(100dvh - 20px); }.hs-dialog .hs-form,.hs-dialog .hs-compose-head { padding:15px; }.hs-dialog .hs-fields { gap:12px; }.hs-dialog .hs-form-actions { grid-template-columns:84px minmax(0,1fr); } }

`;

export default Support;
