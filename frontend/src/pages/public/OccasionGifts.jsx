
// EXACT PATH: frontend/src/pages/public/OccasionGifts.jsx
// Tailwind-only. Uses the existing published-occasion API; no catalog updates.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/api.js";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
function imageOf(product) {
  const first = Array.isArray(product?.images) ? product.images[0] : null;
  return typeof first === "string" ? first : first?.url || first?.secure_url || "";
}
function priceOf(value) {
  if (value === null || value === undefined || value === "") return "View details";
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? rupees.format(amount) : "View details";
}

function GiftCard({ product }) {
  if (!product?._id || !product?.slug) return null;
  const image = imageOf(product);
  return (
    <Link to={`/products/${encodeURIComponent(product.slug)}`} className="group block min-w-0 overflow-hidden rounded-xl border border-[#E8E1D7] bg-white transition-shadow duration-200  hover:shadow-[0_20px_50px_rgba(44,34,24,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BD9560]">
      <div className="relative aspect-square overflow-hidden bg-[#f4efe7]">
        {image ? <img src={image} alt={product.name || "Gift hamper"} loading="lazy" decoding="async" className="h-full w-full object-contain transition-transform duration-700 motion-reduce:transition-none " /> : <div className="flex h-full items-center justify-center font-serif text-5xl text-[#A38760]">H</div>}
      </div>
      <div className="p-3 sm:p-4">
        <h3 style={{fontSize:15,lineHeight:1.4}} className="mt-2 line-clamp-2 text-[15px] font-semibold leading-tight text-[#241E18]">{product.name || "Gift hamper"}</h3>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEE8DF] pt-4"><span className="text-sm font-medium text-[#40352B]">{priceOf(product.minPrice)}</span><span className="text-xs font-semibold text-[#8D673F]">Discover ↗</span></div>
      </div>
    </Link>
  );
}

export default function OccasionGifts() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setLoading(true);
    setError("");
    api.get(`/marketing-studio/public/occasions/${encodeURIComponent(slug)}/products`, { signal: controller.signal })
      .then(({ data: payload }) => { if (!controller.signal.aborted) setData(payload); })
      .catch((caught) => {
        if (controller.signal.aborted || caught.code === "ERR_CANCELED") return;
        setError(caught.response?.status === 404 ? "This gifting collection isn't available yet." : "We couldn't load this collection right now.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug]);

  const products = Array.isArray(data?.products) ? data.products : [];
  const name = data?.occasion?.name || "Shop by Occasion";
  return (
    <main className="min-h-[75vh] bg-[#F8F6F2] px-4 pb-16 pt-28 text-[#28221C] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <Link to="/occasions" className="text-[14px] text-[#765936]">← All occasions</Link>
        {loading ? <p role="status" className="py-16 text-center text-[14px]">Loading gifts…</p> : error ? <div role="alert" className="py-16 text-center"><p>{error}</p><Link to="/occasions" className="mt-4 inline-block underline">Browse occasions</Link></div> : <>
          <div className="mb-6 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6DCD0] bg-[#eee4d5] p-5">
            <h1 style={{fontSize:22,lineHeight:1.25,fontWeight:600}}>{name}</h1>
            <span className="text-[14px] text-[#75695E]">{products.length} {products.length===1?"hamper":"hampers"}</span>
          </div>
          {products.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">{products.map((product,index)=><GiftCard key={product._id || index} product={product} index={index}/>)}</div> : <div className="py-16 text-center text-[14px]"><p>No available hampers for this occasion yet.</p><Link to="/gifts" className="mt-4 inline-block underline">Browse all hampers</Link></div>}
        </>}
      </div>
    </main>
  );
}
