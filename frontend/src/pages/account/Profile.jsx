import "./accountTypography.css";

// HAMPORIUM Customer Profile V2 - compact premium account workspace.
// Replace: frontend/src/pages/account/Profile.jsx
// Keeps existing /users/me PATCH and embedded AddressManager intact.
// Account navigation already lives in AccountLayout.jsx; do not duplicate it here.

import { useEffect, useMemo, useState } from "react";

import api from "../../api/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { AddressManager } from "./Addresses.jsx";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "" });
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({ name: user.name || "", phone: user.phone || "" });
    setEditing(false);
  }, [user]);

  const initials = useMemo(() => {
    const name = String(user?.name || "Customer").trim();
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }, [user?.name]);

  const beginEdit = () => {
    setForm({ name: user?.name || "", phone: user?.phone || "" });
    setMessage("");
    setError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    if (submitting) return;
    setForm({ name: user?.name || "", phone: user?.phone || "" });
    setMessage("");
    setError("");
    setEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const response = await api.patch("/users/me", form);
      setUser(response.data.user);
      setEditing(false);
      setMessage("Your details have been updated.");
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Unable to update your details. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="hmp-account-profile">
      <style>{PROFILE_CSS}</style>

      <h1 className="hmp-ap-sr-only" data-type="small">My Profile</h1>

      <section className="hmp-ap-section" aria-labelledby="hmp-ap-personal-heading">
        <div className="hmp-ap-user" aria-label="Account details">
          <span className="hmp-ap-avatar" aria-hidden="true">{initials || "C"}</span>
          <div className="hmp-ap-user-info">
            <span className="hmp-ap-account-label">Your account</span>
            <strong>{user?.name || "Customer"}</strong>
          </div>
          <span className="hmp-ap-user-decoration" aria-hidden="true"><UserIcon /></span>
        </div>
        <div className="hmp-ap-section-head">
          <div className="hmp-ap-heading-group">
            <span className="hmp-ap-heading-icon"><UserIcon /></span>
            <h2 id="hmp-ap-personal-heading" data-type="small">Personal information</h2>
          </div>
          {!editing && (
            <button type="button" className="hmp-ap-link" onClick={beginEdit}>
              <PencilIcon /> Edit details
            </button>
          )}
        </div>
        <div className="hmp-ap-section-body">
        {message && (
          <p className="hmp-ap-message is-success" role="status">
            <CheckIcon /> {message}
          </p>
        )}
        {error && (
          <p className="hmp-ap-message is-error" role="alert">
            <AlertIcon /> {error}
          </p>
        )}

        {editing ? (
          <form onSubmit={handleSubmit} className="hmp-ap-edit-form">
            <div className="hmp-ap-fields">
              <label className="hmp-ap-field">
                <span>Full Name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  required
                  disabled={submitting}
                />
              </label>

              <label className="hmp-ap-field">
                <span>Phone Number</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, phone: event.target.value }))
                  }
                  placeholder="Add phone number"
                  disabled={submitting}
                />
              </label>
            </div>

            <div className="hmp-ap-email-row">
              <span>Email Address</span>
              <strong>{user?.email || "Not available"}</strong>
              <small>Email address cannot be edited here.</small>
            </div>

            <div className="hmp-ap-actions">
              <button type="submit" className="hmp-ap-save" disabled={submitting}>
                {submitting ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="hmp-ap-cancel"
                onClick={cancelEdit}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="hmp-ap-details">
            <div>
              <dt><UserIcon /> Full name</dt>
              <dd>{user?.name || "Not added"}</dd>
            </div>
            <div>
              <dt><PhoneIcon /> Phone number</dt>
              <dd>{user?.phone || "Not added"}</dd>
            </div>
            <div className="hmp-ap-email-detail">
              <dt><MailIcon /> Email address</dt>
              <dd>{user?.email || "Not available"}</dd>
            </div>
          </dl>
        )}
        </div>
      </section>

      {/* Reuse the original address manager. No API or modal changes. */}
      <div className="hmp-ap-addresses">
        <AddressManager embedded />
      </div>
    </main>
  );
};

