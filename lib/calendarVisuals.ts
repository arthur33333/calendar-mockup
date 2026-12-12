import { calendarPhotoVisuals } from "./calendarPhotos";

export const calendarVisualCategories = [
  { id: "seasons", label: "Mois & saisons" },
  { id: "landscapes", label: "Nature & paysages" },
  { id: "geometry", label: "Minimalisme & géométrie" },
  { id: "botanical", label: "Botanique & illustration" },
  { id: "lifestyle", label: "Lifestyle & ambiances" },
] as const;

export type CalendarVisualCategoryId =
  (typeof calendarVisualCategories)[number]["id"];

export interface CalendarVisual {
  id: string;
  name: string;
  description: string;
  category: CalendarVisualCategoryId;
  src: string;
}

interface Palette {
  sky: string;
  horizon: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
}

type VisualKind =
  | "seasons"
  | "landscapes"
  | "geometry"
  | "botanical"
  | "lifestyle";

const palettes: Record<VisualKind, Palette[]> = {
  seasons: [
    { sky: "#f8e6d9", horizon: "#f3c6b5", primary: "#91a98b", secondary: "#526e5c", accent: "#d98667", ink: "#384b45" },
    { sky: "#d9edf0", horizon: "#f2dfbd", primary: "#85b8c2", secondary: "#3d7887", accent: "#f1b85c", ink: "#31545f" },
    { sky: "#f6dfbd", horizon: "#d68e5d", primary: "#c27b47", secondary: "#734f43", accent: "#edbd60", ink: "#463c37" },
    { sky: "#d9e2ef", horizon: "#b3c5d6", primary: "#8da2b8", secondary: "#52677e", accent: "#f4f3ee", ink: "#38475c" },
    { sky: "#543f55", horizon: "#a65d61", primary: "#bd7654", secondary: "#3e4543", accent: "#efc779", ink: "#fbefd9" },
    { sky: "#f1d7e5", horizon: "#f4e4cc", primary: "#c77fa0", secondary: "#7b6985", accent: "#f0b86f", ink: "#55495e" },
  ],
  landscapes: [
    { sky: "#dce9ec", horizon: "#f3dfc5", primary: "#839ca2", secondary: "#4b6873", accent: "#e9b879", ink: "#344e59" },
    { sky: "#dce9dc", horizon: "#c5d2b9", primary: "#738c70", secondary: "#3c594c", accent: "#e2bd82", ink: "#344a40" },
    { sky: "#f4dfc3", horizon: "#dfaa76", primary: "#c48956", secondary: "#80553c", accent: "#f3cb78", ink: "#4d3d35" },
    { sky: "#e3dcef", horizon: "#d5b9d1", primary: "#9386a8", secondary: "#56516e", accent: "#f3c48d", ink: "#45445e" },
    { sky: "#c9e2e4", horizon: "#8cb7ba", primary: "#62939a", secondary: "#355f6d", accent: "#f0d4ad", ink: "#31515a" },
  ],
  geometry: [
    { sky: "#f3e5d4", horizon: "#e6c6ae", primary: "#c77a60", secondary: "#526a69", accent: "#eab96f", ink: "#493f42" },
    { sky: "#e8e8f4", horizon: "#d3d8e9", primary: "#7485a7", secondary: "#444e71", accent: "#d69485", ink: "#343c59" },
    { sky: "#f3e4e6", horizon: "#edd3ce", primary: "#bd7b91", secondary: "#6b677e", accent: "#eabf77", ink: "#51485a" },
    { sky: "#dceae3", horizon: "#c5d9d3", primary: "#789c91", secondary: "#41635c", accent: "#d88b6d", ink: "#354f4a" },
    { sky: "#f3e9c8", horizon: "#e6d196", primary: "#d1a342", secondary: "#566b75", accent: "#c76d56", ink: "#45494a" },
  ],
  botanical: [
    { sky: "#f3eadc", horizon: "#e2d7bf", primary: "#7f9a78", secondary: "#496653", accent: "#d98a70", ink: "#394c40" },
    { sky: "#f1dfe8", horizon: "#e8c9d8", primary: "#9b7897", secondary: "#5b5975", accent: "#d9867e", ink: "#4c465e" },
    { sky: "#e0eee4", horizon: "#c8ddca", primary: "#6b9b75", secondary: "#3f6b57", accent: "#e6b968", ink: "#344f43" },
    { sky: "#f3e6cf", horizon: "#e6ceb1", primary: "#9c8765", secondary: "#596d53", accent: "#c87557", ink: "#49483c" },
    { sky: "#e7e5ed", horizon: "#d2d3e2", primary: "#8585a5", secondary: "#555b76", accent: "#d18b9a", ink: "#42495f" },
  ],
  lifestyle: [
    { sky: "#f3e3d1", horizon: "#dec4a6", primary: "#b97756", secondary: "#64504a", accent: "#e7b767", ink: "#433d3a" },
    { sky: "#dce8e7", horizon: "#b8d0d0", primary: "#648b91", secondary: "#3d626c", accent: "#db9976", ink: "#344e57" },
    { sky: "#e6deee", horizon: "#c9bddc", primary: "#8e7da5", secondary: "#514d6c", accent: "#e8bd80", ink: "#3c3e58" },
    { sky: "#f1e5d2", horizon: "#ded1bb", primary: "#8d9b78", secondary: "#536454", accent: "#c7765d", ink: "#3f4b43" },
    { sky: "#d9e6ef", horizon: "#bdccd9", primary: "#788ba5", secondary: "#465975", accent: "#e5aa6e", ink: "#35465d" },
  ],
};

