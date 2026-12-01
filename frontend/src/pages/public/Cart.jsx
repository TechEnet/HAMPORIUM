import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import formatCurrency from "../../utils/formatCurrency.js";

const getCustomHamperEditPath = (item) => {
  const params = new URLSearchParams();
  params.set("editCartItemId", String(item?.cartItemId || ""));
  params.set("mode", "personal");
  const channel = item?.customHamper?.channel || "";
  if (channel) params.set("channel", channel);
  return `/custom-hamper?${params.toString()}`;
};

const CSS = `
  .hc-root{--hc-ink:#302119;--hc-muted:#6e5c50;--hc-accent:#c45109;--hc-dark-accent:#9c3c07;--hc-gutter:clamp(18px,3.4vw,64px);--hc-serif:'Cormorant Garamond','Playfair Display',Georgia,serif;position:relative;isolation:isolate;width:100%;min-height:100vh;padding:120px var(--hc-gutter) 76px;background:radial-gradient(ellipse at 100% 38%,#ecd8c450,transparent 44%),radial-gradient(ellipse at 0% 100%,#e7c8a34a,transparent 36%),#faf5ef;color:var(--hc-ink);font-family:inherit;font-size:14px;line-height:1.55;box-sizing:border-box}
  .hc-root *, .hc-root *::before,.hc-root *::after{box-sizing:border-box}
  .hc-root a{color:inherit;text-decoration:none}.hc-root button{font:inherit;cursor:pointer}.hc-root button:disabled{cursor:not-allowed;opacity:.45}.hc-root :is(a,button,summary):focus-visible{outline:2px solid var(--hc-accent);outline-offset:4px}
  .hc-top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 clamp(22px,3vw,42px);min-width:0;min-height:32px}
  .hc-back{display:inline-flex;align-items:center;gap:10px;font-size:14px;font-weight:500;min-height:44px}.hc-back span{text-decoration:underline;text-underline-offset:4px;text-decoration-color:#b99d87}.hc-back svg{width:20px;height:20px;flex:none}.hc-back:hover,.hc-name:hover{color:var(--hc-dark-accent)}.hc-count{font-size:13px;color:var(--hc-muted);text-align:right}
  .hc-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,30.2%);gap:clamp(26px,3.2vw,60px);align-items:start;width:100%}
  .hc-main{min-width:0}.hc-list{display:flex;flex-direction:column;gap:clamp(28px,2.6vw,44px);min-width:0}
  .hc-row{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);gap:clamp(18px,2.3vw,40px);align-items:center;min-width:0;background:none;border:0;margin:0;padding:0;animation:hc-in .38s ease both}
  .hc-media{display:block;position:relative;align-self:start;aspect-ratio:1.4;min-width:0;background:#efe1d1;overflow:hidden;border-radius:10px;transition:opacity .2s}
  .hc-media img{width:100%;height:100%;display:block;object-fit:contain;transition:transform .6s cubic-bezier(.2,.7,.2,1)}.hc-row[aria-busy=true] .hc-media{opacity:.65}
  @media(hover:hover){.hc-media:hover img{transform:scale(1.035)}}
  .hc-no-image{display:grid;place-content:center;justify-items:center;gap:8px;height:100%;color:var(--hc-muted);font-size:12px;text-align:center;padding:10px}.hc-no-image svg{width:32px;height:32px}
  .hc-body{min-width:0;display:flex;flex-direction:column;gap:8px;padding:8px 0}.hc-info{min-width:0;overflow-wrap:anywhere}.hc-name{display:inline-block;font-family:var(--hc-serif);font-size:clamp(20px,1.9vw,30px);font-weight:700;letter-spacing:-.022em;line-height:1.15;transition:color .2s}.hc-meta{font-size:14px;line-height:1.55;color:var(--hc-muted);margin:8px 0 0}.hc-unit{font-size:12px;color:var(--hc-muted);margin:5px 0 0;font-variant-numeric:tabular-nums}.hc-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
  .hc-price{display:block;font-family:var(--hc-serif);font-size:clamp(23px,2vw,30px);font-weight:700;line-height:1.2;margin:4px 0 6px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  .hc-controls{display:flex;align-items:center;flex-wrap:wrap;gap:10px 20px;min-width:0;margin-top:5px}.hc-quantity{display:inline-grid;grid-template-columns:42px 40px 42px;align-items:center;min-height:42px;border:1px solid #cbb5a0;border-radius:7px;overflow:hidden;flex:none;background:#fffaf54d}.hc-quantity button{display:grid;place-items:center;border:0;background:transparent;color:var(--hc-ink);height:42px;font-size:21px;line-height:1;transition:background .2s,color .2s}.hc-quantity button:not(:disabled):hover{background:#f1dfcd;color:var(--hc-dark-accent)}.hc-quantity button:focus-visible{outline-offset:-3px}.hc-quantity span{text-align:center;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
  .hc-text-button,.hc-root a.hc-text-button{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0;border:0;background:none;color:#695448;font-size:13px;font-weight:500;text-align:left;transition:color .2s}.hc-text-button svg{width:18px;height:18px;flex:none}.hc-text-button:not(:disabled):hover{color:#a32b20}.hc-root a.hc-edit{color:var(--hc-dark-accent);text-decoration:underline;text-underline-offset:4px}.hc-root a.hc-edit:hover{color:var(--hc-ink)}
  .hc-details{margin-top:5px;color:var(--hc-muted);font-size:12px}.hc-details summary{cursor:pointer;display:flex;align-items:center;gap:8px;width:fit-content;min-height:30px;font-size:12px;font-weight:600;color:#685142;list-style:none}.hc-details summary::-webkit-details-marker{display:none}.hc-details summary::after{content:'+';font-size:16px;font-weight:400;color:var(--hc-dark-accent)}.hc-details[open] summary::after{content:'−'}.hc-detail-body{padding:4px 0 5px;animation:hc-in .2s ease}.hc-detail-body p{margin:4px 0}.hc-detail-body h3{font-size:13px;font-weight:650;color:var(--hc-ink);margin:10px 0 5px}.hc-detail-body h3:first-child{margin-top:0}.hc-detail-body ul{list-style:none;margin:0;padding:0}.hc-detail-body li{margin:4px 0}.hc-art{display:flex;align-items:center;gap:8px;min-height:38px;margin:6px 0}.hc-art img{width:38px;height:38px;object-fit:contain;background:#eee1d4;border-radius:5px}.hc-art span{text-transform:capitalize}.hc-art:hover span{color:var(--hc-dark-accent)}
  .hc-warning,.hc-error{color:#a12f26;font-size:13px;font-weight:550;margin:8px 0 0;line-height:1.5}.hc-error{margin:0 0 16px}.hc-status{flex-basis:100%;font-size:12px;color:var(--hc-muted);margin:0}
  .hc-summary{min-width:0;position:sticky;top:120px;margin-top:8px;background:linear-gradient(135deg,#fffaf6,#fbf3e9);padding:clamp(20px,2.2vw,36px);border:1px solid #e9d9c9;border-radius:16px;box-shadow:0 15px 38px #6b421416}.hc-summary h2{font-family:var(--hc-serif);font-size:clamp(24px,2.1vw,32px);line-height:1.1;letter-spacing:-.02em;margin:0 0 28px;font-weight:700}
  .hc-summary-line{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 16px;font-size:14px;color:#49372c}.hc-summary-line strong{color:var(--hc-ink);font-weight:600;text-align:right;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.hc-total{margin:24px 0 0;padding:15px 14px;background:#f6e9d8;border-radius:10px;font-family:var(--hc-serif);font-size:22px;font-weight:700;color:var(--hc-ink);align-items:center}.hc-total strong{font-size:clamp(24px,2vw,30px);font-weight:700}
  .hc-checkout,.hc-root a.hc-checkout{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:54px;padding:13px 15px;margin-top:22px;border:0;border-radius:8px;background:linear-gradient(105deg,#cd570c,#b74806);color:#fffaf4;font-size:14px;font-weight:650;transition:background .2s,transform .2s,box-shadow .2s;text-align:center;box-shadow:0 5px 14px #a0440920}.hc-checkout:not(:disabled):hover{background:#9c3c07;box-shadow:0 8px 20px #a0440930}.hc-checkout:not(:disabled):active{transform:scale(.985)}.hc-checkout svg{flex:none;width:19px;height:19px}.hc-checkout span{flex:1;text-align:center}.hc-checkout:hover .hc-cta-arrow{transform:translateX(3px)}.hc-cta-arrow{display:flex;transition:transform .2s}
  .hc-benefits{display:grid;gap:18px;margin:30px 0 0;padding:0;list-style:none}.hc-benefits li{display:flex;align-items:center;gap:13px;font-size:13px;color:#574135}.hc-benefits svg{width:23px;height:23px;flex:none;color:#624536}
  .hc-empty{min-height:calc(100vh - 235px);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:8px;padding:32px 0}.hc-empty h1{font-family:var(--hc-serif);font-size:36px;font-weight:700;line-height:1.1;margin:0}.hc-empty p{font-size:14px;color:var(--hc-muted);margin:0}.hc-root a.hc-empty-action{width:auto;min-width:180px}.hc-skeleton{height:clamp(120px,18vw,240px);border-radius:10px;background:linear-gradient(100deg,#eee1d4 15%,#faf4ed 45%,#eee1d4 75%);background-size:220% 100%;animation:hc-shimmer 1.6s linear infinite}
  @keyframes hc-shimmer{to{background-position-x:-220%}}@keyframes hc-in{from{opacity:.4;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @media(max-width:1100px){.hc-layout{grid-template-columns:minmax(0,1fr) minmax(270px,32%);gap:24px}.hc-row{grid-template-columns:minmax(0,40%) minmax(0,1fr);gap:18px}.hc-media{aspect-ratio:1.13}.hc-name{font-size:24px}.hc-controls{gap:8px 12px}.hc-summary{padding:22px}.hc-quantity{grid-template-columns:36px 30px 36px}}
  @media(max-width:850px){.hc-root{padding-top:100px}.hc-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:32px}.hc-summary{position:static;margin:0}.hc-row{grid-template-columns:minmax(0,42%) minmax(0,1fr);gap:20px}.hc-media{aspect-ratio:1.3}.hc-name{font-size:25px}.hc-benefits{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.hc-benefits li{font-size:12px;gap:8px}}
  @media(max-width:520px){.hc-root{--hc-gutter:16px;padding-top:96px;padding-bottom:40px}.hc-top{margin-bottom:18px}.hc-back{font-size:12px;gap:6px}.hc-count{font-size:12px}.hc-row{grid-template-columns:minmax(0,39%) minmax(0,1fr);gap:14px;align-items:start}.hc-media{aspect-ratio:1;border-radius:8px}.hc-body{padding:0;gap:5px}.hc-name{font-size:20px}.hc-meta{font-size:12px;margin-top:5px}.hc-price{font-size:23px;margin-bottom:0}.hc-controls{gap:5px 12px;margin-top:2px}.hc-quantity{grid-template-columns:34px 28px 34px;min-height:40px}.hc-quantity button{height:40px}.hc-text-button,.hc-root a.hc-text-button{font-size:12px;min-height:36px}.hc-text-button svg{width:16px;height:16px}.hc-summary{padding:20px;border-radius:12px}.hc-summary h2{font-size:27px}.hc-benefits{grid-template-columns:1fr;gap:12px;margin-top:22px}.hc-details summary{min-height:32px}}
  @media(prefers-reduced-motion:reduce){.hc-root *, .hc-root *::before,.hc-root *::after{animation:none!important;transition:none!important}}

  /* V6: compact viewport-fit proportions, scoped against global heading styles. */
  .hc-root{--hc-gutter:clamp(16px,3vw,48px);padding:108px var(--hc-gutter) 40px;font-size:14px;line-height:1.45}
  .hc-root .hc-layout{grid-template-columns:minmax(0,1fr) minmax(280px,340px);gap:clamp(24px,3vw,48px)}
  .hc-root .hc-top{margin:0 0 20px;min-height:36px;gap:12px}
  .hc-root .hc-back{font-size:14px!important;min-height:36px;gap:8px}
  .hc-root .hc-count{font-size:12px!important;line-height:1.4}
  .hc-root .hc-list{gap:24px}
  .hc-root .hc-row{grid-template-columns:clamp(160px,14vw,218px) minmax(0,1fr);gap:clamp(18px,2vw,30px);align-items:center}
  .hc-root .hc-media{width:100%;aspect-ratio:1/1;height:auto;min-height:0;padding:0!important;margin:0;border:0;border-radius:9px;background:#fff;overflow:hidden;position:relative;align-self:start}
  .hc-root .hc-media>img{position:absolute;inset:0;display:block;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;min-width:0;min-height:0;padding:0!important;margin:0!important;border:0;object-fit:contain!important;object-position:center;transform:none!important}
  .hc-root .hc-body{gap:5px;padding:0;min-width:0}
  .hc-root .hc-name{font-family:inherit!important;font-size:17px!important;line-height:1.35!important;letter-spacing:-.015em!important;font-weight:650!important;margin:0!important}
  .hc-root .hc-meta{font-size:13px!important;line-height:1.45!important;margin:5px 0 0!important}
  .hc-root .hc-unit{font-size:12px!important;margin:3px 0 0}
  .hc-root .hc-price{font-family:inherit!important;font-size:19px!important;line-height:1.25!important;font-weight:700!important;margin:4px 0 3px!important;letter-spacing:-.015em}
  .hc-root .hc-details{margin-top:3px;font-size:12px!important}
  .hc-root .hc-details summary{min-height:28px;font-size:12px!important}
  .hc-root .hc-detail-body h3{font-family:inherit!important;font-size:13px!important;line-height:1.4!important;letter-spacing:normal!important}
  .hc-root .hc-controls{gap:5px 15px;margin-top:2px}
  .hc-root .hc-quantity{grid-template-columns:34px 32px 34px;min-height:38px;border-radius:7px}
  .hc-root .hc-quantity button{height:36px;font-size:18px!important}
  .hc-root .hc-quantity span{font-size:13px!important}
  .hc-root .hc-text-button,.hc-root a.hc-text-button{min-height:40px;font-size:12px!important;gap:6px}
  .hc-root .hc-text-button svg{width:16px;height:16px}
  .hc-root .hc-summary{margin:0;padding:22px;border-radius:14px;top:108px}
  .hc-root .hc-summary h2{font-family:inherit!important;font-size:20px!important;line-height:1.3!important;letter-spacing:-.025em!important;font-weight:650!important;margin:0 0 22px!important;text-transform:none!important}
  .hc-root .hc-summary-line{font-size:13px!important;line-height:1.5!important;margin:0 0 12px;gap:10px}
  .hc-root .hc-summary-line strong{font-size:inherit!important}
  .hc-root .hc-total{font-family:inherit!important;font-size:17px!important;font-weight:650;line-height:1.35!important;margin:18px 0 0;padding:12px;border-radius:8px}
  .hc-root .hc-total strong{font-size:21px!important;line-height:1.3!important}
  .hc-root .hc-checkout,.hc-root a.hc-checkout{min-height:46px;padding:10px 12px;font-size:13px!important;line-height:1.4!important;margin-top:16px;gap:8px}
  .hc-root .hc-checkout svg{width:17px;height:17px}
  .hc-root .hc-benefits{gap:12px;margin:22px 0 0}
  .hc-root .hc-benefits li{font-size:12px!important;line-height:1.4;gap:9px}
  .hc-root .hc-benefits svg{width:19px;height:19px}
  .hc-root .hc-empty h1{font-family:inherit!important;font-size:24px!important;line-height:1.3!important}
  .hc-root .hc-skeleton{height:190px}
  @media(min-width:851px) and (max-height:760px){
    .hc-root .hc-row{grid-template-columns:clamp(145px,13vw,182px) minmax(0,1fr)}
    .hc-root .hc-list{gap:20px}
    .hc-root .hc-summary{padding:18px}
    .hc-root .hc-benefits{gap:9px;margin-top:16px}
  }
  @media(max-width:1100px) and (min-width:851px){
    .hc-root .hc-layout{grid-template-columns:minmax(0,1fr) minmax(270px,30%);gap:22px}
    .hc-root .hc-row{grid-template-columns:clamp(125px,15vw,166px) minmax(0,1fr);gap:16px}
    .hc-root .hc-summary{padding:18px}
    .hc-root .hc-controls{gap:3px 10px}
  }
  @media(max-width:850px){
    .hc-root{padding-top:96px}
    .hc-root .hc-layout{grid-template-columns:minmax(0,1fr);gap:28px}
    .hc-root .hc-row{grid-template-columns:clamp(130px,24vw,190px) minmax(0,1fr);gap:20px}
    .hc-root .hc-summary{position:static;width:100%;padding:20px}
    .hc-root .hc-benefits{grid-template-columns:repeat(3,minmax(0,1fr))}
  }
  @media(max-width:520px){
    .hc-root{--hc-gutter:14px;padding-top:92px;padding-bottom:28px}
    .hc-root .hc-top{margin-bottom:16px;gap:8px}
    .hc-root .hc-back,.hc-root .hc-count{font-size:12px!important}
    .hc-root .hc-list{gap:22px}
    .hc-root .hc-row{grid-template-columns:minmax(88px,33%) minmax(0,1fr);gap:12px;align-items:start}
    .hc-root .hc-media{border-radius:7px}
    .hc-root .hc-name{font-size:15px!important}
    .hc-root .hc-meta{font-size:12px!important;line-height:1.4!important}
    .hc-root .hc-price{font-size:17px!important}
    .hc-root .hc-controls{gap:3px 10px}
    .hc-root .hc-quantity{grid-template-columns:32px 28px 32px}
    .hc-root .hc-quantity button{height:36px}
    .hc-root .hc-text-button,.hc-root a.hc-text-button{min-height:36px}
    .hc-root .hc-summary{padding:18px}
    .hc-root .hc-summary h2{font-size:19px!important;margin-bottom:18px!important}
    .hc-root .hc-benefits{grid-template-columns:1fr;gap:10px}
  }
  /* V7: visual polish without changing V6 viewport-fit proportions. */
  .hc-root{background:radial-gradient(ellipse at 95% 15%,#eed8bf44,transparent 42%),linear-gradient(135deg,#fcf9f5 0%,#f9f3ed 70%,#f6ede3 100%);--hc-accent:#c45109;--hc-muted:#69584c}
  .hc-root .hc-top{margin-bottom:23px}
  .hc-root .hc-back{gap:9px;text-decoration:none;font-weight:600;transition:color .2s ease}
  .hc-root .hc-back span{text-decoration:none}
  .hc-root .hc-back svg{transition:transform .25s ease}
  .hc-root .hc-back:hover svg{transform:translateX(-3px) rotate(180deg)!important}
  .hc-root .hc-count{background:#efe3d5;color:#604c3e;border-radius:999px;padding:6px 12px;white-space:nowrap;font-weight:550}
  .hc-root .hc-row{align-items:start}
  .hc-root .hc-body{align-self:center;gap:6px}
  .hc-root .hc-media{border-radius:10px;background:#fff;box-shadow:0 5px 18px #51351f09;transition:box-shadow .25s,opacity .2s}
  .hc-root .hc-media>img{object-fit:contain!important;padding:0!important;margin:0!important}
  @media(hover:hover){.hc-root .hc-media:hover{box-shadow:0 8px 24px #51351f18}}
  .hc-root .hc-name{color:#302119;font-weight:650!important}
  .hc-root .hc-name:hover{color:var(--hc-dark-accent)}
  .hc-root .hc-meta{color:var(--hc-muted)}
  .hc-root .hc-description{margin-top:3px!important}
  .hc-root .hc-price{margin-top:6px!important}
  .hc-root .hc-controls{gap:5px 14px;align-items:center}
  .hc-root .hc-quantity{background:#fff9f3;border-color:#d6bfa9;border-radius:8px;transition:border-color .2s,box-shadow .2s}
  .hc-root .hc-quantity:focus-within{border-color:#b66a38;box-shadow:0 0 0 3px #c4510910}
  .hc-root .hc-quantity button:not(:disabled):active{background:#e9d0b9;transform:scale(.94)}
  .hc-root .hc-text-button{transition:color .2s,background .2s}
  .hc-root a.hc-edit{padding:0 10px;min-height:36px;gap:6px;border-radius:7px;background:#f2e4d5;text-decoration:none;color:#a34412;font-weight:600}
  .hc-root a.hc-edit:hover{background:#ead4be;color:#82350d}
  .hc-root .hc-details summary{gap:7px;color:#604a39;transition:color .2s}
  .hc-root .hc-details summary::after{display:none}
  .hc-root .hc-details summary::before{content:'';width:7px;height:7px;flex:none;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg);transition:transform .2s}
  .hc-root .hc-details[open] summary::before{transform:rotate(45deg)}
  .hc-root .hc-details summary:hover{color:var(--hc-dark-accent)}
  .hc-root .hc-detail-body{padding:9px 12px;background:#f1e6da90;border-radius:8px;overflow-wrap:anywhere}
  .hc-root .hc-detail-body li{font-size:12px;line-height:1.5}
  .hc-root .hc-summary{background:linear-gradient(145deg,#fffcf8,#faf1e6);border-color:#e6d6c5;box-shadow:0 12px 36px #5c371410;border-radius:14px}
  .hc-root .hc-summary h2{margin-bottom:20px!important}
  .hc-root .hc-summary-line{color:#69584c}
  .hc-root .hc-total{background:linear-gradient(110deg,#f0e0cc,#f7ebdc);padding:13px 12px;color:var(--hc-ink)}
  .hc-root .hc-checkout{background:linear-gradient(110deg,#c95710,#ad4308);box-shadow:0 6px 15px #a044091c;border-radius:8px}
  .hc-root .hc-checkout:not(:disabled):hover{background:linear-gradient(110deg,#b94b09,#923706);transform:translateY(-1px);box-shadow:0 8px 20px #a044092a}
  .hc-root .hc-checkout:not(:disabled):active{transform:scale(.99)}
  .hc-root .hc-benefits{gap:10px;margin-top:20px}
  .hc-root .hc-benefits li{gap:9px;color:#69584c}
  .hc-root .hc-benefits svg{width:18px;height:18px}
  .hc-root .hc-error{background:#fff0e9;padding:10px 14px;border-radius:8px}
  .hc-root .hc-status{display:flex;align-items:center;gap:7px}
  .hc-root .hc-status::before{content:'';width:12px;height:12px;border:1.5px solid #c9ac93;border-top-color:#a34412;border-radius:50%;animation:hc-spin .75s linear infinite}
  @keyframes hc-spin{to{transform:rotate(360deg)}}
  .hc-root .hc-empty .hc-empty-icon{display:grid;place-items:center;width:68px;height:68px;background:#f0e2d2;border-radius:50%;color:#99643a;margin-bottom:12px}
  .hc-root .hc-empty-icon svg{width:30px;height:30px}
  .hc-root .hc-empty{gap:8px}
  @media(max-width:520px){
    .hc-root .hc-count{padding:5px 8px;white-space:normal;text-align:right}
    .hc-root .hc-top{margin-bottom:18px}
    .hc-root .hc-body{align-self:start;gap:5px}
    .hc-root .hc-controls{gap:4px 9px}
    .hc-root a.hc-edit{padding:0 7px;min-height:34px}
    .hc-root .hc-summary{border-radius:12px}
  }
  @media(prefers-reduced-motion:reduce){.hc-root .hc-status::before{animation:none!important}}

`;