const Icon = ({ children }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const PencilIcon = () => (
  <Icon><path d="m15 5 4 4M4 20l4.5-.9L19.5 8.1a2.12 2.12 0 0 0-3-3L5.4 16.2 4 20Z" /></Icon>
);
const UserIcon = () => <Icon><circle cx="12" cy="8" r="3.5" /><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2" /></Icon>;
const PhoneIcon = () => <Icon><path d="M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z" /></Icon>;
const MailIcon = () => <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Icon>;
const CheckIcon = () => <Icon><path d="m5 12 4 4L19 6" /></Icon>;
const AlertIcon = () => <Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 17h.01" /></Icon>;

const PROFILE_CSS = `
  .hmp-account-profile {
    --ap-ink:#292B26; --ap-muted:#68685F; --ap-line:#E6E2D9;
    --ap-gold:#967744; --ap-paper:#FFFFFF; --ap-soft:#F8F6F1;
    display:grid; gap:18px; width:100%; min-width:0; max-width:1400px;
    margin:0 auto; padding:0 0 40px; color:var(--ap-ink);
    font-family:var(--hmp-font, 'Manrope', Arial, sans-serif); font-size:var(--hat-body) !important; line-height:1.5;
  }
  .hmp-account-profile *,.hmp-account-profile *::before,.hmp-account-profile *::after {box-sizing:border-box;}
  .hmp-account-profile .hmp-ap-sr-only {position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;padding:0!important;margin:-1px!important;border:0!important;}
  .hmp-account-profile :is(a,button,input,select,textarea):focus-visible {outline:2px solid #A48650;outline-offset:3px;}
  .hmp-ap-section {min-width:0;background:var(--ap-paper);border:1px solid var(--ap-line);border-radius:14px;box-shadow:0 3px 16px #292B2605;}
  .hmp-ap-user {position:relative;display:flex;align-items:center;gap:16px;min-width:0;padding:20px clamp(18px,3vw,30px);background:linear-gradient(112deg,#23251F,#373B30);border-radius:13px 13px 0 0;color:#FAF8F4;isolation:isolate;overflow:hidden;}
  .hmp-ap-user::after {content:'';position:absolute;z-index:-1;right:-32px;top:-115px;width:280px;height:280px;border:1px solid #CBB48425;border-radius:50%;box-shadow:0 0 0 23px #CBB4840A,0 0 0 46px #CBB48408;pointer-events:none;}
  .hmp-ap-avatar {display:grid;place-items:center;width:56px;height:56px;flex:0 0 56px;border-radius:50%;background:#E8D6B4;color:#3A3225;border:1px solid #F6E5C2;font-size:var(--hat-icon) !important;font-weight:600;line-height:1;}
  .hmp-ap-user-info {display:grid;gap:3px;min-width:0;flex:1;}
  .hmp-ap-user-info .hmp-ap-account-label {font-size:var(--hat-meta) !important;color:#D6C8AC;line-height:1.5;}
  html body #root .hmp-account-profile .hmp-ap-user-info strong {font-size:var(--hat-heading)!important;line-height:1.4!important;font-weight:600!important;letter-spacing:0!important;overflow-wrap:anywhere;color:#FAF8F4;}
  .hmp-ap-user-decoration {display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border:1px solid #D6C8AC40;border-radius:10px;color:#D6C8AC;}
  .hmp-ap-user-decoration svg {width:22px;height:22px;}
  .hmp-ap-section-head {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:15px clamp(18px,3vw,26px);border-bottom:1px solid var(--ap-line);}
  .hmp-ap-heading-group {display:flex;align-items:center;gap:10px;min-width:0;}
  .hmp-ap-heading-icon {display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;background:#F1EBDF;color:var(--ap-gold);border-radius:9px;}
  html body #root .hmp-account-profile .hmp-ap-section-head h2,
  html body #root .hmp-account-profile .hmp-ap-addresses > section > div:first-of-type h2 {font-size:var(--hat-heading)!important;line-height:1.4!important;font-weight:600!important;letter-spacing:0!important;margin:0!important;text-wrap:wrap;}
  .hmp-ap-section-body {padding:20px clamp(18px,3vw,26px) 24px;min-width:0;}
  .hmp-ap-link,.hmp-ap-save,.hmp-ap-cancel {display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:9px 14px;border:1px solid #DCD6C9;border-radius:8px;background:#fff;color:#524934;cursor:pointer;transition:background .2s,border-color .2s;color:#514735;}
  html body #root .hmp-account-profile .hmp-ap-section button:is(.hmp-ap-link,.hmp-ap-save,.hmp-ap-cancel):not([aria-label]):not([title]),
  html body #root .hmp-account-profile .hmp-ap-section button:is(.hmp-ap-link,.hmp-ap-save,.hmp-ap-cancel) {font-size:var(--hat-action)!important;font-weight:600!important;line-height:1.4!important;letter-spacing:0!important;text-transform:none!important;}
  .hmp-ap-link:hover,.hmp-ap-cancel:hover {background:#F5F1E8;border-color:#BAA57E;}
  .hmp-ap-details,.hmp-ap-fields {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:12px;margin:0;}
  .hmp-ap-details > div {min-width:0;padding:14px 15px;border:1px solid #EAE7DF;background:#FAF9F6;border-radius:9px;}
  .hmp-ap-details dt,.hmp-ap-email-row > span,.hmp-ap-field > span {display:flex;align-items:center;gap:7px;margin:0 0 8px;color:var(--ap-muted);font-size:var(--hat-meta) !important;font-weight:500;line-height:1.5;}
  .hmp-ap-details dt svg {color:var(--ap-gold);flex:none;}
  .hmp-ap-details dd {margin:0;color:var(--ap-ink);font-size:var(--hat-body) !important;font-weight:600;line-height:1.5;overflow-wrap:anywhere;}
  .hmp-ap-field {display:block;min-width:0;}
  html body #root .hmp-account-profile .hmp-ap-field input {display:block;width:100%;min-width:0;height:44px;padding:10px 13px;border:1px solid #DDD8CE;border-radius:8px;background:#fff;color:var(--ap-ink);font-size:var(--hat-field)!important;font-weight:400!important;line-height:1.4!important;letter-spacing:0!important;}
  .hmp-ap-field input:focus {border-color:#A48650;outline:none;box-shadow:0 0 0 3px #B79B6A20;}
  .hmp-ap-field input:disabled {opacity:.65;cursor:wait;}
  .hmp-ap-email-row {margin-top:16px;padding:13px 15px;border:1px solid #EAE7DF;border-radius:9px;background:#FAF9F6;min-width:0;}
  html body #root .hmp-account-profile .hmp-ap-email-row strong {display:block;font-size:var(--hat-body)!important;font-weight:600!important;overflow-wrap:anywhere;}
  html body #root .hmp-account-profile .hmp-ap-email-row small {display:block;margin-top:4px;font-size:var(--hat-meta)!important;letter-spacing:0!important;color:var(--ap-muted);line-height:1.5!important;}
  .hmp-ap-actions {display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:18px;}
  .hmp-ap-save {background:#252823;color:#fff;border-color:#252823;min-width:132px;min-height:44px;}
  .hmp-ap-save:hover:not(:disabled) {background:#404337;border-color:#404337;}
  .hmp-ap-save:disabled,.hmp-ap-cancel:disabled {opacity:.55;cursor:wait;}
  html body #root .hmp-account-profile p.hmp-ap-message {display:flex;align-items:center;gap:8px;margin:0 0 14px;padding:11px 13px;border-radius:8px;font-size:var(--hat-body)!important;line-height:1.5!important;letter-spacing:0!important;}
  .hmp-ap-message svg {flex:none;}
  .hmp-ap-message.is-success {color:#216B48;background:#EDF7F0;}
  .hmp-ap-message.is-error {color:#A33230;background:#FFF0EE;}
  /* Style the embedded address list without changing its APIs, form or modal. */
  .hmp-ap-addresses {min-width:0;}
  .hmp-account-profile .hmp-ap-addresses > section {margin:0!important;padding:0 20px 18px!important;background:#fff;border:1px solid var(--ap-line)!important;border-radius:14px;box-shadow:0 3px 16px #292B2605;min-width:0;}
  .hmp-ap-addresses > section > div:first-of-type {display:flex!important;flex-direction:row!important;flex-wrap:wrap;justify-content:space-between;align-items:center!important;gap:12px!important;margin:0 -20px;padding:16px 20px!important;border-bottom:1px solid var(--ap-line);}
  .hmp-ap-addresses > section > div:first-of-type > div > p:first-child {display:none;}
  .hmp-ap-addresses > section > div:first-of-type > div {min-width:0;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section button:not([aria-label]):not([title]):not([class*="price"]),
  html body #root .hmp-account-profile .hmp-ap-addresses > section button {font-size:var(--hat-action)!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important;}
  .hmp-ap-addresses > section > div:first-of-type > button {padding:9px 13px!important;min-height:40px;border:1px solid #DCD6C9;border-radius:8px;color:#514735;background:#fff;}
  .hmp-ap-addresses > section .address-link:hover {transform:none;}
  .hmp-ap-addresses > section .address-link::after {display:none;}
  .hmp-ap-addresses > section article {display:flex!important;flex-wrap:wrap;align-items:flex-start!important;gap:14px 20px!important;padding:17px!important;margin-top:12px;border:1px solid var(--ap-line)!important;border-radius:9px;background:#FAF9F6;min-width:0;}
  .hmp-ap-addresses > section article > div:first-child {flex:0 1 112px;min-width:0;}
  .hmp-ap-addresses > section article > div:nth-child(2) {flex:1 1 min(100%,230px);min-width:0;}
  .hmp-ap-addresses > section article > div:last-child {display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;flex-wrap:wrap;}
  .hmp-ap-addresses > section article > div:last-child button {min-height:34px;padding:6px 10px;border:1px solid var(--ap-line);border-radius:6px;background:#fff;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section article p {font-size:var(--hat-body)!important;line-height:1.6!important;letter-spacing:0!important;overflow-wrap:anywhere;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section article > div:nth-child(2) > p:first-child {font-size:var(--hat-heading)!important;font-weight:600!important;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section article > div:first-child > p {font-size:var(--hat-meta)!important;font-weight:600!important;letter-spacing:0!important;}
  .hmp-ap-addresses > section > button {border:0!important;min-height:155px!important;padding:22px 12px;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section > button p {font-size:var(--hat-body)!important;line-height:1.5!important;letter-spacing:0!important;}
  html body #root .hmp-account-profile .hmp-ap-addresses > section > button p:first-of-type {font-size:var(--hat-heading)!important;font-weight:600!important;}
  /* Address modal headings also resist the global marketing heading scale. */
  html body #root .hmp-account-profile .hmp-ap-addresses h3 {font-size:var(--hat-heading)!important;font-weight:600!important;line-height:1.4!important;letter-spacing:0!important;}
  @media(max-width:600px){
    .hmp-account-profile {gap:14px;padding-bottom:30px;}
    .hmp-ap-user {padding:17px 16px;gap:12px;}
    .hmp-ap-avatar {width:48px;height:48px;flex-basis:48px;font-size:var(--hat-icon) !important;}
    .hmp-ap-user-decoration {display:none;}
    html body #root .hmp-account-profile .hmp-ap-user-info strong {font-size:var(--hat-heading)!important;}
    .hmp-ap-section-head,.hmp-ap-section-body {padding:14px 15px;}
    .hmp-ap-details,.hmp-ap-fields {grid-template-columns:1fr;gap:10px;}
    .hmp-ap-details > div {padding:12px 13px;}
    .hmp-account-profile .hmp-ap-addresses > section {padding:0 14px 14px!important;}
    .hmp-ap-addresses > section > div:first-of-type {margin:0 -14px;padding:13px 14px!important;}
    .hmp-ap-addresses > section article {padding:13px!important;gap:10px!important;}
    .hmp-ap-addresses > section article > div:first-child {flex:1 1 100%;}
    .hmp-ap-addresses > section article > div:last-child {flex:1 1 100%;}
  }
  @media(prefers-reduced-motion:reduce){.hmp-account-profile * {animation:none!important;transition:none!important;}}
`;

export default Profile;