const subjects: Record<VisualKind, string[]> = {
  seasons: [
    "Printemps tendre",
    "Floraison de cerisiers",
    "Prairie d’été",
    "Soleil estival",
    "Feuilles dorées",
    "Balade d’automne",
    "Première neige",
    "Nuit d’hiver",
    "Noël étoilé",
    "Nouvel an lumineux",
    "Jardin en fleurs",
    "Équinoxe",
  ],
  landscapes: [
    "Sommets alpins",
    "Crique sereine",
    "Vagues du large",
    "Forêt de pins",
    "Dunes du désert",
    "Coucher de soleil",
    "Cascade brumeuse",
    "Lac miroir",
    "Collines vallonnées",
    "Ciel étoilé",
    "Falaises côtières",
    "Vallée brumeuse",
  ],
  geometry: [
    "Arches terracotta",
    "Cercles pastel",
    "Vagues graphiques",
    "Dégradé éditorial",
    "Lignes épurées",
    "Contraste bleu & sable",
    "Formes douces",
    "Grille abstraite",
    "Rubans colorés",
    "Soleil géométrique",
    "Courbes à l’encre",
    "Composition moderne",
  ],
  botanical: [
    "Feuillage d’eucalyptus",
    "Bouquet de pivoines",
    "Herbier délicat",
    "Fleurs sauvages",
    "Branche d’olivier",
    "Feuilles tropicales",
    "Cosmos illustrés",
    "Roses gravées",
    "Fougères fines",
    "Couronne de laurier",
    "Jardin d’agrumes",
    "Feuilles aquarellées",
  ],
  lifestyle: [
    "Café du matin",
    "Escapade en train",
    "Horizon du voyage",
    "Nuit paisible",
    "Salon chaleureux",
    "Lecture au soleil",
    "Atelier créatif",
    "Marché aux fleurs",
    "Fenêtre sur la ville",
    "Pause au bord de mer",
    "Valise vintage",
    "Soirée à la bougie",
  ],
};

const categoryLabels: Record<VisualKind, string> = {
  seasons: "Mois & saisons",
  landscapes: "Nature & paysages",
  geometry: "Minimalisme & géométrie",
  botanical: "Botanique & illustration",
  lifestyle: "Lifestyle & ambiances",
};

function randomGenerator(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function landscapeArt(seed: number, palette: Palette, motif: number): string {
  const random = randomGenerator(seed);
  const sunX = Math.round(300 + random() * 600);
  const sunY = Math.round(150 + random() * 140);
  const sunRadius = Math.round(58 + random() * 45);
  const hills = Array.from({ length: 3 }, (_, layer) => {
    const base = 450 + layer * 95;
    const amplitude = 45 + random() * 100;
    const points = Array.from({ length: 7 }, (_, index) => {
      const x = index * 200;
      const y = Math.round(base + (random() - 0.5) * amplitude * 2);
      return `${x} ${y}`;
    });
    const path = points.map((point, index) => `${index ? "L" : "M"}${point}`).join(" ");
    const fill = [palette.horizon, palette.primary, palette.secondary][layer];
    return `<path fill="${fill}" d="${path}L1200 800H0Z"/>`;
  }).join("");

  let details = `<circle cx="${sunX}" cy="${sunY}" r="${sunRadius}" fill="${palette.accent}" opacity=".9"/>`;
  if (motif % 6 === 1 || motif % 6 === 2) {
    const waveLines: string[] = [];
    for (let index = 0; index < 5; index += 1) {
      const y = 625 + index * 36;
      const offset = Math.round(random() * 100);
      waveLines.push(
        `<path d="M${80 + offset} ${y}q170-24 340 0t340 0 340 0" fill="none" stroke="${palette.sky}" stroke-width="8" opacity=".62"/>`
      );
    }
    details += waveLines.join("");
  } else if (motif % 6 === 3 || motif % 6 === 4) {
    const trees: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      const x = Math.round(45 + random() * 1110);
      const y = Math.round(500 + random() * 260);
      trees.push(
        `<path d="M${x} 800V${y}" stroke="${palette.accent}" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y}q-45-36-54 2 34 32 54-2m0-31q40-39 55-2-29 34-55 2" fill="${palette.horizon}"/>`
      );
    }
    details += trees.join("");
  } else if (motif % 6 === 5) {
    details += Array.from({ length: 34 }, () => {
      const x = Math.round(random() * 1200);
      const y = Math.round(random() * 390);
      const r = Math.round(2 + random() * 5);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${palette.accent}" opacity=".86"/>`;
    }).join("");
  }
  return `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${palette.sky}"/><stop offset="1" stop-color="${palette.horizon}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#sky)"/>${details}${hills}`;
}