function Arrow({ back = false }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: back ? "rotate(180deg)" : undefined }}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

function Cart() {
  const navigate = useNavigate();
  const { cart, cartLoading, updateQuantity, updateCustomHamperQuantity, removeFromCart, removeCustomHamper } = useCart();
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const items = cart?.items || [];
  const totalItems = cart?.totalItems ?? items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const busy = pending !== null;
  const checkoutBlocked = Boolean(cart?.hasUnavailableItems || items.some((item) => item.orderable === false));

  // Serialize mutations while the context handles stock validation and server totals.
  // No optimistic totals or client-side price calculation.
  async function mutate(id, action) {
    if (busyRef.current) return;
    busyRef.current = true;
    setPending(id);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err?.response?.data?.message && typeof err.response.data.message === "string" ? err.response.data.message : "Could not update your cart. Please try again.");
    } finally {
      busyRef.current = false;
      setPending(null);
    }
  }

  return (
    <main className="hc-root" aria-label="Shopping cart">
      <style>{CSS}</style>
      {!items.length && <CartTop totalItems={totalItems} loading={cartLoading} />}
      {error && <p className="hc-error" role="alert">{error}</p>}
      {cartLoading && !items.length ? (
        <div className="hc-list" aria-label="Loading cart" aria-busy="true">{[0,1,2].map((n) => <div key={n} className="hc-skeleton" aria-hidden="true" />)}</div>
      ) : !items.length ? (
        <div className="hc-empty">
          <span className="hc-empty-icon" aria-hidden="true"><CartIcon name="gift" /></span>
          <h1>Your bag is empty.</h1>
          <p>Find something worth gifting.</p>
          <Link to="/gifts" className="hc-checkout hc-empty-action">Explore gifts <Arrow /></Link>
        </div>
      ) : (
        <div className="hc-layout">
          <div className="hc-main">
          <CartTop totalItems={totalItems} loading={false} />
          <section className="hc-list" aria-label="Cart items" aria-busy={busy || cartLoading}>
            {items.map((item) => {
              const custom = item.itemType === "custom_hamper";
              const id = custom ? item.cartItemId : (item.sku?._id || item.skuId || item.cartItemId);
              const key = item.cartItemId || id;
              const rowPending = pending === key;
              const props = { item, disabled: busy || cartLoading || !id, pending: rowPending,
                onQuantity: (quantity) => mutate(key, () => custom ? updateCustomHamperQuantity(id, quantity) : updateQuantity(id, quantity)),
                onRemove: () => mutate(key, () => custom ? removeCustomHamper(id) : removeFromCart(id)) };
              return custom ? <CustomHamperItem key={key} {...props} /> : <SkuItem key={key} {...props} />;
            })}
          </section>
          </div>
          <aside className="hc-summary" aria-label="Order summary">
            <div className="hc-summary-inner">
            <h2>Order Summary</h2>
            <div aria-live="polite">
              <SummaryRow label={`Subtotal (${totalItems} ${totalItems === 1 ? "item" : "items"})`} value={formatCurrency(cart.subtotal)} />
              <SummaryRow label="Shipping" value="Free" />
              <SummaryRow label="Total" value={formatCurrency(cart.subtotal)} strong />
            </div>
            {checkoutBlocked && <p className="hc-warning" role="alert">Remove or edit unavailable items before checkout.</p>}
            <button type="button" className="hc-checkout" disabled={checkoutBlocked || busy || cartLoading} onClick={() => navigate("/checkout")}>
              <CartIcon name="lock" /><span>{busy || cartLoading ? "Updating…" : "Proceed to Checkout"}</span><span className="hc-cta-arrow" style={{flex:"none"}}><Arrow /></span>
            </button>
            <ul className="hc-benefits" aria-label="Checkout information">
              <li><CartIcon name="lock" /> Review order at checkout</li>
              <li><CartIcon name="gift" /> Gift packaging</li>
              <li><CartIcon name="truck" /> Delivery details at checkout</li>
            </ul>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

function CartTop({ totalItems, loading }) {
  return <div className="hc-top"><Link to="/gifts" className="hc-back"><Arrow back /><span>Continue shopping</span></Link><span className="hc-count" role="status">{loading ? "Loading…" : `${totalItems} ${totalItems === 1 ? "item" : "items"} in your cart`}</span></div>;
}

function ItemPrice({ item }) {
  return <strong className="hc-price" aria-label="Item total">{item.orderable === false ? "Unavailable" : formatCurrency(item.lineTotal)}</strong>;
}

function CartIcon({ name }) {
  const paths = {
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></>,
    gift: <><rect x="4" y="10" width="16" height="11" rx="1"/><path d="M3 7h18v3H3zM12 7v14M12 7C5 7 5 1 9 3l3 4c7 0 7-6 3-4l-3 4"/></>,
    truck: <><path d="M3 5h12v12H3zM15 9h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>,
    edit: <><path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function SummaryRow({ label, value, strong = false }) {
  return <div className={`hc-summary-line${strong ? " hc-total" : ""}`}><span>{label}</span><strong>{value}</strong></div>;
}

function ItemMedia({ to, image, name }) {
  const [failedImage, setFailedImage] = useState(null);
  return <Link to={to} className="hc-media" aria-label={`View ${name}`}>
    {image && failedImage !== image ? <img src={image} alt={name} loading="lazy" decoding="async" onError={() => setFailedImage(image)} /> : <span className="hc-no-image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="10" width="18" height="11" rx="1"/><path d="M3 10V7h18v3M12 7v14M12 7C8 0 3 4 7 7m5 0c4-7 9-3 5 0"/></svg>No image</span>}
  </Link>;
}

function Quantity({ quantity, onChange, disabled, name }) {
  const n = Number(quantity || 1);
  return <div className="hc-quantity" role="group" aria-label={`Quantity for ${name}`}>
    <button type="button" aria-label={`Decrease quantity of ${name}`} disabled={disabled || n <= 1} onClick={() => onChange(n - 1)}>−</button>
    <span aria-live="polite">{n}</span>
    <button type="button" aria-label={`Increase quantity of ${name}`} disabled={disabled || n >= 99} onClick={() => onChange(n + 1)}>+</button>
  </div>;
}

function ItemControls({ item, name, disabled, pending, onQuantity, onRemove, allowQuantity, editPath }) {
  return <div className="hc-controls">
    {allowQuantity ? <Quantity name={name} quantity={item.quantity} onChange={onQuantity} disabled={disabled} /> : <span className="hc-meta">Qty: {item.quantity}</span>}
    <button type="button" className="hc-text-button" disabled={disabled} onClick={onRemove} aria-label={`Remove ${name}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" /></svg>
      Remove
    </button>
    {editPath && <Link to={editPath} className="hc-text-button hc-edit"><CartIcon name="edit" /> Edit hamper</Link>}
    {pending && <span className="hc-status" role="status">Updating…</span>}
  </div>;
}

function SkuItem(props) {
  const { item, pending } = props;
  const sku = item.sku || {};
  const product = item.product || {};
  const name = product.name || sku.name || "HAMPORIUM item";
  const variant = sku.name && sku.name !== name ? sku.name : sku.code;
  const to = product.slug ? `/products/${product.slug}` : "/gifts";
  const image = sku.images?.[0]?.url || product.images?.[0]?.url || "";
  const unavailable = item.orderable === false;
  const hasPriceDetails = sku.baseSellingPrice !== undefined || (sku.taxEnabled !== false && Number(sku.taxPercent || 0) > 0) || sku.hsnSac || sku.discount?.enabled;
  return <article className="hc-row" aria-busy={pending}>
    <ItemMedia to={to} image={image} name={name} />
    <div className="hc-body">
    <div className="hc-info">
      <Link to={to} className="hc-name">{name}</Link>
      {variant && <p className="hc-meta">{variant}</p>}
      {typeof product.shortDescription === "string" && product.shortDescription.trim() && <p className="hc-meta hc-description">{product.shortDescription}</p>}
      {Number(item.quantity) > 1 && !unavailable && <p className="hc-unit">{formatCurrency(sku.price)} / item</p>}
      {unavailable && <p className="hc-warning">{item.message || "This item is no longer available."}</p>}
      {hasPriceDetails && <details className="hc-details"><summary>Price details</summary><div className="hc-detail-body">
        {sku.baseSellingPrice !== undefined && <p>Base price: {formatCurrency(sku.baseSellingPrice)}</p>}
        {sku.taxEnabled !== false && Number(sku.taxPercent || 0) > 0 && <p>GST: {sku.taxPercent}%</p>}
        {sku.hsnSac && <p>HSN/SAC: {sku.hsnSac}</p>}
        {sku.discount?.enabled && <p>Discount: {sku.discount.type === "fixed" ? formatCurrency(sku.discount.value || 0) : `${sku.discount.value || 0}%`}</p>}
      </div></details>}
    </div>
    <ItemPrice item={item} />
    <ItemControls {...props} name={name} allowQuantity={!unavailable} />
    </div>
  </article>;
}

function CustomHamperItem(props) {
  const { item, pending } = props;
  const custom = item.customHamper || {};
  const container = custom.container || {};
  const pricing = custom.pricing || {};
  const selections = custom.items || [];
  const decorations = custom.decorations || [];
  const personalization = custom.personalization || null;
  const image = container.images?.[0]?.url || "";
  const to = getCustomHamperEditPath(item);
  const name = "My Custom Hamper";
  const unavailable = item.orderable === false;
  return <article className="hc-row" aria-busy={pending}>
    <ItemMedia to={to} image={image} name={container.name || name} />
    <div className="hc-body">
    <div className="hc-info">
      <Link to={to} className="hc-name">{name}</Link>
      <p className="hc-meta">{container.name || "Unavailable box"}</p>
      {unavailable && <p className="hc-warning">{item.message || "This hamper needs to be updated before checkout."}</p>}
      {selections.length > 0 && <p className="hc-meta hc-description">{selections.length} selected {selections.length === 1 ? "product" : "products"} · {selections.map((selection) => selection.component?.name).filter(Boolean).join(", ")}</p>}
      <details className="hc-details"><summary>What's inside{selections.length ? ` (${selections.length})` : ""}</summary>
        <div className="hc-detail-body">
          {selections.length > 0 && <><h3>Gift items</h3><ul>{selections.map((selection, index) => <li key={`${selection.component?._id || selection.componentId || "item"}-${index}`}>{selection.component?.name || "Hamper item"} × {selection.quantity}</li>)}</ul></>}
          {decorations.length > 0 && <><h3>Decorations</h3><ul>{decorations.map((selection, index) => <li key={`${selection.component?._id || selection.componentId || "decoration"}-${index}`}>{selection.component?.name || "Decoration"} × {selection.quantity}</li>)}</ul>{pricing.decorationsTotal != null && <p>Decoration total: {formatCurrency(pricing.decorationsTotal)}</p>}</>}
          {personalization?.enabled && <><h3>Personalisation</h3>
            {(personalization.assets || []).map((asset, index) => asset.url && <a className="hc-art" href={asset.url} target="_blank" rel="noopener noreferrer" key={asset.publicId || `${asset.url}-${index}`}><img src={asset.url} alt="" loading="lazy" /><span>{String(asset.type || "artwork").replaceAll("_", " ")} · {String(asset.placement || "other").replaceAll("_", " ")}</span></a>)}
            {personalization.message && <p>Text: {personalization.message}</p>}
            {personalization.instructions && <p>Instructions: {personalization.instructions}</p>}
          </>}
          {(pricing.containerTaxPercent !== undefined || pricing.containerHsnSac) && <><h3>Box price details</h3>{pricing.containerTaxPercent !== undefined && <p>GST: {pricing.containerTaxPercent || 0}%</p>}{pricing.containerHsnSac && <p>HSN/SAC: {pricing.containerHsnSac}</p>}</>}
          {!selections.length && !decorations.length && !personalization?.enabled && <p>Open Edit hamper to review your selections.</p>}
        </div>
      </details>
    </div>
    <ItemPrice item={item} />
    <ItemControls {...props} name={name} allowQuantity={!unavailable} editPath={to} />
    </div>
  </article>;
}

export default Cart;
