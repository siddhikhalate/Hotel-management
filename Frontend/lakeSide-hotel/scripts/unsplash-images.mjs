import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");
const envLocalPath = path.join(frontendRoot, ".env.local");
const manifestPath = path.join(__dirname, "unsplash-manifest.json");
const publicDir = path.join(frontendRoot, "public");

function loadAccessKey() {
  if (process.env.UNSPLASH_ACCESS_KEY) {
    return process.env.UNSPLASH_ACCESS_KEY.trim();
  }
  if (fs.existsSync(envLocalPath)) {
    const content = fs.readFileSync(envLocalPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx > 0 && trimmed.slice(0, idx).trim() === "UNSPLASH_ACCESS_KEY") {
        return trimmed.slice(idx + 1).trim();
      }
    }
  }
  throw new Error(
    "UNSPLASH_ACCESS_KEY not found. Set it in environment or Frontend/lakeSide-hotel/.env.local."
  );
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SEARCH_QUERIES = [
  { key: "single_bed", query: "single bed hotel room" },
  { key: "single_desk", query: "hotel room desk window" },
  { key: "double_bed", query: "double hotel room bed" },
  { key: "twin_beds", query: "twin beds hotel room" },
  { key: "balcony_seating", query: "hotel balcony lake view" },
  { key: "deluxe_king", query: "luxury hotel bedroom" },
  { key: "suite_living", query: "hotel suite living room" },
  { key: "suite_master", query: "luxury hotel suite bedroom" },
  { key: "family_room", query: "family hotel room two beds" },
  { key: "bathroom_shower", query: "modern hotel bathroom shower" },
  { key: "bathroom_tub", query: "luxury hotel bathroom bathtub" },
  { key: "hero_exterior", query: "lakeside resort hotel exterior" },
  { key: "gallery_pool", query: "hotel infinity pool" },
  { key: "gallery_lobby", query: "luxury hotel lobby" },
  { key: "gallery_dining", query: "hotel terrace restaurant" },
  { key: "gallery_spa", query: "luxury hotel spa" },
  { key: "gallery_jetty", query: "wooden pier lake sunrise" },
  { key: "gallery_garden", query: "hotel courtyard garden" }
];