function geometryArt(seed: number, palette: Palette): string {
  const random = randomGenerator(seed);
  const shapes = Array.from({ length: 13 }, (_, index) => {
    const x = Math.round(45 + random() * 1110);
    const y = Math.round(55 + random() * 690);
    const size = Math.round(35 + random() * 145);
    const color = [palette.primary, palette.secondary, palette.accent][index % 3];
    if (index % 4 === 0) {
      return `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}" opacity=".82"/>`;
    }
    if (index % 4 === 1) {
      return `<path d="M${x - size} ${y + size}V${y}a${size} ${size} 0 0 1 ${size} -${size}h${size}v${size}z" fill="${color}" opacity=".78"/>`;
    }
    if (index % 4 === 2) {
      return `<path d="M${x - size} ${y}q${size} -${size} ${size * 2} 0t${size * 2} 0" fill="none" stroke="${color}" stroke-width="${8 + Math.round(random() * 16)}" opacity=".88"/>`;
    }
    return `<rect x="${x - size}" y="${y - size}" width="${size * 2}" height="${size * 2}" rx="${Math.round(size * .45)}" fill="${color}" opacity=".68" transform="rotate(${Math.round(random() * 70 - 35)} ${x} ${y})"/>`;
  }).join("");
  const lines = Array.from({ length: 9 }, (_, index) => {
    const y = 100 + index * 78;
    return `<path d="M0 ${y}q300-65 600 0t600 0" fill="none" stroke="${palette.ink}" stroke-width="2" opacity=".12"/>`;
  }).join("");
  return `<defs><linearGradient id="paper" x2="1" y2="1"><stop stop-color="${palette.sky}"/><stop offset="1" stop-color="${palette.horizon}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#paper)"/>${shapes}${lines}`;
}

function botanicalArt(seed: number, palette: Palette, motif: number): string {
  const random = randomGenerator(seed);
  const stems = Array.from({ length: 7 }, (_, index) => {
    const x = 95 + index * 165 + Math.round(random() * 55);
    const top = 120 + Math.round(random() * 200);
    const curve = Math.round((random() - 0.5) * 210);
    const leafColor = index % 2 ? palette.primary : palette.secondary;
    const leaves = Array.from({ length: 5 }, (_, leafIndex) => {
      const y = top + 60 + leafIndex * 72;
      const side = leafIndex % 2 ? 1 : -1;
      const leafX = x + curve * (y / 800);
      const angle = side * (20 + Math.round(random() * 35));
      const color = leafIndex % 2 ? palette.accent : leafColor;
      if (motif % 3 === 1) {
        return `<path d="M${leafX} ${y}q${side * 82}-80 ${side * 105}-5-45 75-${side * 105} 5" fill="${color}" opacity=".76"/>`;
      }
      return `<ellipse cx="${leafX + side * 38}" cy="${y - 16}" rx="49" ry="19" fill="${color}" opacity=".8" transform="rotate(${angle} ${leafX} ${y})"/>`;
    }).join("");
    const flower = motif % 3 === 1
      ? `<g fill="${palette.accent}">${Array.from({ length: 6 }, (_, petal) => `<ellipse cx="${x + Math.cos(petal * Math.PI / 3) * 22}" cy="${top + Math.sin(petal * Math.PI / 3) * 22}" rx="16" ry="26" transform="rotate(${petal * 60} ${x} ${top})"/>`).join("")}<circle cx="${x}" cy="${top}" r="11" fill="${palette.horizon}"/></g>`
      : `<circle cx="${x}" cy="${top}" r="13" fill="${palette.accent}"/>`;
    return `<path d="M${x} 820Q${x + curve} 430 ${x} ${top}" fill="none" stroke="${palette.ink}" stroke-width="5" opacity=".75"/>${leaves}${flower}`;
  }).join("");
  const paperLines = motif % 4 === 2
    ? `<path d="M60 90H1140M60 710H1140" stroke="${palette.ink}" stroke-width="2" opacity=".18"/>`
    : "";
  return `<defs><linearGradient id="paper" x2="0" y2="1"><stop stop-color="${palette.sky}"/><stop offset="1" stop-color="${palette.horizon}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#paper)"/><circle cx="960" cy="170" r="115" fill="${palette.accent}" opacity=".2"/>${paperLines}${stems}`;
}

