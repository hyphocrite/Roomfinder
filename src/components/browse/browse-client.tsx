"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { imageUrl } from "@/lib/images";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Check, GraduationCap, LayoutGrid, Map as MapIcon, Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "@/components/listing/listing-card";
import { ListingMap } from "@/components/listing/listing-map";
import { RangeSlider } from "./range-slider";
import { AmenityIcon } from "@/components/ui/amenity-icon";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { cn } from "@/lib/format";
import { distanceMeters, formatDistance } from "@/lib/geo";
import { GENDER_LABEL, ROOM_TYPES, type Amenity, type Landmark, type Listing } from "@/lib/types";

type Sort = "nearest" | "price" | "newest";
const DISTANCES = [
  { label: "Any distance", value: 0 },
  { label: "≤ 500 m", value: 500 },
  { label: "≤ 1 km", value: 1000 },
  { label: "≤ 2 km", value: 2000 },
];

export function BrowseClient({ listings, amenities, landmarks }: { listings: Listing[]; amenities: Amenity[]; landmarks: Landmark[] }) {
  const sp = useSearchParams();
  const priceFloor = 0;
  const priceCeil = Math.max(6000, Math.ceil(Math.max(0, ...listings.map((l) => l.price_max)) / 500) * 500);
  const defaultLm = landmarks.find((l) => l.is_default)?.id ?? landmarks[0]?.id ?? 0;

  const [q, setQ] = useState(sp.get("q") ?? "");
  const [near, setNear] = useState<number>(Number(sp.get("near")) || defaultLm);
  const [within, setWithin] = useState<number>(Number(sp.get("within")) || 0);
  const [price, setPrice] = useState<[number, number]>([Number(sp.get("min")) || priceFloor, Number(sp.get("max")) || priceCeil]);
  const [picked, setPicked] = useState<number[]>(sp.get("amenities")?.split(",").map(Number).filter(Boolean) ?? []);
  const [rooms, setRooms] = useState<string[]>(sp.get("rooms")?.split(",").filter(Boolean) ?? []);
  const [gender, setGender] = useState<string>(sp.get("gender") ?? "");
  const [vacantOnly, setVacantOnly] = useState(sp.get("vacant") === "1");
  const [sort, setSort] = useState<Sort>((sp.get("sort") as Sort) || "nearest");
  const [view, setView] = useState<"grid" | "map">(sp.get("view") === "map" ? "map" : "grid");
  const [panel, setPanel] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  // Follow navbar links (Browse / Map) that change ?view while this page stays mounted.
  const spView = sp.get("view") === "map" ? "map" : "grid";
  const [lastSpView, setLastSpView] = useState(spView);
  if (spView !== lastSpView) {
    setLastSpView(spView);
    setView(spView);
  }

  const dq = useDeferredValue(q);
  const landmark = landmarks.find((l) => l.id === near);

  // Keep the URL shareable without triggering navigations.
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (near !== defaultLm) p.set("near", String(near));
    if (within) p.set("within", String(within));
    if (price[0] !== priceFloor) p.set("min", String(price[0]));
    if (price[1] !== priceCeil) p.set("max", String(price[1]));
    if (picked.length) p.set("amenities", picked.join(","));
    if (rooms.length) p.set("rooms", rooms.join(","));
    if (gender) p.set("gender", gender);
    if (vacantOnly) p.set("vacant", "1");
    if (sort !== "nearest") p.set("sort", sort);
    if (view === "map") p.set("view", "map");
    const s = p.toString();
    window.history.replaceState(window.history.state, "", s ? `/browse?${s}` : "/browse");
  }, [q, near, within, price, picked, rooms, gender, vacantOnly, sort, view, defaultLm, priceCeil]);

  const results = useMemo(() => {
    const term = dq.trim().toLowerCase();
    return listings
      .map((l) => ({ l, d: landmark ? distanceMeters(l, landmark) : 0 }))
      .filter(({ l, d }) => {
        if (term && ![l.name, l.purok, l.street ?? "", l.tagline ?? "", l.landmark_note ?? ""].some((s) => s.toLowerCase().includes(term))) return false;
        if (within && d > within) return false;
        if (l.price_max < price[0]) return false;
        if (price[1] < priceCeil && l.price_min > price[1]) return false;
        if (picked.length && !picked.every((id) => l.amenities.some((a) => a.id === id))) return false;
        if (rooms.length && !rooms.some((r) => l.room_types.includes(r))) return false;
        if (gender && l.gender_policy !== gender && l.gender_policy !== "mixed") return false;
        if (vacantOnly && !(l.vacancies && l.vacancies > 0)) return false;
        return true;
      })
      .sort((a, b) =>
        sort === "nearest" ? a.d - b.d : sort === "price" ? a.l.price_min - b.l.price_min : +new Date(b.l.approved_at ?? b.l.created_at) - +new Date(a.l.approved_at ?? a.l.created_at),
      );
  }, [listings, dq, landmark, within, price, priceCeil, picked, rooms, gender, vacantOnly, sort]);

  const chips: { key: string; label: string; clear: () => void }[] = [
    ...(within ? [{ key: "within", label: `Within ${formatDistance(within)} of ${landmark?.short_name}`, clear: () => setWithin(0) }] : []),
    ...(price[0] !== priceFloor || price[1] !== priceCeil ? [{ key: "price", label: `₱${price[0].toLocaleString()} – ₱${price[1].toLocaleString()}${price[1] >= priceCeil ? "+" : ""}`, clear: () => setPrice([priceFloor, priceCeil]) }] : []),
    ...picked.map((id) => ({ key: `a${id}`, label: amenities.find((a) => a.id === id)?.name ?? "", clear: () => setPicked((p) => p.filter((x) => x !== id)) })),
    ...rooms.map((r) => ({ key: `r${r}`, label: r, clear: () => setRooms((p) => p.filter((x) => x !== r)) })),
    ...(gender ? [{ key: "g", label: GENDER_LABEL[gender as Listing["gender_policy"]], clear: () => setGender("") }] : []),
    ...(vacantOnly ? [{ key: "v", label: "Has open slots", clear: () => setVacantOnly(false) }] : []),
  ];
  const clearAll = () => {
    setWithin(0); setPrice([priceFloor, priceCeil]); setPicked([]); setRooms([]); setGender(""); setVacantOnly(false); setQ("");
  };
  const filterCount = chips.length;

  const mapListings = results.map(({ l }) => ({ id: l.id, slug: l.slug, name: l.name, lat: l.lat, lng: l.lng, price_min: l.price_min, purok: l.purok, cover: l.images[0]?.path }));

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl md:text-5xl">Boarding houses in New Visayas</h1>
          <p className="mt-2 text-muted">
            <motion.span key={results.length} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="inline-block font-semibold text-ink tabular-nums">
              {results.length}
            </motion.span>{" "}
            of {listings.length} places match{landmark ? `, sorted by distance to ${landmark.short_name}` : ""}.
          </p>
        </div>
        <LayoutGroup id="view-toggle">
          <div className="flex rounded-full border border-line bg-card p-1 shadow-soft">
            {([["grid", LayoutGrid, "Grid"], ["map", MapIcon, "Map"]] as const).map(([v, Icon, label]) => (
              <button key={v} onClick={() => setView(v)} className={cn("relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors", view === v ? "text-paper" : "text-ink-2 hover:text-ink")}>
                {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 -z-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <Icon className="relative size-4" />
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>

      {/* Toolbar */}
      <div className="sticky top-[5.5rem] z-[900] mt-6">
        <div className="flex flex-col gap-2 rounded-[1.75rem] border border-line bg-card/85 p-2 shadow-soft backdrop-blur-xl lg:flex-row lg:items-center">
          <label className="flex flex-1 items-center gap-3 rounded-full px-4 py-2.5 transition-colors focus-within:bg-paper-2/70 hover:bg-paper-2/50">
            <Search className="size-4 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, purok or street…" className="w-full bg-transparent outline-none placeholder:text-muted/80" />
            <AnimatePresence>
              {q && (
                <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQ("")} className="grid size-6 place-items-center rounded-full bg-ink/10" aria-label="Clear search">
                  <X className="size-3" />
                </motion.button>
              )}
            </AnimatePresence>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm">
              <GraduationCap className="size-4 text-muted" />
              <span className="text-muted">From</span>
              <select value={near} onChange={(e) => setNear(Number(e.target.value))} className="bg-transparent font-medium outline-none">
                {landmarks.map((l) => <option key={l.id} value={l.id}>{l.short_name}</option>)}
              </select>
            </label>
            <div className="flex rounded-full border border-line bg-card p-0.5">
              {DISTANCES.map((d) => (
                <button key={d.value} onClick={() => setWithin(d.value)} className={cn("relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors", within === d.value ? "text-white" : "text-ink-2 hover:text-ink")}>
                  {within === d.value && <motion.span layoutId="dist-pill" className="absolute inset-0 rounded-full bg-forest" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative">{d.label}</span>
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm">
              <ArrowDownUp className="size-4 text-muted" />
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="bg-transparent font-medium outline-none">
                <option value="nearest">Nearest</option>
                <option value="price">Lowest price</option>
                <option value="newest">Newest</option>
              </select>
            </label>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setPanel(true)}
              className="relative flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper"
            >
              <SlidersHorizontal className="size-4" /> Filters
              <AnimatePresence>
                {filterCount > 0 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold">
                    {filterCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        {/* Active chips */}
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 pt-3">
                <AnimatePresence mode="popLayout">
                  {chips.map((c) => (
                    <motion.button
                      layout
                      key={c.key}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={c.clear}
                      className="group flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium shadow-soft hover:border-accent/40"
                    >
                      {c.label}
                      <X className="size-3 text-muted transition-transform group-hover:rotate-90 group-hover:text-accent" />
                    </motion.button>
                  ))}
                </AnimatePresence>
                <motion.button layout onClick={clearAll} className="px-2 text-xs font-medium text-accent underline-offset-4 hover:underline">
                  Clear all
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results */}
      <AnimatePresence mode="wait" initial={false}>
        {view === "grid" ? (
          <motion.div key="grid" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="mt-8">
            {results.length === 0 ? (
              <Empty title="No boarding houses match" body="Try a bigger distance, a wider budget, or fewer amenities.">
                <Button variant="secondary" onClick={clearAll}>Reset filters</Button>
              </Empty>
            ) : (
              <motion.ul layout className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {results.map(({ l, d }, i) => (
                    <motion.li
                      layout
                      key={l.id}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                      transition={{ type: "spring", stiffness: 260, damping: 30, delay: Math.min(i, 8) * 0.035 }}
                    >
                      <ListingCard listing={l} distance={d} landmarkLabel={landmark?.short_name} priority={i < 4} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </motion.div>
        ) : (
          <motion.div key="map" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="mt-6 grid gap-6 lg:grid-cols-[minmax(360px,1fr)_1.35fr]">
            <ul className="order-2 space-y-3 lg:order-1 lg:max-h-[calc(100vh-13rem)] lg:overflow-y-auto lg:pr-2">
              <AnimatePresence mode="popLayout">
                {results.map(({ l, d }, i) => (
                  <motion.li layout key={l.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                    <CompactRow listing={l} distance={d} active={hovered === l.id} onHover={setHovered} landmarkLabel={landmark?.short_name} />
                  </motion.li>
                ))}
              </AnimatePresence>
              {results.length === 0 && <Empty title="Nothing here" body="Loosen your filters to see more pins." />}
            </ul>
            <div className="order-1 h-[60vh] overflow-hidden rounded-[1.75rem] border border-line shadow-soft lg:order-2 lg:sticky lg:top-[11rem] lg:h-[calc(100vh-13rem)]">
              <ListingMap listings={mapListings} landmarks={landmarks} activeId={hovered} onHover={setHovered} focusLandmarkId={near} radiusMeters={within || null} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FilterPanel
        open={panel}
        onClose={() => setPanel(false)}
        amenities={amenities}
        picked={picked}
        setPicked={setPicked}
        rooms={rooms}
        setRooms={setRooms}
        gender={gender}
        setGender={setGender}
        vacantOnly={vacantOnly}
        setVacantOnly={setVacantOnly}
        price={price}
        setPrice={setPrice}
        priceFloor={priceFloor}
        priceCeil={priceCeil}
        resultCount={results.length}
        clearAll={clearAll}
      />
    </div>
  );
}

function CompactRow({ listing: l, distance, active, onHover, landmarkLabel }: { listing: Listing; distance: number; active: boolean; onHover: (id: string | null) => void; landmarkLabel?: string }) {
  return (
    <Link
      href={`/listings/${l.slug}`}
      transitionTypes={["nav-forward"]}
      onMouseEnter={() => onHover(l.id)}
      onMouseLeave={() => onHover(null)}
      className={cn("group flex gap-4 rounded-[1.4rem] border bg-card p-2.5 transition-all duration-300", active ? "border-accent/50 shadow-lift -translate-y-0.5" : "border-line shadow-soft hover:shadow-lift")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageUrl(l.images[0]?.path)} alt="" className="h-24 w-32 shrink-0 rounded-2xl object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
      <div className="min-w-0 py-1">
        <div className="truncate font-display text-lg leading-tight">{l.name}</div>
        <div className="mt-0.5 text-sm text-muted">{l.purok} · {formatDistance(distance)} from {landmarkLabel}</div>
        <div className="mt-2 text-sm"><span className="font-semibold">₱{l.price_min.toLocaleString()}</span> <span className="text-muted">/ month</span></div>
      </div>
    </Link>
  );
}

function FilterPanel(props: {
  open: boolean; onClose: () => void; amenities: Amenity[];
  picked: number[]; setPicked: React.Dispatch<React.SetStateAction<number[]>>;
  rooms: string[]; setRooms: React.Dispatch<React.SetStateAction<string[]>>;
  gender: string; setGender: (g: string) => void;
  vacantOnly: boolean; setVacantOnly: (v: boolean) => void;
  price: [number, number]; setPrice: (p: [number, number]) => void; priceFloor: number; priceCeil: number;
  resultCount: number; clearAll: () => void;
}) {
  const { open, onClose } = props;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  const toggle = <T,>(set: React.Dispatch<React.SetStateAction<T[]>>, v: T) => set((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[1200] bg-ink/30 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-label="Filters"
            className="fixed inset-y-2 right-2 z-[1300] flex w-[calc(100%-1rem)] max-w-md flex-col overflow-hidden rounded-[1.75rem] bg-card shadow-lift"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="font-display text-2xl">Filters</h2>
              <motion.button whileHover={{ rotate: 90 }} onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-paper-2" aria-label="Close"><X className="size-4" /></motion.button>
            </div>
            <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
              <section>
                <h3 className="mb-4 text-sm font-semibold">Monthly rent</h3>
                <RangeSlider min={props.priceFloor} max={props.priceCeil} step={100} value={props.price} onChange={props.setPrice} />
              </section>
              <section>
                <h3 className="mb-3 text-sm font-semibold">Room type</h3>
                <div className="flex flex-wrap gap-2">
                  {ROOM_TYPES.map((r) => (
                    <Toggle key={r} on={props.rooms.includes(r)} onClick={() => toggle<string>(props.setRooms, r)}>{r}</Toggle>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="mb-3 text-sm font-semibold">Who can stay</h3>
                <div className="flex flex-wrap gap-2">
                  {[["", "Anyone"], ["female", "Female"], ["male", "Male"]].map(([v, label]) => (
                    <Toggle key={v} on={props.gender === v} onClick={() => props.setGender(v)}>{label}</Toggle>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="mb-3 text-sm font-semibold">Amenities</h3>
                <div className="grid grid-cols-2 gap-2">
                  {props.amenities.map((a) => {
                    const on = props.picked.includes(a.id);
                    return (
                      <motion.button
                        key={a.id}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => toggle(props.setPicked, a.id)}
                        className={cn("flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left text-sm transition-all duration-200", on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/30")}
                      >
                        <AmenityIcon icon={a.icon} className="size-4 shrink-0" />
                        <span className="flex-1">{a.name}</span>
                        <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check className="size-3.5" /></motion.span>}</AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
              <section>
                <button onClick={() => props.setVacantOnly(!props.vacantOnly)} className="flex w-full items-center justify-between rounded-2xl border border-line px-4 py-3.5 text-sm">
                  <span className="font-medium">Only show places with open slots</span>
                  <span className={cn("relative h-6 w-11 rounded-full transition-colors duration-300", props.vacantOnly ? "bg-forest" : "bg-line")}>
                    <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow", props.vacantOnly ? "right-0.5" : "left-0.5")} />
                  </span>
                </button>
              </section>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
              <button onClick={props.clearAll} className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">Clear all</button>
              <Button onClick={onClose}>
                Show {props.resultCount} {props.resultCount === 1 ? "place" : "places"}
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200", on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink/30")}
    >
      {children}
    </motion.button>
  );
}
