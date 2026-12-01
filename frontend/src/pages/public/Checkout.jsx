
import { useEffect, useRef, useState } from "react";

import { Navigate, useLocation, useNavigate } from "react-router-dom";

import api from "../../api/api.js";
import PromoCodeField from "../../components/PromoCodeField.jsx";

import { useAuth } from "../../context/AuthContext.jsx";

import { useCart } from "../../context/CartContext.jsx";

import { useDeliveryLocation } from "../../context/LocationContext.jsx";

import formatCurrency from "../../utils/formatCurrency.js";

import { buildAnalyticsPayload } from "../../utils/analytics.js";

import {

  clearBuyNowIntent,

  getBuyNowIntent,

} from "../../utils/buyNow.js";

import {

  clearStoredPartnerReferral,

  getStoredPartnerReferral,

  storePartnerReferral,

} from "../../utils/partnerReferral.js";

import {
  clearStoredAppliedPromotion,
  getStoredAppliedPromotion,
  storeAppliedPromotion,
} from "../../utils/appliedPromo.js";

let razorpayScriptPromise = null;

const roundMoney = (value) =>

  Math.round(Number(value || 0) * 100) / 100;

const formatExpectedDeliveryDate = (value) => {

  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {

    weekday: "short",

    day: "2-digit",

    month: "short",

    year: "numeric",

    timeZone: "Asia/Kolkata",

  }).format(date);

};

const getPublicDeliveryError = (requestError) => {
  const payload = requestError?.response?.data || {};
  const message = String(payload.message || "").trim();
  const code = String(payload.code || "").trim().toUpperCase();

  if (code === "ITEM_UNAVAILABLE") {
    return "A selected hamper is not currently orderable. Please review your cart.";
  }
  if (code === "LEAD_TIME_MISSING" || /excel|lead[ -]?time|productionlead/i.test(message)) {
    return "Delivery timing is currently unavailable for a selected item. Please contact support.";
  }
  if (/protected.?margin|internal server|database|stack trace/i.test(message)) {
    return "Delivery is temporarily unavailable for this order. Please contact support.";
  }
  if (message) return message;
  return "Unable to calculate a delivery date. Please try again or review your cart.";
};

const loadRazorpay = () => {

  if (window.Razorpay) return Promise.resolve(true);

  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {

    const existingScript = document.querySelector(

      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'

    );

    if (existingScript) {

      existingScript.addEventListener("load", () => resolve(true), {

        once: true,

      });

      existingScript.addEventListener("error", () => resolve(false), {

        once: true,

      });

      return;

    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    script.onload = () => resolve(true);

    script.onerror = () => resolve(false);

    document.body.appendChild(script);

  });

  return razorpayScriptPromise.then((loaded) => {
    if (!loaded) {
      razorpayScriptPromise = null;
      document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      )?.remove();
    }
    return loaded && Boolean(window.Razorpay);
  });

};

const sleep = (milliseconds) =>

  new Promise((resolve) => {

    setTimeout(resolve, milliseconds);

  });

