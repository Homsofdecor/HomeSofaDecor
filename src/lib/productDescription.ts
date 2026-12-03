export type DescInput = {
  name: string;
  seating_capacity?: number | string | null;
  material?: string | null;
  color?: string | null;
};

const cleanStr = (v: unknown) =>
  typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "";

const cleanMaterial = (m?: string | null) => {
  const s = cleanStr(m).toLowerCase();
  if (!s) return "premium upholstery";
  return s;
};

const cleanColor = (c?: string | null) => {
  const s = cleanStr(c);
  return s ? ` in ${s.toLowerCase()}` : "";
};

const seatingNum = (s?: number | string | null) => {
  const n = typeof s === "number" ? s : parseInt(String(s ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const seatingLabel = (s?: number | string | null) => {
  const n = seatingNum(s);
  return n ? `${n} seater` : "multi-seater";
};

const seatsSentence = (s?: number | string | null) => {
  const n = seatingNum(s);
  if (!n) return "Generous seating for the whole family";
  if (n === 1) return "Comfortably seats 1 - perfect for compact apartments and reading corners";
  if (n === 2) return "Comfortably seats 2 - ideal for couples and small living rooms";
  if (n === 3) return "Comfortably seats 3 - a great fit for everyday family lounging";
  return `Comfortably seats ${n} - built for larger living rooms and gatherings`;
};

export function buildShortDescription(p: DescInput): string {
  const name = cleanStr(p.name) || "Sofa";
  const seat = seatingLabel(p.seating_capacity);
  const material = cleanMaterial(p.material);
  const color = cleanColor(p.color);
  return `${name} - ${seat} ${material} sofa${color}, crafted by HomSofaDecor for modern Bengaluru homes.`;
}

export function buildLongDescription(p: DescInput): string {
  const name = cleanStr(p.name) || "Sofa";
  const seat = seatingLabel(p.seating_capacity);
  const material = cleanMaterial(p.material);
  const color = cleanColor(p.color);
  const seatsLine = seatsSentence(p.seating_capacity);

  const lead =
    `<p>The <strong>${name}</strong> is a ${seat} sofa from HomSofaDecor, ` +
    `hand-crafted in Bengaluru with ${material} upholstery${color} and a sturdy hardwood frame. ` +
    `Available in a range of customisable finishes.</p>`;

  const features =
    `<h3>Key Features</h3>` +
    `<ul>` +
    `<li>${seatsLine}.</li>` +
    `<li>Premium ${material} upholstery with stain-resistant finish.</li>` +
    `<li>Solid hardwood frame paired with high-density foam for long-lasting support.</li>` +
    `<li>Plush back cushions and deep seat for relaxed, all-day comfort.</li>` +
    `<li>Fully customisable - choose your fabric, color and size on request.</li>` +
    `</ul>`;

  const why =
    `<h3>Why choose the ${name}?</h3>` +
    `<p>This ${seat} sofa is built for Indian homes - generous proportions, ` +
    `durable ${material} cover and timeless styling that pairs with both modern and classic interiors.</p>`;

  const care =
    `<h3>Care &amp; Warranty</h3>` +
    `<p>Every HomSofaDecor sofa is backed by our standard warranty on frame and stitching. ` +
    `Vacuum gently and wipe spills with a soft, dry cloth to keep the upholstery looking new.</p>`;

  const cta =
    `<p>Order the ${name} online with free shipping inside Bengaluru, ` +
    `or visit our showroom to feel the build quality in person.</p>`;

  return `${lead}${features}${why}${care}${cta}`;
}