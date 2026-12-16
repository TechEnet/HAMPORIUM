


import {
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import { createPortal } from "react-dom";
import { catalogImageUrl } from "../../utils/catalogImage.js";

import {usePublicOccasions} from "../../utils/publicOccasions.js";
import api from "../../api/api.js";

import ProductCard from "../../components/ProductCard.jsx";
import Pagination from "../../components/Pagination.jsx";

const DISPLAY_FONT =
  "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

const emptyFilters = {
  occasion: "",
  search: "",
  category: "",
  collection: "",
  minPrice: "",
  maxPrice: "",
  featured: false,
  sort: "",
};

// Single source of truth for the public /catalog/products query contract.
// Both category/collection slugs and Mongo IDs are accepted by the backend.
const FILTER_PARAM_NAMES = Object.keys(emptyFilters);

const readFiltersFromParams = (params) => ({
  occasion: params.get("occasion") || "",
  search: params.get("search") || "",
  category: params.get("category") || "",
  collection: params.get("collection") || "",
  minPrice: params.get("minPrice") || "",
  maxPrice: params.get("maxPrice") || "",
  featured: params.get("featured") === "true",
  sort: params.get("sort") || "",
});

const buildFilterParams = (currentParams, nextFilters) => {
  const params = new URLSearchParams(currentParams);
  FILTER_PARAM_NAMES.forEach((key) => params.delete(key));
  FILTER_PARAM_NAMES.forEach((key) => {
    const value = nextFilters[key];
    if (value !== "" && value !== false && value !== null && value !== undefined) {
      params.set(key, String(value).trim());
    }
  });
  params.set("page", "1");
  return params;
};

const taxonomyValue = (item) => String(item?.slug || item?._id || "").trim();
const matchesTaxonomy = (item, value) => Boolean(
  item && value &&
  [String(item.slug || ""), String(item._id || "")].includes(String(value))
);

const CATEGORY_META = {
  "wedding-hampers": {
    eyebrow:
      "Wedding Collection",

    title:
      "Wedding Hampers",

    description:
      "Ready-made wedding hampers for welcome gifting, celebrations, family and meaningful beginnings.",
  },

  "corporate-hampers": {
    eyebrow:
      "Business Collection",

    title:
      "Corporate Hampers",

    description:
      "Ready-made gifting for employees, clients, leadership and professional occasions.",
  },

  "diwali-hampers": {
    eyebrow:
      "Festive Collection",

    title:
      "Diwali Hampers",

    description:
      "Curated festive hampers designed for memorable Diwali gifting.",
  },

  "birthday-hampers": {
    eyebrow:
      "Celebration Collection",

    title:
      "Birthday Hampers",

    description:
      "Thoughtful birthday hampers for celebrating the people who matter.",
  },

  "anniversary-hampers": {
    eyebrow:
      "Celebration Collection",

    title:
      "Anniversary Hampers",

    description:
      "Elegant hampers for anniversaries and meaningful milestones.",
  },

  "gourmet-hampers": {
    eyebrow:
      "Gourmet Collection",

    title:
      "Gourmet Hampers",

    description:
      "Curated gourmet gifting with premium food and beverage selections.",
  },

  "wellness-hampers": {
    eyebrow:
      "Wellness Collection",

    title:
      "Wellness Hampers",

    description:
      "Thoughtful wellness gifting designed for moments of care and calm.",
  },

  "thank-you-hampers": {
    eyebrow:
      "Thoughtful Gifting",

    title:
      "Thank You Hampers",

    description:
      "Beautiful ways to express appreciation through thoughtful gifting.",
  },

  "congratulations-hampers": {
    eyebrow:
      "Celebration Collection",

    title:
      "Congratulations Hampers",

    description:
      "Celebrate achievements and new beginnings with a curated hamper.",
  },

  "new-baby-hampers": {
    eyebrow:
      "New Beginnings",

    title:
      "New Baby Hampers",

    description:
      "Thoughtful gifts created to celebrate a beautiful new arrival.",
  },
};

// ======================================================
// CATALOGUE META
// ======================================================

const getCatalogueMeta = ({
  filters,
  categories,
}) => {
  if (
    filters.category
  ) {
    const known =
      CATEGORY_META[
        filters.category
      ];

    if (known) {
      return known;
    }

    const category =
      categories.find(
        (item) => matchesTaxonomy(item, filters.category)
      );

    if (category) {
      return {
        eyebrow:
          "Curated Collection",

        title:
          category.name,

        description:
          category.description ||
          `Explore our ${category.name.toLowerCase()} collection.`,
      };
    }
  }

  if (
    filters.collection
  ) {
    return {
      eyebrow:
        "Collection",

      title:
        "Curated Collection",

      description:
        "Explore hampers selected for this HAMPORIUM collection.",
    };
  }

  if (
    filters.search
  ) {
    return {
      eyebrow:
        "Search Results",

      title:
        `Results for “${filters.search}”`,

      description:
        "Products matching your search across the HAMPORIUM catalogue.",
    };
  }

  if (
    filters.featured
  ) {
    return {
      eyebrow:
        "HAMPORIUM Favourites",

      title:
        "Featured Hampers",

      description:
        "A curated edit of our highlighted and most-loved hampers.",
    };
  }

  return {
    eyebrow:
      "HAMPORIUM Collection",

    title:
      "All Gift Hampers",

    description:
      "Explore ready-made hampers across occasions, celebrations and gifting styles.",
  };
};

// ======================================================
// GIFTS
// ======================================================

const Gifts = () => {
  const {occasions} = usePublicOccasions();
  const [
    searchParams,
    setSearchParams,
  ] =
    useSearchParams();

  const [
    products,
    setProducts,
  ] = useState([]);

  const [
    reviewMap,
    setReviewMap,
  ] = useState({});

  const [
    categories,
    setCategories,
  ] = useState([]);

  const [
    collections,
    setCollections,
  ] = useState([]);

  const [
    pagination,
    setPagination,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    mobileFiltersOpen,
    setMobileFiltersOpen,
  ] = useState(false);

  const [
    mobileCatalogue,
    setMobileCatalogue,
  ] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 639px)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const mediaQuery =
      window.matchMedia("(max-width: 639px)");

    const updateMobileCatalogue = () => {
      setMobileCatalogue(
        mediaQuery.matches
      );
    };

    updateMobileCatalogue();

    mediaQuery.addEventListener?.(
      "change",
      updateMobileCatalogue
    );

    return () => {
      mediaQuery.removeEventListener?.(
        "change",
        updateMobileCatalogue
      );
    };
  }, []);

  // Draft values support Apply for typed search/price fields.
  // Applied values come from the URL: cards and active badges never get out of sync.
  const [filters, setFilters] = useState(() => readFiltersFromParams(searchParams));
  const appliedFilters = readFiltersFromParams(searchParams);
  const [filterError, setFilterError] = useState("");
  const [catalogueError, setCatalogueError] = useState("");
  const [retryToken, setRetryToken] = useState(0);

  // URL -> FILTERS (back/forward buttons, homepage links, pagination).
  useEffect(() => {
    setFilters(readFiltersFromParams(searchParams));
    setFilterError("");
  }, [searchParams]);

  // ======================================================
  // FILTER DATA: one failed endpoint must not hide the other filter list.
  // ======================================================
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    api.get("/catalog/categories?availableOnly=true&productLine=hamporium", { signal: controller.signal })
      .then(({ data }) => { if (active) setCategories(Array.isArray(data?.categories) ? data.categories : []); })
      .catch(error => { if (active) console.error("Gift categories load error:", error); });
    api.get("/catalog/collections", { signal: controller.signal })
      .then(({ data }) => { if (active) setCollections(Array.isArray(data?.collections) ? data.collections : []); })
      .catch(error => { if (active) console.error("Gift collections load error:", error); });
    return () => { active = false; controller.abort(); };
  }, []);

  // ======================================================
  // PRODUCTS: don't block the new filtered grid on review API requests.
  // ======================================================
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const loadProducts = async () => {
      setLoading(true);
      setCatalogueError("");
      setReviewMap({});
      try {
        // Keep standard Shop Hampers separate from the exclusive Hamper One line.
        // Preserve all existing search, category, sorting and pagination params.
        const catalogueParams = new URLSearchParams(searchParams);
        catalogueParams.set("productLine", "hamporium");
        const response = await api.get(`/catalog/products?${catalogueParams.toString()}`, { signal: controller.signal });
        if (!active) return;
        const loadedProducts = Array.isArray(response.data?.products)
          ? response.data.products : [];
        setProducts(loadedProducts);
        setPagination(response.data?.pagination || null);
        setLoading(false);

        // Ratings enhance the cards but must never delay category filtering.
        if (!loadedProducts.length) return;
        const ids = loadedProducts.map(product => product._id).filter(Boolean);
        if (ids.length) void api.get("/reviews/product-summaries", {
          params: { ids: ids.join(",") }, signal: controller.signal,
        }).then(({ data }) => {
          if (active) setReviewMap(data?.summaries || {});
        }).catch(() => { /* Ratings never block browsing. */ });
      } catch (error) {
        console.error("Gift catalogue load error:", error);
        if (active) {
          setCatalogueError("Unable to load hampers. Please try again.");
          setProducts([]);
          setPagination(null);
          setReviewMap({});
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadProducts();
    return () => { active = false; controller.abort(); };
  }, [searchParams, retryToken]);

  // ======================================================
  // APPLY / INSTANT CHANGES
  // Categories, collections and featured refresh immediately on selection.
  // Search and numeric price fields still support Apply / Enter.
  // ======================================================
  const commitFilters = (nextFilters) => {
    const min = nextFilters.minPrice === "" ? null : Number(nextFilters.minPrice);
    const max = nextFilters.maxPrice === "" ? null : Number(nextFilters.maxPrice);
    if ((min !== null && (!Number.isFinite(min) || min < 0)) ||
        (max !== null && (!Number.isFinite(max) || max < 0)) ||
        (min !== null && max !== null && min > max)) {
      setFilterError("Please enter a valid price range (Min must not exceed Max).");
      return;
    }
    setFilterError("");
    setFilters(nextFilters);
    setSearchParams(buildFilterParams(searchParams, nextFilters));
    setMobileFiltersOpen(false);
  };

  const applyFilters = () => commitFilters(filters);

  const changeInstantFilter = (name, value) => {
    commitFilters({ ...filters, [name]: value });
  };

  const clearFilters = () => {
    setFilters({ ...emptyFilters });
    setFilterError("");
    setSearchParams({});
    setMobileFiltersOpen(false);
  };

  const changeSort = (value) => changeInstantFilter("sort", value);

  // ======================================================
  // PAGE
  // ======================================================

  const changePage = (
    page
  ) => {
    const params =
      new URLSearchParams(
        searchParams
      );

    params.set(
      "page",
      String(page)
    );

    setSearchParams(
      params
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const catalogueMeta =
    getCatalogueMeta({
      filters: appliedFilters,
      categories,
    });

  return (
    <main
      className="min-h-screen w-full bg-[#FBF8F4] text-[#171717]"
      style={{
        fontFamily:
          "'Manrope', Arial, sans-serif",
      }}
    >
      <style>
        {`
          /* ==================================================
             HAMPORIUM · DESIGNER GIFT-WRAP CATALOGUE CARDS
             Premium catalogue card keeps its existing colour treatment and bow; outer pipe bands are removed.
             ProductCard itself remains untouched, so its existing
             navigation, analytics, reviews and price logic are preserved.
          ================================================== */

          .hp-catalogue-gift {
            --wrap-paper-1: #FFF8EC;
            --wrap-paper-2: #EADBC2;
            --wrap-ink: #2A2119;
            --wrap-gold: #B98729;
            --wrap-gold-light: #F2D98A;
            --wrap-edge: rgba(169, 119, 34, .34);

            position: relative;
            isolation: isolate;
            min-width: 0;
            overflow: hidden;
            border-radius: 26px;
            padding: 13px 13px 17px;
            background:
              radial-gradient(
                circle at 18% 8%,
                rgba(255,255,255,.52),
                transparent 26%
              ),
              linear-gradient(
                145deg,
                var(--wrap-paper-1) 0%,
                var(--wrap-paper-2) 100%
              );
            border: 1px solid var(--wrap-edge);
            box-shadow:
              0 20px 48px rgba(38, 28, 16, .10),
              0 7px 18px rgba(38, 28, 16, .06),
              inset 0 1px 0 rgba(255,255,255,.62);
            transition:
              transform .62s cubic-bezier(.22,1,.36,1),
              box-shadow .62s ease,
              border-color .45s ease;
          }

          .hp-catalogue-gift::before {
            content: "";
            position: absolute;
            inset: 7px;
            z-index: 1;
            pointer-events: none;
            border-radius: 20px;
            border: 1px solid color-mix(
              in srgb,
              var(--wrap-edge) 76%,
              transparent
            );
          }

          .hp-catalogue-gift::after {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            opacity: .18;
            background-image:
              radial-gradient(
                rgba(255,255,255,.68) .55px,
                transparent .55px
              ),
              radial-gradient(
                rgba(96,62,18,.14) .45px,
                transparent .45px
              );
            background-size: 8px 8px;
            background-position: 0 0, 4px 4px;
            mix-blend-mode: soft-light;
          }

          .hp-catalogue-gift:hover {
            transform: translateY(-7px);
            border-color:
              color-mix(
                in srgb,
                var(--wrap-gold) 60%,
                transparent
              );
            box-shadow:
              0 32px 74px rgba(38, 28, 16, .16),
              0 10px 26px rgba(38, 28, 16, .08),
              inset 0 1px 0 rgba(255,255,255,.68);
          }

          /* Five refined wrapping-paper variations */
          .hp-catalogue-gift--0 {
            --wrap-paper-1: #FFF9EF;
            --wrap-paper-2: #E9D8B9;
            --wrap-gold: #B17B1F;
            --wrap-edge: rgba(177,123,31,.34);
          }

          .hp-catalogue-gift--1 {
            --wrap-paper-1: #F2F0E7;
            --wrap-paper-2: #CFD6C3;
            --wrap-gold: #9A7A2D;
            --wrap-edge: rgba(112,106,60,.28);
          }

          .hp-catalogue-gift--2 {
            --wrap-paper-1: #FFF3EE;
            --wrap-paper-2: #E8C8BD;
            --wrap-gold: #A86C48;
            --wrap-edge: rgba(151,91,59,.26);
          }

          .hp-catalogue-gift--3 {
            --wrap-paper-1: #FFF9EE;
            --wrap-paper-2: #DDD1BD;
            --wrap-gold: #A57623;
            --wrap-edge: rgba(150,108,37,.28);
          }

          .hp-catalogue-gift--4 {
            --wrap-paper-1: #F4F5F2;
            --wrap-paper-2: #CCD3D7;
            --wrap-gold: #9D782D;
            --wrap-edge: rgba(92,103,108,.25);
          }

          .hp-catalogue-gift-inner {
            position: relative;
            z-index: 3;
            overflow: hidden;
            border-radius: 18px;
            padding: 10px;
            background:
              rgba(255,255,255,.78);
            border: 1px solid rgba(255,255,255,.72);
            box-shadow:
              0 12px 28px rgba(31,22,12,.08),
              inset 0 1px 0 rgba(255,255,255,.92);
            backdrop-filter: blur(3px);
            -webkit-backdrop-filter: blur(3px);
            transition:
              transform .62s cubic-bezier(.22,1,.36,1),
              box-shadow .55s ease;
          }

          .hp-catalogue-gift:hover
          .hp-catalogue-gift-inner {
            transform: translateY(-2px);
            box-shadow:
              0 18px 36px rgba(31,22,12,.11),
              inset 0 1px 0 rgba(255,255,255,.96);
          }

          /* Existing couture bow retained; outer pipe/ribbon bands removed. */
          /* Small couture bow at package corner */
          .hp-catalogue-bow {
            position: absolute;
            z-index: 5;
            top: 13px;
            left: 13px;
            width: 42px;
            height: 38px;
            pointer-events: none;
            filter:
              drop-shadow(0 6px 9px rgba(40,24,3,.18));
            transition:
              transform .65s cubic-bezier(.22,1,.36,1);
          }

          .hp-catalogue-bow-loop,
          .hp-catalogue-bow-knot {
            position: absolute;
            display: block;
            border: 1px solid rgba(255,239,184,.34);
            background:
              linear-gradient(
                135deg,
                #F7E5A5 0%,
                #D0A03F 50%,
                #8F5D12 100%
              );
            box-shadow:
              inset 0 1px 0 rgba(255,255,255,.24);
          }

          .hp-catalogue-bow-loop {
            top: 7px;
            width: 21px;
            height: 15px;
          }

          .hp-catalogue-bow-loop-left {
            left: 0;
            border-radius: 76% 34% 68% 38%;
            transform: rotate(-31deg);
          }

          .hp-catalogue-bow-loop-right {
            right: 0;
            border-radius: 34% 76% 38% 68%;
            transform: rotate(31deg);
          }

          .hp-catalogue-bow-knot {
            z-index: 2;
            top: 9px;
            left: 50%;
            width: 14px;
            height: 14px;
            transform: translateX(-50%);
            border-radius: 999px;
          }

          .hp-catalogue-gift:hover
          .hp-catalogue-bow {
            transform:
              translate3d(1px,-2px,0)
              scale(1.06)
              rotate(-2deg);
          }

          /* Narrow foil corners make the package feel constructed */
          .hp-catalogue-corner {
            position: absolute;
            z-index: 4;
            width: 24px;
            height: 24px;
            pointer-events: none;
            opacity: .70;
          }

          .hp-catalogue-corner::before,
          .hp-catalogue-corner::after {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            display: block;
            background:
              linear-gradient(
                90deg,
                #F1D889,
                var(--wrap-gold)
              );
          }

          .hp-catalogue-corner::before {
            width: 20px;
            height: 1px;
          }

          .hp-catalogue-corner::after {
            width: 1px;
            height: 20px;
          }

          .hp-catalogue-corner-tr {
            top: 8px;
            right: 8px;
            transform: scaleX(-1);
          }

          .hp-catalogue-corner-bl {
            bottom: 8px;
            left: 8px;
            transform: scaleY(-1);
          }

          .hp-catalogue-corner-br {
            right: 8px;
            bottom: 8px;
            transform: scale(-1);
          }

          /* One soft sheen on hover — no loud animation */
          .hp-catalogue-sheen {
            position: absolute;
            z-index: 6;
            top: -20%;
            bottom: -20%;
            left: -32%;
            width: 14%;
            pointer-events: none;
            opacity: 0;
            transform: skewX(-18deg);
            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.10),
                rgba(255,244,200,.24),
                rgba(255,255,255,.08),
                transparent
              );
          }

          .hp-catalogue-gift:hover
          .hp-catalogue-sheen {
            opacity: 1;
            animation:
              hpCatalogueGiftSheen 1.05s
              cubic-bezier(.16,1,.3,1)
              both;
          }

          @keyframes hpCatalogueGiftSheen {
            from {
              transform:
                skewX(-18deg)
                translateX(0);
            }

            to {
              transform:
                skewX(-18deg)
                translateX(920%);
            }
          }

          @media (max-width: 639px) {
            .hp-catalogue-gift {
              border-radius: 22px;
              padding: 10px 10px 14px;
            }

            .hp-catalogue-gift::before {
              inset: 6px;
              border-radius: 17px;
            }

            .hp-catalogue-gift-inner {
              border-radius: 15px;
              padding: 8px;
            }

            .hp-catalogue-bow {
              top: 8px;
              left: 8px;
              transform: scale(.84);
            }

            .hp-catalogue-gift:hover {
              transform: none;
            }

            .hp-catalogue-gift:hover
            .hp-catalogue-gift-inner {
              transform: none;
            }

            .hp-catalogue-gift:hover
            .hp-catalogue-bow {
              transform: scale(.84);
            }

            .hp-catalogue-sheen {
              display: none;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .hp-catalogue-gift,
            .hp-catalogue-gift-inner,
            .hp-catalogue-bow {
              transition: none !important;
            }

            .hp-catalogue-sheen {
              display: none !important;
            }
          }

          /* ==================================================
             V2 · LUXURY FILTER STUDIO
             One refined editorial surface with readable type.
          ================================================== */

          .hp-filter-shell {
            position: relative;
            overflow: hidden;
            border: 1px solid rgba(167, 118, 30, .18);
            border-radius: 28px;
            background:
              radial-gradient(
                circle at 14% 0%,
                rgba(244,120,34,.07),
                transparent 28%
              ),
              radial-gradient(
                circle at 100% 92%,
                rgba(212,175,55,.10),
                transparent 26%
              ),
              linear-gradient(
                160deg,
                rgba(255,252,247,.98) 0%,
                rgba(247,239,226,.96) 100%
              );
            box-shadow:
              0 24px 56px rgba(42,29,13,.08),
              inset 0 1px 0 rgba(255,255,255,.90);
          }

          .hp-filter-shell::before {
            content: "";
            position: absolute;
            inset: 8px;
            pointer-events: none;
            border: 1px solid rgba(180, 133, 46, .11);
            border-radius: 21px;
          }

          .hp-filter-shell::after {
            content: "";
            position: absolute;
            inset: 0;
            pointer-events: none;
            opacity: .20;
            background-image:
              radial-gradient(
                rgba(255,255,255,.7) .55px,
                transparent .55px
              ),
              radial-gradient(
                rgba(96,64,20,.10) .45px,
                transparent .45px
              );
            background-size: 8px 8px;
            background-position: 0 0, 4px 4px;
            mix-blend-mode: soft-light;
          }

          .hp-filter-inner {
            position: relative;
            z-index: 2;
            padding: 12px 20px 18px;
          }

          .hp-filter-inner > .hp-filter-section:first-child {
            padding-top: 10px;
          }

          .hp-filter-clear {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            border: 0;
            padding: 0;
            background: transparent;
            color: rgba(23,23,23,.48);
            font-size: 10px;
            font-weight: 800;
            letter-spacing: .02em;
            transition:
              color .25s ease,
              transform .25s ease;
          }

          .hp-filter-clear:hover {
            color: #F47822;
            transform: translateX(-2px);
          }

          .hp-filter-section {
            position: relative;
            padding: 22px 0;
            border-bottom: 1px solid rgba(23,23,23,.08);
          }

          .hp-filter-section:last-of-type {
            border-bottom: 0;
          }

          .hp-filter-section-head {
            margin-bottom: 14px;
          }

          .hp-filter-section-title {
            color: #171717;
            font-family:
              'Cormorant Garamond',
              'Playfair Display',
              Georgia,
              serif;
            font-size: 21px;
            font-weight: 700;
            line-height: 1;
            letter-spacing: -.015em;
          }

          .hp-filter-chevron {
            display: grid;
            place-items: center;
            width: 24px;
            height: 24px;
            border-radius: 999px;
            border: 1px solid rgba(23,23,23,.08);
            background: rgba(255,255,255,.58);
            color: rgba(23,23,23,.38);
          }

          .hp-filter-search {
            width: 100%;
            height: 48px;
            border-radius: 14px;
            border: 1px solid rgba(23,23,23,.10);
            background: rgba(255,255,255,.82);
            padding: 0 15px;
            color: #171717;
            font-size: 12px;
            font-weight: 650;
            outline: none;
            box-shadow:
              inset 0 1px 0 rgba(255,255,255,.88);
            transition:
              border-color .28s ease,
              box-shadow .28s ease,
              background-color .28s ease;
          }

          .hp-filter-search::placeholder {
            color: rgba(23,23,23,.32);
            font-weight: 600;
          }

          .hp-filter-search:focus {
            border-color: rgba(244,120,34,.62);
            background: #fff;
            box-shadow:
              0 0 0 4px rgba(244,120,34,.08),
              inset 0 1px 0 rgba(255,255,255,.92);
          }

          .hp-filter-choice {
            position: relative;
            display: flex;
            min-height: 40px;
            cursor: pointer;
            align-items: center;
            gap: 11px;
            border-radius: 12px;
            padding: 7px 9px;
            margin: 2px -9px;
            transition:
              background-color .25s ease,
              transform .25s ease;
          }

          .hp-filter-choice:hover {
            background: rgba(255,255,255,.56);
            transform: translateX(2px);
          }

          .hp-filter-choice-input {
            position: absolute;
            opacity: 0;
            pointer-events: none;
          }

          .hp-filter-radio {
            position: relative;
            display: grid;
            place-items: center;
            width: 18px;
            height: 18px;
            flex: 0 0 18px;
            border-radius: 999px;
            border: 1.5px solid rgba(23,23,23,.34);
            background: rgba(255,255,255,.72);
            transition:
              border-color .25s ease,
              box-shadow .25s ease,
              background-color .25s ease;
          }

          .hp-filter-radio::after {
            content: "";
            width: 8px;
            height: 8px;
            border-radius: inherit;
            background: #F47822;
            transform: scale(0);
            transition:
              transform .22s cubic-bezier(.22,1,.36,1);
          }

          .hp-filter-choice-input:checked
          + .hp-filter-radio {
            border-color: #F47822;
            background: #fff;
            box-shadow:
              0 0 0 4px rgba(244,120,34,.08);
          }

          .hp-filter-choice-input:checked
          + .hp-filter-radio::after {
            transform: scale(1);
          }

          .hp-filter-choice-label {
            min-width: 0;
            color: rgba(23,23,23,.68);
            font-size: 12px;
            font-weight: 700;
            line-height: 1.35;
            transition: color .24s ease;
          }

          .hp-filter-choice-input:checked
          ~ .hp-filter-choice-label {
            color: #E86C1C;
            font-weight: 800;
          }

          .hp-filter-price-label {
            margin: 0 0 7px;
            color: rgba(23,23,23,.38);
            font-size: 9px;
            font-weight: 900;
            letter-spacing: .12em;
            text-transform: uppercase;
          }

          .hp-filter-price-box {
            display: flex;
            height: 46px;
            align-items: center;
            border-radius: 13px;
            border: 1px solid rgba(23,23,23,.10);
            background: rgba(255,255,255,.82);
            padding: 0 12px;
            box-shadow:
              inset 0 1px 0 rgba(255,255,255,.88);
            transition:
              border-color .28s ease,
              box-shadow .28s ease,
              background-color .28s ease;
          }

          .hp-filter-price-box:focus-within {
            border-color: rgba(244,120,34,.60);
            background: #fff;
            box-shadow:
              0 0 0 4px rgba(244,120,34,.07);
          }

          .hp-filter-price-currency {
            margin-right: 5px;
            color: #A67820;
            font-size: 12px;
            font-weight: 800;
          }

          .hp-filter-price-input {
            min-width: 0;
            flex: 1;
            border: 0;
            background: transparent;
            color: #171717;
            font-size: 12px;
            font-weight: 750;
            outline: none;
          }

          .hp-filter-price-input::placeholder {
            color: rgba(23,23,23,.35);
          }

          .hp-filter-price-track {
            position: relative;
            margin-top: 17px;
            height: 2px;
            border-radius: 999px;
            background:
              linear-gradient(
                90deg,
                #F47822 0%,
                #D4AF37 100%
              );
            box-shadow:
              0 0 14px rgba(244,120,34,.12);
          }

          .hp-filter-price-track::before,
          .hp-filter-price-track::after {
            content: "";
            position: absolute;
            top: 50%;
            width: 10px;
            height: 10px;
            border-radius: 999px;
            border: 2px solid #FFF8EE;
            background: #F47822;
            box-shadow:
              0 3px 8px rgba(244,120,34,.22);
            transform: translateY(-50%);
          }

          .hp-filter-price-track::before {
            left: -1px;
          }

          .hp-filter-price-track::after {
            right: -1px;
            background: #D4AF37;
          }

          .hp-filter-featured {
            display: flex;
            cursor: pointer;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            border-radius: 14px;
            padding: 11px 12px;
            margin: 0 -3px;
            background: rgba(255,255,255,.48);
            border: 1px solid rgba(23,23,23,.06);
          }

          .hp-filter-featured-copy {
            display: flex;
            flex-direction: column;
            gap: 3px;
          }

          .hp-filter-featured-title {
            color: #171717;
            font-size: 12px;
            font-weight: 800;
          }

          .hp-filter-featured-note {
            color: rgba(23,23,23,.42);
            font-size: 9px;
            font-weight: 600;
          }

          .hp-filter-toggle-input {
            position: absolute;
            opacity: 0;
            pointer-events: none;
          }

          .hp-filter-toggle {
            position: relative;
            width: 40px;
            height: 22px;
            flex: 0 0 40px;
            border-radius: 999px;
            background: rgba(23,23,23,.13);
            transition: background-color .28s ease;
          }

          .hp-filter-toggle::after {
            content: "";
            position: absolute;
            top: 3px;
            left: 3px;
            width: 16px;
            height: 16px;
            border-radius: 999px;
            background: #fff;
            box-shadow:
              0 3px 8px rgba(0,0,0,.16);
            transition:
              transform .28s cubic-bezier(.22,1,.36,1);
          }

          .hp-filter-toggle-input:checked
          + .hp-filter-toggle {
            background:
              linear-gradient(
                90deg,
                #F47822,
                #D4AF37
              );
          }

          .hp-filter-toggle-input:checked
          + .hp-filter-toggle::after {
            transform: translateX(18px);
          }

          .hp-filter-apply-wrap {
            padding-top: 20px;
          }

          .hp-filter-apply {
            position: relative;
            display: flex;
            width: 100%;
            height: 50px;
            overflow: hidden;
            align-items: center;
            justify-content: center;
            gap: 11px;
            border: 0;
            border-radius: 14px;
            background:
              linear-gradient(
                90deg,
                #171717 0%,
                #26211C 100%
              );
            color: #fff;
            font-size: 10px;
            font-weight: 900;
            letter-spacing: .13em;
            text-transform: uppercase;
            box-shadow:
              0 16px 30px rgba(23,23,23,.14);
            transition:
              transform .32s cubic-bezier(.22,1,.36,1),
              box-shadow .32s ease,
              background-color .32s ease;
          }

          .hp-filter-apply::before {
            content: "";
            position: absolute;
            inset: 0 auto 0 -34%;
            width: 24%;
            transform: skewX(-18deg);
            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.22),
                transparent
              );
            transition:
              left .72s cubic-bezier(.22,1,.36,1);
          }

          .hp-filter-apply:hover {
            transform: translateY(-2px);
            background:
              linear-gradient(
                90deg,
                #F47822 0%,
                #E56A18 100%
              );
            box-shadow:
              0 18px 36px rgba(244,120,34,.22);
          }

          .hp-filter-apply:hover::before {
            left: 118%;
          }

          .hp-filter-apply-arrow {
            font-size: 17px;
            line-height: 1;
            transition:
              transform .32s cubic-bezier(.22,1,.36,1);
          }

          .hp-filter-apply:hover
          .hp-filter-apply-arrow {
            transform: translateX(4px);
          }

          @media (max-width: 1023px) {
            .hp-filter-shell {
              border-radius: 24px;
              box-shadow:
                0 18px 44px rgba(42,29,13,.10),
                inset 0 1px 0 rgba(255,255,255,.90);
            }

            .hp-filter-inner {
              padding: 20px 18px 18px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .hp-filter-choice,
            .hp-filter-clear,
            .hp-filter-apply,
            .hp-filter-apply::before,
            .hp-filter-apply-arrow,
            .hp-filter-toggle::after {
              transition: none !important;
            }
          }


          /* ==================================================
             V3 · FULL-WIDTH RESPONSIVE CATALOGUE
             Fluid spacing from small phones to wide desktops.
          ================================================== */

          .hp-catalogue-gift {
            width: 100%;
          }

          .hp-catalogue-gift-inner {
            width: 100%;
          }

          @media (min-width: 1536px) {
            .hp-catalogue-gift {
              border-radius: 24px;
              padding: 12px 12px 16px;
            }

            .hp-catalogue-gift-inner {
              border-radius: 17px;
              padding: 9px;
            }
          }

          @media (max-width: 1279px) {
            .hp-filter-inner {
              padding: 20px 17px 18px;
            }

            .hp-filter-title {
              font-size: 31px;
            }

            .hp-filter-section-title {
              font-size: 19px;
            }

            .hp-filter-choice-label {
              font-size: 11px;
            }
          }

          @media (max-width: 1023px) {
            .hp-catalogue-gift {
              min-width: 0;
            }
          }

          @media (max-width: 767px) {
            .hp-catalogue-gift {
              border-radius: 22px;
            }

            .hp-catalogue-gift-inner {
              border-radius: 15px;
            }
          }

          @media (max-width: 639px) {
            .hp-filter-shell {
              border-radius: 22px;
            }

            .hp-filter-inner {
              padding: 18px 15px 16px;
            }

            .hp-filter-title {
              font-size: 30px;
            }

            .hp-filter-section {
              padding: 19px 0;
            }

            .hp-filter-section-title {
              font-size: 19px;
            }

            .hp-filter-choice {
              min-height: 42px;
              padding: 8px 8px;
            }

            .hp-filter-choice-label {
              font-size: 12px;
            }

            .hp-filter-search {
              height: 46px;
              font-size: 12px;
            }

            .hp-filter-price-box {
              height: 44px;
            }

            .hp-filter-featured-title {
              font-size: 12px;
            }

            .hp-filter-featured-note {
              font-size: 9px;
            }

            .hp-filter-apply {
              height: 48px;
            }
          }

          @media (max-width: 380px) {
            .hp-filter-inner {
              padding-left: 13px;
              padding-right: 13px;
            }

            .hp-filter-title {
              font-size: 28px;
            }

            .hp-filter-choice-label {
              font-size: 11.5px;
            }

            .hp-catalogue-gift {
              padding: 9px 9px 13px;
            }
          }


          /* GIFT CARD V8: cards 20% shorter, image 70% / information 30%.
             Grid rows are calculated from a single card height so the
             ratio stays exact on mobile, laptops and wide desktops.
             Scoped to Gifts: other ProductCard usages stay unchanged. */
          .hp-catalogue-gift {
            display: flex;
            flex-direction: column;
            min-width: 0;
            padding: 9px 9px 11px;
            border-radius: 19px;
            box-shadow: 0 13px 30px rgba(38,28,16,.085),
                        0 4px 12px rgba(38,28,16,.045),
                        inset 0 1px 0 rgba(255,255,255,.62);
          }
          .hp-catalogue-gift::before { inset: 5px; border-radius: 15px; }
          .hp-catalogue-gift-inner {
            display: flex;
            flex: 1;
            flex-direction: column;
            min-width: 0;
            width: 100%;
            padding: 7px;
            border-radius: 14px;
          }
          .hp-catalogue-gift-inner > .hp-card-root {
            /* 7fr + 3fr = 70% photo / 30% content, no aspect-ratio clashes. */
            display: grid !important;
            grid-template-rows: minmax(0, 7fr) minmax(0, 3fr);
            gap: 0;
            width: 100%;
            height: clamp(280px, 19.2vw, 316px);
            min-width: 0;
            min-height: 0;
            flex: none;
            overflow: hidden;
          }
          .hp-catalogue-gift-inner .hp-card-media {
            position: relative;
            width: 100%;
            height: 100%;
            min-width: 0;
            min-height: 0;
            aspect-ratio: auto !important;
            overflow: hidden;
            background: #fffdfa;
          }
          .hp-catalogue-gift-inner .hp-card-media > img {
            display: block;
            width: 100%;
            height: 100%;
            max-height: none !important;
            object-fit: contain !important;
            object-position: center;
          }
          .hp-catalogue-gift-inner .hp-card-content {
            display: flex;
            flex-direction: column;
            flex: none !important;
            min-width: 0;
            min-height: 0 !important;
            height: 100%;
            overflow: hidden;
            padding: 5px 7px 2px !important;
          }
          .hp-catalogue-gift-inner .hp-card-content > div:first-child {
            min-height: 0 !important;
            flex: none;
          }
          .hp-catalogue-gift-inner .hp-card-category {
            font-size: 9px !important;
            line-height: 1.25 !important;
            letter-spacing: .09em;
          }
          .hp-catalogue-gift-inner .hp-card-title {
            display: -webkit-box !important;
            -webkit-box-orient: vertical !important;
            -webkit-line-clamp: 2 !important;
            line-clamp: 2 !important;
            white-space: normal !important;
            overflow: hidden !important;
            overflow-wrap: anywhere;
            height: auto !important;
            min-height: 0 !important;
            max-height: none;
            margin: 3px 0 1px !important;
            font-family: 'Manrope', Arial, sans-serif !important;
            font-size: clamp(15px, 1.1vw, 17px) !important;
            font-weight: 650 !important;
            line-height: 1.23 !important;
            letter-spacing: -.023em !important;
          }
          /* All descriptions remain available on the product details page.
             The 30% card footer shows essentials only. */
          .hp-catalogue-gift-inner .hp-card-description {
            display: none !important;
          }
          .hp-catalogue-gift-inner .hp-card-price-block {
            flex-shrink: 0;
            margin-top: auto !important;
            min-width: 0;
            padding-top: 4px !important;
          }
          .hp-catalogue-gift-inner .hp-card-price {
            font-size: 15px !important;
            font-weight: 750 !important;
            line-height: 1.16 !important;
            letter-spacing: -.024em;
          }
          /* Loading cards occupy the same space as the finished cards. */
          .hp-catalogue-skeleton > div {
            display: grid;
            grid-template-rows: minmax(0, 7fr) minmax(0, 3fr);
            gap: 0;
            height: clamp(280px, 19.2vw, 316px);
            min-height: 0;
          }
          .hp-catalogue-skeleton > div > div:first-child {
            width: 100%; height: 100%; aspect-ratio: auto;
          }
          .hp-catalogue-skeleton > div > div:nth-child(2) {
            min-height: 0;
            padding-top: 9px;
            padding-bottom: 6px;
            overflow: hidden;
          }

          /* The real ProductCard cover stays mounted and visible underneath.
             The preview is inside the exact media box, not a second cover-sized
             overlay with independent dimensions or an opaque loading surface. */
          .hp-catalogue-gift-inner .hp-card-media > img {
            transform: none !important;
            backface-visibility: hidden;
          }
          .hp-catalogue-gift-inner .hp-hover-gallery {
            position: absolute;
            z-index: 1;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
            background: transparent;
            isolation: isolate;
            opacity: 0;
            transition: opacity .18s ease-out;
          }
          .hp-catalogue-gift-inner .hp-hover-gallery.is-active { opacity: 1; }
          .hp-catalogue-gift-inner .hp-hover-gallery-photo {
            position: absolute;
            inset: 0;
            display: block;
            width: 100%;
            height: 100%;
            object-fit: contain;
            object-position: center;
            background: #fffdfa;
            transform: translate3d(0,0,0);
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
          /* Preserve the link's normal tap-to-open behavior. Suppress the
             browser's touch highlight and synthetic hover motion only here. */
          .hp-catalogue-gift-inner .hp-card-root {
            -webkit-tap-highlight-color: transparent;
          }
          @media (hover: none), (pointer: coarse) {
            .hp-catalogue-gift:hover,
            .hp-catalogue-gift:hover .hp-catalogue-gift-inner {
              transform: none;
            }
            .hp-catalogue-gift:hover .hp-catalogue-bow { transform: none; }
            .hp-catalogue-gift .hp-catalogue-sheen,
            .hp-catalogue-gift-inner .hp-hover-gallery { display: none; }
          }
          @media (max-width: 639px) and (hover: none), (max-width: 639px) and (pointer: coarse) {
            .hp-catalogue-gift:hover .hp-catalogue-bow { transform: scale(.58); }
          }
          @media (prefers-reduced-motion: reduce) {
            .hp-catalogue-gift-inner .hp-hover-gallery { display: none; }
          }

          /* Preserve the compact sidebar typography from the approved design. */
          .hp-filter-inner { padding: 11px 15px 14px; }
          .hp-filter-section { padding: 14px 0; }
          .hp-filter-inner > .hp-filter-section:first-child { padding-top: 7px; }
          .hp-filter-section-head { margin-bottom: 10px; }
          .hp-filter-section-title {
            font-family: 'Manrope', Arial, sans-serif;
            font-size: 17px;
            font-weight: 700;
            line-height: 1.25;
          }
          .hp-filter-search { height: 40px; font-size: 12px; border-radius: 11px; }
          .hp-filter-choice { min-height: 33px; padding: 5px 8px; gap: 9px; }
          .hp-filter-choice-label { font-size: 11.5px; line-height: 1.3; }
          .hp-filter-price-box { height: 40px; border-radius: 10px; }
          .hp-filter-price-track { margin-top: 12px; }
          .hp-filter-featured { padding: 8px 9px; }
          .hp-filter-apply-wrap { padding-top: 12px; }
          .hp-filter-apply { height: 43px; border-radius: 11px; }

          @media (max-width: 767px) {
            .hp-catalogue-gift-inner .hp-card-title {
              font-size: 15px !important;
            }
          }
          @media (max-width: 639px) {
            /* Keep two columns. A tall portrait image needs contain, not cover. */
            .hp-catalogue-gift {
              padding: 5px 5px 7px;
              border-radius: 14px;
              box-shadow: 0 10px 22px rgba(38,28,16,.075),
                          0 3px 9px rgba(38,28,16,.045);
            }
            .hp-catalogue-gift::before { inset: 4px; border-radius: 10px; }
            .hp-catalogue-gift-inner {
              padding: 4px;
              border-radius: 10px;
              backdrop-filter: none;
              -webkit-backdrop-filter: none;
            }
            .hp-catalogue-gift-inner > .hp-card-root,
            .hp-catalogue-skeleton > div {
              height: clamp(262.4px, 75.2vw, 288px);
            }
            .hp-catalogue-gift-inner .hp-card-content {
              padding: 4px 3px 1px !important;
            }
            .hp-catalogue-gift-inner .hp-card-category {
              font-size: 8px !important;
              line-height: 1.18 !important;
            }
            .hp-catalogue-gift-inner .hp-card-title {
              -webkit-line-clamp: 2 !important;
              line-clamp: 2 !important;
              margin: 2px 0 1px !important;
              font-size: 13.5px !important;
              line-height: 1.17 !important;
              letter-spacing: -.015em !important;
            }
            .hp-catalogue-gift-inner .hp-card-price-block {
              padding-top: 3px !important;
            }
            .hp-catalogue-gift-inner .hp-card-price {
              font-size: 13px !important;
              line-height: 1.17 !important;
            }
            /* Existing bow and wrapping trim, scaled for two mobile columns. */
            .hp-catalogue-bow {
              top: 4px; left: 4px;
              transform: scale(.58);
              transform-origin: top left;
            }
            .hp-catalogue-gift:hover { transform: none; }
            .hp-catalogue-gift:hover .hp-catalogue-gift-inner { transform: none; }
            .hp-catalogue-gift:hover .hp-catalogue-bow { transform: scale(.58); }
            .hp-catalogue-sheen { display: none; }
            .hp-catalogue-corner { width: 16px; height: 16px; opacity: .58; }
            .hp-catalogue-corner::before { width: 14px; }
            .hp-catalogue-corner::after { height: 14px; }
            .hp-catalogue-corner-tr { top: 5px; right: 5px; }
            .hp-catalogue-corner-bl { bottom: 5px; left: 5px; }
            .hp-catalogue-corner-br { bottom: 5px; right: 5px; }
            .hp-filter-inner { padding: 13px 12px 14px; }
            .hp-filter-section { padding: 13px 0; }
            .hp-filter-section-title { font-size: 16px; }
            .hp-filter-choice-label { font-size: 12px; }
            .hp-filter-search { height: 42px; }
          }
          @media (max-width: 380px) {
            .hp-catalogue-gift-inner .hp-card-title {
              font-size: 12.5px !important;
              line-height: 1.15 !important;
            }
            .hp-catalogue-gift-inner .hp-card-price {
              font-size: 12.5px !important;
            }
          }

        `}
      </style>

      <section className="w-full px-3 pb-6 pt-[92px] sm:px-4 sm:pb-8 sm:pt-[104px] md:px-5 lg:px-6 lg:pb-10 lg:pt-[112px] xl:px-7 2xl:px-8">
        {/* MOBILE FILTER */}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 lg:hidden">
          <button
            type="button"
            onClick={() =>
              setMobileFiltersOpen(
                true
              )
            }
            className="flex h-[44px] items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#FFF9F0] px-4 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#171717] shadow-[0_8px_22px_rgba(31,22,12,.06)]"
          >
            <FilterIcon />

            Filters
          </button>

          <SortSelect
            value={
              appliedFilters.sort
            }
            onChange={
              changeSort
            }
          />
        </div>

        <div className="grid min-w-0 gap-0 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[255px_minmax(0,1fr)] 2xl:grid-cols-[270px_minmax(0,1fr)]">
          {/* SIDEBAR */}

          <aside className="hidden min-w-0 pr-3 lg:block xl:pr-4 2xl:pr-5">
            <div className="sticky top-[105px] max-h-[calc(100vh-125px)] overflow-y-auto pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <FilterPanel occasions={occasions}
                filters={
                  filters
                }
                setFilters={
                  setFilters
                }
                categories={
                  categories
                }
                collections={
                  collections
                }
                onApply={
                  applyFilters
                }

                onInstantChange={changeInstantFilter}
                filterError={filterError}
                groupName="desktop-gifts"

                onClear={
                  clearFilters
                }
              />
            </div>
          </aside>

          {/* PRODUCT AREA */}

          <div className="min-w-0 lg:pl-4 xl:pl-5 2xl:pl-6">
            {/* Keep catalogue orientation accessible without an oversized decorative heading.
                On mobile, filter and sort controls already appear above the product grid. */}
            <h1 className="sr-only">{catalogueMeta.title}</h1>
            <div className="hidden min-h-[43px] items-center justify-between gap-4 border-b border-black/[0.08] pb-2.5 lg:flex">
              <p className="min-w-0 truncate text-[15px] font-semibold tracking-[-0.015em] text-[#3B342E]">
                {appliedFilters.category || appliedFilters.collection || appliedFilters.search || appliedFilters.featured
                  ? catalogueMeta.title
                  : "Hampers"}
              </p>
              <SortSelect value={appliedFilters.sort} onChange={changeSort} />
            </div>

            <ActiveFilters occasions={occasions}
              filters={
                appliedFilters
              }
              categories={
                categories
              }
              collections={
                collections
              }
              onClear={
                clearFilters
              }
            />

            {catalogueError && !loading ? (
              <div role="alert" className="mt-5 rounded-xl border border-[#D4AF37]/30 bg-white px-5 py-7 text-center">
                <p className="text-sm font-semibold text-[#171717]">{catalogueError}</p>
                <button type="button" onClick={() => setRetryToken((n) => n + 1)}
                  className="mt-3 rounded-lg bg-[#171717] px-4 py-2 text-xs font-bold text-white">Retry</button>
              </div>
            ) : loading ? (
              <div className="mt-4 grid grid-cols-2 items-stretch gap-x-2.5 gap-y-4 sm:gap-x-3 md:grid-cols-3 md:gap-x-3 lg:grid-cols-3 lg:gap-x-3.5 xl:grid-cols-4 xl:gap-x-4 2xl:grid-cols-5 2xl:gap-x-4">
                {[
                  1,
                  2,
                  3,
                  4,
                  5,
                  6,
                ].map(
                  (item) => (
                    <ProductSkeleton
                      key={item}
                    />
                  )
                )}
              </div>
            ) : products.length ===
              0 ? (
              <div className="flex min-h-[420px] items-center justify-center border-b border-black/[0.08]">
                <div className="max-w-md text-center">
                  <p
                    style={{
                      fontFamily:
                        DISPLAY_FONT,
                    }}
                    className="text-[32px] font-semibold"
                  >
                    No hampers found
                  </p>

                  <p className="mt-3 text-[12px] leading-6 text-black/40">
                    We couldn't find products matching this collection or filter combination.
                  </p>

                  <button
                    type="button"
                    onClick={
                      clearFilters
                    }
                    className="mt-5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#F47822] hover:text-[#171717]"
                  >
                    Clear Filters →
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 items-stretch gap-x-2.5 gap-y-4 sm:gap-x-3 md:grid-cols-3 md:gap-x-3 lg:grid-cols-3 lg:gap-x-3.5 xl:grid-cols-4 xl:gap-x-4 2xl:grid-cols-5 2xl:gap-x-4">
                  {products.map(
                    (product, index) => {
                      const reviewSummary =
                        reviewMap[
                          product._id
                        ];

                      const totalReviews =
                        Number(
                          reviewSummary
                            ?.totalReviews ||
                            0
                        );

                      const averageRating =
                        Number(
                          reviewSummary
                            ?.averageRating ||
                            0
                        );

                      const wrapVariant =
                        index % 5;

                      return (
                        <HoverGiftCard
                          key={product._id}
                          product={product}
                          wrapVariant={wrapVariant}
                          mobileCatalogue={mobileCatalogue}
                          averageRating={averageRating}
                          totalReviews={totalReviews}
                          reviewSummary={reviewSummary}
                        />
                      );
                    }
                  )}
                </div>

                {pagination && (
                  <div className="mt-7 border-t border-black/[0.07] pt-4 pb-1">
                    <Pagination
                      pagination={
                        pagination
                      }
                      onPageChange={
                        changePage
                      }
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* MOBILE DRAWER */}

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[300] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() =>
              setMobileFiltersOpen(
                false
              )
            }
            className="absolute inset-0 bg-black/45"
          />

          <div className="absolute inset-y-0 left-0 w-[94%] max-w-[410px] overflow-y-auto bg-[#F7F0E5] px-3 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(14px,env(safe-area-inset-top))] shadow-[24px_0_70px_rgba(0,0,0,.22)] sm:px-4">
            <div className="mb-3 flex items-center justify-between border-b border-black/[0.08] pb-4">
              <h2
                style={{
                  fontFamily:
                    DISPLAY_FONT,
                }}
                className="text-[32px] font-semibold tracking-[-0.02em]"
              >
                Filters
              </h2>

              <button
                type="button"
                onClick={() =>
                  setMobileFiltersOpen(
                    false
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white"
              >
                <CloseIcon />
              </button>
            </div>

            <FilterPanel occasions={occasions}
              filters={
                filters
              }
              setFilters={
                setFilters
              }
              categories={
                categories
              }
              collections={
                collections
              }
              onApply={
                applyFilters
              }

              onInstantChange={changeInstantFilter}
              filterError={filterError}
              groupName="mobile-gifts"

              onClear={
                clearFilters
              }
            />
          </div>
        </div>
      )}
    </main>
  );
};

// Extract real catalogue and SKU photos. Some older imported hampers have
// only a cover on /catalog/products; their SKU gallery lives on the public PDP.
const getHoverPhotoUrls = (...sources) => {
  const seen = new Set();
  const urls = [];
  const visit = (source) => {
    if (Array.isArray(source)) {
      source.forEach(visit);
      return;
    }
    const url = typeof source === "string"
      ? source
      : source?.url || source?.secure_url || source?.src || source?.location || "";
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
    const cleanUrl = url.trim();
    if (seen.has(cleanUrl)) return;
    seen.add(cleanUrl);
    urls.push(cleanUrl);
  };
  sources.forEach(visit);
  return urls.slice(0, 10);
};

// One detail fetch per product, shared between repeated hover sessions. Only
// requested when the listing is missing alternatives or all alternatives fail.
const hoverDetailRequests = new Map();
const getHoverDetailPhotos = (slug) => {
  if (!hoverDetailRequests.has(slug)) {
    if (hoverDetailRequests.size > 120) hoverDetailRequests.clear();
    const request = api.get(`/catalog/products/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        const detail = data?.product || {};
        return getHoverPhotoUrls(
          detail.images,
          (Array.isArray(detail.skus) ? detail.skus : []).map((sku) => sku.images)
        );
      })
      .catch(() => {
        // A temporary network error must not permanently disable future hovers.
        hoverDetailRequests.delete(slug);
        return [];
      });
    hoverDetailRequests.set(slug, request);
  }
  return hoverDetailRequests.get(slug);
};

// Load and decode the SAME image element that will be displayed. Keeping
// that element mounted through the whole fade avoids src/key replacement flashes.
const loadHoverImage = (url, signal) => new Promise((resolve, reject) => {
  const image = new window.Image();
  image.className = "hp-hover-gallery-photo";
  image.alt = "";
  image.draggable = false;
  image.decoding = "async";
  image.style.opacity = "0";
  let settled = false;
  let decoding = false;
  let timeout;
  const finish = (error) => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
    image.onload = null;
    image.onerror = null;
    if (error) {
      image.removeAttribute("src");
      reject(error);
    } else resolve(image);
  };
  const abort = () => finish(new Error("Preview cancelled"));
  const ready = async () => {
    if (settled || decoding) return;
    decoding = true;
    try {
      if (typeof image.decode === "function") await image.decode();
      if (!image.naturalWidth) throw new Error("Invalid preview image");
      finish();
    } catch (error) { finish(error); }
  };
  if (signal.aborted) { abort(); return; }
  signal.addEventListener("abort", abort, { once: true });
  timeout = window.setTimeout(() => finish(new Error("Preview image timed out")), 8000);
  image.onload = ready;
  image.onerror = () => finish(new Error("Preview image failed"));
  image.src = url;
  if (image.complete && image.naturalWidth) void ready();
});

const getPreviewImage = async (url, media, signal) => {
  const requiredWidth = Math.max(320, (media.clientWidth || 320) * Math.min(window.devicePixelRatio || 1, 3));
  const width = [320, 480, 640, 960, 1280].find((size) => size >= requiredWidth) || 1280;
  const variant = catalogImageUrl(url, width);
  try {
    return await loadHoverImage(variant, signal);
  } catch (error) {
    if (signal.aborted || variant === url) throw error;
    return loadHoverImage(url, signal);
  }
};

// One controller per card. At most two decoded image elements are on screen;
// the original ProductCard cover is never recreated, hidden or fetched here.
const createHoverGallery = (host, media, mainPhotos, slug) => {
  const abortController = new AbortController();
  const failed = new Set();
  let photos = mainPhotos;
  let attemptedDetail = false;
  let active = false;
  let disposed = false;
  let running = false;
  let current = null;
  let currentUrl = "";
  let nextAt = 0;
  let hideTimer = null;
  let sleepTimer = null;
  let wakeSleep = null;
  let animation = null;

  const wake = () => {
    if (sleepTimer !== null) window.clearTimeout(sleepTimer);
    sleepTimer = null;
    const resolve = wakeSleep;
    wakeSleep = null;
    resolve?.();
  };
  const sleep = (ms) => new Promise((resolve) => {
    if (ms <= 0 || !active || disposed) { resolve(); return; }
    wakeSleep = resolve;
    sleepTimer = window.setTimeout(wake, ms);
  });
  const clearHidden = () => {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!active && !running && !disposed) {
        host.replaceChildren();
        current = null;
        currentUrl = "";
        nextAt = 0;
      }
    }, 200);
  };
  const fade = async (image, from, to) => {
    image.style.opacity = String(from);
    if (typeof image.animate !== "function") {
      image.style.opacity = String(to);
      return;
    }
    const effect = image.animate([{ opacity: from }, { opacity: to }], {
      duration: 360, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards",
    });
    animation = effect;
    try { await effect.finished; } catch { return; }
    if (!disposed) image.style.opacity = String(to);
    effect.cancel();
    if (animation === effect) animation = null;
  };

  const loop = async () => {
    if (running || disposed || !active) return;
    running = true;
    try {
      while (active && !disposed) {
        let alternates = photos.slice(1).filter((url) => !failed.has(url));
        if (!alternates.length && slug && !attemptedDetail) {
          attemptedDetail = true;
          const detail = await getHoverDetailPhotos(slug);
          if (disposed) break;
          photos = getHoverPhotoUrls(mainPhotos, detail);
          alternates = photos.slice(1).filter((url) => !failed.has(url));
        }
        if (!active || disposed) break;
        if (!alternates.length && !current) break;
        const slides = ["", ...alternates]; // empty string = original cover
        const index = slides.indexOf(currentUrl);
        const nextUrl = slides[(Math.max(0, index) + 1) % slides.length];
        let incoming = null;
        if (nextUrl) {
          try {
            // Download during the dwell time, not after it. No gallery-wide
            // preloads: only the card the visitor actually interacts with.
            incoming = await getPreviewImage(nextUrl, media, abortController.signal);
          } catch {
            if (disposed) break;
            failed.add(nextUrl);
            continue;
          }
        }
        if (!active || disposed) break;
        await sleep(Math.max(0, nextAt - performance.now()));
        if (!active || disposed) break;
        if (incoming) {
          // The outgoing image remains completely opaque until this fade ends.
          if (current) current.style.zIndex = "1";
          incoming.style.zIndex = "2";
          host.appendChild(incoming);
          await fade(incoming, 0, 1);
          if (disposed) break;
          current?.remove();
          current = incoming;
          currentUrl = nextUrl;
          current.style.zIndex = "1";
        } else if (current) {
          // Return to the already rendered responsive cover; no duplicate load.
          await fade(current, 1, 0);
          if (disposed) break;
          current.remove();
          current = null;
          currentUrl = "";
        }
        nextAt = performance.now() + 780;
      }
    } finally {
      running = false;
      if (!active && !disposed) clearHidden();
    }
  };
  return {
    start() {
      if (disposed || active) return;
      window.clearTimeout(hideTimer);
      active = true;
      host.classList.add("is-active");
      void loop();
    },
    stop() {
      active = false;
      host.classList.remove("is-active");
      wake();
      clearHidden();
    },
    dispose() {
      disposed = true;
      active = false;
      abortController.abort();
      animation?.cancel();
      window.clearTimeout(hideTimer);
      wake();
      host.replaceChildren();
      host.classList.remove("is-active");
    },
  };
};

const HoverGiftCard = ({
  product,
  wrapVariant,
  mobileCatalogue,
  averageRating,
  totalReviews,
  reviewSummary,
}) => {
  const mainPhotos = useMemo(
    () => getHoverPhotoUrls(product.images, (product.skus || []).map((sku) => sku.images)),
    [product.images, product.skus]
  );
  const cardRef = useRef(null);
  const galleryHostRef = useRef(null);
  const controllerRef = useRef(null);
  const hoverRef = useRef(false);
  const leaveTimerRef = useRef(null);
  const holdUntilRef = useRef(0);
  const [mediaTarget, setMediaTarget] = useState(null);

  useLayoutEffect(() => {
    setMediaTarget(cardRef.current?.querySelector(".hp-card-media") || null);
  }, []);

  useEffect(() => {
    if (!mediaTarget || !galleryHostRef.current) return undefined;
    const controller = createHoverGallery(galleryHostRef.current, mediaTarget, mainPhotos, product.slug);
    controllerRef.current = controller;
    if (hoverRef.current) controller.start();
    return () => {
      controller.dispose();
      if (controllerRef.current === controller) controllerRef.current = null;
    };
  }, [mediaTarget, mainPhotos, product.slug]);

  useEffect(() => () => window.clearTimeout(leaveTimerRef.current), []);

  const startPreview = (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearTimeout(leaveTimerRef.current);
    hoverRef.current = true;
    controllerRef.current?.start();
  };

  const stopPreview = () => {
    hoverRef.current = false;
    window.clearTimeout(leaveTimerRef.current);
    // The global ribbon overlay can cause a pointerleave immediately on click.
    // Keep the photo in place until its closing panels cover the outgoing page.
    const hold = holdUntilRef.current - performance.now();
    if (hold > 0) {
      leaveTimerRef.current = window.setTimeout(() => {
        if (!hoverRef.current) controllerRef.current?.stop();
      }, hold);
    } else controllerRef.current?.stop();
  };

  const holdPreviewForNavigation = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest?.("a.hp-card-root") && hoverRef.current) {
      holdUntilRef.current = performance.now() + 450;
    }
  };

  return (
    <div
      className={`hp-catalogue-gift hp-catalogue-gift--${wrapVariant}`}
      ref={cardRef}
      onPointerEnter={startPreview}
      onPointerLeave={stopPreview}
      onClickCapture={holdPreviewForNavigation}
    >
      <span className="hp-catalogue-bow" aria-hidden="true">
        <span className="hp-catalogue-bow-loop hp-catalogue-bow-loop-left" />
        <span className="hp-catalogue-bow-loop hp-catalogue-bow-loop-right" />
        <span className="hp-catalogue-bow-knot" />
      </span>
      <span className="hp-catalogue-corner hp-catalogue-corner-tr" aria-hidden="true" />
      <span className="hp-catalogue-corner hp-catalogue-corner-bl" aria-hidden="true" />
      <span className="hp-catalogue-corner hp-catalogue-corner-br" aria-hidden="true" />
      <span className="hp-catalogue-sheen" aria-hidden="true" />

      <div className="hp-catalogue-gift-inner">
        <ProductCard
          product={{
            ...product,
            shortDescription: mobileCatalogue ? "" : product.shortDescription,
            description: mobileCatalogue ? "" : product.description,
            averageRating,
            totalReviews,
            reviewSummary: reviewSummary || null,
          }}
        />

        {mediaTarget && createPortal(
          <div ref={galleryHostRef} className="hp-hover-gallery" aria-hidden="true" />,
          mediaTarget
        )}
      </div>
    </div>
  );
};

// =========================================================
// FILTER PANEL
// =========================================================

const FilterPanel = ({
  occasions,
  filters,
  setFilters,
  categories,
  collections,
  onApply,
  onInstantChange,
  filterError,
  groupName,
  onClear,
}) => (
  <form className="hp-filter-shell" onSubmit={(event) => { event.preventDefault(); onApply(); }}>
    <div className="hp-filter-inner">
      <div className="hp-filter-section">
        <input
          type="search"
          value={filters.search}
          onChange={(event) =>
            setFilters(
              (current) => ({
                ...current,
                search:
                  event.target.value,
              })
            )
          }
          placeholder="Search hampers..."
          className="hp-filter-search"
          aria-label="Search hampers"
        />
      </div>

      <FilterSection title="Occasions">
        <FilterChoice name={`${groupName}-occasion`} label="All occasions" checked={!filters.occasion} onChange={()=>onInstantChange("occasion", "")} />
        {occasions.map(o=><FilterChoice key={o.slug} name={`${groupName}-occasion`} label={o.name} checked={filters.occasion===o.slug} onChange={()=>onInstantChange("occasion",o.slug)} />)}
      </FilterSection>
      <FilterSection title="Categories">
        <FilterChoice
          name={`${groupName}-category`}
          label="All Hampers"
          checked={!filters.category}
          onChange={() => onInstantChange("category", "")}
        />

        {categories.map((category) => (
          <FilterChoice
            key={category._id}
            name={`${groupName}-category`}
            label={category.name}
            checked={matchesTaxonomy(category, filters.category)}
            onChange={() => onInstantChange("category", taxonomyValue(category))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <p className="hp-filter-price-label">
              Min
            </p>

            <div className="hp-filter-price-box">
              <span className="hp-filter-price-currency">
                ₹
              </span>

              <input
                type="number"
                min="0"
                value={
                  filters.minPrice
                }
                onChange={(event) =>
                  setFilters(
                    (current) => ({
                      ...current,
                      minPrice:
                        event.target.value,
                    })
                  )
                }
                placeholder="0"
                className="hp-filter-price-input"
              />
            </div>
          </div>

          <div>
            <p className="hp-filter-price-label">
              Max
            </p>

            <div className="hp-filter-price-box">
              <span className="hp-filter-price-currency">
                ₹
              </span>

              <input
                type="number"
                min="0"
                value={
                  filters.maxPrice
                }
                onChange={(event) =>
                  setFilters(
                    (current) => ({
                      ...current,
                      maxPrice:
                        event.target.value,
                    })
                  )
                }
                placeholder="10,000"
                className="hp-filter-price-input"
              />
            </div>
          </div>
        </div>

        <div
          className="hp-filter-price-track"
          aria-hidden="true"
        />
      </FilterSection>

      {collections.length > 0 && (
        <FilterSection title="Collections">
          <FilterChoice
            name={`${groupName}-collection`}
            label="All Collections"
            checked={!filters.collection}
            onChange={() => onInstantChange("collection", "")}
          />

          {collections.map((collection) => (
            <FilterChoice
              key={collection._id}
              name={`${groupName}-collection`}
              label={collection.name}
              checked={matchesTaxonomy(collection, filters.collection)}
              onChange={() => onInstantChange("collection", taxonomyValue(collection))}
            />
          ))}
        </FilterSection>
      )}

      <FilterSection title="Featured">
        <label className="hp-filter-featured">
          <span className="hp-filter-featured-copy">
            <span className="hp-filter-featured-title">
              Featured Hampers
            </span>

            <span className="hp-filter-featured-note">
              Show our curated highlights first.
            </span>
          </span>

          <input
            type="checkbox"
            checked={filters.featured}
            onChange={(event) => onInstantChange("featured", event.target.checked)}
            className="hp-filter-toggle-input"
          />

          <span
            className="hp-filter-toggle"
            aria-hidden="true"
          />
        </label>
      </FilterSection>

      <div className="hp-filter-apply-wrap">
        {filterError && <p role="alert" className="mb-2 text-xs font-semibold text-[#A44025]">{filterError}</p>}
        <button
          type="submit"
          className="hp-filter-apply"
        >
          Apply Filters

          <span className="hp-filter-apply-arrow">
            →
          </span>
        </button>
        <button
          type="button"
          onClick={onClear}
          className="hp-filter-clear mx-auto mt-3 flex min-h-8 items-center justify-center"
        >
          Clear filters <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  </form>
);

// =========================================================
// FILTER SECTION
// =========================================================

const FilterSection = ({
  title,
  children,
}) => (
  <div className="hp-filter-section">
    <div className="hp-filter-section-head flex items-center justify-between">
      <h3 className="hp-filter-section-title">
        {title}
      </h3>

      <span className="hp-filter-chevron">
        <ChevronUpIcon />
      </span>
    </div>

    <div className="space-y-1">
      {children}
    </div>
  </div>
);

// =========================================================
// FILTER CHOICE
// =========================================================

const FilterChoice = ({
  name,
  label,
  checked,
  onChange,
}) => (
  <label className="hp-filter-choice">
    <input
      type="radio"
      name={name}
      checked={checked}
      onChange={onChange}
      className="hp-filter-choice-input"
    />

    <span
      className="hp-filter-radio"
      aria-hidden="true"
    />

    <span className="hp-filter-choice-label">
      {label}
    </span>
  </label>
);

// =========================================================
// SORT
// =========================================================

const SortSelect = ({
  value,
  onChange,
}) => (
  <div className="relative w-full sm:w-auto">
    <select
      value={value}
      onChange={(
        event
      ) =>
        onChange(
          event.target
            .value
        )
      }
      className="h-[40px] w-full min-w-0 appearance-none rounded-full border border-[#D4AF37]/25 bg-[#FFF9F0] pl-4 pr-10 text-[10px] font-bold text-black/65 outline-none shadow-[0_8px_22px_rgba(31,22,12,.05)] transition focus:border-[#F47822] sm:w-auto sm:min-w-[185px]"
    >
      <option value="">
        Sort By: Newest
      </option>

      <option value="featured">
        Featured
      </option>

      <option value="price-low">
        Price: Low to High
      </option>

      <option value="price-high">
        Price: High to Low
      </option>

      <option value="name">
        Name: A–Z
      </option>
    </select>

    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/35">
      <ChevronDownIcon />
    </span>
  </div>
);

// =========================================================
// ACTIVE FILTERS
// =========================================================

const ActiveFilters = ({
  occasions,
  filters,
  categories,
  collections,
  onClear,
}) => {
  const category =
    categories.find((item) => matchesTaxonomy(item, filters.category));

  const collection =
    collections.find((item) => matchesTaxonomy(item, filters.collection));

  const knownCategory =
    CATEGORY_META[
      filters.category
    ]?.title;

  const items = [
    occasions.find(o=>o.slug===filters.occasion)?.name || filters.occasion,
    filters.search &&
      `Search: ${filters.search}`,

    category?.name ||
      (
        filters.category
          ? knownCategory
          : ""
      ),

    collection?.name,

    filters.minPrice &&
      `From ₹${filters.minPrice}`,

    filters.maxPrice &&
      `Up to ₹${filters.maxPrice}`,

    filters.featured &&
      "Featured",
  ].filter(Boolean);

  if (!items.length) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.06] py-4">
      {items.map(
        (item) => (
          <span
            key={item}
            className="border border-black/[0.05] bg-white px-3 py-1.5 text-[9px] font-bold text-black/45"
          >
            {item}
          </span>
        )
      )}

      <button
        type="button"
        onClick={onClear}
        className="ml-1 text-[8px] font-extrabold uppercase tracking-[0.08em] text-[#F47822]"
      >
        Clear All
      </button>
    </div>
  );
};

// =========================================================
// SKELETON
// =========================================================

const ProductSkeleton = () => (
  <div className="hp-catalogue-skeleton relative overflow-hidden rounded-[26px] border border-[#D7BE8A]/35 bg-gradient-to-br from-[#FFF9EF] to-[#E9DCC7] p-3 shadow-[0_18px_42px_rgba(38,28,16,.08)]">
    <div className="relative z-10 overflow-hidden rounded-[18px] border border-white/70 bg-white/75 p-2">
      <div className="aspect-[16/10] animate-pulse rounded-[14px] bg-black/[0.07]" />

      <div className="space-y-2.5 px-2 pb-3 pt-4">
        <div className="h-3 w-3/4 animate-pulse rounded bg-black/[0.08]" />

        <div className="h-3 w-1/3 animate-pulse rounded bg-black/[0.05]" />

        <div className="h-9 w-full animate-pulse rounded bg-black/[0.05]" />
      </div>
    </div>
  </div>
);

// =========================================================
// ICONS
// =========================================================

const FilterIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
);


const ChevronDownIcon = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className="h-4 w-4"
  >
    <path d="m5 7 5 5 5-5" />
  </svg>
);

const ChevronUpIcon = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    className="h-3.5 w-3.5 text-black/30"
  >
    <path d="m5 12 5-5 5 5" />    
  </svg>
);

const CloseIcon = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    className="h-4 w-4"
  >
    <path d="m5 5 10 10M15 5 5 15" />
  </svg>
);

export default Gifts;