function lifestyleArt(seed: number, palette: Palette, motif: number): string {
  const random = randomGenerator(seed);
  const windowX = 120 + Math.round(random() * 140);
  const windowY = 95 + Math.round(random() * 75);
  const windowWidth = 540 + Math.round(random() * 100);
  const windowHeight = 430 + Math.round(random() * 100);
  const sky = `<rect x="${windowX}" y="${windowY}" width="${windowWidth}" height="${windowHeight}" rx="170" fill="${palette.sky}"/><circle cx="${windowX + windowWidth * .68}" cy="${windowY + windowHeight * .35}" r="62" fill="${palette.accent}"/><path d="M${windowX} ${windowY + windowHeight * .72}q130-115 270 0t270 0v${windowHeight * .28}h-${windowWidth}z" fill="${palette.primary}"/>`;
  const objects: string[] = [
    `<path d="M770 478h230l-25 210H795z" fill="${palette.secondary}"/><path d="M780 480q-50-8-38 75t54 58" fill="none" stroke="${palette.secondary}" stroke-width="24"/><path d="M820 440q-45-70 5-95m70 95q45-70-5-95" fill="none" stroke="${palette.ink}" stroke-width="7" opacity=".48"/>`,
    `<rect x="790" y="350" width="260" height="235" rx="28" fill="${palette.accent}"/><rect x="855" y="316" width="130" height="42" rx="19" fill="none" stroke="${palette.ink}" stroke-width="18"/><path d="M820 420h200M820 500h200" stroke="${palette.horizon}" stroke-width="9"/>`,
    `<path d="M770 670h310M810 670V350h240v320" fill="none" stroke="${palette.secondary}" stroke-width="24"/><path d="M866 670V445q0-60 64-60t64 60v225" fill="${palette.accent}"/><circle cx="930" cy="463" r="10" fill="${palette.sky}"/>`,
    `<path d="M790 650h280M830 650V490h220v160" fill="${palette.secondary}"/><path d="m850 490 90-155 90 155" fill="${palette.accent}"/><circle cx="940" cy="440" r="24" fill="${palette.horizon}"/>`,
  ];
  const table = `<path d="M0 650q300-60 600 0t600 0v150H0z" fill="${palette.horizon}"/><path d="M0 710q260-40 520 0t680 0" fill="none" stroke="${palette.ink}" stroke-width="3" opacity=".16"/>`;
  const decor = Array.from({ length: 16 }, () => {
    const x = Math.round(random() * 1200);
    const y = Math.round(random() * 800);
    return `<circle cx="${x}" cy="${y}" r="${Math.round(2 + random() * 5)}" fill="${palette.ink}" opacity=".14"/>`;
  }).join("");
  return `<rect width="1200" height="800" fill="${palette.horizon}"/>${sky}${table}${objects[motif % objects.length]}${decor}`;
}

function renderArt(kind: VisualKind, seed: number, motif: number, palette: Palette): string {
  if (kind === "geometry") return geometryArt(seed, palette);
  if (kind === "botanical") return botanicalArt(seed, palette, motif);
  if (kind === "lifestyle") return lifestyleArt(seed, palette, motif);
  return landscapeArt(seed, palette, motif);
}

function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function generateVisuals(): CalendarVisual[] {
  const kinds = Object.keys(subjects) as VisualKind[];
  return kinds.flatMap((kind, categoryIndex) =>
    subjects[kind].flatMap((subject, motif) =>
      [0, 1].map((variation) => {
        const seed = categoryIndex * 10_000 + motif * 31 + variation * 7919 + 1;
        const palette = palettes[kind][(motif + variation + categoryIndex) % palettes[kind].length];
        const artwork = renderArt(kind, seed, motif + variation * 3, palette);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 1200 800">${artwork}</svg>`;
        const number = String(variation + 1).padStart(2, "0");

        return {
          id: `${kind}-${String(motif + 1).padStart(2, "0")}-${number}`,
          name: `${subject} · ${number}`,
          description: `${categoryLabels[kind]} — ${subject.toLocaleLowerCase("fr-FR")}`,
          category: kind,
          src: toSvgDataUrl(svg),
        };
      })
    )
  );
}

export const calendarVisuals = [...generateVisuals(), ...calendarPhotoVisuals];