async function callUnsplash(url, accessKey) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${accessKey}`,
      "Accept-Version": "v1"
    }
  });

  const remainingHeader = res.headers.get("x-ratelimit-remaining");
  const limitHeader = res.headers.get("x-ratelimit-limit");
  const remaining = remainingHeader !== null ? Number(remainingHeader) : null;

  if (res.status === 403 || res.status === 429 || remaining === 0) {
    const retryAfter = res.headers.get("retry-after");
    const waitMsg = retryAfter
      ? `${retryAfter} seconds`
      : "up to 60 minutes (Unsplash demo limit is 50 requests/hour)";
    const err = new Error(
      `Unsplash API rate limit reached (HTTP ${res.status}, remaining=${remaining}/${limitHeader}). Please wait ${waitMsg} before retrying.`
    );
    err.isRateLimit = true;
    throw err;
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Unsplash API error HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  return { data, remaining, limit: limitHeader ? Number(limitHeader) : null };
}

function formatUnsplashUrl(rawUrl) {
  if (!rawUrl) return "";
  const clean = rawUrl.split("?")[0];
  return `${clean}?auto=format&fit=crop&w=1200&q=80`;
}

function summarizePhoto(photo, queryKey) {
  const text = `${photo.alt_description || ""} ${photo.description || ""}`.trim();
  return {
    id: photo.id,
    queryKey,
    width: photo.width,
    height: photo.height,
    alt_description: photo.alt_description || "",
    description: photo.description || "",
    combinedText: text.toLowerCase(),
    imageUrl: formatUnsplashUrl(photo.urls?.raw || photo.urls?.full || photo.urls?.regular),
    photoPageUrl: photo.links?.html || "",
    downloadLocation: photo.links?.download_location || "",
    photographerName: photo.user?.name || "Unsplash Photographer",
    photographerUrl: photo.user?.links?.html || "https://unsplash.com"
  };
}

function pickDistinctPhoto(pool, usedIds, includeKeywords = [], excludeKeywords = []) {
  const available = pool.filter((p) => !usedIds.has(p.id));
  if (available.length === 0) return null;

  const scored = available.map((p) => {
    let score = 0;
    for (const kw of includeKeywords) {
      if (p.combinedText.includes(kw.toLowerCase())) score += 3;
    }
    for (const bad of excludeKeywords) {
      if (p.combinedText.includes(bad.toLowerCase())) score -= 5;
    }
    if (p.alt_description) score += 1;
    return { photo: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const chosen = scored[0].photo;
  usedIds.add(chosen.id);
  return chosen;
}

async function runSearch() {
  const accessKey = loadAccessKey();
  const pools = {};
  let lastRemaining = null;
  let lastLimit = null;

  console.log(`Searching Unsplash (${SEARCH_QUERIES.length} landscape queries, per_page=10)...`);

  for (let i = 0; i < SEARCH_QUERIES.length; i++) {
    const item = SEARCH_QUERIES[i];
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
      item.query
    )}&orientation=landscape&per_page=10`;

    console.log(`[${i + 1}/${SEARCH_QUERIES.length}] Searching: "${item.query}"`);
    const { data, remaining, limit } = await callUnsplash(url, accessKey);
    lastRemaining = remaining;
    lastLimit = limit;
    pools[item.key] = (data.results || []).map((p) => summarizePhoto(p, item.key));
    console.log(`   -> ${pools[item.key].length} results (rate limit remaining: ${remaining}/${limit})`);

    if (i < SEARCH_QUERIES.length - 1) {
      await sleep(800);
    }
  }

  const usedIds = new Set();

  const slots = [
    // Single rooms
    { group: "Classic Lakeside Single", category: "room", roomKey: "Classic Lakeside Single", targetPath: "public/images/rooms/single/classic-1.jpg", pool: [...pools.single_bed, ...pools.single_desk], inc: ["single", "bed", "bedroom", "hotel", "minimal"], exc: ["twin", "family", "bathroom", "lobby", "pool"] },
    { group: "Classic Lakeside Single", category: "room", roomKey: "Classic Lakeside Single", targetPath: "public/images/rooms/single/classic-2.jpg", pool: [...pools.single_desk, ...pools.single_bed], inc: ["desk", "chair", "window", "study", "table"], exc: ["pool", "exterior", "lobby"] },
    { group: "Classic Lakeside Single", category: "room", roomKey: "Classic Lakeside Single", targetPath: "public/images/rooms/single/classic-3.jpg", pool: [...pools.bathroom_shower], inc: ["bathroom", "shower", "sink", "vanity"], exc: ["bedroom", "kitchen"] },

    { group: "Garden View Solo Studio", category: "room", roomKey: "Garden View Solo Studio", targetPath: "public/images/rooms/single/garden-1.jpg", pool: [...pools.single_bed, ...pools.single_desk], inc: ["single", "minimal", "bed", "bedroom", "window"], exc: ["twin", "family", "bathroom", "pool"] },
    { group: "Garden View Solo Studio", category: "room", roomKey: "Garden View Solo Studio", targetPath: "public/images/rooms/single/garden-2.jpg", pool: [...pools.single_desk, ...pools.balcony_seating], inc: ["chair", "desk", "coffee", "window", "seating"], exc: ["pool", "exterior"] },
    { group: "Garden View Solo Studio", category: "room", roomKey: "Garden View Solo Studio", targetPath: "public/images/rooms/single/garden-3.jpg", pool: [...pools.bathroom_shower], inc: ["shower", "bathroom", "mirror", "sink"], exc: ["bedroom"] },

    // Double rooms
    { group: "Superior Double Retreat", category: "room", roomKey: "Superior Double Retreat", targetPath: "public/images/rooms/double/retreat-1.jpg", pool: [...pools.double_bed, ...pools.deluxe_king], inc: ["double", "bed", "bedroom", "hotel"], exc: ["twin", "bathroom", "pool", "lobby"] },
    { group: "Superior Double Retreat", category: "room", roomKey: "Superior Double Retreat", targetPath: "public/images/rooms/double/retreat-2.jpg", pool: [...pools.balcony_seating, ...pools.single_desk], inc: ["seating", "chair", "sofa", "lounge", "window"], exc: ["bathroom"] },
    { group: "Superior Double Retreat", category: "room", roomKey: "Superior Double Retreat", targetPath: "public/images/rooms/double/retreat-3.jpg", pool: [...pools.bathroom_shower, ...pools.bathroom_tub], inc: ["bathroom", "vanity", "sink", "mirror"], exc: ["bedroom"] },

    { group: "Waterfront Twin Double", category: "room", roomKey: "Waterfront Twin Double", targetPath: "public/images/rooms/double/twin-1.jpg", pool: [...pools.twin_beds, ...pools.double_bed], inc: ["twin", "two beds", "beds", "hotel"], exc: ["bathroom", "pool"] },
    { group: "Waterfront Twin Double", category: "room", roomKey: "Waterfront Twin Double", targetPath: "public/images/rooms/double/twin-2.jpg", pool: [...pools.balcony_seating], inc: ["balcony", "lake", "view", "terrace", "water"], exc: ["bathroom"] },
    { group: "Waterfront Twin Double", category: "room", roomKey: "Waterfront Twin Double", targetPath: "public/images/rooms/double/twin-3.jpg", pool: [...pools.bathroom_shower, ...pools.bathroom_tub], inc: ["bathroom", "sink", "shower"], exc: ["bedroom"] },

    // Deluxe & Deluxe Suite rooms
    { group: "Emerald Lake Deluxe", category: "room", roomKey: "Emerald Lake Deluxe", targetPath: "public/images/rooms/deluxe/emerald-1.jpg", pool: [...pools.deluxe_king, ...pools.suite_master], inc: ["king", "luxury", "bedroom", "bed"], exc: ["bathroom", "twin", "lobby"] },
    { group: "Emerald Lake Deluxe", category: "room", roomKey: "Emerald Lake Deluxe", targetPath: "public/images/rooms/deluxe/emerald-2.jpg", pool: [...pools.balcony_seating, ...pools.suite_living], inc: ["lounge", "balcony", "sofa", "view", "window"], exc: ["bathroom"] },
    { group: "Emerald Lake Deluxe", category: "room", roomKey: "Emerald Lake Deluxe", targetPath: "public/images/rooms/deluxe/emerald-3.jpg", pool: [...pools.bathroom_tub], inc: ["bathtub", "tub", "marble", "bathroom"], exc: ["bedroom"] },

    { group: "Heritage Terrace Deluxe", category: "room", roomKey: "Heritage Terrace Deluxe", targetPath: "public/images/rooms/deluxe/heritage-1.jpg", pool: [...pools.deluxe_king, ...pools.double_bed], inc: ["luxury", "bedroom", "bed", "hotel"], exc: ["bathroom", "twin"] },
    { group: "Heritage Terrace Deluxe", category: "room", roomKey: "Heritage Terrace Deluxe", targetPath: "public/images/rooms/deluxe/heritage-2.jpg", pool: [...pools.balcony_seating, ...pools.gallery_dining], inc: ["terrace", "balcony", "sunset", "view", "chairs"], exc: ["bathroom"] },
    { group: "Heritage Terrace Deluxe", category: "room", roomKey: "Heritage Terrace Deluxe", targetPath: "public/images/rooms/deluxe/heritage-3.jpg", pool: [...pools.bathroom_tub, ...pools.bathroom_shower], inc: ["bathroom", "vanity", "sink", "tub"], exc: ["bedroom"] },

    { group: "Deluxe Suite", category: "room", roomKey: "Deluxe Suite", targetPath: "public/images/rooms/deluxe/suite-1.jpg", pool: [...pools.suite_master, ...pools.deluxe_king], inc: ["suite", "bedroom", "king", "luxury", "bed"], exc: ["bathroom", "lobby"] },
    { group: "Deluxe Suite", category: "room", roomKey: "Deluxe Suite", targetPath: "public/images/rooms/deluxe/suite-2.jpg", pool: [...pools.suite_living, ...pools.balcony_seating], inc: ["living", "sofa", "lounge", "balcony"], exc: ["bathroom"] },
    { group: "Deluxe Suite", category: "room", roomKey: "Deluxe Suite", targetPath: "public/images/rooms/deluxe/suite-3.jpg", pool: [...pools.bathroom_tub, ...pools.bathroom_shower], inc: ["bathroom", "stone", "tub", "shower"], exc: ["bedroom"] },

    { group: "Lakeview Deluxe Suite", category: "room", roomKey: "Lakeview Deluxe Suite", targetPath: "public/images/rooms/deluxe/lakeview-1.jpg", pool: [...pools.suite_master, ...pools.deluxe_king], inc: ["lake", "window", "view", "bedroom", "suite"], exc: ["bathroom", "lobby"] },
    { group: "Lakeview Deluxe Suite", category: "room", roomKey: "Lakeview Deluxe Suite", targetPath: "public/images/rooms/deluxe/lakeview-2.jpg", pool: [...pools.balcony_seating, ...pools.suite_living], inc: ["lake", "water", "sitting", "sofa", "window"], exc: ["bathroom"] },
    { group: "Lakeview Deluxe Suite", category: "room", roomKey: "Lakeview Deluxe Suite", targetPath: "public/images/rooms/deluxe/lakeview-3.jpg", pool: [...pools.bathroom_tub, ...pools.bathroom_shower], inc: ["spa", "bathtub", "bathroom"], exc: ["bedroom"] },

    // Suite
    { group: "Royal Panoramic Suite", category: "room", roomKey: "Royal Panoramic Suite", targetPath: "public/images/rooms/suite/royal-1.jpg", pool: [...pools.suite_master, ...pools.deluxe_king], inc: ["suite", "bedroom", "panoramic", "luxury"], exc: ["bathroom"] },
    { group: "Royal Panoramic Suite", category: "room", roomKey: "Royal Panoramic Suite", targetPath: "public/images/rooms/suite/royal-2.jpg", pool: [...pools.suite_living], inc: ["living", "sofa", "couch", "suite", "room"], exc: ["bathroom"] },
    { group: "Royal Panoramic Suite", category: "room", roomKey: "Royal Panoramic Suite", targetPath: "public/images/rooms/suite/royal-3.jpg", pool: [...pools.bathroom_tub], inc: ["bathtub", "freestanding", "tub", "bathroom"], exc: ["bedroom"] },

    // Family
    { group: "Grand Family Villa Suite", category: "room", roomKey: "Grand Family Villa Suite", targetPath: "public/images/rooms/family/villa-1.jpg", pool: [...pools.family_room, ...pools.twin_beds], inc: ["two beds", "family", "beds", "spacious", "bedroom"], exc: ["bathroom", "pool"] },
    { group: "Grand Family Villa Suite", category: "room", roomKey: "Grand Family Villa Suite", targetPath: "public/images/rooms/family/villa-2.jpg", pool: [...pools.suite_living, ...pools.family_room], inc: ["living", "sofa", "lounge", "veranda", "room"], exc: ["bathroom"] },
    { group: "Grand Family Villa Suite", category: "room", roomKey: "Grand Family Villa Suite", targetPath: "public/images/rooms/family/villa-3.jpg", pool: [...pools.bathroom_tub, ...pools.bathroom_shower], inc: ["double", "vanity", "sink", "bathroom"], exc: ["bedroom"] },

    // Hero & Gallery
    { group: "Hotel Hero", category: "hero", roomKey: "hero", targetPath: "public/images/hotel/hero.jpg", pool: [...pools.hero_exterior], inc: ["lake", "resort", "hotel", "exterior", "water"], exc: ["bathroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-1", targetPath: "public/images/hotel/gallery-1.jpg", pool: [...pools.gallery_pool], inc: ["pool", "infinity", "water", "swimming"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-2", targetPath: "public/images/hotel/gallery-2.jpg", pool: [...pools.gallery_lobby], inc: ["lobby", "reception", "marble", "interior"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-3", targetPath: "public/images/hotel/gallery-3.jpg", pool: [...pools.gallery_dining], inc: ["restaurant", "dining", "terrace", "table"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-4", targetPath: "public/images/hotel/gallery-4.jpg", pool: [...pools.gallery_spa], inc: ["spa", "wellness", "massage", "relax"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-5", targetPath: "public/images/hotel/gallery-5.jpg", pool: [...pools.gallery_jetty], inc: ["pier", "dock", "lake", "sunrise", "boat"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-6", targetPath: "public/images/hotel/gallery-6.jpg", pool: [...pools.gallery_lobby, ...pools.gallery_dining], inc: ["lounge", "bar", "lobby", "coffee"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-7", targetPath: "public/images/hotel/gallery-7.jpg", pool: [...pools.gallery_garden], inc: ["garden", "courtyard", "trees", "green"], exc: ["bedroom"] },
    { group: "Hotel Gallery", category: "gallery", roomKey: "gallery-8", targetPath: "public/images/hotel/gallery-8.jpg", pool: [...pools.hero_exterior, ...pools.gallery_jetty], inc: ["lake", "promenade", "waterfront", "evening"], exc: ["bedroom"] }
  ];

  const selections = [];
  for (const slot of slots) {
    const picked = pickDistinctPhoto(slot.pool, usedIds, slot.inc, slot.exc);
    selections.push({
      group: slot.group,
      category: slot.category,
      roomKey: slot.roomKey,
      targetPath: slot.targetPath,
      photo: picked,
      downloadTracked: false
    });
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    rateLimit: { remaining: lastRemaining, limit: lastLimit },
    selections,
    rawPools: pools
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  console.log(`\nSaved ${selections.length} photo selections to ${manifestPath}`);
  console.log(`Unsplash rate limit remaining: ${lastRemaining}/${lastLimit}`);
}

async function runDownload({ trackOnly = false } = {}) {
  const accessKey = loadAccessKey();
  if (!fs.existsSync(manifestPath)) {
    throw new Error("Run search first so scripts/unsplash-manifest.json exists.");
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  let trackedNow = 0;
  let downloadedNow = 0;
  let rateLimited = false;
  let rateLimitMessage = "";

  for (const entry of manifest.selections) {
    if (!entry.photo) continue;
    const outFile = path.join(frontendRoot, entry.targetPath);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });

    if (!entry.downloadTracked && entry.photo.downloadLocation && !rateLimited) {
      try {
        const { remaining } = await callUnsplash(entry.photo.downloadLocation, accessKey);
        entry.downloadTracked = true;
        trackedNow++;
        if (remaining === 0) {
          rateLimited = true;
          rateLimitMessage =
            "Unsplash demo rate limit reached (0/50 remaining). Wait up to 60 minutes then run `node scripts/unsplash-images.mjs track`.";
        }
        await sleep(300);
      } catch (err) {
        if (err.isRateLimit) {
          rateLimited = true;
          rateLimitMessage = err.message;
        } else {
          throw err;
        }
      }
    }

    if (!trackOnly) {
      const imgRes = await fetch(entry.photo.imageUrl);
      if (!imgRes.ok) {
        throw new Error(`Failed downloading ${entry.photo.imageUrl}: HTTP ${imgRes.status}`);
      }
      const buf = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(outFile, buf);
      downloadedNow++;
      console.log(`Downloaded ${entry.targetPath} (${Math.round(buf.length / 1024)} KB raw)`);
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  const pendingTrack = manifest.selections.filter((s) => s.photo && !s.downloadTracked).length;
  console.log(`\nSummary: downloaded=${downloadedNow}, trackedNow=${trackedNow}, pendingTrack=${pendingTrack}`);
  if (rateLimited) {
    console.warn(`NOTICE: ${rateLimitMessage}`);
  }
}

function formatCreditsUrl(u) {
  if (!u) return "https://unsplash.com/?utm_source=lakeside_hotel&utm_medium=referral";
  return u.includes("?")
    ? `${u}&utm_source=lakeside_hotel&utm_medium=referral`
    : `${u}?utm_source=lakeside_hotel&utm_medium=referral`;
}

function runSyncRoomImages() {
  if (!fs.existsSync(manifestPath)) {
    throw new Error("Missing scripts/unsplash-manifest.json.");
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const byLocalPath = Object.fromEntries(
    manifest.selections.map((s) => [s.targetPath.replace(/^public/, ""), s])
  );

  const fmtEntry = (localPath, fallbackAlt) => {
    const p = byLocalPath[localPath]?.photo || {};
    const alt = p.alt_description || p.description || fallbackAlt;
    return `\t\tcreateImageEntry(${JSON.stringify(localPath)}, ${JSON.stringify(alt)}, ${JSON.stringify(
      p.imageUrl || ""
    )}, ${JSON.stringify(p.photographerName || "Unsplash Photographer")}, ${JSON.stringify(
      formatCreditsUrl(p.photographerUrl)
    )}, ${JSON.stringify(p.photoPageUrl || "")})`;
  };

  const galleryCaptions = [
    "Lakeside Infinity Pool & Sun Deck",
    "Grand Reception & Marble Lobby",
    "Waterfront Fine Dining Terrace",
    "Spa & Wellness Pavilion",
    "Private Sunrise Boat Jetty",
    "Signature Lounge & Espresso Bar",
    "Courtyard Gardens & Lantern Walk",
    "Evening Lakeside Facade"
  ];

  const galleryItems = galleryCaptions
    .map((caption, i) => {
      const lp = `/images/hotel/gallery-${i + 1}.jpg`;
      const p = byLocalPath[lp]?.photo || {};
      return `\t{
\t\tid: ${JSON.stringify(`gallery-${i + 1}`)},
\t\tonlineUrl: ${JSON.stringify(p.imageUrl || "")},
\t\tlocalPath: ${JSON.stringify(lp)},
\t\tfallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
\t\talt: ${JSON.stringify(p.alt_description || caption)},
\t\tcaption: ${JSON.stringify(caption)},
\t\tcredit: {
\t\t\tphotographer: ${JSON.stringify(p.photographerName || "Unsplash Photographer")},
\t\t\tsource: "Unsplash",
\t\t\tsourceUrl: ${JSON.stringify(formatCreditsUrl(p.photographerUrl))},
\t\t\tphotoPageUrl: ${JSON.stringify(p.photoPageUrl || "")}
\t\t}
\t}`;
    })
    .join(",\n");

  const heroP = byLocalPath["/images/hotel/hero.jpg"]?.photo || {};

  const roomGroups = [
    ["Classic Lakeside Single", ["/images/rooms/single/classic-1.jpg", "/images/rooms/single/classic-2.jpg", "/images/rooms/single/classic-3.jpg"]],
    ["Garden View Solo Studio", ["/images/rooms/single/garden-1.jpg", "/images/rooms/single/garden-2.jpg", "/images/rooms/single/garden-3.jpg"]],
    ["Superior Double Retreat", ["/images/rooms/double/retreat-1.jpg", "/images/rooms/double/retreat-2.jpg", "/images/rooms/double/retreat-3.jpg"]],
    ["Waterfront Twin Double", ["/images/rooms/double/twin-1.jpg", "/images/rooms/double/twin-2.jpg", "/images/rooms/double/twin-3.jpg"]],
    ["Emerald Lake Deluxe", ["/images/rooms/deluxe/emerald-1.jpg", "/images/rooms/deluxe/emerald-2.jpg", "/images/rooms/deluxe/emerald-3.jpg"]],
    ["Heritage Terrace Deluxe", ["/images/rooms/deluxe/heritage-1.jpg", "/images/rooms/deluxe/heritage-2.jpg", "/images/rooms/deluxe/heritage-3.jpg"]],
    ["Deluxe Suite", ["/images/rooms/deluxe/suite-1.jpg", "/images/rooms/deluxe/suite-2.jpg", "/images/rooms/deluxe/suite-3.jpg"]],
    ["Lakeview Deluxe Suite", ["/images/rooms/deluxe/lakeview-1.jpg", "/images/rooms/deluxe/lakeview-2.jpg", "/images/rooms/deluxe/lakeview-3.jpg"]],
    ["Royal Panoramic Suite", ["/images/rooms/suite/royal-1.jpg", "/images/rooms/suite/royal-2.jpg", "/images/rooms/suite/royal-3.jpg"]],
    ["Grand Family Villa Suite", ["/images/rooms/family/villa-1.jpg", "/images/rooms/family/villa-2.jpg", "/images/rooms/family/villa-3.jpg"]]
  ];

  const roomByNameBlock = roomGroups
    .map(([name, paths]) => {
      const entries = paths.map((lp, idx) => fmtEntry(lp, `${name} photo ${idx + 1}`)).join(",\n");
      return `\t${JSON.stringify(name)}: [\n${entries}\n\t]`;
    })
    .join(",\n");

  const roomImagesFile = path.join(frontendRoot, "src/data/roomImages.js");
  const existing = fs.readFileSync(roomImagesFile, "utf8");
  const marker = "export const roomImagesByType =";
  const markerIdx = existing.indexOf(marker);
  if (markerIdx === -1) {
    throw new Error("Could not find 'export const roomImagesByType =' in src/data/roomImages.js");
  }
  const tail = existing.slice(markerIdx);

  const head = `export const FALLBACK_PLACEHOLDER_IMAGE = "/images/fallback/room-placeholder.jpg"

const createImageEntry = (
\tlocalPath,
\talt,
\tonlineUrl = "",
\tphotographer = "Pending verified URL",
\tsourceUrl = "https://unsplash.com/?utm_source=lakeside_hotel&utm_medium=referral",
\tphotoPageUrl = ""
) => ({
\tonlineUrl,
\tlocalPath,
\tfallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
\talt,
\tcredit: {
\t\tphotographer,
\t\tsource: "Unsplash",
\t\tsourceUrl,
\t\tphotoPageUrl
\t}
})

export const HOTEL_HERO_IMAGE = {
\tid: "hero",
\tonlineUrl: ${JSON.stringify(heroP.imageUrl || "")},
\tlocalPath: "/images/hotel/hero.jpg",
\tfallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
\talt: ${JSON.stringify(heroP.alt_description || "LakeSide Hotel waterfront sanctuary exterior")},
\tcredit: {
\t\tphotographer: ${JSON.stringify(heroP.photographerName || "Unsplash Photographer")},
\t\tsource: "Unsplash",
\t\tsourceUrl: ${JSON.stringify(formatCreditsUrl(heroP.photographerUrl))},
\t\tphotoPageUrl: ${JSON.stringify(heroP.photoPageUrl || "")}
\t}
}

export const HOTEL_GALLERY_IMAGES = [
${galleryItems}
]

/**
 * Per-room 3-photo sets organized into public/images/rooms/{single,double,deluxe,suite,family}/.
 */
export const roomImagesByName = {
${roomByNameBlock}
}

`;

  fs.writeFileSync(roomImagesFile, head + tail, "utf8");
  console.log("Synced verified Unsplash photos and credits into src/data/roomImages.js");
}

const cmd = process.argv[2] || "search";
if (cmd === "search") {
  runSearch().catch((err) => {
    console.error(err.message);
    process.exit(err.isRateLimit ? 2 : 1);
  });
} else if (cmd === "download") {
  runDownload({ trackOnly: false }).catch((err) => {
    console.error(err.message);
    process.exit(err.isRateLimit ? 2 : 1);
  });
} else if (cmd === "track") {
  runDownload({ trackOnly: true }).catch((err) => {
    console.error(err.message);
    process.exit(err.isRateLimit ? 2 : 1);
  });
} else if (cmd === "sync") {
  runSyncRoomImages();
} else {
  console.error("Usage: node scripts/unsplash-images.mjs [search|download|track|sync]");
  process.exit(1);
}
