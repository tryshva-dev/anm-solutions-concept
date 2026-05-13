import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { categories, products } from "./data/products.js";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const homeCategories = [
  {
    title: "Door essentials",
    text: "Doorknobs, tower bolts, magnetic catchers, and compact stopper fittings.",
    category: "Door Hardware",
  },
  {
    title: "Ventilation fittings",
    text: "Grills and airflow accessories for bathroom doors, cabinets, and utility spaces.",
    category: "Ventilation Grills",
  },
  {
    title: "Bathroom accessories",
    text: "Soap dishes, towel rings, hooks, shelf brackets, and everyday wall hardware.",
    category: "Bathroom Accessories",
  },
  {
    title: "Window and cabinet parts",
    text: "Latches, hinges, catches, and small fittings for repair and renovation jobs.",
    category: "Window Accessories",
  },
];

const reviews = [
  {
    name: "Rohit Interiors",
    role: "Residential contractor",
    text: "The small fittings are easy to select and explain to clients. Finish options, pack sizes, and install notes are right where we need them.",
  },
  {
    name: "Meera Build Mart",
    role: "Hardware retailer",
    text: "Door magnets, knobs, towel rings, and ventilation grills feel organized like a serious trade catalog, not a loose marketplace dump.",
  },
  {
    name: "Aster Homes",
    role: "Renovation studio",
    text: "The cart flow works well for project shopping. We can build a small order for multiple rooms and review it quickly.",
  },
];

function hardwareFallbackImage(name, category = "Hardware") {
  const title = String(name || "ANM Hardware").slice(0, 34);
  const type = String(category || "Accessory").slice(0, 24);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#f7f3ea"/>
          <stop offset="1" stop-color="#dbe7e3"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1100" fill="url(#bg)"/>
      <rect x="110" y="125" width="680" height="850" rx="40" fill="#fbfaf6" stroke="#d6cabc" stroke-width="4"/>
      <circle cx="450" cy="440" r="128" fill="#ad7a38"/>
      <circle cx="450" cy="440" r="74" fill="#fbfaf6"/>
      <rect x="315" y="605" width="270" height="72" rx="36" fill="#315f58"/>
      <rect x="365" y="718" width="170" height="26" rx="13" fill="#24201b" opacity=".88"/>
      <text x="450" y="830" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="800" fill="#13120f">${title}</text>
      <text x="450" y="888" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="4" fill="#315f58">${type.toUpperCase()}</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function ProductImage({ src, alt, product, className }) {
  const [imageSrc, setImageSrc] = useState(src || hardwareFallbackImage(alt));

  useEffect(() => {
    setImageSrc(src || hardwareFallbackImage(alt, product?.category));
  }, [alt, product?.category, src]);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setImageSrc(hardwareFallbackImage(alt, product?.category))}
    />
  );
}

function Reveal({ children, className = "", as = "section" }) {
  const reduceMotion = useReducedMotion();
  const Component = motion[as] || motion.section;

  return (
    <Component
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-90px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  );
}

function getRoute() {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  const [, route, id] = hash.split("/");
  return { name: route || "home", id };
}