const CHECKOUT_CSS = `
.hpco-root{--ink:#302119;--muted:#69584c;--accent:#b64a0b;--paper:#fffcf8;--border:#e5d5c4;box-sizing:border-box;width:100%;min-height:100vh;padding:108px clamp(16px,3vw,48px) 48px;background:radial-gradient(ellipse at 95% 15%,#eed8bf44,transparent 42%),linear-gradient(135deg,#fcf9f5,#f9f3ed 70%,#f6ede3);color:var(--ink);font-family:inherit;font-size:14px;line-height:1.5;isolation:isolate}
.hpco-root *, .hpco-root *::before,.hpco-root *::after{box-sizing:border-box}
.hpco-root :is(button,input,textarea){font-family:inherit;letter-spacing:normal;text-transform:none}
.hpco-root :is(button,summary){cursor:pointer}.hpco-root button:disabled{cursor:not-allowed;opacity:.55}.hpco-root :is(button,input,textarea,summary):focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.hpco-root svg{width:18px;height:18px;flex-shrink:0}.hpco-root p{margin:0}.hpco-wrap{width:100%;min-width:0}
.hpco-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 20px;min-height:34px}.hpco-root .hpco-back{display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:7px 0;color:var(--ink);font-size:13px!important;font-weight:550;line-height:1.4}.hpco-back:hover{color:var(--accent)}.hpco-secure{display:flex;align-items:center;gap:7px;color:var(--muted);font-size:12px}.hpco-secure svg{width:15px;height:15px}
.hpco-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(310px,370px);gap:clamp(24px,3vw,48px);align-items:start;margin:0;width:100%}
.hpco-main{display:grid;gap:26px;border:0;padding:0;margin:0;min-width:0}.hpco-section{min-width:0;padding:0;margin:0;background:none;border:0}.hpco-section-head{display:flex;align-items:center;gap:11px;margin:0 0 15px;min-width:0}.hpco-section-icon{display:grid;place-items:center;width:39px;height:39px;border-radius:11px;background:#f1e4d5;color:#9f4b1c;flex:none}.hpco-section-icon svg{width:20px;height:20px}.hpco-heading{flex:1;min-width:0}.hpco-root .hpco-heading h2,.hpco-root .hpco-summary-head h2{font-family:inherit!important;font-size:18px!important;line-height:1.3!important;font-weight:650!important;letter-spacing:-.02em!important;text-transform:none!important;margin:0!important;color:var(--ink)}.hpco-heading p{font-size:12px;color:var(--muted);margin:3px 0 0}.hpco-root .hpco-outline{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:7px 12px;background:#fffaf5;border:1px solid #dec4ac;border-radius:8px;color:#9f420c;font-size:12px!important;font-weight:600;white-space:nowrap;transition:background .2s,border-color .2s}.hpco-outline svg{width:15px;height:15px}.hpco-outline:hover{background:#f6e5d3;border-color:#b97848}
.hpco-addresses{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:12px}.hpco-address{position:relative;display:flex;align-items:flex-start;min-width:0;border:1px solid var(--border);border-radius:11px;background:#fffcf8aa;transition:background .2s,border-color .2s,box-shadow .2s}.hpco-address:hover{border-color:#caa58a}.hpco-address.is-selected{border-color:#c66b35;background:#fff4e8;box-shadow:0 3px 15px #a35d1d0b}.hpco-address-choice{display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1;align-self:stretch;padding:14px 5px 14px 14px;cursor:pointer}.hpco-address-choice input{appearance:auto;accent-color:var(--accent);width:17px;height:17px;flex:none;margin:2px 0 0;cursor:pointer}.hpco-address-content{display:flex;flex-direction:column;gap:5px;min-width:0;font-size:13px;overflow-wrap:anywhere}.hpco-address-label{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:650}.hpco-default{font-size:10px;font-weight:550;color:#89501f;background:#f0dfc9;padding:2px 6px;border-radius:4px}.hpco-address-content strong{font-size:13px;font-weight:600}.hpco-address-text{font-size:12px;line-height:1.55;color:var(--muted)}.hpco-root .hpco-edit{display:flex;align-items:center;gap:4px;flex:none;padding:9px 8px;margin:7px 5px 0 0;background:none;border:0;color:#9f420c;font-size:11px!important;font-weight:600}.hpco-edit svg{width:13px;height:13px}.hpco-edit:hover{text-decoration:underline}
.hpco-delivery{display:flex;align-items:center;gap:12px;padding:13px 15px;margin:12px 0 0;border-radius:10px;background:#f1e6d9;color:var(--ink)}.hpco-delivery.is-ready{background:linear-gradient(110deg,#f1e4d3,#f8eee3)}.hpco-delivery-icon{display:grid;place-items:center;width:36px;height:36px;flex:none;background:#fffaf3;border-radius:9px;color:#995421}.hpco-delivery-icon svg{width:21px;height:21px}.hpco-delivery-copy{display:flex;flex:1;min-width:0;flex-direction:column;gap:2px;overflow-wrap:anywhere}.hpco-delivery-copy strong{font-size:15px;font-weight:650;line-height:1.4}.hpco-small{font-size:12px;color:var(--muted)}.hpco-warning-text{color:#8e3d1c}.hpco-delivery-check{color:#995421;display:grid;place-items:center;background:#e9d4b9;border-radius:50%;height:26px;width:26px;flex:none}.hpco-delivery-check svg{width:15px;height:15px}.hpco-root .hpco-text-action{border:0;background:none;padding:6px 0;font-size:12px!important;font-weight:600;color:#a04312;flex:none}.hpco-text-action:hover{text-decoration:underline}
.hpco-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.hpco-field{display:flex;flex-direction:column;gap:7px;min-width:0}.hpco-field>span{font-size:12px;color:var(--ink);font-weight:600}.hpco-root .hpco-field input,.hpco-root .hpco-message textarea{width:100%;min-width:0;background:#fffdf9;border:1px solid #dfd1c3;border-radius:9px;color:var(--ink);font-size:14px!important;font-weight:450;line-height:1.5;box-shadow:none;transition:border-color .2s,background .2s}.hpco-root .hpco-field input{height:43px;padding:0 12px}.hpco-root .hpco-field input:focus,.hpco-root .hpco-message textarea:focus{border-color:#c66b35;background:#fff;outline:2px solid #d9894b44;outline-offset:1px}.hpco-root input::placeholder,.hpco-root textarea::placeholder{color:#88786c;opacity:1}.hpco-optional{font-size:11px;font-weight:500;color:var(--muted);margin-left:5px;letter-spacing:normal}.hpco-message{position:relative;min-width:0}.hpco-root .hpco-message textarea{display:block;min-height:105px;padding:12px 13px 27px;resize:vertical}.hpco-counter{position:absolute;right:12px;bottom:8px;font-size:11px;color:var(--muted);pointer-events:none;background:#fffdf9;padding:0 3px}
.hpco-summary{position:sticky;top:108px;min-width:0;border-radius:14px;border:1px solid var(--border);padding:21px;background:linear-gradient(145deg,#fffcf8,#faf1e6);box-shadow:0 12px 36px #5c371410}.hpco-summary-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 18px}.hpco-root .hpco-summary-head h2{font-size:20px!important}.hpco-summary-head>span{font-size:12px;color:var(--muted);flex:none}.hpco-items{display:grid;gap:13px;max-height:265px;overflow:auto;scrollbar-width:thin;scrollbar-color:#d5bda5 transparent;overscroll-behavior:contain}.hpco-item{display:grid;grid-template-columns:66px minmax(0,1fr);align-items:start;gap:11px;min-width:0;margin:0;padding:0}.hpco-item-media{width:66px;aspect-ratio:1;display:grid;place-items:center;overflow:hidden;border-radius:7px;background:#fff;color:#a87b58}.hpco-item-media img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}.hpco-item-media svg{width:25px;height:25px}.hpco-item-info{min-width:0;overflow-wrap:anywhere}.hpco-item-line{display:flex;align-items:baseline;justify-content:space-between;gap:7px;font-size:13px;line-height:1.35}.hpco-item-line strong{font-weight:650;min-width:0}.hpco-item-price{font-weight:650;flex:none;font-variant-numeric:tabular-nums}.hpco-item-info p{font-size:12px;color:var(--muted);margin:3px 0 0;line-height:1.4}.hpco-details{font-size:11px;color:var(--muted);margin-top:3px}.hpco-details summary{color:#92501e;font-weight:550}.hpco-details ul{margin:4px 0;padding-left:15px}.hpco-details li{margin-bottom:3px}
.hpco-costs{display:grid;gap:9px;margin:21px 0 0}.hpco-cost-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:13px;color:var(--muted);min-width:0}.hpco-cost-row span{min-width:0;overflow-wrap:anywhere}.hpco-cost-row strong{font-size:13px;font-weight:650;color:var(--ink);text-align:right;font-variant-numeric:tabular-nums}.hpco-cost-row.is-accent strong{color:#97501d}.hpco-promo{margin-top:15px;min-width:0}.hpco-promo-applied{display:flex;align-items:center;gap:8px;background:#f1e4d5;border-radius:8px;padding:10px;margin-top:15px;color:#89501f}.hpco-promo-applied>div{flex:1;min-width:0;overflow-wrap:anywhere}.hpco-promo-applied strong{display:block;font-size:13px}.hpco-promo-applied span{display:block;font-size:11px;color:var(--muted)}.hpco-root .hpco-savings,.hpco-root .hpco-warning,.hpco-root .hpco-error{font-size:12px;line-height:1.5;padding:9px 11px;border-radius:7px;margin:10px 0 0;overflow-wrap:anywhere}.hpco-savings{color:#875022;background:#f2e5d6}.hpco-warning{background:#fff0da;color:#824715}.hpco-error{background:#fce9e4;color:#a13225}
.hpco-total{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:17px 0 0;padding:13px 12px;border-radius:9px;background:linear-gradient(110deg,#f0e0cc,#f7ebdc);font-size:16px;font-weight:650}.hpco-total div{text-align:right;min-width:0;overflow-wrap:anywhere}.hpco-total strong{display:block;font-size:21px;font-weight:700;line-height:1.25;font-variant-numeric:tabular-nums}.hpco-total s{display:block;color:var(--muted);font-size:12px;font-weight:500}.hpco-root .hpco-pay{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:46px;margin:15px 0 0;padding:10px 12px;border:0;border-radius:9px;background:linear-gradient(110deg,#cf5b12,#b64908);box-shadow:0 5px 14px #a0440920;color:#fff;font-size:13px!important;font-weight:650;line-height:1.4;transition:box-shadow .2s,transform .2s,background .2s}.hpco-pay>span:not(.hpco-spinner){flex:1;text-align:center}.hpco-pay:not(:disabled):hover{background:#a23e08;box-shadow:0 8px 18px #a0440933}.hpco-pay:not(:disabled):active{transform:scale(.985)}.hpco-pay svg:last-child{transition:transform .2s}.hpco-pay:not(:disabled):hover svg:last-child{transform:translateX(3px)}.hpco-payment-note{display:flex;align-items:center;justify-content:center;gap:6px;font-size:11px;color:var(--muted);margin:11px 0 0}.hpco-payment-note svg{width:13px;height:13px}
.hpco-empty{display:flex;align-items:center;gap:9px;padding:16px;background:#fffaf4;border-radius:9px;color:var(--muted);font-size:13px}.hpco-skeleton{height:118px;border-radius:9px;background:linear-gradient(100deg,#f0e5d8 15%,#faf5ef 45%,#f0e5d8 75%);background-size:220% 100%;animation:hpco-shimmer 1.6s linear infinite}.hpco-spinner{display:inline-block;height:17px;width:17px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;flex:none;animation:hpco-spin .8s linear infinite}.hpco-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}@keyframes hpco-spin{to{transform:rotate(360deg)}}@keyframes hpco-shimmer{to{background-position:-220% 0}}
@media(min-width:1450px){.hpco-layout{grid-template-columns:minmax(0,1fr) minmax(340px,390px)}}
@media(min-width:901px) and (max-height:820px){.hpco-summary{position:static}.hpco-main{gap:22px}.hpco-items{max-height:220px}}
@media(max-width:1100px){.hpco-layout{gap:24px;grid-template-columns:minmax(0,1fr) minmax(300px,340px)}.hpco-summary{padding:18px}.hpco-addresses{grid-template-columns:1fr}}
@media(max-width:900px){.hpco-root{padding-top:96px}.hpco-layout{grid-template-columns:minmax(0,1fr);gap:28px}.hpco-summary{position:static;max-width:none}.hpco-addresses{grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr))}.hpco-items{max-height:none;overflow:visible}}
@media(max-width:520px){.hpco-root{padding:92px 14px 28px}.hpco-top{margin-bottom:16px}.hpco-main{gap:23px}.hpco-section-head{gap:8px;flex-wrap:wrap;margin-bottom:12px}.hpco-section-icon{width:34px;height:34px;border-radius:8px}.hpco-section-icon svg{width:18px;height:18px}.hpco-root .hpco-heading h2{font-size:16px!important}.hpco-heading p{font-size:11px}.hpco-root .hpco-outline{padding:7px 8px;font-size:11px!important}.hpco-addresses,.hpco-fields{grid-template-columns:1fr}.hpco-fields{gap:11px}.hpco-delivery{padding:11px;gap:8px;flex-wrap:wrap}.hpco-delivery-copy{flex-basis:60%}.hpco-delivery-copy strong{font-size:14px}.hpco-summary{padding:16px;border-radius:12px}.hpco-root .hpco-summary-head h2{font-size:19px!important}.hpco-item-media{width:62px}.hpco-item{grid-template-columns:62px minmax(0,1fr)}.hpco-total strong{font-size:20px}.hpco-root .hpco-field input,.hpco-root .hpco-message textarea{font-size:16px!important}}
@media(prefers-reduced-motion:reduce){.hpco-root *,.hpco-root *::before,.hpco-root *::after{transition:none!important;animation:none!important}}
`;