function navigate(path) {
  window.location.hash = path;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function App() {
  const [route, setRoute] = useState(getRoute);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("anm-cart")) || [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState("");

  useEffect(() => {
    const syncRoute = () => setRoute(getRoute());
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  useEffect(() => {
    localStorage.setItem("anm-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  function addToCart(id, quantity = 1) {
    setCart((current) => {
      const existing = current.find((item) => item.id === id);
      if (existing) {
        return current.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...current, { id, quantity }];
    });
    setToast("Added to cart");
  }

  function updateQuantity(id, quantity) {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.id !== id));
      return;
    }
    setCart((current) =>
      current.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }

  function clearCart() {
    setCart([]);
  }

  const page =
    route.name === "shop" ? (
      <ListingPage cart={cart} addToCart={addToCart} />
    ) : route.name === "product" ? (
      <ProductPage id={route.id} addToCart={addToCart} />
    ) : route.name === "cart" ? (
      <CartPage
        cart={cart}
        subtotal={subtotal}
        updateQuantity={updateQuantity}
        clearCart={clearCart}
      />
    ) : route.name === "checkout" ? (
      <CheckoutPage cart={cart} subtotal={subtotal} clearCart={clearCart} />
    ) : (
      <HomePage addToCart={addToCart} />
    );

  return (
    <div className="steel-site min-h-screen text-ink">
      <Header cartCount={cartCount} route={route.name} />
      {page}
      <Footer />
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lift">
          <Check size={18} /> {toast}
        </div>
      )}
    </div>
  );
}

function Header({ cartCount, route }) {
  const navItems = [
    ["Home", "/"],
    ["Products", "/shop"],
    ["Cart", "/cart"],
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-linen/95">
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <button
          className="focus-ring flex items-center gap-3 rounded-full text-left"
          onClick={() => navigate("/")}
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-sm font-black text-white">
            AN
          </span>
          <span>
            <span className="block text-sm font-black uppercase tracking-[0.16em]">
              ANM
            </span>
            <span className="block text-xs font-semibold text-carbon/60">
              Solutions Store
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white/70 p-1 sm:flex">
          {navItems.map(([label, path]) => {
            const active =
              (route === "home" && path === "/") ||
              (route === "shop" && path === "/shop") ||
              (route === "cart" && path === "/cart");
            return (
              <button
                key={path}
                className={`focus-ring rounded-full px-4 py-2 text-sm font-bold transition ${
                  active ? "bg-ink text-white" : "text-carbon/70 hover:bg-ink/5"
                }`}
                onClick={() => navigate(path)}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <button
          className="focus-ring relative inline-flex h-11 items-center gap-2 rounded-full bg-spruce px-4 text-sm font-black text-white shadow-soft transition hover:bg-ink"
          onClick={() => navigate("/cart")}
        >
          <ShoppingBag size={18} />
          <span className="hidden sm:inline">Cart</span>
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-xs text-spruce">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}

function HomePage({ addToCart }) {
  const featured = products.slice(0, 4);

  return (
    <main>
      <section className="metal-hero-bg relative overflow-hidden py-10 sm:py-14 lg:py-16">
        <div className="page-shell relative z-10 grid min-h-[calc(100vh-8rem)] items-center gap-5 lg:grid-cols-[0.92fr_1.18fr]">
          <motion.div
            className="relative order-1 min-h-[360px] overflow-hidden rounded-lg border border-white/70 shadow-lift sm:min-h-[500px] lg:order-2 lg:min-h-[620px]"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=85"
              alt="Bright modern interior with refined door and bathroom hardware details"
              className="h-full w-full object-cover object-center"
              animate={{ scale: [1, 1.035, 1] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute right-5 top-5 rounded-full border border-ink/10 bg-ink px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white shadow-lift"
              animate={{ y: [0, 8, 0], opacity: [0.82, 1, 0.82] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            >
              Contractor-ready
            </motion.div>
            <div className="absolute bottom-0 left-0 right-0 border-t border-white/70 bg-white/90 px-6 py-5 shadow-lift sm:px-8 lg:left-20">
              <p className="text-base font-black uppercase tracking-[0.22em] text-spruce sm:text-lg">
                Door | Bath | Ventilation
              </p>
              <p className="mt-2 font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
                Small fittings, premium finish.
              </p>
            </div>
          </motion.div>
          <motion.div
            className="relative z-10 order-2 rounded-lg border border-brass/20 bg-linen/95 p-6 text-ink shadow-lift sm:p-8 lg:order-1 lg:mr-[-72px] lg:p-10"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 inline-flex items-center gap-2 border-b border-brass/35 pb-2 text-sm font-semibold uppercase tracking-[0.2em] text-spruce">
              <Sparkles size={15} /> Premium hardware concept
            </div>
            <h1 className="max-w-2xl font-serif text-5xl font-medium leading-[0.98] sm:text-6xl lg:text-7xl">
              ANM Solutions
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium leading-8 text-carbon/74">
              A polished ecommerce presence for small hardware accessories:
              doorknobs, ventilation grills, bathroom accessories, door
              magnets, cabinet fittings, and project-ready essentials.
            </p>
            <div className="mt-7 grid gap-3 border-y border-ink/10 py-5 sm:grid-cols-3">
              {[
                ["10+", "Small fittings"],
                ["4.7", "Rated catalog"],
                ["24h", "Demo dispatch"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-serif text-3xl font-medium text-brass">{value}</p>
                  <p className="mt-1 text-xs font-black uppercase tracking-[0.14em] text-carbon/52">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-black text-white shadow-lift transition hover:bg-spruce"
                onClick={() => navigate("/shop")}
              >
                Shop collection <ChevronRight size={18} />
              </button>
              <button
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/35 px-6 py-3 text-sm font-black text-ink transition hover:bg-white/60"
                onClick={() => navigate("/product/nova-round-door-knob")}
              >
                View feature
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-white py-6">
        <div className="page-shell grid gap-4 sm:grid-cols-3">
          {[
            ["Project ready", "Clean listings, material cues, and installation notes."],
            ["Hardware catalog", "Door, window, magnet, grill, and bathroom fittings organized clearly."],
            ["Demo checkout", "Complete cart and mocked purchase confirmation."],
          ].map(([title, text]) => (
            <div key={title} className="flex items-start gap-3">
              <BadgeCheck className="mt-1 text-spruce" size={20} />
              <div>
                <p className="text-sm font-black">{title}</p>
                <p className="text-sm leading-6 text-carbon/64">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Reveal className="page-shell py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-clay">
              Signature edit
            </p>
            <h2 className="mt-3 max-w-2xl text-3xl font-black sm:text-5xl">
              Architectural hardware with showroom presentation.
            </h2>
          </div>
          <button
            className="focus-ring inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-black text-white"
            onClick={() => navigate("/shop")}
          >
            Browse all <ChevronRight size={17} />
          </button>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {homeCategories.map((item) => (
            <button
              key={item.title}
              className="focus-ring group rounded-xl border border-ink/10 bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:border-spruce/40 hover:shadow-lift"
              onClick={() => navigate("/shop")}
            >
              <span className="inline-flex rounded-full bg-mist px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-spruce">
                {item.category}
              </span>
              <h3 className="mt-5 text-xl font-black group-hover:text-spruce">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-carbon/62">{item.text}</p>
            </button>
          ))}
        </div>

        <ProductCarousel addToCart={addToCart} />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} addToCart={addToCart} />
          ))}
        </div>
      </Reveal>

      <Reveal className="border-y border-ink/10 bg-fog py-16 sm:py-20">
        <div className="page-shell">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-clay">
                Trade trust
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-5xl">
                Built for the small hardware decisions that finish a project.
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["10+", "Accessory SKUs"],
                ["4.7/5", "Average rating"],
                ["24 hr", "Dispatch-ready demo"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg border border-ink/10 bg-white p-5">
                  <p className="text-3xl font-black text-spruce">{value}</p>
                  <p className="mt-1 text-sm font-bold text-carbon/58">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.name}
                className="rounded-xl border border-ink/10 bg-white p-6 shadow-soft"
              >
                <div className="flex gap-1 text-brass">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="fill-brass" size={16} />
                  ))}
                </div>
                <p className="mt-5 text-base font-semibold leading-7 text-carbon/78">
                  "{review.text}"
                </p>
                <div className="mt-6 border-t border-ink/10 pt-4">
                  <p className="font-black">{review.name}</p>
                  <p className="text-sm font-semibold text-carbon/52">{review.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal className="bg-ink py-16 text-white sm:py-20">
        <div className="page-shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-brass">
              Conversion focused
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-5xl">
              Built for fittings that customers buy by size, finish, and room.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              [Search, "Search by use case", "Find knobs, grills, hooks, catches, and latches quickly."],
              [PackageCheck, "Small SKU clarity", "Badges, finishes, pack notes, and stock states build trust."],
              [ShieldCheck, "Mock checkout", "Safe demo flow without live payments or backend setup."],
            ].map(([Icon, title, text]) => (
              <div key={title} className="rounded-lg border border-white/12 bg-white/7 p-5">
                <Icon className="text-mist" size={24} />
                <h3 className="mt-5 text-lg font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/68">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </main>
  );
}

function ProductCarousel({ addToCart }) {
  const carouselProducts = products.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const active = carouselProducts[activeIndex];

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % carouselProducts.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [carouselProducts.length, reduceMotion]);

  function move(direction) {
    setActiveIndex((current) => {
      const next = current + direction;
      if (next < 0) return carouselProducts.length - 1;
      if (next >= carouselProducts.length) return 0;
      return next;
    });
  }

  return (
    <section className="mt-12 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-soft">
      <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-[360px] bg-fog">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="absolute inset-0"
              initial={reduceMotion ? false : { opacity: 0, x: 36 }}
              animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -36 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductImage
                src={active.image}
                alt={active.name}
                product={active}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-4 left-4 flex gap-2">
            <button
              className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-soft transition hover:bg-mist"
              onClick={() => move(-1)}
              aria-label="Previous product"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-soft transition hover:bg-mist"
              onClick={() => move(1)}
              aria-label="Next product"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-clay">
            Featured rotation
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <h3 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                {active.name}
              </h3>
              <p className="mt-4 text-base leading-7 text-carbon/66">
                {active.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-spruce">
                  {active.category}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-carbon/62">
                  <Star className="fill-brass text-brass" size={15} />
                  {active.rating} ({active.reviews})
                </span>
              </div>
              <div className="mt-6 flex flex-wrap items-end gap-3">
                <span className="text-3xl font-black">{currency.format(active.price)}</span>
                <span className="pb-1 text-lg font-bold text-carbon/35 line-through">
                  {currency.format(active.compareAt)}
                </span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-black text-white transition hover:bg-spruce"
                  onClick={() => addToCart(active.id)}
                >
                  <ShoppingBag size={17} /> Add to cart
                </button>
                <button
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-ink/10 px-5 py-3 text-sm font-black text-ink transition hover:bg-fog"
                  onClick={() => navigate(`/product/${active.id}`)}
                >
                  View details <ChevronRight size={17} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 grid grid-cols-6 gap-2">
            {carouselProducts.map((product, index) => (
              <button
                key={product.id}
                className={`focus-ring h-1.5 rounded-full transition ${
                  index === activeIndex ? "bg-spruce" : "bg-ink/12 hover:bg-ink/24"
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show ${product.name}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ListingPage({ addToCart }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalized ||
        [product.name, product.category, product.description]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      return matchesCategory && matchesQuery;
    });

    if (sort === "price-low") return [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...result].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [category, query, sort]);

  return (
    <main className="page-shell py-10 sm:py-14">
      <PageIntro
        eyebrow="Products"
        title="A refined storefront for architectural hardware."
        text="Browse a premium mock catalog for doorknobs, ventilation grills, bathroom accessories, door magnets, cabinet fittings, and finishing details."
      />

      <div className="mt-8 grid gap-4 rounded-xl border border-ink/10 bg-white p-4 shadow-soft lg:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-carbon/45"
            size={19}
          />
          <input
            className="focus-ring h-12 w-full rounded-lg border border-ink/10 bg-fog pl-11 pr-4 text-sm font-semibold outline-none"
            placeholder="Search product, category, or use case"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          className="focus-ring h-12 rounded-lg border border-ink/10 bg-fog px-4 text-sm font-bold outline-none"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {categories.map((entry) => (
            <option key={entry}>{entry}</option>
          ))}
        </select>
        <select
          className="focus-ring h-12 rounded-lg border border-ink/10 bg-fog px-4 text-sm font-bold outline-none"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm font-bold text-carbon/60">
          {filtered.length} products ready for demo
        </p>
        <div className="hidden items-center gap-2 text-sm font-black text-spruce sm:flex">
          <SlidersHorizontal size={17} /> Category and price controls active
        </div>
      </div>

      {filtered.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} addToCart={addToCart} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No products found"
          text="Try another category or clear the search to return to the full catalog."
          action="Reset filters"
          onAction={() => {
            setQuery("");
            setCategory("All");
          }}
        />
      )}
    </main>
  );
}

function ProductPage({ id, addToCart }) {
  const product = products.find((entry) => entry.id === id) || products[0];
  const [quantity, setQuantity] = useState(1);
  const related = products
    .filter((entry) => entry.category === product.category && entry.id !== product.id)
    .concat(products.filter((entry) => entry.id !== product.id))
    .slice(0, 4);

  return (
    <main className="page-shell py-10 sm:py-14">
      <button
        className="focus-ring mb-8 inline-flex items-center gap-2 rounded-full text-sm font-black text-carbon/65 hover:text-ink"
        onClick={() => navigate("/shop")}
      >
        <ArrowLeft size={18} /> Back to products
      </button>

      <section className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        <div className="grid gap-4 sm:grid-cols-[1fr_0.55fr]">
          <ProductImage
            src={product.image}
            alt={product.name}
            product={product}
            className="aspect-[4/5] w-full rounded-xl object-cover shadow-soft"
          />
          <div className="grid gap-4">
            {product.gallery.map((image) => (
              <ProductImage
                key={image}
                src={image}
                alt={`${product.name} detail`}
                product={product}
                className="aspect-square w-full rounded-xl object-cover shadow-soft"
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-spruce">
              {product.badge}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-carbon/65">
              <Star className="fill-brass text-brass" size={16} /> {product.rating}
              <span>({product.reviews})</span>
            </span>
          </div>
          <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 text-lg leading-8 text-carbon/68">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-black">{currency.format(product.price)}</span>
            <span className="pb-1 text-lg font-bold text-carbon/35 line-through">
              {currency.format(product.compareAt)}
            </span>
          </div>

          <div className="mt-6 grid gap-3 border-y border-ink/10 py-6 sm:grid-cols-3">
            {[
              [Truck, "Fast dispatch"],
              [ShieldCheck, "Quality checked"],
              [PackageCheck, product.stock],
            ].map(([Icon, label]) => (
              <div key={label} className="flex items-center gap-2 text-sm font-black">
                <Icon className="text-spruce" size={18} /> {label}
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-carbon/45">
              Product details
            </p>
            <ul className="mt-3 grid gap-2">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-center gap-2 text-sm font-semibold">
                  <Check className="text-spruce" size={17} /> {detail}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <QuantityControl value={quantity} setValue={setQuantity} />
            <button
              className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-sm font-black text-white shadow-lift transition hover:bg-spruce"
              onClick={() => addToCart(product.id, quantity)}
            >
              <ShoppingBag size={18} /> Add to cart
            </button>
          </div>
        </div>
      </section>

      <section className="py-14">
        <h2 className="text-2xl font-black sm:text-3xl">Related picks</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((entry) => (
            <ProductCard key={entry.id} product={entry} addToCart={addToCart} />
          ))}
        </div>
      </section>
    </main>
  );
}

function CartPage({ cart, subtotal, updateQuantity, clearCart }) {
  const cartItems = cart
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.id),
    }))
    .filter((item) => item.product);
  const shipping = subtotal > 1999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  return (
    <main className="page-shell py-10 sm:py-14">
      <PageIntro
        eyebrow="Cart"
        title="Review the demo order."
        text="Quantities, totals, shipping, and checkout states update locally for a complete client walkthrough."
      />

      {cartItems.length ? (
        <section className="mt-9 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-4">
            {cartItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="grid gap-4 rounded-xl border border-ink/10 bg-white p-4 shadow-soft sm:grid-cols-[120px_1fr_auto]"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  product={product}
                  className="aspect-square w-full rounded-lg object-cover sm:w-[120px]"
                />
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-spruce">
                    {product.category}
                  </p>
                  <h2 className="mt-2 text-xl font-black">{product.name}</h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-carbon/62">
                    {product.description}
                  </p>
                  <button
                    className="focus-ring mt-3 inline-flex items-center gap-1 rounded-full text-sm font-black text-clay"
                    onClick={() => updateQuantity(product.id, 0)}
                  >
                    <X size={16} /> Remove
                  </button>
                </div>
                <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                  <p className="text-lg font-black">{currency.format(product.price)}</p>
                  <QuantityControl
                    value={quantity}
                    setValue={(value) => updateQuantity(product.id, value)}
                  />
                </div>
              </div>
            ))}
          </div>
          <OrderSummary
            subtotal={subtotal}
            shipping={shipping}
            tax={tax}
            total={total}
            primaryLabel="Checkout"
            onPrimary={() => navigate("/checkout")}
            onClear={clearCart}
          />
        </section>
      ) : (
        <EmptyState
          title="Your cart is empty"
          text="Add a few ANM Solutions products to see the full cart and checkout experience."
          action="Explore products"
          onAction={() => navigate("/shop")}
        />
      )}
    </main>
  );
}

function CheckoutPage({ cart, subtotal, clearCart }) {
  const [placed, setPlaced] = useState(false);
  const hasItems = cart.length > 0;
  const shipping = subtotal > 1999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  if (placed) {
    return (
      <main className="page-shell grid min-h-[70vh] place-items-center py-14">
        <div className="max-w-xl rounded-xl border border-ink/10 bg-white p-8 text-center shadow-soft">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mist text-spruce">
            <PackageCheck size={30} />
          </div>
          <h1 className="mt-6 text-3xl font-black">Demo order confirmed</h1>
          <p className="mt-3 leading-7 text-carbon/65">
            This mocked confirmation completes the ecommerce flow without using
            payment gateways or live order systems.
          </p>
          <button
            className="focus-ring mt-7 rounded-full bg-ink px-6 py-3 text-sm font-black text-white"
            onClick={() => navigate("/")}
          >
            Return home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell py-10 sm:py-14">
      <PageIntro
        eyebrow="Checkout"
        title="Mock checkout, polished for presentation."
        text="Form validation is intentionally light and safe for demos. No real payment or backend is connected."
      />

      {!hasItems ? (
        <EmptyState
          title="Add products before checkout"
          text="The checkout page is ready, but it needs cart items to place a demo order."
          action="Shop products"
          onAction={() => navigate("/shop")}
        />
      ) : (
        <section className="mt-9 grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            className="rounded-xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              clearCart();
              setPlaced(true);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" placeholder="Aarav Mehta" />
              <Field label="Phone" placeholder="+91 98765 43210" />
              <Field label="Email" placeholder="client@example.com" />
              <Field label="Pincode" placeholder="400001" />
              <label className="sm:col-span-2">
                <span className="text-sm font-black">Delivery address</span>
                <textarea
                  className="focus-ring mt-2 min-h-28 w-full rounded-lg border border-ink/10 bg-fog px-4 py-3 text-sm font-semibold outline-none"
                  placeholder="Apartment, street, city, state"
                />
              </label>
            </div>
            <div className="mt-6 rounded-lg bg-fog p-4">
              <p className="text-sm font-black">Payment method</p>
              <p className="mt-1 text-sm leading-6 text-carbon/62">
                Demo mode: card, UPI, and cash-on-delivery can be wired later.
              </p>
            </div>
            <button className="focus-ring mt-6 w-full rounded-full bg-spruce px-6 py-4 text-sm font-black text-white shadow-lift transition hover:bg-ink">
              Place demo order
            </button>
          </form>
          <OrderSummary
            subtotal={subtotal}
            shipping={shipping}
            tax={tax}
            total={total}
            primaryLabel="Back to cart"
            onPrimary={() => navigate("/cart")}
          />
        </section>
      )}
    </main>
  );
}

function ProductCard({ product, addToCart }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-ink/10 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <button
        className="focus-ring block w-full text-left"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-fog">
          <ProductImage
            src={product.image}
            alt={product.name}
            product={product}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/92 px-3 py-1 text-xs font-black text-ink shadow-soft">
            {product.badge}
          </span>
          <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/92 text-clay shadow-soft">
            <Heart size={17} />
          </span>
        </div>
      </button>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-spruce">
            {product.category}
          </p>
          <p className="inline-flex items-center gap-1 text-sm font-bold text-carbon/60">
            <Star className="fill-brass text-brass" size={14} /> {product.rating}
          </p>
        </div>
        <button
          className="focus-ring mt-3 block text-left text-lg font-black leading-snug hover:text-spruce"
          onClick={() => navigate(`/product/${product.id}`)}
        >
          {product.name}
        </button>
        <p className="mt-2 min-h-11 text-sm leading-6 text-carbon/58 line-clamp-2">
          {product.description}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-black">{currency.format(product.price)}</p>
            <p className="text-xs font-bold text-carbon/35 line-through">
              {currency.format(product.compareAt)}
            </p>
          </div>
          <button
            className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-ink text-white transition hover:bg-spruce"
            onClick={() => addToCart(product.id)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

function QuantityControl({ value, setValue }) {
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-ink/10 bg-fog p-1">
      <button
        className="focus-ring grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm"
        onClick={() => setValue(Math.max(1, value - 1))}
        type="button"
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <span className="grid min-w-12 place-items-center text-sm font-black">{value}</span>
      <button
        className="focus-ring grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm"
        onClick={() => setValue(value + 1)}
        type="button"
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

function OrderSummary({
  subtotal,
  shipping,
  tax,
  total,
  primaryLabel,
  onPrimary,
  onClear,
}) {
  return (
    <aside className="h-fit rounded-xl border border-ink/10 bg-white p-6 shadow-soft">
      <h2 className="text-xl font-black">Order summary</h2>
      <div className="mt-5 grid gap-3 border-b border-ink/10 pb-5 text-sm font-bold">
        <SummaryRow label="Subtotal" value={currency.format(subtotal)} />
        <SummaryRow label="Shipping" value={shipping === 0 ? "Free" : currency.format(shipping)} />
        <SummaryRow label="Estimated GST" value={currency.format(tax)} />
      </div>
      <SummaryRow
        label="Total"
        value={currency.format(total)}
        className="mt-5 text-xl font-black"
      />
      <button
        className="focus-ring mt-6 w-full rounded-full bg-ink px-6 py-4 text-sm font-black text-white shadow-lift transition hover:bg-spruce"
        onClick={onPrimary}
      >
        {primaryLabel}
      </button>
      {onClear && (
        <button
          className="focus-ring mt-3 w-full rounded-full border border-ink/10 px-6 py-3 text-sm font-black text-carbon/68 transition hover:border-clay hover:text-clay"
          onClick={onClear}
        >
          Clear cart
        </button>
      )}
      <p className="mt-4 text-xs font-semibold leading-5 text-carbon/48">
        Pricing and checkout are mocked for the concept demo.
      </p>
    </aside>
  );
}

function SummaryRow({ label, value, className = "" }) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function PageIntro({ eyebrow, title, text }) {
  return (
    <section className="max-w-3xl">
      <p className="text-sm font-black uppercase tracking-[0.18em] text-clay">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg leading-8 text-carbon/64">{text}</p>
    </section>
  );
}

function Field({ label, ...props }) {
  return (
    <label>
      <span className="text-sm font-black">{label}</span>
      <input
        className="focus-ring mt-2 h-12 w-full rounded-lg border border-ink/10 bg-fog px-4 text-sm font-semibold outline-none"
        {...props}
      />
    </label>
  );
}

function EmptyState({ title, text, action, onAction }) {
  return (
    <section className="mt-10 rounded-xl border border-dashed border-ink/18 bg-white p-10 text-center shadow-soft">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mist text-spruce">
        <ShoppingBag size={24} />
      </div>
      <h2 className="mt-5 text-2xl font-black">{title}</h2>
      <p className="mx-auto mt-2 max-w-md leading-7 text-carbon/62">{text}</p>
      <button
        className="focus-ring mt-6 rounded-full bg-ink px-6 py-3 text-sm font-black text-white"
        onClick={onAction}
      >
        {action}
      </button>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-fog py-10">
      <div className="page-shell flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-lg font-black">ANM Solutions</p>
          <p className="mt-1 text-sm font-semibold text-carbon/58">
            Premium ecommerce concept for client presentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm font-black text-carbon/58">
          <button onClick={() => navigate("/")}>Home</button>
          <button onClick={() => navigate("/shop")}>Products</button>
          <button onClick={() => navigate("/cart")}>Cart</button>
        </div>
      </div>
    </footer>
  );
}

export default App;