const Checkout = () => {

  const navigate = useNavigate();

  const location = useLocation();

  const { user } = useAuth();

  const { cart, refreshCart, cartLoading } = useCart();

  const {

    deliveryLocation,

    applyDeliveryLocation,

  } = useDeliveryLocation();

  const isBuyNow =

    new URLSearchParams(location.search).get("mode") ===

    "buy-now";

  const [buyNowIntent] = useState(() =>

    isBuyNow ? getBuyNowIntent() : null

  );

  const checkoutKey = useRef(crypto.randomUUID());

  const [addresses, setAddresses] = useState([]);

  const [addressId, setAddressId] = useState("");

  const [recipientName, setRecipientName] = useState(user?.name || "");

  const [recipientPhone, setRecipientPhone] = useState(user?.phone || "");

  const [giftMessage, setGiftMessage] = useState("");

  const [deliveryEstimateState, setDeliveryEstimateState] = useState({
    key: "",
    estimate: null,
  });

  const [deliveryLoading, setDeliveryLoading] = useState(false);

  const [deliveryError, setDeliveryError] = useState("");

  const [loading, setLoading] = useState(true);

  const [paying, setPaying] = useState(false);

  const [error, setError] = useState("");

  const [partnerReferral, setPartnerReferral] = useState(() =>
    getStoredPartnerReferral()
  );
  const [promoCode, setPromoCode] = useState(() =>
    getStoredAppliedPromotion()?.code || ""
  );
  const [appliedPromo, setAppliedPromo] = useState(() =>
    getStoredAppliedPromotion()
  );
  const [promoLoading, setPromoLoading] = useState(() =>
    Boolean(
      getStoredPartnerReferral()?.referralCode ||
        getStoredAppliedPromotion()?.code
    )
  );
  const [promoWarning, setPromoWarning] = useState("");
  const [promotionQuoteState, setPromotionQuoteState] = useState({
    key: "",
    quote: null,
  });
  const [promotionQuoteLoading, setPromotionQuoteLoading] = useState(false);

  const deliveryFingerprint = isBuyNow

    ? `${buyNowIntent?.skuId || ""}:${buyNowIntent?.quantity || 1}`

    : (cart.items || [])

        .map((item) =>

          [

            item.cartItemId || item._id || item.sku?._id || item.sku || "",

            item.itemType || "sku",

            item.quantity || 1,

          ].join(":")

        )

        .join("|");

  // An estimate/quote must match this exact cart or Buy Now selection and address.
  const estimateKey = `${isBuyNow ? "buy_now" : "cart"}|${addressId}|${deliveryFingerprint}`;
  const quoteKey = `${estimateKey}|${
    appliedPromo?.kind === "promotion" ? appliedPromo.code || "" : ""
  }`;

  const deliveryEstimate =
    deliveryEstimateState.key === estimateKey
      ? deliveryEstimateState.estimate
      : null;
  const promotionQuote =
    promotionQuoteState.key === quoteKey
      ? promotionQuoteState.quote
      : null;

  const setDeliveryEstimate = (estimate) => {
    setDeliveryEstimateState({ key: estimateKey, estimate });
  };
  const setPromotionQuote = (quote) => {
    setPromotionQuoteState({ key: quoteKey, quote });
  };

  useEffect(() => {

    const loadAddresses = async () => {

      try {

        const response = await api.get("/users/addresses");

        const loadedAddresses = response.data.addresses || [];

        setAddresses(loadedAddresses);

        const locationMatchedAddress = deliveryLocation?.pincode

          ? loadedAddresses.find(

              (address) =>

                String(address.postalCode || "") ===

                String(deliveryLocation.pincode)

            )

          : null;

        const defaultAddress =

          locationMatchedAddress ||

          loadedAddresses.find((address) => address.isDefault) ||

          loadedAddresses[0];

        if (defaultAddress) {

          setAddressId(defaultAddress._id);

          if (!recipientName) {

            setRecipientName(defaultAddress.fullName || "");

          }

          if (!recipientPhone) {

            setRecipientPhone(defaultAddress.phone || "");

          }

        }

      } catch (requestError) {

        setError(

          requestError.response?.data?.message || "Unable to load addresses"

        );

      } finally {

        setLoading(false);

      }

    };

    void loadAddresses();

  }, []);

  /* =====================================================

     VALIDATE SAVED PARTNER / PROMO CODE

  ===================================================== */

  useEffect(() => {
    let active = true;

    const validateSavedCode = async () => {
      const storedPartner = getStoredPartnerReferral();
      const storedPromotion = getStoredAppliedPromotion();
      const partnerCode = String(storedPartner?.referralCode || "")
        .trim()
        .toUpperCase();
      const promotionCode = String(storedPromotion?.code || "")
        .trim()
        .toUpperCase();

      setPromoWarning("");

      // Defensive fail-closed rule: never auto-restore two code types.
      if (partnerCode && promotionCode) {
        clearStoredAppliedPromotion();
        if (!active) return;
        setAppliedPromo(null);
        setPromoCode("");
        setPromoWarning(
          "A saved partner code is already active. Remove it before using another promotion."
        );
      }

      if (partnerCode) {
        setPromoLoading(true);
        try {
          const response = await api.post("/promotions/code/preview", {
            code: partnerCode,
          });
          const referral = response.data?.referral;

          if (
            !response.data?.valid ||
            response.data?.kind !== "partner" ||
            !referral?.referralCode
          ) {
            throw new Error("Partner promo code is unavailable.");
          }

          const saved = storePartnerReferral({
            ...storedPartner,
            ...referral,
            source: storedPartner?.source || "promo_code",
          });

          if (!active) return;
          setPartnerReferral(saved);
          setAppliedPromo(null);
          setPromoCode("");
          return;
        } catch (requestError) {
          clearStoredPartnerReferral();
          if (!active) return;
          setPartnerReferral(null);
          setPromoWarning(
            requestError.response?.data?.message ||
              "The saved partner code is no longer valid and has been removed."
          );
        } finally {
          if (active) setPromoLoading(false);
        }
      }

      if (promotionCode) {
        setPromoLoading(true);
        try {
          const response = await api.post("/promotions/code/preview", {
            code: promotionCode,
          });

          if (
            !response.data?.valid ||
            response.data?.kind !== "promotion" ||
            !response.data?.promotion?.code
          ) {
            throw new Error("Promotion code is unavailable.");
          }

          const promotion = response.data.promotion;
          const restored = {
            kind: "promotion",
            code: String(promotion.code || promotionCode).trim().toUpperCase(),
            title: promotion.name || "HAMPORIUM offer",
            detail: storedPromotion?.detail || "Offer code accepted.",
            data: promotion,
          };

          storeAppliedPromotion(restored);
          if (!active) return;
          setPartnerReferral(null);
          setAppliedPromo(restored);
          setPromoCode(restored.code);
        } catch (requestError) {
          clearStoredAppliedPromotion();
          if (!active) return;
          setAppliedPromo(null);
          setPromoCode("");
          setPromoWarning(
            requestError.response?.data?.message ||
              "The saved promotion code is no longer valid and has been removed."
          );
        } finally {
          if (active) setPromoLoading(false);
        }
        return;
      }

      if (active) {
        setPartnerReferral(null);
        setPromoLoading(false);
      }
    };

    void validateSavedCode();

    return () => {
      active = false;
    };
  }, []);

  /* =====================================================

     SERVER-CALCULATED CHECKOUT DELIVERY (EXCEL LEAD DAYS ONLY)

  ===================================================== */

  useEffect(() => {

    if (

      loading ||

      cartLoading ||

      !addressId ||

      (isBuyNow && !buyNowIntent?.skuId) ||

      (!isBuyNow && !cart.items?.length)

    ) {

      setDeliveryEstimate(null);

      setDeliveryError("");

      return undefined;

    }

    let active = true;

    const loadDeliveryEstimate = async () => {

      setDeliveryLoading(true);

      setDeliveryError("");

      try {

        const response = await api.post("/orders/checkout-estimate", {

          addressId,

          mode: isBuyNow ? "buy_now" : "cart",

          ...(isBuyNow

            ? {

                skuId: buyNowIntent.skuId,

                quantity: buyNowIntent.quantity,

              }

            : {}),

        });

        if (!active) return;

        setDeliveryEstimate(response.data?.estimate || null);

      } catch (requestError) {

        if (!active) return;

        setDeliveryEstimate(null);

        setDeliveryError(getPublicDeliveryError(requestError));

      } finally {

        if (active) setDeliveryLoading(false);

      }

    };

    void loadDeliveryEstimate();

    return () => {

      active = false;

    };

  }, [

    addressId,

    isBuyNow,

    deliveryFingerprint,

    loading,

    cartLoading,

    buyNowIntent?.skuId,

    buyNowIntent?.quantity,

  ]);

  /* =====================================================
     SERVER-CALCULATED PROMOTION SAVINGS
     A normal promotion is not considered usable for this checkout until the
     backend recalculates its exact eligible savings from server-side SKU data.
  ===================================================== */

  useEffect(() => {
    const code =
      appliedPromo?.kind === "promotion"
        ? String(appliedPromo.code || "").trim().toUpperCase()
        : "";

    if (!code) {
      setPromotionQuote(null);
      setPromotionQuoteLoading(false);
      return undefined;
    }

    if (
      (isBuyNow && !buyNowIntent?.skuId) ||
      (!isBuyNow && !cart.items?.length)
    ) {
      setPromotionQuote(null);
      return undefined;
    }

    let active = true;

    const loadPromotionQuote = async () => {
      setPromotionQuote(null);
      setPromotionQuoteLoading(true);
      setPromoWarning("");

      try {
        const response = await api.post("/promotions/code/quote", {
          code,
          mode: isBuyNow ? "buy_now" : "cart",
          ...(addressId ? { addressId } : {}),
          ...(isBuyNow
            ? {
                skuId: buyNowIntent.skuId,
                quantity: buyNowIntent.quantity,
              }
            : {}),
        });

        if (!active) return;

        const quote = response.data?.quote;
        if (!response.data?.valid || !quote || Number(quote.customerSavings || 0) <= 0) {
          throw new Error("This promotion does not provide a discount on this checkout.");
        }

        setPromotionQuote(quote);

        // Keep only descriptive quote data in session storage. The backend will
        // recalculate everything again when the order is created.
        const refreshed = {
          ...appliedPromo,
          detail: `You save ${formatCurrency(quote.customerSavings)} on eligible items.`,
          quote,
        };
        setAppliedPromo(refreshed);
        storeAppliedPromotion(refreshed);
      } catch (requestError) {
        if (!active) return;

        clearStoredAppliedPromotion();
        setPromotionQuote(null);
        setAppliedPromo(null);
        setPromoCode("");
        setPromoWarning(
          requestError.response?.data?.message ||
            requestError.message ||
            "This promotion cannot be used on the current checkout."
        );
      } finally {
        if (active) setPromotionQuoteLoading(false);
      }
    };

    void loadPromotionQuote();

    return () => {
      active = false;
    };
  }, [
    appliedPromo?.kind,
    appliedPromo?.code,
    isBuyNow,
    addressId,
    deliveryFingerprint,
    buyNowIntent?.skuId,
    buyNowIntent?.quantity,
  ]);

  const handleRemovePartnerPromo = async () => {
    setPromoWarning("");
    clearStoredPartnerReferral();
    clearStoredAppliedPromotion();
    setPartnerReferral(null);
    setAppliedPromo(null);
    setPromoCode("");
    setPromotionQuote(null);

    try {
      if (user) {
        await api.delete("/partners/referrals/mine");
      }
    } catch (requestError) {
      if (![404, 409].includes(requestError.response?.status)) {
        setPromoWarning(
          "Partner code was removed from this checkout, but account sync could not be completed."
        );
      }
    }
  };

  const handleAppliedPromo = (result) => {
    setPromoWarning("");
    setPromotionQuote(null);
    setAppliedPromo(result || null);

    if (result?.kind === "promotion") {
      storeAppliedPromotion(result);
      clearStoredPartnerReferral();
      setPartnerReferral(null);
    } else if (result?.kind === "partner") {
      clearStoredAppliedPromotion();
      const saved = storePartnerReferral({
        ...(result.data || {}),
        referralCode: result.code,
        source: "promo_code",
      });
      setPartnerReferral(saved || null);
    }

    if (result?.code) {
      setPromoCode(String(result.code).trim().toUpperCase());
    }
  };

  const handleClearPromo = () => {
    if (appliedPromo?.kind === "partner" || partnerReferral?.referralCode) {
      void handleRemovePartnerPromo();
      return;
    }
    clearStoredAppliedPromotion();
    setPromotionQuote(null);
    setAppliedPromo(null);
    setPromoCode("");
    setPromoWarning("");
  };

  const handleAddressSelection = (address) => {

    setAddressId(address._id);

    applyDeliveryLocation({

      pincode: address.postalCode,

      city: address.city,

      state: address.state,

      country: address.country || "India",

      formattedAddress: [

        address.addressLine1,

        address.addressLine2,

        address.landmark,

        address.city,

        address.state,

        address.postalCode,

      ]

        .filter(Boolean)

        .join(", "),

    });

  };

  const verifyPayment = async (orderId, razorpayResponse) => {

    for (let attempt = 1; attempt <= 5; attempt += 1) {

      const response = await api.post("/payments/verify", {

        orderId,

        razorpay_order_id: razorpayResponse.razorpay_order_id,

        razorpay_payment_id: razorpayResponse.razorpay_payment_id,

        razorpay_signature: razorpayResponse.razorpay_signature,

      });

      if (!response.data.paymentPending) {

        return response.data;

      }

      if (attempt < 5) {

        await sleep(1500);

      }

    }

    return {

      success: true,

      paymentPending: true,

    };

  };

  const finishSuccessfulCheckout = async (orderId) => {

    if (isBuyNow) {

      clearBuyNowIntent();

    }

    clearStoredPartnerReferral();
    clearStoredAppliedPromotion();

    await refreshCart();

    navigate(`/order-success/${orderId}`, {

      replace: true,

    });

  };

  const handleCheckout = async (event) => {

    event.preventDefault();

    if (paying || loading || cartLoading || promoLoading) {
      return;
    }

    if (!addressId) {

      setError("Please select a delivery address.");

      return;

    }

    if (deliveryLoading) {

      setError("Please wait while we calculate your expected delivery.");

      return;

    }

    if (appliedPromo?.kind === "promotion" && promotionQuoteLoading) {
      setError("Please wait while we calculate your promotion savings.");
      return;
    }

    if (appliedPromo?.kind === "promotion" && !promotionQuote) {
      setError("Please apply the promotion again so we can confirm its savings.");
      return;
    }

    if (!deliveryEstimate?.canCheckout || !deliveryEstimate?.expectedDeliveryDate) {

      setError(

        deliveryError ||

          "Expected delivery is not currently available for this order. Please review the selected address or item availability."

      );

      return;

    }

    if (!isBuyNow && cart.hasUnavailableItems) {

      setError(

        "One or more cart items are no longer orderable. Please review your cart before checkout."

      );

      return;

    }

    setError("");

    setPaying(true);

    try {

      const razorpayLoaded = await loadRazorpay();

      if (!razorpayLoaded) {

        throw new Error("Unable to load Razorpay Checkout");

      }

      if (isBuyNow && !buyNowIntent?.skuId) {

        throw new Error(

          "Buy Now item expired. Please return to the product and try again."

        );

      }

      const analytics = buildAnalyticsPayload({

        source: isBuyNow ? "buy_now_checkout" : "checkout",

        pagePath: `${location.pathname}${location.search}`,

      });

      // Re-read just before order creation in case another component updated it.
      // Exactly one explicit code is sent to the backend.
      const storedPartnerReferral =
        getStoredPartnerReferral() || partnerReferral;

      const appliedPartnerCode =
        appliedPromo?.kind === "partner"
          ? String(appliedPromo.code || "").trim().toUpperCase()
          : "";

      const appliedPromotionCode =
        appliedPromo?.kind === "promotion"
          ? String(appliedPromo.code || "").trim().toUpperCase()
          : "";

      const storedPartnerCode = appliedPartnerCode
        ? ""
        : String(storedPartnerReferral?.referralCode || "")
            .trim()
            .toUpperCase();

      const partnerCodeForOrder = appliedPartnerCode || storedPartnerCode;

      if (partnerCodeForOrder && appliedPromotionCode) {
        throw new Error(
          "Only one promotion or partner code can be used on an order."
        );
      }

      const orderPayload = {
        checkoutKey: checkoutKey.current,
        addressId,
        recipient: {
          fullName: recipientName,
          phone: recipientPhone,
        },
        giftMessage,
        analytics,
        ...(appliedPromotionCode
          ? { promoCode: appliedPromotionCode }
          : {}),
        ...(partnerCodeForOrder
          ? { partnerReferralCode: partnerCodeForOrder }
          : {}),
        ...(isBuyNow

          ? {

              skuId: buyNowIntent.skuId,

              quantity: buyNowIntent.quantity,

            }

          : {}),

      };

      const orderResponse = await api.post(

        isBuyNow ? "/orders/buy-now" : "/orders",

        orderPayload

      );

      const localOrder = orderResponse.data.order;

      const paymentResponse = await api.post("/payments/create-order", {

        orderId: localOrder._id,

      });

      // FIX: payment can already be captured by an earlier frontend call or

      // webhook. Do not create/open Razorpay again in that case.

      if (paymentResponse.data?.alreadyPaid) {

        await finishSuccessfulCheckout(localOrder._id);

        return;

      }

      const checkout = paymentResponse.data?.checkout;

      if (!checkout?.razorpayOrderId) {

        throw new Error("Payment checkout details were not returned.");

      }

      const options = {

        key: checkout.keyId,

        amount: checkout.amountPaise,

        currency: checkout.currency,

        name: "HAMPORIUM",

        description: `Order ${checkout.orderNumber}`,

        order_id: checkout.razorpayOrderId,

        prefill: {

          name: checkout.prefill?.name || user?.name || "",

          email: checkout.prefill?.email || user?.email || "",

          contact:

            checkout.prefill?.contact ||

            user?.phone ||

            recipientPhone ||

            "",

        },

        theme: {

          color: "#F26522",

        },

        handler: async (razorpayResponse) => {

          try {

            const verification = await verifyPayment(

              localOrder._id,

              razorpayResponse

            );

            if (verification.paymentPending) {

              setError(

                "Payment received but confirmation is still pending. Please try again shortly."

              );

              setPaying(false);

              return;

            }

            await finishSuccessfulCheckout(localOrder._id);

          } catch (verificationError) {

            setError(

              verificationError.response?.data?.message ||

                "Payment verification failed. Please contact support if payment was deducted."

            );

            setPaying(false);

          }

        },

        modal: {

          ondismiss: () => {

            setPaying(false);

          },

        },

      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {

        setError(

          response.error?.description || "Payment failed. Please try again."

        );

        setPaying(false);

      });

      razorpay.open();

    } catch (requestError) {

      setError(

        requestError.response?.data?.message ||

          requestError.message ||

          "Unable to start payment"

      );

      setPaying(false);

    }

  };

  const buyNowDisplayItem = buyNowIntent

    ? {

        itemType: "sku",

        cartItemId: `buy-now-${buyNowIntent.skuId}`,

        product: {

          _id: buyNowIntent.productId,

          name: buyNowIntent.productName,

          slug: buyNowIntent.productSlug,

          images: buyNowIntent.image ? [{ url: buyNowIntent.image }] : [],

        },

        sku: {

          _id: buyNowIntent.skuId,

          name: buyNowIntent.skuName,

          code: buyNowIntent.skuCode,

          price: buyNowIntent.unitPrice,

          baseSellingPrice: buyNowIntent.baseSellingPrice,

          taxEnabled: buyNowIntent.taxEnabled,

          taxPercent: buyNowIntent.taxPercent,

          hsnSac: buyNowIntent.hsnSac,

          discount: buyNowIntent.discount,

          images: buyNowIntent.image ? [{ url: buyNowIntent.image }] : [],

        },

        quantity: buyNowIntent.quantity,

        lineTotal:

          Number(buyNowIntent.unitPrice || 0) *

          Number(buyNowIntent.quantity || 1),

      }

    : null;

  const checkoutItems = isBuyNow

    ? buyNowDisplayItem

      ? [buyNowDisplayItem]

      : []

    : cart.items;

  const checkoutSubtotal = isBuyNow

    ? Number(buyNowDisplayItem?.lineTotal || 0)

    : Number(cart.subtotal || 0);

  const appliedPartnerReferral =
    appliedPromo?.kind === "partner"
      ? {
          ...(appliedPromo.data || {}),
          referralCode: appliedPromo.code,
        }
      : null;

  const activePartnerReferral = appliedPartnerReferral || partnerReferral;
  const activePromotion =
    appliedPromo?.kind === "promotion" ? appliedPromo : null;

  const partnerDiscountPercent = Math.max(
    0,
    Math.min(100, Number(activePartnerReferral?.discountPercent || 0))
  );

  // V1 partner promo applies to ready-made SKU items only.

  const promoEligibleDisplayTotal = checkoutItems.reduce((sum, item) => {

    if ((item.itemType || "sku") !== "sku") return sum;

    return sum + Number(item.lineTotal || 0);

  }, 0);

  const estimatedPartnerDiscount = roundMoney(

    (promoEligibleDisplayTotal * partnerDiscountPercent) / 100

  );

  const estimatedPromotionSavings =
    activePromotion?.code && promotionQuote
      ? roundMoney(
          Number(
            promotionQuote.customerSavings ?? 0
          )
        )
      : 0;

  const estimatedCheckoutTotal = roundMoney(

    Math.max(
      0,
      checkoutSubtotal - estimatedPartnerDiscount - estimatedPromotionSavings
    )

  );

  if (isBuyNow && !buyNowIntent && !loading) {

    return <Navigate to="/gifts" replace />;

  }

  if (!isBuyNow && !cartLoading && !cart.items.length && !loading) {

    return <Navigate to="/cart" replace />;

  }

  return (
    <main className="hpco-root" aria-label="Checkout">
      <style>{CHECKOUT_CSS}</style>
      <div className="hpco-wrap">
        <div className="hpco-top">
          <button type="button" className="hpco-back" disabled={paying} onClick={() => navigate(isBuyNow ? (buyNowIntent?.productSlug ? `/products/${buyNowIntent.productSlug}` : "/gifts") : "/cart")}>
            <CheckoutIcon name="back" /> {isBuyNow ? "Back to product" : "Back to cart"}
          </button>
        </div>
        <form className="hpco-layout" onSubmit={handleCheckout}>
          <fieldset className="hpco-main" disabled={paying}>
            <legend className="hpco-sr">Delivery and recipient details</legend>
            <section className="hpco-section" aria-labelledby="hpco-address-title">
              <div className="hpco-section-head">
                <span className="hpco-section-icon"><CheckoutIcon name="pin" /></span>
                <div className="hpco-heading"><h2 id="hpco-address-title">Delivery address</h2></div>
                <button className="hpco-outline" type="button" onClick={() => navigate("/account/addresses")}><CheckoutIcon name="plus" /> Add address</button>
              </div>
              {loading ? (
                <div className="hpco-addresses" aria-busy="true" aria-label="Loading addresses"><div className="hpco-skeleton"/><div className="hpco-skeleton"/></div>
              ) : addresses.length === 0 ? (
                <div className="hpco-empty"><CheckoutIcon name="pin" /><p>No saved address. Add a delivery address to continue.</p></div>
              ) : (
                <div className="hpco-addresses" role="group" aria-label="Saved delivery addresses">
                  {addresses.map((address) => {
                    const selected = addressId === address._id;
                    return (
                      <div key={address._id} className={`hpco-address ${selected ? "is-selected" : ""}`}>
                        <label className="hpco-address-choice">
                          <input type="radio" name="address" checked={selected} onChange={() => handleAddressSelection(address)} />
                          <span className="hpco-address-content">
                            <span className="hpco-address-label">{address.label || "Address"}{address.isDefault && <span className="hpco-default">Default</span>}</span>
                            <strong>{address.fullName}</strong>
                            <span className="hpco-address-text">{[address.addressLine1, address.addressLine2, address.landmark].filter(Boolean).join(", ")}<br />{address.city}, {address.state} {address.postalCode}</span>
                            <span className="hpco-address-text">{address.phone}</span>
                          </span>
                        </label>
                        <button type="button" className="hpco-edit" onClick={() => navigate("/account/addresses")} aria-label={`Edit ${address.label || "address"}`}><CheckoutIcon name="edit" /><span>Edit</span></button>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className={`hpco-delivery ${deliveryLoading ? "is-loading" : deliveryEstimate?.expectedDeliveryDate && deliveryEstimate?.canCheckout ? "is-ready" : "is-unavailable"}`} role="status" aria-live="polite">
                <span className="hpco-delivery-icon">{deliveryLoading ? <span className="hpco-spinner"/> : <CheckoutIcon name="truck" />}</span>
                <div className="hpco-delivery-copy">
                  <span className="hpco-small">Expected delivery</span>
                  {deliveryLoading ? <strong>Calculating delivery...</strong> : deliveryEstimate?.expectedDeliveryDate ? (
                    <><strong>{formatExpectedDeliveryDate(deliveryEstimate.expectedDeliveryDate)}</strong><span className="hpco-small">{deliveryEstimate.city || "Selected city"}{deliveryEstimate.state ? `, ${deliveryEstimate.state}` : ""}{deliveryEstimate.pincode ? ` · ${deliveryEstimate.pincode}` : ""}</span>{!deliveryEstimate.canCheckout && <span className="hpco-small hpco-warning-text">{deliveryError || "Delivery is not available for this order."}</span>}</>
                  ) : <><strong>{addressId ? "Delivery estimate unavailable" : "Select a delivery address"}</strong><span className="hpco-small">{deliveryError || "We will calculate the expected delivery date for your address."}</span></>}
                </div>
                {deliveryError && !isBuyNow ? <button type="button" className="hpco-text-action" onClick={() => navigate("/cart")}>Review cart</button> : deliveryEstimate?.canCheckout && deliveryEstimate?.expectedDeliveryDate && !deliveryLoading ? <span className="hpco-delivery-check"><CheckoutIcon name="check" /></span> : null}
              </div>
            </section>
            <section className="hpco-section" aria-labelledby="hpco-recipient-title">
              <div className="hpco-section-head"><span className="hpco-section-icon"><CheckoutIcon name="person" /></span><div className="hpco-heading"><h2 id="hpco-recipient-title">Recipient details</h2></div></div>
              <div className="hpco-fields">
                <label className="hpco-field"><span>Recipient name</span><input required autoComplete="section-recipient name" value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Full name" /></label>
                <label className="hpco-field"><span>Recipient phone</span><input required type="tel" autoComplete="section-recipient tel" value={recipientPhone} onChange={(event) => setRecipientPhone(event.target.value)} placeholder="Phone number" /></label>
              </div>
            </section>
            <section className="hpco-section" aria-labelledby="hpco-message-title">
              <div className="hpco-section-head"><span className="hpco-section-icon"><CheckoutIcon name="message" /></span><div className="hpco-heading"><h2 id="hpco-message-title">Gift message <span className="hpco-optional">Optional</span></h2></div></div>
              <div className="hpco-message"><textarea aria-labelledby="hpco-message-title" rows={3} maxLength={500} value={giftMessage} onChange={(event) => setGiftMessage(event.target.value)} placeholder="Write your message..." /><span className="hpco-counter">{giftMessage.length}/500</span></div>
            </section>
          </fieldset>
          <aside className="hpco-summary" aria-labelledby="hpco-summary-title">
            <div className="hpco-summary-head"><h2 id="hpco-summary-title">Order summary</h2><span>{checkoutItems.length} {checkoutItems.length === 1 ? "item" : "items"}</span></div>
            <div className="hpco-items">{checkoutItems.map((item) => <CheckoutCartItem key={item.itemType === "custom_hamper" ? item.cartItemId : item.sku?._id || item.cartItemId} item={item} />)}</div>
            <div className="hpco-costs">
              <SummaryRow label="Subtotal" value={formatCurrency(checkoutSubtotal)} />
              {promoLoading && <SummaryRow label="Code" value="Checking..." />}
              {!promoLoading && activePartnerReferral?.referralCode && partnerDiscountPercent > 0 && <SummaryRow label={`Partner code (${activePartnerReferral.referralCode})`} value={`-${formatCurrency(estimatedPartnerDiscount)}`} green />}
              {!promoLoading && activePromotion?.code && promotionQuoteLoading && <SummaryRow label={`Promotion (${activePromotion.code})`} value="Calculating..." />}
              {!promoLoading && activePromotion?.code && !promotionQuoteLoading && estimatedPromotionSavings > 0 && <SummaryRow label={`Promotion (${activePromotion.code})`} value={`-${formatCurrency(estimatedPromotionSavings)}`} green />}
              <SummaryRow label="Shipping" value="Free" green />
            </div>
            {partnerReferral?.referralCode && !promoLoading && (
              <div className="hpco-promo-applied"><CheckoutIcon name="tag"/><div><strong>{partnerReferral.referralCode}</strong><span>Partner code applied. Remove to use another code.</span></div><button type="button" className="hpco-text-action" disabled={paying} onClick={handleRemovePartnerPromo}>Remove</button></div>
            )}
            {!partnerReferral?.referralCode && !promoLoading && (
              <div className="hpco-promo"><PromoCodeField value={promoCode} onChange={setPromoCode} onApplied={handleAppliedPromo} onClear={handleClearPromo} initialResult={appliedPromo} disabled={paying} /></div>
            )}
            {activePromotion?.code && promotionQuote && <p className="hpco-savings" role="status">You save {formatCurrency(estimatedPromotionSavings)} with {activePromotion.code}.</p>}
            {promoWarning && <p className="hpco-warning" role="status">{promoWarning}</p>}
            <div className="hpco-total" aria-live="polite"><span>Total</span><div>{estimatedPartnerDiscount + estimatedPromotionSavings > 0 && <s>{formatCurrency(checkoutSubtotal)}</s>}<strong>{formatCurrency(estimatedCheckoutTotal)}</strong></div></div>
            {error && <p className="hpco-error" role="alert">{error}</p>}
            {!isBuyNow && cart.hasUnavailableItems && <p className="hpco-warning" role="alert">Some items are unavailable. Review your cart before paying.</p>}
            <button type="submit" className="hpco-pay" disabled={paying || loading || cartLoading || promoLoading || promotionQuoteLoading || deliveryLoading || !deliveryEstimate?.canCheckout || !deliveryEstimate?.expectedDeliveryDate || !addresses.length || !addressId || (isBuyNow && !buyNowIntent) || (!isBuyNow && cart.hasUnavailableItems) || (activePromotion?.code && !promotionQuote)}>
              {paying ? <span className="hpco-spinner"/> : <CheckoutIcon name="lock"/>}<span>{paying ? "Processing..." : "Continue to payment"}</span><CheckoutIcon name="arrow"/>
            </button>
            <div className="hpco-payment-note"><CheckoutIcon name="lock" /> Secure payment via Razorpay</div>
          </aside>
        </form>
      </div>
    </main>
  );
};

const CheckoutCartItem = ({ item }) => {
  const isCustom = item.itemType === "custom_hamper";
  const container = item.customHamper?.container;
  const selected = item.customHamper?.items || [];
  const image = isCustom ? container?.images?.[0]?.url : item.sku?.images?.[0]?.url || item.product?.images?.[0]?.url;
  const name = isCustom ? "Custom Hamper" : item.product?.name || "Gift";
  const variant = isCustom ? container?.name || "Custom Hamper Box" : item.sku?.name;
  return (
    <article className="hpco-item">
      <div className="hpco-item-media">{image ? <img src={image} alt={variant || name} decoding="async" loading="lazy" /> : <CheckoutIcon name="gift" />}</div>
      <div className="hpco-item-info"><div className="hpco-item-line"><strong>{name}</strong><span className="hpco-item-price">{formatCurrency(item.lineTotal)}</span></div>{variant && <p>{variant}</p>}<p>Qty: {item.quantity}</p>
        {isCustom && selected.length > 0 && <details className="hpco-details"><summary>What's inside ({selected.length})</summary><ul>{selected.map((selection, index) => <li key={selection.component?._id || selection.componentId || index}>{selection.component?.name || "Hamper item"} × {selection.quantity}</li>)}</ul></details>}
      </div>
    </article>
  );
};

const SummaryRow = ({ label, value, green = false }) => <div className={`hpco-cost-row ${green ? "is-accent" : ""}`}><span>{label}</span><strong>{value}</strong></div>;

const CheckoutIcon = ({ name }) => {
  const paths = {
    back: <path d="M19 12H5m6-6-6 6 6 6" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    edit: <><path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14l-1 6Z"/></>,
    person: <><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
    truck: <><path d="M3 5h12v13H3zM15 9h4l3 4v5h-7"/><circle cx="7" cy="19" r="2" fill="currentColor" stroke="none"/><circle cx="19" cy="19" r="2" fill="currentColor" stroke="none"/></>,
    message: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
    check: <path d="m5 12 4 4 10-10"/>,
    tag: <><path d="M3 4h8l10 10-7 7L3 10Z"/><circle cx="7.5" cy="8" r="1"/></>,
    gift: <><rect x="4" y="10" width="16" height="11" rx="1"/><rect x="3" y="6" width="18" height="4" rx="1"/><path d="M12 6v15m0-15C5 6 5 0 9 2c2 1 3 4 3 4s1-3 3-4c4-2 4 4-3 4Z"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
};

export default Checkout;
