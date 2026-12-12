"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import Image from "next/image";
import {
  calendarVisualCategories,
  calendarVisuals,
  type CalendarVisualCategoryId,
} from "@/lib/calendarVisuals";
import { calendarPhotoPaths } from "@/lib/calendarPhotos";

type PresentationMode =
  | "month"
  | "spread"
  | "pack"
  | "wall"
  | "desk"
  | "stair"
  | "year"
  | "week";
type CalendarStyle = "botanical" | "terracotta" | "midnight";
type CalendarLanguage = "fr" | "en";
type WeekStartsOn = 0 | 1;
type MonthCount = 1 | 3 | 6 | 12;
type PrintPaper = "A4" | "Letter";
type PrintOrientation = "portrait" | "landscape";
type HolidayRegion = "fr" | "us" | "both";
type CalendarEventColor = "coral" | "blue" | "violet" | "green" | "amber";
type EventDuplicationScope = "month" | "year";
type BulkExportScope = "formats" | "months" | "combined";
type AiRenderStyle =
  | "photorealistic"
  | "editorial"
  | "studio"
  | "warm-interior";

interface BulkExportProgress {
  completed: number;
  total: number;
  phase: "running" | "complete" | "error";
}

interface CalendarExportTask {
  mode: PresentationMode;
  year: number;
  month: number;
  monthCount: MonthCount;
  printPage?: boolean;
  variant?: "mockup" | "page";
}

interface CalendarEvent {
  id: string;
  date: string;
  label: string;
  color: CalendarEventColor;
}

interface CalendarProjectState {
  mode: PresentationMode;
  styleId: CalendarStyle;
  year: number;
  month: number;
  monthCount: MonthCount;
  printPaper: PrintPaper;
  printOrientation: PrintOrientation;
  language: CalendarLanguage;
  weekStartsOn: WeekStartsOn;
  showHolidays: boolean;
  holidayRegion: HolidayRegion;
  title: string;
  events: CalendarEvent[];
  selectedVisualId: string | null;
  customImageDataUrl: string | null;
  sceneImageDataUrl: string | null;
  aiRenderStyle: AiRenderStyle;
}

interface CalendarStudioPreset {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  state: CalendarProjectState;
}

interface PresetEventTemplate {
  month: number;
  day: number;
  label: string;
  color: CalendarEventColor;
}

type CalendarPresetOptions = Partial<
  Omit<CalendarProjectState, "events">
> & { events?: PresetEventTemplate[] };

interface SavedCalendarProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  state: CalendarProjectState;
}

interface LastEventDuplication {
  eventIds: string[];
  scope: EventDuplicationScope;
  sourceYear: number;
  targetYear: number;
  sourceMonth: number;
  targetMonth: number;
}

interface CalendarEventExport {
  format: "calendar-studio-events";
  version: 1;
  exportedAt: string;
  selectedYear: number;
  events: (CalendarEvent & { colorHex: string })[];
}

interface CalendarProjectDocument {
  format: "calendar-studio-project";
  version: 1;
  exportedAt: string;
  name: string;
  state: CalendarProjectState;
}

interface CalendarHoliday {
  date: string;
  label: string;
  color: string;
}

const eventColors: {
  id: CalendarEventColor;
  hex: string;
  labelFr: string;
  labelEn: string;
}[] = [
  { id: "coral", hex: "#c65d4b", labelFr: "Corail", labelEn: "Coral" },
  { id: "blue", hex: "#3478a8", labelFr: "Bleu", labelEn: "Blue" },
  { id: "violet", hex: "#8656a0", labelFr: "Violet", labelEn: "Violet" },
  { id: "green", hex: "#43815d", labelFr: "Vert", labelEn: "Green" },
  { id: "amber", hex: "#b47b22", labelFr: "Ambre", labelEn: "Amber" },
];

const EVENT_STORAGE_KEY = "calendar-studio-events-v1";
const PROJECT_STORAGE_KEY = "calendar-studio-projects-v1";
const MAX_EVENT_IMPORT_SIZE = 5 * 1024 * 1024;
const MAX_PROJECT_FILE_SIZE = 15 * 1024 * 1024;
const MAX_IMPORTED_EVENTS = 10000;

const modes: {
  id: PresentationMode;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    id: "month",
    title: "Page mensuelle",
    description: "Une page dédiée à un mois",
    icon: "mdi:calendar-month-outline",
  },
  {
    id: "spread",
    title: "Double page",
    description: "Visuel et calendrier côte à côte",
    icon: "mdi:book-open-page-variant-outline",
  },
  {
    id: "pack",
    title: "Pack de présentation",
    description: "Trois pages en composition",
    icon: "mdi:layers-triple-outline",
  },
  {
    id: "wall",
    title: "Calendrier mural",
    description: "Visuel, grille mensuelle et reliure",
    icon: "mdi:calendar-month-outline",
  },
  {
    id: "desk",
    title: "Calendrier de bureau",
    description: "Format chevalet posé sur son support",
    icon: "mdi:desk-lamp",
  },
  {
    id: "stair",
    title: "Scène d’escalier",
    description: "Calendrier présenté dans une cage d’escalier",
    icon: "mdi:stairs",
  },
  {
    id: "year",
    title: "Vue annuelle (12 mois)",
    description: "Les douze mois sur une seule page",
    icon: "mdi:calendar-multiselect",
  },
  {
    id: "week",
    title: "Semainier / Agenda",
    description: "Une semaine et ses espaces quotidiens",
    icon: "mdi:notebook-outline",
  },
];

const aiRenderStyles: {
  id: AiRenderStyle;
  icon: string;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
}[] = [
  {
    id: "photorealistic",
    icon: "mdi:camera-outline",
    labelFr: "Photo réaliste",
    labelEn: "Photorealistic",
    descriptionFr: "Lumière naturelle et profondeur de champ crédible.",
    descriptionEn: "Natural light and believable depth of field.",
  },
  {
    id: "editorial",
    icon: "mdi:book-open-page-variant-outline",
    labelFr: "Éditorial",
    labelEn: "Editorial",
    descriptionFr: "Composition magazine ou catalogue haut de gamme.",
    descriptionEn: "High-end magazine or catalogue composition.",
  },
  {
    id: "studio",
    icon: "mdi:lightbulb-on-outline",
    labelFr: "Studio",
    labelEn: "Studio",
    descriptionFr: "Éclairage maîtrisé et fond propre, neutre.",
    descriptionEn: "Controlled lighting and a clean, neutral background.",
  },
  {
    id: "warm-interior",
    icon: "mdi:home-heart",
    labelFr: "Intérieur chaleureux",
    labelEn: "Warm interior",
    descriptionFr: "Lumière dorée, bois et matières accueillantes.",
    descriptionEn: "Soft golden light, wood, and welcoming textures.",
  },
];

type AiSceneFormat = "wall" | "desk" | "stair";

interface AiQuickPrompt {
  id: string;
  labelFr: string;
  labelEn: string;
  promptFr: string;
  promptEn: string;
  kind: "artwork" | "scene";
  format?: AiSceneFormat;
  style: AiRenderStyle;
}

const aiQuickPrompts: AiQuickPrompt[] = [
  {
    id: "wall-light",
    labelFr: "Mural · mur clair",
    labelEn: "Wall · light wall",
    promptFr:
      "Photographie d’intérieur lumineuse, mur blanc cassé avec une zone plane et dégagée au centre pour composer un calendrier mural, lumière naturelle diffuse, moulures discrètes et plante éloignée, tons crème et lin, sans texte ni objet sur la zone libre.",
    promptEn:
      "Bright interior photograph, warm-white wall with a clear flat area in the center for composing a wall calendar, soft natural daylight, subtle trim and a distant plant, cream and linen tones, no text or objects in the clear area.",
    kind: "scene",
    format: "wall",
    style: "studio",
  },
  {
    id: "wall-wood",
    labelFr: "Mural · bois chaleureux",
    labelEn: "Wall · warm wood",
    promptFr:
      "Intérieur chaleureux avec un pan de mur en bois clair et une grande zone libre, cadrage frontal pour un calendrier mural, lumière dorée de fin d’après-midi, texture naturelle du bois, décoration discrète et accueillante.",
    promptEn:
      "Warm interior with a light-wood wall and a large clear area, front-facing composition for a wall calendar, golden late-afternoon light, natural wood grain, restrained and welcoming decor.",
    kind: "scene",
    format: "wall",
    style: "warm-interior",
  },
  {
    id: "desk-worktop",
    labelFr: "Bureau · plan de travail",
    labelEn: "Desk · worktop",
    promptFr:
      "Scène photo d’un plan de travail en chêne clair, lumière de fenêtre douce, tasse en céramique et petite plante placées sur les côtés, espace central dégagé et vu de face pour un calendrier de bureau, ambiance chaleureuse et naturelle.",
    promptEn:
      "Photographic scene of a pale oak worktop in soft window light, a ceramic cup and small plant placed at the edges, clear front-facing space in the center for a desk calendar, warm natural atmosphere.",
    kind: "scene",
    format: "desk",
    style: "warm-interior",
  },
  {
    id: "desk-studio",
    labelFr: "Bureau · studio épuré",
    labelEn: "Desk · clean studio",
    promptFr:
      "Mise en scène produit sur un bureau studio minimaliste, surface ivoire mate, fond neutre clair, lumière maîtrisée et ombre douce, espace frontal dégagé au centre pour un calendrier de bureau, composition catalogue premium.",
    promptEn:
      "Product scene on a minimalist studio desk, matte ivory surface, clean light neutral background, controlled lighting and soft shadow, clear front-facing space in the center for a desk calendar, premium catalogue composition.",
    kind: "scene",
    format: "desk",
    style: "studio",
  },
  {
    id: "staircase-wall",
    labelFr: "Escalier · accroché au mur",
    labelEn: "Stairs · wall display",
    promptFr:
      "Photographie éditoriale d’une cage d’escalier contemporaine, marches en chêne clair, mur lumineux avec une zone plane dégagée au-dessus des marches pour composer un calendrier accroché, lumière naturelle venant d’une fenêtre, lignes architecturales élégantes.",
    promptEn:
      "Editorial photograph of a contemporary staircase, pale oak steps and a bright wall with a clear flat area above the stairs for composing a hanging calendar, natural window light, elegant architectural lines.",
    kind: "scene",
    format: "stair",
    style: "editorial",
  },
  {
    id: "stair-step",
    labelFr: "Escalier · posé sur une marche",
    labelEn: "Stairs · placed on a step",
    promptFr:
      "Scène d’escalier accueillante avec marches en bois naturel et garde-corps sobre, composition frontale, lumière douce et chaude, une marche large et dégagée au premier plan pour mettre en scène un calendrier posé, matières réalistes et ambiance calme.",
    promptEn:
      "Welcoming staircase scene with natural wood steps and a simple railing, front-facing composition, soft warm light, a wide clear foreground step for staging a calendar, realistic materials and a calm atmosphere.",
    kind: "scene",
    format: "stair",
    style: "warm-interior",
  },
  {
    id: "spring-landscape",
    labelFr: "Visuel · paysage printanier",
    labelEn: "Artwork · spring landscape",
    promptFr:
      "Paysage printanier photographique au lever du jour, prairie fleurie au premier plan, collines douces et brume légère à l’horizon, lumière naturelle crédible, palette fraîche et équilibrée, sans texte ni éléments graphiques.",
    promptEn:
      "Photographic spring landscape at sunrise, flowering meadow in the foreground, gentle hills and light mist on the horizon, believable natural light, fresh balanced palette, no text or graphic elements.",
    kind: "artwork",
    style: "photorealistic",
  },
  {
    id: "autumn-forest",
    labelFr: "Visuel · forêt d’automne",
    labelEn: "Artwork · autumn forest",
    promptFr:
      "Forêt d’automne en photographie éditoriale, feuillages ambre et cuivre, sentier paisible, lumière chaude filtrant entre les arbres, profondeur de champ naturelle, composition soignée sans texte ni calendrier.",
    promptEn:
      "Editorial photograph of an autumn forest, amber and copper leaves, a quiet path, warm light filtering through trees, natural depth of field, considered composition with no text or calendar.",
    kind: "artwork",
    style: "editorial",
  },
];

const styles: {
  id: CalendarStyle;
  name: string;
  background: string;
  paper: string;
  ink: string;
  accent: string;
  muted: string;
}[] = [
  {
    id: "botanical",
    name: "Botanique",
    background: "#e5ebe3",
    paper: "#fffdf8",
    ink: "#283b32",
    accent: "#6d8b72",
    muted: "#a9b5a7",
  },
  {
    id: "terracotta",
    name: "Terre cuite",
    background: "#f0e2d7",
    paper: "#fffaf5",
    ink: "#49332d",
    accent: "#bd7056",
    muted: "#cdb4a6",
  },
  {
    id: "midnight",
    name: "Minuit",
    background: "#dfe4ed",
    paper: "#fbfcff",
    ink: "#252d43",
    accent: "#596b9b",
    muted: "#aeb7ca",
  },
];

function createCalendarPreset(
  id: string,
  titleFr: string,
  titleEn: string,
  descriptionFr: string,
  descriptionEn: string,
  options: CalendarPresetOptions
): CalendarStudioPreset {
  const { events: eventTemplates = [], ...overrides } = options;
  const state: Omit<CalendarProjectState, "events"> = {
    mode: "month",
    styleId: "botanical",
    year: 2027,
    month: 0,
    monthCount: 1,
    printPaper: "A4",
    printOrientation: "portrait",
    language: "fr",
    weekStartsOn: 1,
    showHolidays: false,
    holidayRegion: "fr",
    title: titleFr,
    selectedVisualId: null,
    customImageDataUrl: null,
    sceneImageDataUrl: null,
    aiRenderStyle: "photorealistic",
    ...overrides,
  };
  return {
    id,
    titleFr,
    titleEn,
    descriptionFr,
    descriptionEn,
    state: {
      ...state,
      events: eventTemplates.map((event, index) => ({
        id: `preset-${id}-${index + 1}`,
        date: dateKey(state.year, event.month, event.day),
        label: event.label,
        color: event.color,
      })),
    },
  };
}

const calendarPresets: CalendarStudioPreset[] = [
  createCalendarPreset(
    "wall-2027",
    "Calendrier mural 2027",
    "2027 Wall Calendar",
    "Botanique, jours fériés français et repères saisonniers.",
    "Botanical artwork, French holidays, and seasonal reminders.",
    {
      mode: "wall",
      styleId: "botanical",
      year: 2027,
      month: 0,
      title: "Les saisons 2027",
      selectedVisualId: "seasons-01-01",
      showHolidays: true,
      events: [
        { month: 0, day: 6, label: "Galette des rois", color: "amber" },
        { month: 2, day: 20, label: "Premier jour du printemps", color: "green" },
      ],
    }
  ),
  createCalendarPreset(
    "desk-minimal",
    "Calendrier de bureau minimaliste",
    "Minimal Desk Calendar",
    "Format chevalet, lignes épurées et rendez-vous personnels.",
    "Desk-stand layout, clean lines, and personal appointments.",
    {
      mode: "desk",
      styleId: "midnight",
      year: 2027,
      month: 3,
      title: "Notes & rendez-vous",
      selectedVisualId: "geometry-03-02",
      printPaper: "Letter",
      printOrientation: "landscape",
      events: [
        { month: 3, day: 7, label: "Rendez-vous", color: "blue" },
        { month: 3, day: 22, label: "Idée à retenir", color: "violet" },
      ],
    }
  ),
  createCalendarPreset(
    "year-at-a-glance",
    "Vue annuelle · 12 mois",
    "Year at a Glance · 12 Months",
    "Toute l’année, avec repères France / États-Unis et vue imprimable.",
    "A full-year overview with France / US holidays and print layout.",
    {
      mode: "year",
      styleId: "terracotta",
      year: 2027,
      month: -1,
      monthCount: 12,
      title: "Une année à votre image",
      selectedVisualId: "landscapes-01-01",
      printPaper: "A4",
      printOrientation: "landscape",
      weekStartsOn: 0,
      showHolidays: true,
      holidayRegion: "both",
      events: [
        { month: 0, day: 8, label: "Reprise des projets", color: "coral" },
        { month: 8, day: 1, label: "Rentrée", color: "blue" },
      ],
    }
  ),
  createCalendarPreset(
    "weekly-organizer",
    "Semainier / agenda",
    "Weekly Planner",
    "Une semaine d’organisation, avec tâches et priorités.",
    "A weekly planning page for tasks and priorities.",
    {
      mode: "week",
      styleId: "botanical",
      year: 2027,
      month: 5,
      title: "Ma semaine organisée",
      selectedVisualId: "lifestyle-02-01",
      weekStartsOn: 1,
      events: [
        { month: 5, day: 1, label: "Planifier la semaine", color: "green" },
        { month: 5, day: 3, label: "Priorité", color: "coral" },
      ],
    }
  ),
  createCalendarPreset(
    "seasonal-presentation",
    "Pack de présentation saisonnier",
    "Seasonal Presentation Pack",
    "Composition éditoriale autour des couleurs d’automne.",
    "An editorial composition in warm autumn colors.",
    {
      mode: "pack",
      styleId: "terracotta",
      year: 2027,
      month: 8,
      title: "L’automne en couleurs",
      selectedVisualId: "seasons-06-01",
      showHolidays: true,
      holidayRegion: "fr",
      events: [
        { month: 8, day: 22, label: "Équinoxe d’automne", color: "amber" },
        { month: 9, day: 31, label: "Halloween", color: "coral" },
      ],
    }
  ),
  createCalendarPreset(
    "a4-quarter",
    "Édition impression A4 · trimestre",
    "A4 Print Edition · Quarter",
    "Trois pages mensuelles en portrait, prêtes à imprimer.",
    "Three portrait monthly pages, ready to print.",
    {
      mode: "month",
      styleId: "botanical",
      year: 2027,
      month: 9,
      monthCount: 3,
      title: "Les beaux jours",
      selectedVisualId: "botanical-04-02",
      printPaper: "A4",
      printOrientation: "portrait",
      showHolidays: true,
      holidayRegion: "fr",
      events: [
        { month: 9, day: 31, label: "Halloween", color: "coral" },
        { month: 10, day: 20, label: "Préparer les fêtes", color: "amber" },
      ],
    }
  ),
  createCalendarPreset(
    "letter-half-year",
    "Édition Letter · semestre",
    "Letter Edition · Half Year",
    "Six mois en paysage, en anglais, avec jours fériés américains.",
    "Six landscape months in English, with US public holidays.",
    {
      mode: "spread",
      styleId: "midnight",
      year: 2027,
      month: 6,
      monthCount: 6,
      title: "Summer & beyond",
      selectedVisualId: "landscapes-05-02",
      printPaper: "Letter",
      printOrientation: "landscape",
      language: "en",
      weekStartsOn: 0,
      showHolidays: true,
      holidayRegion: "us",
      events: [
        { month: 6, day: 4, label: "Summer picnic", color: "amber" },
        { month: 10, day: 25, label: "Thanksgiving dinner", color: "coral" },
      ],
    }
  ),
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

function localeTag(language: CalendarLanguage): string {
  return language === "fr" ? "fr-FR" : "en-US";
}

function getMonthNames(language: CalendarLanguage): string[] {
  return Array.from({ length: 12 }, (_, month) =>
    new Intl.DateTimeFormat(localeTag(language), { month: "long" }).format(
      new Date(2027, month, 1)
    )
  );
}

function getWeekdayNames(
  language: CalendarLanguage,
  weekStartsOn: WeekStartsOn,
  narrow = false
): string[] {
  return Array.from({ length: 7 }, (_, index) => {
    const weekdayOffset = weekStartsOn === 0 ? index : index + 1;
    return new Intl.DateTimeFormat(localeTag(language), {
      weekday: narrow ? "narrow" : "short",
    })
      .format(new Date(2024, 0, 7 + weekdayOffset))
      .replace(".", "")
      .toLocaleUpperCase(localeTag(language));
  });
}

function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getDaysInMonth(year: number, month: number): number {
  if (month === 1) {
    const leapYear =
      year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return leapYear ? 29 : 28;
  }
  return [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month] ?? 31;
}

function remapEventDate(
  date: string,
  targetYear: number,
  targetMonth?: number
): { date: string; dayAdjusted: boolean } {
  const [, sourceMonthText, sourceDayText] = date.split("-");
  const month = targetMonth ?? Number(sourceMonthText) - 1;
  const sourceDay = Number(sourceDayText);
  const day = Math.min(sourceDay, getDaysInMonth(targetYear, month));
  return {
    date: dateKey(targetYear, month, day),
    dayAdjusted: sourceDay !== day,
  };
}

function eventIdentity(event: Pick<CalendarEvent, "date" | "label" | "color">) {
  return JSON.stringify([event.date, event.label, event.color]);
}

function getEventColor(colorId: CalendarEventColor): string {
  return eventColors.find((color) => color.id === colorId)?.hex ?? "#c65d4b";
}

function isCalendarEventColor(value: unknown): value is CalendarEventColor {
  return eventColors.some((color) => color.id === value);
}

function isStoredCalendarEvent(value: unknown): value is CalendarEvent {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    !("date" in value) ||
    !("label" in value) ||
    !("color" in value)
  ) {
    return false;
  }

  if (
    typeof value.id !== "string" ||
    typeof value.date !== "string" ||
    typeof value.label !== "string" ||
    !isCalendarEventColor(value.color) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    value.label.trim().length === 0
  ) {
    return false;
  }

  const [year, month, day] = value.date.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function parseCalendarEventExport(
  value: unknown,
  language: CalendarLanguage
): CalendarEvent[] {
  const invalid = (fr: string, en: string): never => {
    throw new Error(language === "fr" ? fr : en);
  };

  if (typeof value !== "object" || value === null) {
    return invalid("Le document JSON doit être un objet d’export.", "The JSON document must be an export object.");
  }

  const data = value as Record<string, unknown>;
  if (data.format !== "calendar-studio-events") {
    return invalid(
      "Le champ « format » n’identifie pas un export du studio.",
      "The “format” field does not identify a studio export."
    );
  }
  if (data.version !== 1) {
    return invalid(
      "Cette version du fichier JSON n’est pas prise en charge.",
      "This JSON file version is not supported."
    );
  }
  if (
    typeof data.exportedAt !== "string" ||
    !Number.isFinite(Date.parse(data.exportedAt))
  ) {
    return invalid(
      "La métadonnée « exportedAt » est absente ou invalide.",
      "The “exportedAt” metadata is missing or invalid."
    );
  }
  if (
    typeof data.selectedYear !== "number" ||
    !Number.isInteger(data.selectedYear) ||
    data.selectedYear < 1 ||
    data.selectedYear > 9999
  ) {
    return invalid(
      "La métadonnée « selectedYear » est invalide.",
      "The “selectedYear” metadata is invalid."
    );
  }
  if (!Array.isArray(data.events)) {
    return invalid("Le champ « events » doit être une liste.", "The “events” field must be an array.");
  }
  if (data.events.length > MAX_IMPORTED_EVENTS) {
    return invalid(
      `Le fichier dépasse la limite de ${MAX_IMPORTED_EVENTS} événements.`,
      `The file exceeds the limit of ${MAX_IMPORTED_EVENTS} events.`
    );
  }

  const events: CalendarEvent[] = [];
  const ids = new Set<string>();
  for (const [index, item] of data.events.entries()) {
    if (!isStoredCalendarEvent(item)) {
      return invalid(
        `L’événement ${index + 1} contient des champs invalides.`,
        `Event ${index + 1} contains invalid fields.`
      );
    }
    if (item.id.trim().length === 0 || item.id.length > 120) {
      return invalid(
        `L’identifiant de l’événement ${index + 1} est invalide.`,
        `The ID for event ${index + 1} is invalid.`
      );
    }
    if (item.label.length > 80) {
      return invalid(
        `Le libellé de l’événement ${index + 1} dépasse 80 caractères.`,
        `The label for event ${index + 1} exceeds 80 characters.`
      );
    }
    if (ids.has(item.id)) {
      return invalid(
        `L’identifiant « ${item.id} » apparaît plusieurs fois.`,
        `The ID “${item.id}” appears more than once.`
      );
    }
    ids.add(item.id);
    events.push({
      id: item.id,
      date: item.date,
      label: item.label,
      color: item.color,
    });
  }

  return events.sort((left, right) => left.date.localeCompare(right.date));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAiRenderStyle(value: unknown): value is AiRenderStyle {
  return aiRenderStyles.some((item) => item.id === value);
}

function parseCalendarProjectState(
  value: unknown,
  language: CalendarLanguage
): CalendarProjectState {
  const invalid = (fr: string, en: string): never => {
    throw new Error(language === "fr" ? fr : en);
  };
  if (!isRecord(value)) {
    return invalid("Les réglages du projet sont invalides.", "Project settings are invalid.");
  }

  const state = value;
  const aiRenderStyle =
    state.aiRenderStyle === undefined ? "photorealistic" : state.aiRenderStyle;
  if (!isAiRenderStyle(aiRenderStyle)) {
    return invalid("Le style de rendu IA est invalide.", "The AI render style is invalid.");
  }
  if (!modes.some((item) => item.id === state.mode)) {
    return invalid("Le format de mockup est invalide.", "The mockup format is invalid.");
  }
  if (!styles.some((item) => item.id === state.styleId)) {
    return invalid("Le style graphique est invalide.", "The visual style is invalid.");
  }
  if (
    typeof state.year !== "number" ||
    !Number.isInteger(state.year) ||
    state.year < 1 ||
    state.year > 9999
  ) {
    return invalid("L’année du projet est invalide.", "The project year is invalid.");
  }
  if (
    typeof state.month !== "number" ||
    !Number.isInteger(state.month) ||
    state.month < -1 ||
    state.month > 11
  ) {
    return invalid("Le mois du projet est invalide.", "The project month is invalid.");
  }
  if (![1, 3, 6, 12].includes(state.monthCount as number)) {
    return invalid("La durée multi-mois est invalide.", "The multi-month duration is invalid.");
  }
  if (state.printPaper !== "A4" && state.printPaper !== "Letter") {
    return invalid("Le format papier est invalide.", "The print paper size is invalid.");
  }
  if (
    state.printOrientation !== "portrait" &&
    state.printOrientation !== "landscape"
  ) {
    return invalid("L’orientation d’impression est invalide.", "The print orientation is invalid.");
  }
  if (state.language !== "fr" && state.language !== "en") {
    return invalid("La langue du calendrier est invalide.", "The calendar language is invalid.");
  }
  if (state.weekStartsOn !== 0 && state.weekStartsOn !== 1) {
    return invalid("Le premier jour de la semaine est invalide.", "The week start day is invalid.");
  }
  if (typeof state.showHolidays !== "boolean") {
    return invalid("Le réglage des jours fériés est invalide.", "The holiday setting is invalid.");
  }
  if (
    state.holidayRegion !== "fr" &&
    state.holidayRegion !== "us" &&
    state.holidayRegion !== "both"
  ) {
    return invalid("La région des jours fériés est invalide.", "The holiday region is invalid.");
  }
  if (typeof state.title !== "string" || state.title.length > 36) {
    return invalid("Le titre du projet est invalide.", "The project title is invalid.");
  }
  if (
    state.selectedVisualId !== null &&
    (typeof state.selectedVisualId !== "string" ||
      !calendarVisuals.some((visual) => visual.id === state.selectedVisualId))
  ) {
    return invalid("Le visuel intégré est introuvable.", "The selected built-in visual was not found.");
  }
  if (
    state.customImageDataUrl !== null &&
    (typeof state.customImageDataUrl !== "string" ||
      state.customImageDataUrl.length > MAX_FILE_SIZE * 1.4 + 1024 ||
      !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
        state.customImageDataUrl
      ))
  ) {
    return invalid("L’image personnalisée du projet est invalide.", "The project's custom image is invalid.");
  }
  const sceneImageDataUrl = state.sceneImageDataUrl ?? null;
  if (
    sceneImageDataUrl !== null &&
    (typeof sceneImageDataUrl !== "string" ||
      (!calendarPhotoPaths.has(sceneImageDataUrl) &&
        (sceneImageDataUrl.length > MAX_FILE_SIZE * 1.4 + 1024 ||
          !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
            sceneImageDataUrl
          ))))
  ) {
    return invalid("L’image de scène du projet est invalide.", "The project's scene image is invalid.");
  }
  if (state.selectedVisualId !== null && state.customImageDataUrl !== null) {
    return invalid(
      "Le projet ne peut contenir qu’un seul visuel actif.",
      "A project can only contain one active visual."
    );
  }

  const eventExport = {
    format: "calendar-studio-events",
    version: 1,
    exportedAt: new Date().toISOString(),
    selectedYear: state.year,
    events: state.events,
  };
  const events = parseCalendarEventExport(eventExport, language);
  return {
    mode: state.mode as PresentationMode,
    styleId: state.styleId as CalendarStyle,
    year: state.year,
    month: state.month,
    monthCount: state.monthCount as MonthCount,
    printPaper: state.printPaper,
    printOrientation: state.printOrientation,
    language: state.language,
    weekStartsOn: state.weekStartsOn,
    showHolidays: state.showHolidays,
    holidayRegion: state.holidayRegion,
    title: state.title,
    events,
    selectedVisualId: state.selectedVisualId,
    customImageDataUrl: state.customImageDataUrl,
    sceneImageDataUrl,
    aiRenderStyle,
  };
}

function parseCalendarProjectDocument(
  value: unknown,
  language: CalendarLanguage
): { name: string; state: CalendarProjectState } {
  const invalid = (fr: string, en: string): never => {
    throw new Error(language === "fr" ? fr : en);
  };
  if (!isRecord(value)) {
    return invalid("Le fichier JSON doit être un objet projet.", "The JSON file must be a project object.");
  }
  if (value.format !== "calendar-studio-project") {
    return invalid("Ce fichier n’est pas un projet du studio.", "This file is not a studio project.");
  }
  if (value.version !== 1) {
    return invalid("Cette version du projet n’est pas prise en charge.", "This project version is not supported.");
  }
  if (
    typeof value.exportedAt !== "string" ||
    !Number.isFinite(Date.parse(value.exportedAt))
  ) {
    return invalid("La date d’export du projet est invalide.", "The project export timestamp is invalid.");
  }
  if (
    typeof value.name !== "string" ||
    value.name.trim().length === 0 ||
    value.name.length > 60
  ) {
    return invalid("Le nom du projet doit contenir 1 à 60 caractères.", "The project name must contain 1 to 60 characters.");
  }
  return {
    name: value.name.trim(),
    state: parseCalendarProjectState(value.state, language),
  };
}

function parseSavedCalendarProject(value: unknown): SavedCalendarProject {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    value.id.length === 0 ||
    value.id.length > 120 ||
    typeof value.name !== "string" ||
    value.name.trim().length === 0 ||
    value.name.length > 60 ||
    typeof value.createdAt !== "string" ||
    !Number.isFinite(Date.parse(value.createdAt)) ||
    typeof value.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(value.updatedAt))
  ) {
    throw new Error("Un projet enregistré contient des métadonnées invalides.");
  }
  return {
    id: value.id,
    name: value.name.trim(),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    state: parseCalendarProjectState(value.state, "fr"),
  };
}

function mergeCalendarEvents(
  existing: CalendarEvent[],
  imported: CalendarEvent[]
): CalendarEvent[] {
  const merged = [...existing];
  const ids = new Set(existing.map((event) => event.id));
  const identities = new Set(
    existing.map(eventIdentity)
  );

  imported.forEach((event) => {
    const identity = eventIdentity(event);
    if (identities.has(identity)) return;

    let id = event.id;
    let suffix = 1;
    while (ids.has(id)) {
      id = `${event.id}-import-${suffix}`;
      suffix += 1;
    }
    ids.add(id);
    identities.add(identity);
    merged.push({ ...event, id });
  });

  return merged.sort((left, right) => left.date.localeCompare(right.date));
}

function getFranceHolidays(
  year: number,
  language: CalendarLanguage
): CalendarHoliday[] {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const easterMonth = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const easterDay = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = new Date(year, easterMonth, easterDay);
  const moveEaster = (offset: number) => {
    const date = new Date(easter);
    date.setDate(date.getDate() + offset);
    return dateKey(date.getFullYear(), date.getMonth(), date.getDate());
  };
  const frenchNames = [
    ["Jour de l’an", "New Year’s Day"],
    ["Lundi de Pâques", "Easter Monday"],
    ["Fête du Travail", "Labour Day"],
    ["Victoire 1945", "Victory in Europe Day"],
    ["Ascension", "Ascension Day"],
    ["Lundi de Pentecôte", "Whit Monday"],
    ["Fête nationale", "Bastille Day"],
    ["Assomption", "Assumption Day"],
    ["Toussaint", "All Saints’ Day"],
    ["Armistice 1918", "Armistice Day"],
    ["Noël", "Christmas Day"],
  ];
  const fixedDates = [
    [0, 1],
    [4, 1],
    [4, 8],
    [6, 14],
    [7, 15],
    [10, 1],
    [10, 11],
    [11, 25],
  ];
  const movableDates = [
    moveEaster(1),
    moveEaster(39),
    moveEaster(50),
  ];
  const labels = language === "fr" ? 0 : 1;

  return [
    { date: dateKey(year, 0, 1), label: frenchNames[0][labels], color: "#8656a0" },
    { date: movableDates[0], label: frenchNames[1][labels], color: "#8656a0" },
    ...fixedDates.slice(1, 3).map(([month, day], index) => ({
      date: dateKey(year, month, day),
      label: frenchNames[index + 2][labels],
      color: "#8656a0",
    })),
    { date: movableDates[1], label: frenchNames[4][labels], color: "#8656a0" },
    { date: movableDates[2], label: frenchNames[5][labels], color: "#8656a0" },
    ...fixedDates.slice(3).map(([month, day], index) => ({
      date: dateKey(year, month, day),
      label: frenchNames[index + 6][labels],
      color: "#8656a0",
    })),
  ];
}

function nthWeekday(year: number, month: number, weekday: number, nth: number) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const day = 1 + ((weekday - firstWeekday + 7) % 7) + (nth - 1) * 7;
  return dateKey(year, month, day);
}

function lastWeekday(year: number, month: number, weekday: number) {
  const lastDate = new Date(year, month + 1, 0);
  const day =
    lastDate.getDate() - ((lastDate.getDay() - weekday + 7) % 7);
  return dateKey(year, month, day);
}

function getUnitedStatesHolidays(
  year: number,
  language: CalendarLanguage
): CalendarHoliday[] {
  const names =
    language === "fr"
      ? [
          "Jour de l’an",
          "Martin Luther King Jr.",
          "Jour des présidents",
          "Memorial Day",
          "Juneteenth",
          "Jour de l’indépendance",
          "Fête du Travail",
          "Journée des peuples autochtones",
          "Journée des anciens combattants",
          "Thanksgiving",
          "Noël",
        ]
      : [
          "New Year’s Day",
          "Martin Luther King Jr. Day",
          "Presidents’ Day",
          "Memorial Day",
          "Juneteenth",
          "Independence Day",
          "Labor Day",
          "Indigenous Peoples’ Day",
          "Veterans Day",
          "Thanksgiving",
          "Christmas Day",
        ];
  const color = "#3478a8";

  return [
    { date: dateKey(year, 0, 1), label: names[0], color },
    { date: nthWeekday(year, 0, 1, 3), label: names[1], color },
    { date: nthWeekday(year, 1, 1, 3), label: names[2], color },
    { date: lastWeekday(year, 4, 1), label: names[3], color },
    { date: dateKey(year, 5, 19), label: names[4], color },
    { date: dateKey(year, 6, 4), label: names[5], color },
    { date: nthWeekday(year, 8, 1, 1), label: names[6], color },
    { date: nthWeekday(year, 9, 1, 2), label: names[7], color },
    { date: dateKey(year, 10, 11), label: names[8], color },
    { date: nthWeekday(year, 10, 4, 4), label: names[9], color },
    { date: dateKey(year, 11, 25), label: names[10], color },
  ];
}

function getCalendarHolidays(
  year: number,
  showHolidays: boolean,
  holidayRegion: HolidayRegion,
  language: CalendarLanguage
): CalendarHoliday[] {
  if (!showHolidays) return [];
  return [-1, 0, 1].flatMap((offset) => {
    const holidayYear = year + offset;
    return [
      ...(holidayRegion === "fr" || holidayRegion === "both"
        ? getFranceHolidays(holidayYear, language)
        : []),
      ...(holidayRegion === "us" || holidayRegion === "both"
        ? getUnitedStatesHolidays(holidayYear, language)
        : []),
    ];
  });
}

interface CalendarCanvasOptions {
  mode: PresentationMode;
  style: (typeof styles)[number];
  image: HTMLImageElement | null;
  sceneImage: HTMLImageElement | null;
  year: number;
  month: number;
  monthCount: MonthCount;
  title: string;
  language: CalendarLanguage;
  weekStartsOn: WeekStartsOn;
  events: CalendarEvent[];
  showHolidays: boolean;
  holidays: CalendarHoliday[];
  paper: PrintPaper;
  orientation: PrintOrientation;
  printSingleMonth?: boolean;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 0
) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.width - sourceWidth) / 2;
  const sourceY = (image.height - sourceHeight) / 2;

  ctx.save();
  roundedRect(ctx, x, y, width, height, radius);
  ctx.clip();
  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
  ctx.restore();
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  palette: CalendarCanvasOptions["style"]
) {
  ctx.save();
  roundedRect(ctx, x, y, width, height, 12);
  ctx.clip();
  ctx.fillStyle = palette.background;
  ctx.fillRect(x, y, width, height);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.ellipse(x + width * 0.25, y + height * 0.78, width * 0.34, height * 0.5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + width * 0.8, y + height * 0.1, width * 0.32, height * 0.55, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMonthGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  month: number,
  options: CalendarCanvasOptions,
  compact = false,
  year = options.year
) {
  const { style: palette, language, weekStartsOn, events, holidays } =
    options;
  const cellWidth = width / 7;
  const headerSize = compact
    ? Math.max(8, Math.min(15, cellWidth * 0.29))
    : 19;
  const dateSize = compact
    ? Math.max(9, Math.min(17, cellWidth * 0.32))
    : 21;
  const rowHeight = compact
    ? Math.max(12, Math.min(24, cellWidth * 0.43))
    : 43;
  const dateOffset = compact ? headerSize + 8 : 34;
  const firstDay =
    (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const numberOfDays = new Date(year, month + 1, 0).getDate();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${headerSize}px Arial, sans-serif`;
  ctx.fillStyle = palette.accent;
  getWeekdayNames(language, weekStartsOn, cellWidth < 29).forEach(
    (day, index) => {
    ctx.fillText(day, x + cellWidth * (index + 0.5), y);
    }
  );

  ctx.font = `${dateSize}px Arial, sans-serif`;
  for (let date = 1; date <= numberOfDays; date += 1) {
    const position = firstDay + date - 1;
    const column = position % 7;
    const row = Math.floor(position / 7);
    const weekday = (weekStartsOn + column) % 7;
    ctx.fillStyle =
      weekday === 0 || weekday === 6 ? palette.accent : palette.ink;
    const dateY = y + dateOffset + row * rowHeight;
    ctx.fillText(
      String(date),
      x + cellWidth * (column + 0.5),
      dateY
    );

    const key = dateKey(year, month, date);
    const dateEvents = events.filter((item) => item.date === key);
    const dateHolidays = holidays.filter((item) => item.date === key);
    const markers = [
      ...dateEvents.map((item) => getEventColor(item.color)),
      ...dateHolidays.map((item) => item.color),
    ].slice(0, 4);
    if (markers.length > 0) {
      markers.forEach((color, index) => {
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(
          x +
            cellWidth * (column + 0.5) +
            (index - (markers.length - 1) / 2) * (compact ? 5 : 9),
          dateY + (compact ? dateSize * 0.72 : 14),
          compact ? 2 : 3.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      if (!compact && cellWidth > 44) {
        const label = dateEvents[0]?.label ?? dateHolidays[0]?.label ?? "";
        ctx.font = "9px Arial, sans-serif";
        ctx.fillStyle =
          dateEvents.length > 0
            ? getEventColor(dateEvents[0].color)
            : dateHolidays[0].color;
        ctx.fillText(
          label.slice(0, 13),
          x + cellWidth * (column + 0.5),
          dateY + 27,
          cellWidth - 4
        );
        ctx.font = `${dateSize}px Arial, sans-serif`;
      }
    }
  }
}

function drawYearGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  options: CalendarCanvasOptions
) {
  const gap = Math.max(8, width * 0.035);
  const cellWidth = (width - gap * 2) / 3;
  const cellHeight = height / 4;
  const monthNames = getMonthNames(options.language);

  for (let month = 0; month < 12; month += 1) {
    const column = month % 3;
    const row = Math.floor(month / 3);
    const cellX = x + column * (cellWidth + gap);
    const cellY = y + row * cellHeight;
    const headingSize = Math.max(11, Math.min(18, cellWidth * 0.045));
    const monthName = monthNames[month];

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = options.style.accent;
    ctx.font = `600 ${headingSize}px Arial, sans-serif`;
    ctx.fillText(
      monthName[0].toLocaleUpperCase(localeTag(options.language)) +
        monthName.slice(1),
      cellX,
      cellY + headingSize
    );
    drawMonthGrid(
      ctx,
      cellX,
      cellY + headingSize + 9,
      cellWidth,
      month,
      options,
      true
    );
  }
}

function drawPage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  options: CalendarCanvasOptions,
  month: number,
  showImage: boolean
) {
  const { style, image, year, title } = options;
  const monthNames = getMonthNames(options.language);
  const inset = width * 0.09;
  const contentWidth = width - inset * 2;

  ctx.save();
  ctx.shadowColor = "rgba(31, 41, 55, 0.16)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = style.paper;
  ctx.fillRect(x, y, width, height);
  ctx.restore();
  ctx.fillStyle = style.paper;
  ctx.fillRect(x, y, width, height);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = style.accent;
  ctx.font = "600 16px Arial, sans-serif";
  ctx.fillText(title.toLocaleUpperCase(localeTag(options.language)), x + inset, y + 54);

  ctx.fillStyle = style.ink;
  ctx.font = `600 ${Math.max(28, width * 0.046)}px Georgia, serif`;
  const heading =
    month === -1
      ? options.language === "fr"
        ? "Année complète"
        : "Full year"
      : monthNames[month][0].toLocaleUpperCase(localeTag(options.language)) +
        monthNames[month].slice(1);
  ctx.fillText(heading, x + inset, y + 105);

  ctx.textAlign = "right";
  ctx.fillStyle = style.accent;
  ctx.font = `500 ${Math.max(23, width * 0.035)}px Georgia, serif`;
  ctx.fillText(String(year), x + width - inset, y + 104);

  const imageY = y + 132;
  const imageHeight = height * (showImage ? (month === -1 ? 0.28 : 0.43) : 0.12);
  if (showImage) {
    if (image) {
      drawImageCover(ctx, image, x + inset, imageY, contentWidth, imageHeight, 10);
    } else {
      drawPlaceholder(ctx, x + inset, imageY, contentWidth, imageHeight, style);
    }
  }

  const gridY = showImage ? imageY + imageHeight + 44 : imageY + 28;
  if (month === -1) {
    drawYearGrid(
      ctx,
      x + inset,
      gridY,
      contentWidth,
      y + height - 58 - gridY,
      options
    );
  } else {
    drawMonthGrid(ctx, x + inset, gridY, contentWidth, month, options, width < 600);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = style.muted;
  ctx.font = "13px Arial, sans-serif";
  ctx.fillText(
    month === -1
      ? String(year)
      : `${monthNames[month].toLocaleUpperCase(localeTag(options.language))} · ${year}`,
    x + width / 2,
    y + height - 24
  );
}

function printCanvasDimensions(
  paper: PrintPaper,
  orientation: PrintOrientation
) {
  const aspectRatio = paper === "A4" ? 210 / 297 : 8.5 / 11;
  const longEdge = 2200;
  const shortEdge = Math.round(longEdge * aspectRatio);
  return orientation === "portrait"
    ? { width: shortEdge, height: longEdge }
    : { width: longEdge, height: shortEdge };
}

function calendarExportFilename(
  mode: PresentationMode,
  year: number,
  month: number,
  monthCount: MonthCount,
  language: CalendarLanguage,
  variant?: "mockup" | "page"
): string {
  const date = new Date();
  const dateStamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const period =
    month === -1 || mode === "year"
      ? `year-${year}`
      : `${new Intl.DateTimeFormat(localeTag(language), { month: "long" })
          .format(new Date(year, month, 1))
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()}-${year}`;
  const count = monthCount > 1 && mode !== "year" ? `-${monthCount}-months` : "";
  return `calendar-${mode}${variant ? `-${variant}` : ""}-${period}${count}-${dateStamp}.png`;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas PNG encoding returned no data."));
    }, "image/png");
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function drawMultiMonthCalendar(
  canvas: HTMLCanvasElement,
  options: CalendarCanvasOptions,
  count: MonthCount
) {
  const { width, height } = printCanvasDimensions(
    options.paper,
    options.orientation
  );
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = options.style.background;
  ctx.fillRect(0, 0, width, height);

  const pageX = width * 0.055;
  const pageY = height * 0.04;
  const pageWidth = width - pageX * 2;
  const pageHeight = height - pageY * 2;
  ctx.save();
  ctx.shadowColor = "rgba(31, 41, 55, 0.16)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = options.style.paper;
  ctx.fillRect(pageX, pageY, pageWidth, pageHeight);
  ctx.restore();

  const startMonth = options.month === -1 || options.mode === "year"
    ? 0
    : options.month;
  const months = Array.from({ length: count }, (_, index) => {
    const date = new Date(options.year, startMonth + index, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const monthNames = getMonthNames(options.language);
  const inset = pageWidth * 0.055;
  const titleY = pageY + pageHeight * 0.065;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = options.style.accent;
  ctx.font = `600 ${Math.max(20, width * 0.015)}px Arial, sans-serif`;
  ctx.fillText(
    options.title.toLocaleUpperCase(localeTag(options.language)),
    pageX + inset,
    titleY
  );

  const firstMonth = months[0];
  const lastMonth = months[months.length - 1];
  const dateRange = `${monthNames[firstMonth.month]} ${firstMonth.year} — ${monthNames[lastMonth.month]} ${lastMonth.year}`;
  ctx.fillStyle = options.style.ink;
  ctx.font = `600 ${Math.max(32, width * 0.026)}px Georgia, serif`;
  ctx.fillText(
    dateRange,
    pageX + inset,
    titleY + Math.max(48, height * 0.045)
  );

  const imageY = titleY + height * 0.065;
  const imageHeight = Math.min(pageHeight * 0.17, height * 0.16);
  if (options.image) {
    drawImageCover(
      ctx,
      options.image,
      pageX + inset,
      imageY,
      pageWidth - inset * 2,
      imageHeight,
      12
    );
  } else {
    drawPlaceholder(
      ctx,
      pageX + inset,
      imageY,
      pageWidth - inset * 2,
      imageHeight,
      options.style
    );
  }

  const columns =
    count === 1 || (count === 3 && options.orientation === "portrait")
      ? 1
      : count === 6
        ? 2
        : 3;
  const rows = Math.ceil(count / columns);
  const gridX = pageX + inset;
  const gridY = imageY + imageHeight + height * 0.035;
  const gridWidth = pageWidth - inset * 2;
  const gridHeight = pageY + pageHeight - height * 0.055 - gridY;
  const columnGap = gridWidth * 0.035;
  const rowGap = height * 0.018;
  const cellWidth = (gridWidth - columnGap * (columns - 1)) / columns;
  const cellHeight = (gridHeight - rowGap * (rows - 1)) / rows;
  const compact = count >= 6;

  months.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = gridX + column * (cellWidth + columnGap);
    const y = gridY + row * (cellHeight + rowGap);
    const headingSize = Math.max(18, Math.min(30, cellWidth * 0.045));
    const monthName = monthNames[item.month];

    ctx.fillStyle = options.style.accent;
    ctx.font = `600 ${headingSize}px Arial, sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(
      monthName[0].toLocaleUpperCase(localeTag(options.language)) +
        monthName.slice(1),
      x,
      y + headingSize
    );
    drawMonthGrid(
      ctx,
      x,
      y + headingSize + 10,
      cellWidth,
      item.month,
      options,
      compact,
      item.year
    );
  });
}

function drawCalendar(
  canvas: HTMLCanvasElement,
  options: CalendarCanvasOptions
) {
  const monthCount =
    options.month === -1 || options.mode === "year" ? 12 : options.monthCount;
  if (monthCount > 1 || options.printSingleMonth) {
    drawMultiMonthCalendar(
      canvas,
      options,
      options.printSingleMonth ? 1 : monthCount
    );
    return;
  }

  const dimensions =
    options.mode === "month" || options.mode === "wall"
      ? {
          width: 1200,
          height: options.mode === "wall" ? 1650 : 1500,
        }
      : options.mode === "year" || options.mode === "desk"
        ? { width: 1600, height: 1200 }
        : options.mode === "stair"
          ? { width: 1200, height: 1500 }
        : { width: 1600, height: 1100 };
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (
    options.sceneImage &&
    (options.mode === "wall" ||
      options.mode === "desk" ||
      options.mode === "stair")
  ) {
    drawImageCover(
      ctx,
      options.sceneImage,
      0,
      0,
      canvas.width,
      canvas.height
    );
    if (options.mode === "wall") {
      const pageX = 270;
      const pageY = 95;
      const pageWidth = 660;
      const pageHeight = 1040;
      drawPage(ctx, pageX, pageY, pageWidth, pageHeight, options, options.month, true);
      ctx.strokeStyle = options.style.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pageX + 80, pageY - 15);
      ctx.lineTo(pageX + pageWidth - 80, pageY - 15);
      ctx.stroke();
    } else if (options.mode === "desk") {
      const pageX = 480;
      const pageY = 95;
      const pageWidth = 640;
      const pageHeight = 790;
      ctx.fillStyle = "rgba(54, 42, 31, 0.32)";
      ctx.beginPath();
      ctx.moveTo(pageX + 38, pageY + pageHeight - 10);
      ctx.lineTo(pageX + pageWidth / 2, pageY + pageHeight + 155);
      ctx.lineTo(pageX + pageWidth - 38, pageY + pageHeight - 10);
      ctx.closePath();
      ctx.fill();
      drawPage(ctx, pageX, pageY, pageWidth, pageHeight, options, options.month, true);
    } else {
      const pageX = 170;
      const pageY = 100;
      const pageWidth = 620;
      const pageHeight = 990;
      drawPage(ctx, pageX, pageY, pageWidth, pageHeight, options, options.month, true);
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(20, 650);
      ctx.lineTo(980, 100);
      ctx.stroke();
    }
    return;
  }

  ctx.fillStyle = options.style.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (options.mode === "month") {
    drawPage(ctx, 120, 60, 960, 1380, options, options.month, true);
    return;
  }

  if (options.mode === "spread") {
    const pageWidth = 680;
    const pageHeight = 920;
    const left = 120;
    const top = 90;
    drawPage(ctx, left, top, pageWidth, pageHeight, options, options.month, true);
    ctx.fillStyle = "rgba(40, 59, 50, 0.12)";
    ctx.fillRect(left + pageWidth, top + 14, 8, pageHeight - 28);
    ctx.fillStyle = options.style.paper;
    ctx.fillRect(left + pageWidth + 8, top, pageWidth, pageHeight);

    const x = left + pageWidth + 8;
    const inset = 64;
    ctx.textAlign = "left";
    ctx.fillStyle = options.style.accent;
    ctx.font = "600 17px Arial, sans-serif";
    ctx.fillText(options.title.toLocaleUpperCase(localeTag(options.language)), x + inset, top + 74);
    ctx.fillStyle = options.style.ink;
    ctx.font = "600 44px Georgia, serif";
    const monthLabel =
      options.month === -1
        ? options.language === "fr"
          ? "Année complète"
          : "Full year"
        : getMonthNames(options.language)[options.month];
    ctx.fillText(monthLabel, x + inset, top + 144);
    ctx.textAlign = "right";
    ctx.fillStyle = options.style.accent;
    ctx.font = "34px Georgia, serif";
    ctx.fillText(String(options.year), x + pageWidth - inset, top + 142);
    if (options.month === -1) {
      drawYearGrid(
        ctx,
        x + inset,
        top + 210,
        pageWidth - inset * 2,
        pageHeight - 260,
        options
      );
    } else {
      drawMonthGrid(
        ctx,
        x + inset,
        top + 240,
        pageWidth - inset * 2,
        options.month,
        options
      );
    }
    ctx.textAlign = "center";
    ctx.fillStyle = options.style.muted;
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText(
      options.language === "fr" ? "UNE ANNÉE À VOTRE IMAGE" : "A YEAR, YOUR WAY",
      x + pageWidth / 2,
      top + pageHeight - 34
    );
    return;
  }

  if (options.mode === "wall") {
    const pageX = 140;
    const pageY = 165;
    const pageWidth = 920;
    const pageHeight = 1420;

    ctx.strokeStyle = options.style.ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(500, 48);
    ctx.quadraticCurveTo(600, 5, 700, 48);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(340, 122);
    ctx.lineTo(860, 122);
    ctx.stroke();

    drawPage(
      ctx,
      pageX,
      pageY,
      pageWidth,
      pageHeight,
      options,
      options.month,
      true
    );
    for (let index = 0; index < 13; index += 1) {
      const x = pageX + 16 + index * ((pageWidth - 32) / 12);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, pageY + 2, 8, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }

  if (options.mode === "desk") {
    const pageX = 455;
    const pageY = 80;
    const pageWidth = 690;
    const pageHeight = 850;

    ctx.fillStyle = "#d1b99e";
    ctx.fillRect(0, 940, canvas.width, 260);

    ctx.fillStyle = "rgba(60, 45, 32, 0.1)";
    ctx.beginPath();
    ctx.ellipse(800, 967, 390, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#b8a58d";
    ctx.beginPath();
    ctx.moveTo(440, 910);
    ctx.lineTo(800, 860);
    ctx.lineTo(1160, 910);
    ctx.lineTo(1160, 960);
    ctx.lineTo(800, 1000);
    ctx.lineTo(440, 960);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = options.style.muted;
    ctx.beginPath();
    ctx.moveTo(510, 900);
    ctx.lineTo(800, 635);
    ctx.lineTo(1090, 900);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = options.style.accent;
    ctx.beginPath();
    ctx.moveTo(625, 870);
    ctx.lineTo(800, 710);
    ctx.lineTo(975, 870);
    ctx.closePath();
    ctx.fill();

    drawPage(
      ctx,
      pageX,
      pageY,
      pageWidth,
      pageHeight,
      options,
      options.month,
      true
    );
    return;
  }

  if (options.mode === "stair") {
    const wall = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    wall.addColorStop(0, "#e9e1d7");
    wall.addColorStop(1, "#c7b9aa");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(68, 52, 39, 0.12)";
    ctx.fillRect(0, 1090, canvas.width, 410);
    for (let step = 0; step < 6; step += 1) {
      const x = 485 + step * 118;
      const y = 1160 - step * 118;
      ctx.fillStyle = step % 2 === 0 ? "#8f7764" : "#a58b76";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 690, y - 64);
      ctx.lineTo(x + 690, y - 5);
      ctx.lineTo(x, y + 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d9cabb";
      ctx.fillRect(x, y + 60, 690, 118);
    }
    ctx.strokeStyle = "#5f554d";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(520, 1080);
    ctx.lineTo(1180, 370);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(520, 1060);
    ctx.lineTo(1180, 350);
    ctx.stroke();
    drawPage(ctx, 95, 120, 520, 990, options, options.month, true);
    return;
  }

  if (options.mode === "year") {
    const pageX = 80;
    const pageY = 55;
    const pageWidth = 1440;
    const pageHeight = 1090;
    const inset = 72;

    ctx.save();
    ctx.shadowColor = "rgba(31, 41, 55, 0.16)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = options.style.paper;
    ctx.fillRect(pageX, pageY, pageWidth, pageHeight);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = options.style.accent;
    ctx.font = "600 18px Arial, sans-serif";
    ctx.fillText(options.title.toLocaleUpperCase(localeTag(options.language)), 800, 112);
    ctx.fillStyle = options.style.ink;
    ctx.font = "600 48px Georgia, serif";
    ctx.fillText(String(options.year), 800, 174);

    if (options.image) {
      drawImageCover(
        ctx,
        options.image,
        pageX + inset,
        pageY + 82,
        110,
        92,
        8
      );
    }

    drawYearGrid(
      ctx,
      pageX + inset,
      pageY + 205,
      pageWidth - inset * 2,
      pageHeight - 250,
      options
    );
    return;
  }

  if (options.mode === "week") {
    const pageX = 100;
    const pageY = 70;
    const pageWidth = 1400;
    const pageHeight = 960;
    const inset = 70;

    ctx.save();
    ctx.shadowColor = "rgba(31, 41, 55, 0.16)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = options.style.paper;
    ctx.fillRect(pageX, pageY, pageWidth, pageHeight);
    ctx.restore();

    ctx.textAlign = "left";
    ctx.fillStyle = options.style.accent;
    ctx.font = "600 17px Arial, sans-serif";
    ctx.fillText(options.title.toLocaleUpperCase(localeTag(options.language)), pageX + inset, pageY + 58);
    ctx.fillStyle = options.style.ink;
    ctx.font = "600 42px Georgia, serif";
    ctx.fillText(
      options.language === "fr" ? "Ma semaine" : "My week",
      pageX + inset,
      pageY + 112
    );

    const activeMonth = options.month === -1 ? 0 : options.month;
    const startDate = new Date(options.year, activeMonth, 1);
    startDate.setDate(
      startDate.getDate() -
        ((startDate.getDay() - options.weekStartsOn + 7) % 7)
    );
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    const formatDate = (date: Date) =>
      new Intl.DateTimeFormat(localeTag(options.language), {
        day: "numeric",
        month: "long",
      }).format(date);
    ctx.textAlign = "right";
    ctx.fillStyle = options.style.accent;
    ctx.font = "17px Arial, sans-serif";
    ctx.fillText(
      `${formatDate(startDate)} — ${formatDate(endDate)} ${endDate.getFullYear()}`,
      pageX + pageWidth - inset,
      pageY + 105
    );

    const imageX = pageX + inset;
    const imageY = pageY + 145;
    const imageWidth = pageWidth - inset * 2;
    const imageHeight = 190;
    if (options.image) {
      drawImageCover(
        ctx,
        options.image,
        imageX,
        imageY,
        imageWidth,
        imageHeight,
        10
      );
    } else {
      drawPlaceholder(
        ctx,
        imageX,
        imageY,
        imageWidth,
        imageHeight,
        options.style
      );
    }

    const daysTop = imageY + imageHeight + 32;
    const dayWidth = imageWidth / 7;
    ctx.textAlign = "center";
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);
      const x = imageX + day * dayWidth;
      const dayEvents = options.events.filter(
        (item) =>
          item.date === dateKey(date.getFullYear(), date.getMonth(), date.getDate())
      );
      const dayHolidays = options.holidays.filter(
        (item) =>
          item.date === dateKey(date.getFullYear(), date.getMonth(), date.getDate())
      );
      const markers = [
        ...dayEvents.map((item) => getEventColor(item.color)),
        ...dayHolidays.map((item) => item.color),
      ].slice(0, 4);
      ctx.fillStyle = options.style.accent;
      ctx.font = "600 15px Arial, sans-serif";
      ctx.fillText(
        new Intl.DateTimeFormat(localeTag(options.language), {
          weekday: "short",
        })
          .format(date)
          .replace(".", "")
          .toLocaleUpperCase(localeTag(options.language)),
        x + dayWidth / 2,
        daysTop
      );
      ctx.fillStyle = options.style.ink;
      ctx.font = "22px Georgia, serif";
      ctx.fillText(String(date.getDate()), x + dayWidth / 2, daysTop + 34);
      if (markers.length > 0) {
        markers.forEach((color, index) => {
          ctx.beginPath();
          ctx.fillStyle = color;
          ctx.arc(
            x +
              dayWidth / 2 +
              (index - (markers.length - 1) / 2) * 10,
            daysTop + 51,
            3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        });
        ctx.fillStyle = dayEvents[0]
          ? getEventColor(dayEvents[0].color)
          : dayHolidays[0].color;
        ctx.font = "12px Arial, sans-serif";
        ctx.fillText(
          [...dayEvents.map((item) => item.label), ...dayHolidays.map((item) => item.label)]
            .join(" · ")
            .slice(0, 28),
          x + dayWidth / 2,
          daysTop + 70,
          dayWidth - 12
        );
      }
      ctx.strokeStyle = options.style.muted;
      ctx.lineWidth = 1;
      for (let line = 0; line < 5; line += 1) {
        const lineY = daysTop + (markers.length > 0 ? 96 : 72) + line * 42;
        ctx.beginPath();
        ctx.moveTo(x + 10, lineY);
        ctx.lineTo(x + dayWidth - 10, lineY);
        ctx.stroke();
      }
    }
    return;
  }

  const cardWidth = 490;
  const cardHeight = 850;
  const cards =
    options.month === -1
      ? [
          { month: -1, x: 280, y: 145, angle: -0.12 },
          { month: -1, x: 560, y: 105, angle: 0.075 },
          { month: -1, x: 830, y: 155, angle: 0.16 },
        ]
      : [
          {
            month: (options.month + 2) % 12,
            x: 280,
            y: 145,
            angle: -0.12,
          },
          {
            month: (options.month + 1) % 12,
            x: 560,
            y: 105,
            angle: 0.075,
          },
          { month: options.month, x: 830, y: 155, angle: 0.16 },
        ];

  cards.forEach((card) => {
    ctx.save();
    ctx.translate(card.x + cardWidth / 2, card.y + cardHeight / 2);
    ctx.rotate(card.angle);
    drawPage(
      ctx,
      -cardWidth / 2,
      -cardHeight / 2,
      cardWidth,
      cardHeight,
      options,
      card.month,
      true
    );
    ctx.restore();
  });
}

export default function CalendarStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<PresentationMode>("month");
  const [styleId, setStyleId] = useState<CalendarStyle>("botanical");
  const [year, setYear] = useState(2027);
  const [month, setMonth] = useState(0);
  const [monthCount, setMonthCount] = useState<MonthCount>(1);
  const [printPaper, setPrintPaper] = useState<PrintPaper>("A4");
  const [printOrientation, setPrintOrientation] =
    useState<PrintOrientation>("portrait");
  const [language, setLanguage] = useState<CalendarLanguage>("fr");
  const [weekStartsOn, setWeekStartsOn] = useState<WeekStartsOn>(1);
  const [showHolidays, setShowHolidays] = useState(false);
  const [holidayRegion, setHolidayRegion] = useState<HolidayRegion>("fr");
  const [title, setTitle] = useState("Mon calendrier");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [eventStorageReady, setEventStorageReady] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedCalendarProject[]>([]);
  const [projectStorageReady, setProjectStorageReady] = useState(false);
  const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("Mon projet calendrier");
  const [renamingProjectId, setRenamingProjectId] = useState<string | null>(
    null
  );
  const [renameProjectName, setRenameProjectName] = useState("");
  const [projectNotice, setProjectNotice] = useState<string | null>(null);
  const [eventImportMode, setEventImportMode] = useState<"merge" | "replace">(
    "merge"
  );
  const [duplicateScope, setDuplicateScope] =
    useState<EventDuplicationScope>("month");
  const [duplicateSourceYear, setDuplicateSourceYear] = useState(2027);
  const [duplicateTargetYear, setDuplicateTargetYear] = useState(2028);
  const [duplicateSourceMonth, setDuplicateSourceMonth] = useState(0);
  const [duplicateTargetMonth, setDuplicateTargetMonth] = useState(0);
  const [skipExactDuplicates, setSkipExactDuplicates] = useState(true);
  const [lastDuplication, setLastDuplication] =
    useState<LastEventDuplication | null>(null);
  const [eventDate, setEventDate] = useState("2027-01-01");
  const [eventLabel, setEventLabel] = useState("");
  const [eventColor, setEventColor] =
    useState<CalendarEventColor>("coral");
  const [eventNotice, setEventNotice] = useState<string | null>(null);
  const [customImageDataUrl, setCustomImageDataUrl] = useState<string | null>(
    null
  );
  const [sceneImageDataUrl, setSceneImageDataUrl] = useState<string | null>(
    null
  );
  const [sceneImage, setSceneImage] = useState<HTMLImageElement | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [activeQuickPromptId, setActiveQuickPromptId] = useState<string | null>(
    null
  );
  const [aiGenerationType, setAiGenerationType] = useState<"artwork" | "scene">(
    "artwork"
  );
  const [aiRenderStyle, setAiRenderStyle] =
    useState<AiRenderStyle>("photorealistic");
  const [sceneFormat, setSceneFormat] = useState<AiSceneFormat>("wall");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [isReadingCustomImage, setIsReadingCustomImage] = useState(false);
  const [selectedVisualId, setSelectedVisualId] = useState<string | null>(null);
  const [visualCategory, setVisualCategory] = useState<
    "all" | CalendarVisualCategoryId
  >("all");
  const [visualQuery, setVisualQuery] = useState("");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [bulkExportScope, setBulkExportScope] =
    useState<BulkExportScope>("formats");
  const [bulkExportProgress, setBulkExportProgress] =
    useState<BulkExportProgress | null>(null);
  const [isBulkExporting, setIsBulkExporting] = useState(false);
  const importFileRef = useRef<HTMLInputElement>(null);
  const projectFileRef = useRef<HTMLInputElement>(null);
  const imageReaderRef = useRef<FileReader | null>(null);

  const style = styles.find((item) => item.id === styleId) ?? styles[0];
  const monthNames = getMonthNames(language);
  const selectedVisual = calendarVisuals.find(
    (visual) => visual.id === selectedVisualId
  );
  const normalizedVisualQuery = visualQuery.trim().toLocaleLowerCase("fr-FR");
  const activeMonthCount: MonthCount =
    month === -1 || mode === "year" ? 12 : monthCount;
  const filteredVisuals = calendarVisuals.filter((visual) => {
    const matchesCategory =
      visualCategory === "all" || visual.category === visualCategory;
    const matchesQuery =
      !normalizedVisualQuery ||
      `${visual.name} ${visual.description}`
        .toLocaleLowerCase("fr-FR")
        .includes(normalizedVisualQuery);
    return matchesCategory && matchesQuery;
  });
  const imageSourceUrl =
    customImageDataUrl ?? selectedVisual?.src ?? null;
  const sceneImageSourceUrl = sceneImageDataUrl;
  const duplicateSourceEvents = events.filter((item) => {
    const matchesYear = Number(item.date.slice(0, 4)) === duplicateSourceYear;
    return (
      matchesYear &&
      (duplicateScope === "year" ||
        Number(item.date.slice(5, 7)) - 1 === duplicateSourceMonth)
    );
  });
  const duplicatePlan = duplicateSourceEvents.map((item) => ({
    event: item,
    ...remapEventDate(
      item.date,
      duplicateTargetYear,
      duplicateScope === "month" ? duplicateTargetMonth : undefined
    ),
  }));
  const duplicatePlanToAdd = (() => {
    if (!skipExactDuplicates) return duplicatePlan;
    const identities = new Set(events.map(eventIdentity));
    return duplicatePlan.filter(({ event, date }) => {
      const identity = eventIdentity({
        date,
        label: event.label,
        color: event.color,
      });
      if (identities.has(identity)) return false;
      identities.add(identity);
      return true;
    });
  })();
  const duplicateAdjustedCount = duplicatePlanToAdd.filter(
    (item) => item.dayAdjusted
  ).length;
  const duplicateCount = duplicatePlanToAdd.length;
  const currentEventIds = new Set(events.map((item) => item.id));
  const undoableDuplicateCount = lastDuplication
    ? lastDuplication.eventIds.filter((id) => currentEventIds.has(id)).length
    : 0;

  useEffect(() => {
    try {
      const savedEvents = window.localStorage.getItem(EVENT_STORAGE_KEY);
      if (savedEvents) {
        const parsed: unknown = JSON.parse(savedEvents);
        if (!Array.isArray(parsed)) {
          throw new Error("Saved calendar events must be an array.");
        }

        const validEvents = parsed.filter(isStoredCalendarEvent);
        if (validEvents.length !== parsed.length) {
          setError(
            "Certaines dates enregistrées sont invalides et ont été ignorées."
          );
        }
        setEvents(validEvents);
      }
      setEventStorageReady(true);
    } catch (storageError) {
      console.error("Could not load saved calendar events:", storageError);
      setError(
        "Impossible de lire les événements enregistrés dans ce navigateur."
      );
    }
  }, []);

  useEffect(() => {
    try {
      const savedProjectsJson =
        window.localStorage.getItem(PROJECT_STORAGE_KEY);
      if (!savedProjectsJson) {
        setProjectStorageReady(true);
        return;
      }

      const parsed: unknown = JSON.parse(savedProjectsJson);
      if (!Array.isArray(parsed)) {
        throw new Error("Saved calendar projects must be an array.");
      }

      const loadedProjects: SavedCalendarProject[] = [];
      const ids = new Set<string>();
      let invalidCount = 0;
      parsed.forEach((value) => {
        try {
          const project = parseSavedCalendarProject(value);
          if (ids.has(project.id)) {
            throw new Error("Duplicate saved project ID.");
          }
          ids.add(project.id);
          loadedProjects.push(project);
        } catch (projectError) {
          console.error("Ignoring invalid saved calendar project:", projectError);
          invalidCount += 1;
        }
      });
      setSavedProjects(loadedProjects);
      if (invalidCount > 0) {
        setError(
          `${invalidCount} projet(s) enregistré(s) invalide(s) ont été ignorés.`
        );
      }
      setProjectStorageReady(true);
    } catch (storageError) {
      console.error("Could not load saved calendar projects:", storageError);
      setError(
        "Impossible de lire les projets enregistrés dans ce navigateur."
      );
      setProjectStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!eventStorageReady) return;
    try {
      window.localStorage.setItem(
        EVENT_STORAGE_KEY,
        JSON.stringify(events)
      );
    } catch (storageError) {
      console.error("Could not save calendar events:", storageError);
      setError(
        "Impossible d’enregistrer les événements dans ce navigateur."
      );
    }
  }, [eventStorageReady, events]);

  useEffect(() => {
    if (!imageSourceUrl) return;

    let active = true;
    const nextImage = new window.Image();
    nextImage.onload = () => {
      if (active) setImage(nextImage);
    };
    nextImage.onerror = () => {
      if (active) setError("Impossible de charger le visuel sélectionné.");
    };
    nextImage.src = imageSourceUrl;

    return () => {
      active = false;
    };
  }, [imageSourceUrl]);

  useEffect(() => {
    if (!sceneImageSourceUrl) {
      setSceneImage(null);
      return;
    }

    let active = true;
    const nextImage = new window.Image();
    nextImage.onload = () => {
      if (active) setSceneImage(nextImage);
    };
    nextImage.onerror = () => {
      if (active) {
        setSceneImage(null);
        setError("Impossible de charger l’image de scène générée.");
      }
    };
    nextImage.src = sceneImageSourceUrl;

    return () => {
      active = false;
    };
  }, [sceneImageSourceUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const holidays = getCalendarHolidays(
      year,
      showHolidays,
      holidayRegion,
      language
    );
    drawCalendar(canvas, {
      mode,
      style,
      image,
      sceneImage,
      year,
      month,
      monthCount,
      title,
      language,
      weekStartsOn,
      events,
      showHolidays,
      holidays,
      paper: printPaper,
      orientation: printOrientation,
    });
  }, [
    mode,
    style,
    image,
    sceneImage,
    year,
    month,
    monthCount,
    title,
    language,
    weekStartsOn,
    events,
    showHolidays,
    holidayRegion,
    printPaper,
    printOrientation,
  ]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Choisissez une image PNG, JPG ou WebP.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("L’image doit peser moins de 10 Mo.");
      event.target.value = "";
      return;
    }

    const previousReader = imageReaderRef.current;
    imageReaderRef.current = null;
    previousReader?.abort();
    const reader = new FileReader();
    imageReaderRef.current = reader;
    setIsReadingCustomImage(true);
    reader.onload = () => {
      if (imageReaderRef.current !== reader) return;
      imageReaderRef.current = null;
      if (typeof reader.result !== "string") {
        setError("Impossible de lire le fichier image.");
        setIsReadingCustomImage(false);
        return;
      }
      if (reader.result !== imageSourceUrl) setImage(null);
      setSelectedVisualId(null);
      setCustomImageDataUrl(reader.result);
      setIsReadingCustomImage(false);
    };
    reader.onerror = () => {
      if (imageReaderRef.current !== reader) return;
      imageReaderRef.current = null;
      console.error("Could not read uploaded calendar image:", reader.error);
      setError("Impossible de lire le fichier image.");
      setIsReadingCustomImage(false);
    };
    reader.onabort = () => {
      if (imageReaderRef.current !== reader) return;
      imageReaderRef.current = null;
      setError("La lecture du fichier image a été interrompue.");
      setIsReadingCustomImage(false);
    };
    try {
      reader.readAsDataURL(file);
    } catch (imageError) {
      console.error("Could not start reading uploaded calendar image:", imageError);
      setError("Impossible de lire le fichier image.");
      setIsReadingCustomImage(false);
    }
    event.target.value = "";
  };

  const handleVisualSelect = (visualId: string) => {
    setError(null);
    const pendingReader = imageReaderRef.current;
    imageReaderRef.current = null;
    pendingReader?.abort();
    setIsReadingCustomImage(false);
    const visualUrl =
      calendarVisuals.find((visual) => visual.id === visualId)?.src ?? null;
    if (visualUrl !== imageSourceUrl) setImage(null);
    setCustomImageDataUrl(null);
    setSelectedVisualId(visualId);
  };

  const handleGenerateImage = async () => {
    const prompt = aiPrompt.trim();
    if (prompt.length < 3 || prompt.length > 500) {
      setError(
        language === "fr"
          ? "Le thème doit contenir entre 3 et 500 caractères."
          : "The theme must be between 3 and 500 characters."
      );
      return;
    }

    const format = aiGenerationType === "scene" ? sceneFormat : mode;
    setError(null);
    setGenerationNotice(null);
    setIsGeneratingImage(true);
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          format,
          kind: aiGenerationType,
          style: aiRenderStyle,
          language,
        }),
      });
      const result: unknown = await response.json();
      if (!isRecord(result)) {
        throw new Error(
          language === "fr"
            ? "Réponse invalide du service d’image."
            : "Invalid response from the image service."
        );
      }
      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : language === "fr"
              ? "La génération a échoué. Réessayez plus tard."
              : "Image generation failed. Please try again later."
        );
      }

      if (
        result.source === "ai" &&
        typeof result.imageDataUrl === "string" &&
        /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
          result.imageDataUrl
        )
      ) {
        if (aiGenerationType === "scene") {
          setSceneImageDataUrl(result.imageDataUrl);
          setMode(format as PresentationMode);
        } else {
          if (result.imageDataUrl !== imageSourceUrl) setImage(null);
          setCustomImageDataUrl(result.imageDataUrl);
          setSelectedVisualId(null);
          setSceneImageDataUrl(null);
        }
        setGenerationNotice(
          language === "fr"
            ? aiGenerationType === "scene"
              ? "Scène photo générée et appliquée à l’aperçu."
              : "Visuel photo généré et appliqué au calendrier."
            : aiGenerationType === "scene"
              ? "Photo scene generated and applied to the preview."
              : "Photo artwork generated and applied to the calendar."
        );
        return;
      }

      if (
        result.source === "local" &&
        aiGenerationType === "scene" &&
        typeof result.sceneImageUrl === "string" &&
        calendarPhotoPaths.has(result.sceneImageUrl)
      ) {
        setSceneImageDataUrl(result.sceneImageUrl);
        setMode(format as PresentationMode);
        setGenerationNotice(
          typeof result.message === "string"
            ? result.message
            : language === "fr"
              ? "Une photographie locale a été appliquée à la scène."
              : "A local photograph was applied to the scene."
        );
        return;
      }

      if (
        result.source === "local" &&
        aiGenerationType === "artwork" &&
        typeof result.visualId === "string" &&
        calendarVisuals.some((visual) => visual.id === result.visualId)
      ) {
        setSceneImageDataUrl(null);
        handleVisualSelect(result.visualId);
        setGenerationNotice(
          typeof result.message === "string"
            ? result.message
            : language === "fr"
              ? "Workers AI indisponible : une photographie locale a été appliquée."
              : "Workers AI is unavailable: a local photograph was applied."
        );
        return;
      }

      throw new Error(
        language === "fr"
          ? "Le service n’a retourné aucun visuel exploitable."
          : "The image service returned no usable image."
      );
    } catch (generationError) {
      console.error("Could not generate calendar image:", generationError);
      setError(
        generationError instanceof Error
          ? generationError.message
          : language === "fr"
            ? "La génération d’image a échoué."
            : "Image generation failed."
      );
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleQuickPromptSelect = (suggestion: AiQuickPrompt) => {
    setAiPrompt(
      language === "fr" ? suggestion.promptFr : suggestion.promptEn
    );
    setActiveQuickPromptId(suggestion.id);
    setAiGenerationType(suggestion.kind);
    setAiRenderStyle(suggestion.style);
    if (suggestion.format) {
      setSceneFormat(suggestion.format);
      setMode(suggestion.format);
    }
    setError(null);
    setGenerationNotice(null);
  };

  const handleRandomQuickPrompt = () => {
    const alternatives = aiQuickPrompts.filter(
      (suggestion) => suggestion.id !== activeQuickPromptId
    );
    const choices = alternatives.length > 0 ? alternatives : aiQuickPrompts;
    const suggestion = choices[Math.floor(Math.random() * choices.length)];
    if (suggestion) handleQuickPromptSelect(suggestion);
  };

  const captureProjectState = (): CalendarProjectState => ({
    mode,
    styleId,
    year,
    month,
    monthCount,
    printPaper,
    printOrientation,
    language,
    weekStartsOn,
    showHolidays,
    holidayRegion,
    title,
    events,
    selectedVisualId,
    customImageDataUrl,
    sceneImageDataUrl,
    aiRenderStyle,
  });

  const persistSavedProjects = (nextProjects: SavedCalendarProject[]) => {
    try {
      window.localStorage.setItem(
        PROJECT_STORAGE_KEY,
        JSON.stringify(nextProjects)
      );
      setSavedProjects(nextProjects);
      setError(null);
      return true;
    } catch (storageError) {
      console.error("Could not save calendar projects:", storageError);
      setError(
        language === "fr"
          ? "Impossible d’enregistrer le projet localement. Vérifiez l’espace de stockage ou exportez-le en JSON."
          : "Could not save the project locally. Check storage space or export it as JSON."
      );
      return false;
    }
  };

  const applyProjectState = (state: CalendarProjectState) => {
    const pendingReader = imageReaderRef.current;
    imageReaderRef.current = null;
    pendingReader?.abort();
    setIsReadingCustomImage(false);

    const nextVisualUrl =
      state.customImageDataUrl ??
      calendarVisuals.find((visual) => visual.id === state.selectedVisualId)
        ?.src ??
      null;
    const nextSceneImageUrl = state.sceneImageDataUrl ?? null;
    if (nextVisualUrl !== imageSourceUrl || nextVisualUrl === null) {
      setImage(null);
    }
    setMode(state.mode);
    setStyleId(state.styleId);
    setYear(state.year);
    setMonth(state.month);
    setMonthCount(state.monthCount);
    setPrintPaper(state.printPaper);
    setPrintOrientation(state.printOrientation);
    setLanguage(state.language);
    setWeekStartsOn(state.weekStartsOn);
    setShowHolidays(state.showHolidays);
    setHolidayRegion(state.holidayRegion);
    setTitle(state.title);
    setEvents(state.events);
    setSelectedVisualId(state.selectedVisualId);
    setCustomImageDataUrl(state.customImageDataUrl);
    setSceneImageDataUrl(nextSceneImageUrl);
    setAiRenderStyle(state.aiRenderStyle);
    setEventDate(dateKey(state.year, 0, 1));
    setEventLabel("");
    setLastDuplication(null);
    setError(null);
    setEventNotice(null);
  };

  const handleApplyPreset = (preset: CalendarStudioPreset) => {
    const presetTitle =
      language === "fr" ? preset.titleFr : preset.titleEn;
    const nextState: CalendarProjectState = {
      ...preset.state,
      events: mergeCalendarEvents(events, preset.state.events),
    };
    applyProjectState(nextState);
    setLoadedProjectId(null);
    setProjectName(presetTitle);
    setProjectNotice(
      language === "fr"
        ? `Préréglage « ${presetTitle} » appliqué. Vos événements existants sont conservés.`
        : `Preset “${presetTitle}” applied. Existing events were kept.`
    );
  };

  const handleSaveProject = () => {
    const name = projectName.trim();
    if (name.length === 0 || name.length > 60) {
      setError(
        language === "fr"
          ? "Le nom du projet doit contenir 1 à 60 caractères."
          : "The project name must contain 1 to 60 characters."
      );
      return;
    }
    if (!projectStorageReady || isReadingCustomImage) {
      setError(
        language === "fr"
          ? "Attendez la fin du chargement avant d’enregistrer le projet."
          : "Wait for loading to finish before saving the project."
      );
      return;
    }

    const existing = savedProjects.find(
      (project) => project.id === loadedProjectId
    );
    const now = new Date().toISOString();
    let id = existing?.id ?? `project-${Date.now()}`;
    let suffix = 1;
    while (!existing && savedProjects.some((project) => project.id === id)) {
      id = `project-${Date.now()}-${suffix}`;
      suffix += 1;
    }
    const project: SavedCalendarProject = {
      id,
      name,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      state: captureProjectState(),
    };
    const nextProjects = existing
      ? savedProjects.map((item) => (item.id === id ? project : item))
      : [project, ...savedProjects];

    if (persistSavedProjects(nextProjects)) {
      setLoadedProjectId(id);
      setProjectName(name);
      setProjectNotice(
        language === "fr"
          ? `Projet « ${name} » enregistré.`
          : `Project “${name}” saved.`
      );
    }
  };

  const handleLoadProject = (project: SavedCalendarProject) => {
    applyProjectState(project.state);
    setLoadedProjectId(project.id);
    setProjectName(project.name);
    setProjectNotice(
      language === "fr"
        ? `Projet « ${project.name} » chargé.`
        : `Project “${project.name}” loaded.`
    );
  };

  const handleRenameProject = (projectId: string) => {
    const name = renameProjectName.trim();
    if (name.length === 0 || name.length > 60) {
      setError(
        language === "fr"
          ? "Le nom du projet doit contenir 1 à 60 caractères."
          : "The project name must contain 1 to 60 characters."
      );
      return;
    }
    const target = savedProjects.find((project) => project.id === projectId);
    if (!target) {
      setError(
        language === "fr"
          ? "Le projet à renommer est introuvable."
          : "The project to rename could not be found."
      );
      return;
    }

    const updatedAt = new Date().toISOString();
    const nextProjects = savedProjects.map((project) =>
      project.id === projectId
        ? { ...project, name, updatedAt }
        : project
    );
    if (persistSavedProjects(nextProjects)) {
      if (loadedProjectId === projectId) setProjectName(name);
      setRenamingProjectId(null);
      setProjectNotice(
        language === "fr"
          ? `Projet renommé en « ${name} ».`
          : `Project renamed to “${name}”.`
      );
    }
  };

  const handleDeleteProject = (project: SavedCalendarProject) => {
    const confirmed = window.confirm(
      language === "fr"
        ? `Supprimer le projet « ${project.name} » ?`
        : `Delete project “${project.name}”?`
    );
    if (!confirmed) return;

    const nextProjects = savedProjects.filter(
      (item) => item.id !== project.id
    );
    if (persistSavedProjects(nextProjects)) {
      if (loadedProjectId === project.id) {
        setLoadedProjectId(null);
        setProjectName("Mon projet calendrier");
      }
      if (renamingProjectId === project.id) setRenamingProjectId(null);
      setProjectNotice(
        language === "fr"
          ? `Projet « ${project.name} » supprimé.`
          : `Project “${project.name}” deleted.`
      );
    }
  };

  const handleExportProject = () => {
    if (isReadingCustomImage) {
      setError(
        language === "fr"
          ? "Attendez la fin du chargement de l’image avant l’export."
          : "Wait for the image to finish loading before exporting."
      );
      return;
    }
    const name = projectName.trim();
    if (name.length === 0 || name.length > 60) {
      setError(
        language === "fr"
          ? "Le nom du projet doit contenir 1 à 60 caractères."
          : "The project name must contain 1 to 60 characters."
      );
      return;
    }

    try {
      const payload: CalendarProjectDocument = {
        format: "calendar-studio-project",
        version: 1,
        exportedAt: new Date().toISOString(),
        name,
        state: captureProjectState(),
      };
      const slug = name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      downloadBlob(
        new Blob([JSON.stringify(payload, null, 2)], {
          type: "application/json;charset=utf-8",
        }),
        `${slug || "calendar-project"}.json`
      );
      setError(null);
      setProjectNotice(
        language === "fr"
          ? "Fichier projet JSON téléchargé."
          : "Project JSON file downloaded."
      );
    } catch (exportError) {
      console.error("Could not export calendar project:", exportError);
      setError(
        language === "fr"
          ? "Impossible d’exporter le projet en JSON."
          : "Could not export the project as JSON."
      );
    }
  };

  const handleImportProject = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_PROJECT_FILE_SIZE) {
      setError(
        language === "fr"
          ? "Le fichier projet dépasse la limite de 15 Mo."
          : "The project file exceeds the 15 MB limit."
      );
      return;
    }

    try {
      const value: unknown = JSON.parse(await file.text());
      const project = parseCalendarProjectDocument(value, language);
      applyProjectState(project.state);
      setProjectName(project.name);
      setLoadedProjectId(null);
      setProjectNotice(
        language === "fr"
          ? `Projet « ${project.name} » importé. Enregistrez-le pour l’ajouter à vos projets locaux.`
          : `Project “${project.name}” imported. Save it to add it to your local projects.`
      );
    } catch (importError) {
      console.error("Could not import calendar project:", importError);
      const detail =
        importError instanceof Error
          ? importError.message
          : language === "fr"
            ? "Le contenu du fichier est invalide."
            : "The file contents are invalid.";
      setError(
        language === "fr"
          ? `Import du projet impossible : ${detail}`
          : `Project import failed: ${detail}`
      );
    }
  };

  const handleAddEvent = () => {
    const label = eventLabel.trim();
    const eventYear = Number(eventDate.slice(0, 4));
    if (!label || !eventDate || eventYear !== year) {
      setError(
        language === "fr"
          ? "Saisissez une date de cette année et un nom d’événement."
          : "Enter a date in the selected year and an event name."
      );
      return;
    }

    setError(null);
    setEvents((current) =>
      [
        ...current,
        {
          id: `${eventDate}-${Date.now()}`,
          date: eventDate,
          label,
          color: eventColor,
        },
      ]
        .sort((left, right) => left.date.localeCompare(right.date))
    );
    setEventLabel("");
  };

  const handleExportEvents = () => {
    setError(null);
    setEventNotice(null);

    try {
      const payload: CalendarEventExport = {
        format: "calendar-studio-events",
        version: 1,
        exportedAt: new Date().toISOString(),
        selectedYear: year,
        events: events.map((item) => ({
          ...item,
          colorHex: getEventColor(item.color),
        })),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `calendar-events-${year}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setEventNotice(
        language === "fr"
          ? "Export JSON téléchargé."
          : "JSON export downloaded."
      );
    } catch (exportError) {
      console.error("Could not export calendar events:", exportError);
      setError(
        language === "fr"
          ? "Impossible d’exporter les événements en JSON."
          : "Could not export events as JSON."
      );
    }
  };

  const handleImportEvents = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setEventNotice(null);
    if (file.size > MAX_EVENT_IMPORT_SIZE) {
      setError(
        language === "fr"
          ? "Le fichier JSON dépasse la limite de 5 Mo."
          : "The JSON file exceeds the 5 MB limit."
      );
      return;
    }

    try {
      const parsed: unknown = JSON.parse(await file.text());
      const importedEvents = parseCalendarEventExport(parsed, language);
      if (eventImportMode === "replace") {
        setEvents(importedEvents);
      } else {
        setEvents((current) => mergeCalendarEvents(current, importedEvents));
      }
      setEventNotice(
        eventImportMode === "merge"
          ? language === "fr"
            ? "Fusion terminée. Les doublons sont ignorés."
            : "Merge complete. Duplicate events are skipped."
          : language === "fr"
            ? `Liste remplacée par ${importedEvents.length} événement(s).`
            : `Event list replaced with ${importedEvents.length} event(s).`
      );
    } catch (importError) {
      console.error("Could not import calendar events:", importError);
      const detail =
        importError instanceof Error
          ? importError.message
          : language === "fr"
            ? "Le contenu du fichier est invalide."
            : "The file contents are invalid.";
      setError(
        language === "fr"
          ? `Import JSON impossible : ${detail}`
          : `JSON import failed: ${detail}`
      );
    }
  };

  const handleDuplicateEvents = () => {
    setError(null);
    setEventNotice(null);
    if (duplicateSourceEvents.length === 0) {
      setError(
        language === "fr"
          ? "Aucun événement ne correspond à la période source."
          : "No events match the source period."
      );
      return;
    }

    if (duplicateCount === 0) {
      setEventNotice(
        language === "fr"
          ? "Tous ces événements existent déjà à la destination."
          : "All of these events already exist at the destination."
      );
      return;
    }

    const now = Date.now();
    const usedIds = new Set(events.map((item) => item.id));
    const copies = duplicatePlanToAdd.map(({ event: source, date }, index) => {
      let id = `copy-${now}-${index}`;
      let suffix = 1;
      while (usedIds.has(id)) {
        id = `copy-${now}-${index}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(id);
      return { ...source, id, date };
    });

    setLastDuplication({
      eventIds: copies.map((item) => item.id),
      scope: duplicateScope,
      sourceYear: duplicateSourceYear,
      targetYear: duplicateTargetYear,
      sourceMonth: duplicateSourceMonth,
      targetMonth: duplicateTargetMonth,
    });
    setYear(duplicateTargetYear);
    if (duplicateScope === "month") {
      setMonth(duplicateTargetMonth);
      setEventDate(dateKey(duplicateTargetYear, duplicateTargetMonth, 1));
    } else {
      setMode("year");
      setMonth(-1);
      setEventDate(dateKey(duplicateTargetYear, 0, 1));
    }
    setEvents((current) =>
      [...current, ...copies].sort((left, right) =>
        left.date.localeCompare(right.date)
      )
    );

    setEventNotice(
      language === "fr"
        ? `${duplicateCount} événement(s) dupliqué(s)${duplicateAdjustedCount > 0 ? ` · ${duplicateAdjustedCount} date(s) ajustée(s) au dernier jour valide` : ""}.`
        : `${duplicateCount} event(s) duplicated${duplicateAdjustedCount > 0 ? ` · ${duplicateAdjustedCount} date(s) adjusted to the last valid day` : ""}.`
    );
  };

  const handleUndoDuplication = () => {
    if (!lastDuplication || undoableDuplicateCount === 0) return;
    const duplicatedIds = new Set(lastDuplication.eventIds);
    setEvents((current) =>
      current.filter((item) => !duplicatedIds.has(item.id))
    );
    setLastDuplication(null);
    setEventNotice(
      language === "fr"
        ? `Duplication annulée : ${undoableDuplicateCount} événement(s) retiré(s).`
        : `Duplication undone: ${undoableDuplicateCount} event(s) removed.`
    );
  };

  const handleExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setError("L’aperçu n’est pas encore prêt. Réessayez dans un instant.");
      return;
    }
    setError(null);
    setIsExporting(true);
    try {
      const blob = await canvasToPngBlob(canvas);
      downloadBlob(
        blob,
        calendarExportFilename(
          mode,
          year,
          month,
          activeMonthCount,
          language
        )
      );
    } catch (exportError) {
      console.error("Could not export active calendar preview:", exportError);
      setError(
        language === "fr"
          ? "L’export PNG a échoué. Réessayez."
          : "PNG export failed. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleBulkExport = async () => {
    setError(null);
    setBulkExportProgress(null);
    const formatTasks: CalendarExportTask[] = modes.map(({ id }) => ({
      mode: id,
      year,
      month: id === "year" ? -1 : month === -1 ? 0 : month,
      monthCount: 1,
      variant: "mockup",
    }));
    const startMonth = month === -1 ? 0 : month;
    const monthTasks: CalendarExportTask[] = Array.from(
      { length: activeMonthCount },
      (_, index) => {
        const date = new Date(year, startMonth + index, 1);
        return {
          mode: "month",
          year: date.getFullYear(),
          month: date.getMonth(),
          monthCount: 1,
          printPage: true,
          variant: "page",
        };
      }
    );
    const tasks =
      bulkExportScope === "formats"
        ? formatTasks
        : bulkExportScope === "months"
          ? monthTasks
          : [...formatTasks, ...monthTasks];
    if (tasks.length === 0) return;

    setIsBulkExporting(true);
    setBulkExportProgress({
      completed: 0,
      total: tasks.length,
      phase: "running",
    });
    let completed = 0;
    try {
      const canvas = document.createElement("canvas");
      if (!canvas.getContext("2d")) {
        throw new Error("Could not create a 2D canvas context.");
      }

      for (const task of tasks) {
        drawCalendar(canvas, {
          mode: task.mode,
          style,
          image,
          sceneImage,
          year: task.year,
          month: task.month,
          monthCount: task.monthCount,
          title,
          language,
          weekStartsOn,
          events,
          showHolidays,
          holidays: getCalendarHolidays(
            task.year,
            showHolidays,
            holidayRegion,
            language
          ),
          paper: printPaper,
          orientation: printOrientation,
          printSingleMonth: task.printPage,
        });
        const blob = await canvasToPngBlob(canvas);
        downloadBlob(
          blob,
          calendarExportFilename(
            task.mode,
            task.year,
            task.month,
            task.monthCount,
            language,
            task.variant
          )
        );
        completed += 1;
        setBulkExportProgress({
          completed,
          total: tasks.length,
          phase: "running",
        });
        if (completed < tasks.length) {
          await new Promise<void>((resolve) =>
            window.setTimeout(resolve, 180)
          );
        }
      }

      setBulkExportProgress({
        completed,
        total: tasks.length,
        phase: "complete",
      });
    } catch (exportError) {
      console.error("Could not complete bulk calendar export:", exportError);
      setError(
        language === "fr"
          ? `Export groupé interrompu après ${completed} fichier(s). Vérifiez les autorisations de téléchargement du navigateur.`
          : `Bulk export stopped after ${completed} file(s). Check your browser's download permissions.`
      );
      setBulkExportProgress({
        completed,
        total: tasks.length,
        phase: "error",
      });
    } finally {
      setIsBulkExporting(false);
    }
  };

  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setError(
        language === "fr"
          ? "L’aperçu n’est pas encore prêt. Réessayez dans un instant."
          : "The preview is not ready yet. Please try again."
      );
      return;
    }

    try {
      const printWindow = window.open("");
      if (!printWindow) {
        setError(
          language === "fr"
            ? "Autorisez les fenêtres contextuelles pour imprimer ou enregistrer en PDF."
            : "Allow pop-ups to print or save as PDF."
        );
        return;
      }

      const printableImage = printWindow.document.createElement("img");
      printableImage.src = canvas.toDataURL("image/png", 1);
      printableImage.alt =
        language === "fr" ? "Calendrier personnalisé" : "Custom calendar";
      printableImage.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
      printableImage.onerror = () => {
        setError(
          language === "fr"
            ? "Impossible de préparer la version imprimable."
            : "Unable to prepare the printable version."
        );
        printWindow.close();
      };

      const printStyle = printWindow.document.createElement("style");
      printStyle.textContent = `@page{size:${printPaper} ${printOrientation};margin:10mm}html,body{margin:0;width:100%;height:100%;background:#fff}body{display:grid;place-items:center}img{display:block;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 20mm);object-fit:contain}`;
      printWindow.document.head.appendChild(printStyle);
      printWindow.document.body.appendChild(printableImage);
      printWindow.document.title = title;
    } catch {
      setError(
        language === "fr"
          ? "Impossible de créer la version imprimable."
          : "Unable to create the printable version."
      );
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[360px_minmax(0,1fr)]">
      <section className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-xl font-semibold text-stone-900">
            Votre calendrier
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Personnalisez votre création, le résultat se met à jour en direct.
          </p>
        </div>

        <fieldset className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <legend className="px-1 text-sm font-semibold text-stone-800">
            {language === "fr" ? "Préréglages prêts à l’emploi" : "Ready-made presets"}
          </legend>
          <p className="text-xs text-stone-600">
            {language === "fr"
              ? "Appliquez une configuration complète, puis personnalisez-la librement."
              : "Apply a complete setup, then customize it freely."}
          </p>
          <div className="grid max-h-96 grid-cols-2 gap-2 overflow-y-auto pr-1">
            {calendarPresets.map((preset) => {
              const visual = calendarVisuals.find(
                (item) => item.id === preset.state.selectedVisualId
              );
              const title =
                language === "fr" ? preset.titleFr : preset.titleEn;
              const description =
                language === "fr"
                  ? preset.descriptionFr
                  : preset.descriptionEn;
              const format = modes.find(
                (item) => item.id === preset.state.mode
              );
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  aria-label={
                    language === "fr"
                      ? `Appliquer le préréglage ${title}`
                      : `Apply ${title} preset`
                  }
                  title={description}
                  className="group overflow-hidden rounded-lg border border-stone-200 bg-white text-left transition hover:border-emerald-600 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  {visual && (
                    <span className="relative block aspect-[3/2] overflow-hidden bg-stone-100">
                      <Image
                        src={visual.src}
                        alt=""
                        width={360}
                        height={240}
                        unoptimized
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </span>
                  )}
                  <span className="block p-2">
                    <span className="block text-xs font-semibold leading-tight text-stone-800">
                      {title}
                    </span>
                    <span className="mt-1 block line-clamp-2 text-[10px] leading-snug text-stone-500">
                      {description}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-emerald-800">
                      <Icon
                        icon={format?.icon ?? "mdi:calendar"}
                        className="h-3.5 w-3.5"
                      />
                      {format?.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <legend className="px-1 text-sm font-semibold text-stone-800">
            {language === "fr" ? "Projet" : "Project"}
          </legend>
          <label className="block text-xs font-medium text-stone-600">
            {language === "fr" ? "Nom du projet" : "Project name"}
            <input
              value={projectName}
              maxLength={60}
              onChange={(event) => setProjectName(event.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm text-stone-800"
              placeholder={
                language === "fr" ? "Ex. Calendrier familial" : "e.g. Family calendar"
              }
            />
          </label>
          {loadedProjectId && (
            <p className="text-xs text-stone-500">
              {language === "fr" ? "Projet chargé :" : "Loaded project:"}{" "}
              {savedProjects.find((item) => item.id === loadedProjectId)?.name}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSaveProject}
              disabled={!projectStorageReady || isReadingCustomImage}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-2 py-2 text-xs font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60"
            >
              <Icon icon="mdi:content-save-outline" className="h-4 w-4" />
              {loadedProjectId
                ? language === "fr"
                  ? "Enregistrer les changements"
                  : "Save changes"
                : language === "fr"
                  ? "Enregistrer le projet"
                  : "Save project"}
            </button>
            <button
              type="button"
              onClick={handleExportProject}
              disabled={isReadingCustomImage}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 px-2 py-2 text-xs font-semibold text-stone-700 transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
            >
              <Icon icon="mdi:download" className="h-4 w-4" />
              {language === "fr" ? "Exporter JSON" : "Export JSON"}
            </button>
          </div>
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-stone-700">
              {language === "fr" ? "Projets enregistrés localement" : "Saved locally"}
            </h3>
            {savedProjects.length > 0 ? (
              <ul className="max-h-64 space-y-2 overflow-y-auto">
                {savedProjects.map((project) => (
                  <li
                    key={project.id}
                    className="rounded-lg border border-stone-200 bg-white p-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-stone-800">
                          {project.name}
                        </p>
                        <time
                          dateTime={project.updatedAt}
                          className="text-[10px] text-stone-500"
                        >
                          {new Intl.DateTimeFormat(localeTag(language), {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(project.updatedAt))}
                        </time>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLoadProject(project)}
                        aria-label={
                          language === "fr"
                            ? `Charger le projet ${project.name}`
                            : `Load project ${project.name}`
                        }
                        className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        {language === "fr" ? "Charger" : "Load"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingProjectId(project.id);
                          setRenameProjectName(project.name);
                          setProjectNotice(null);
                        }}
                        aria-label={
                          language === "fr"
                            ? `Renommer le projet ${project.name}`
                            : `Rename project ${project.name}`
                        }
                        className="rounded-md p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                      >
                        <Icon icon="mdi:pencil-outline" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project)}
                        aria-label={
                          language === "fr"
                            ? `Supprimer le projet ${project.name}`
                            : `Delete project ${project.name}`
                        }
                        className="rounded-md p-1 text-stone-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Icon icon="mdi:delete-outline" className="h-4 w-4" />
                      </button>
                    </div>
                    {renamingProjectId === project.id && (
                      <div className="mt-2 flex gap-1.5">
                        <input
                          value={renameProjectName}
                          maxLength={60}
                          onChange={(event) =>
                            setRenameProjectName(event.target.value)
                          }
                          aria-label={
                            language === "fr"
                              ? "Nouveau nom du projet"
                              : "New project name"
                          }
                          className="min-w-0 flex-1 rounded-md border border-stone-300 px-2 py-1 text-xs text-stone-800"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameProject(project.id)}
                          className="rounded-md bg-emerald-700 px-2 py-1 text-xs font-semibold text-white"
                        >
                          {language === "fr" ? "OK" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingProjectId(null)}
                          aria-label={
                            language === "fr" ? "Annuler le renommage" : "Cancel rename"
                          }
                          className="rounded-md px-2 py-1 text-xs text-stone-600 hover:bg-stone-100"
                        >
                          <Icon icon="mdi:close" className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-white px-3 py-2 text-xs text-stone-500">
                {language === "fr"
                  ? "Aucun projet enregistré pour le moment."
                  : "No saved projects yet."}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => projectFileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 px-2 py-2 text-xs font-semibold text-stone-700 hover:border-emerald-600 hover:bg-white"
          >
            <Icon icon="mdi:folder-open-outline" className="h-4 w-4" />
            {language === "fr" ? "Importer un projet JSON" : "Import project JSON"}
          </button>
          <input
            ref={projectFileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportProject}
            className="sr-only"
          />
          {projectNotice && (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
            >
              {projectNotice}
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-stone-800">
            Format de présentation
          </legend>
          <div className="space-y-2">
            {modes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                aria-pressed={mode === item.id}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                  mode === item.id
                    ? "border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700"
                    : "border-stone-200 hover:border-emerald-300"
                }`}
              >
                <Icon
                  icon={item.icon}
                  className={`h-6 w-6 shrink-0 ${
                    mode === item.id ? "text-emerald-800" : "text-stone-500"
                  }`}
                />
                <span>
                  <span className="block text-sm font-medium text-stone-900">
                    {item.title}
                  </span>
                  <span className="block text-xs text-stone-500">
                    {item.description}
                  </span>
                </span>
                {mode === item.id && (
                  <Icon
                    icon="mdi:check-circle"
                    className="ml-auto h-5 w-5 text-emerald-700"
                  />
                )}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-stone-700">
            Année
            <input
              type="number"
              min={1900}
              max={9999}
              step={1}
              value={year}
              onChange={(event) => {
                const nextYear = Number(event.target.value);
                if (nextYear >= 1900 && nextYear <= 9999) {
                  setYear(nextYear);
                  setEventDate(`${nextYear}-01-01`);
                }
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              aria-label="Année du calendrier"
            />
          </label>
          <label className="text-sm font-medium text-stone-700">
            Mois
            <select
              value={month}
              onChange={(event) => setMonth(Number(event.target.value))}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 capitalize text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value={-1}>
                {language === "fr" ? "Année complète" : "Full year"}
              </option>
              {monthNames.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-500">Années courantes :</span>
          {[2026, 2027, 2028].map((presetYear) => (
            <button
              key={presetYear}
              type="button"
              onClick={() => {
                setYear(presetYear);
                setEventDate(`${presetYear}-01-01`);
              }}
              className={`rounded-md px-2 py-1 text-xs transition ${
                year === presetYear
                  ? "bg-emerald-100 font-semibold text-emerald-900"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {presetYear}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-stone-700">
            Période générée
            <select
              value={activeMonthCount}
              disabled={month === -1 || mode === "year"}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (value === 1 || value === 3 || value === 6 || value === 12) {
                  setMonthCount(value);
                }
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 disabled:bg-stone-100 disabled:text-stone-500"
            >
              <option value={1}>1 mois</option>
              <option value={3}>3 mois · trimestre</option>
              <option value={6}>6 mois · semestre</option>
              <option value={12}>12 mois · année</option>
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Papier d’impression
            <select
              value={printPaper}
              onChange={(event) => {
                if (event.target.value === "A4" || event.target.value === "Letter") {
                  setPrintPaper(event.target.value);
                }
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="A4">A4</option>
              <option value="Letter">Letter</option>
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Orientation
            <select
              value={printOrientation}
              onChange={(event) => {
                if (
                  event.target.value === "portrait" ||
                  event.target.value === "landscape"
                ) {
                  setPrintOrientation(event.target.value);
                }
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Paysage</option>
            </select>
          </label>
        </div>
        <p className="-mt-4 text-xs text-stone-500">
          {activeMonthCount > 1
            ? `${activeMonthCount} mois consécutifs à partir du mois sélectionné.`
            : "Le format d’impression est appliqué à la sortie imprimable."}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-stone-700">
            Langue
            <select
              value={language}
              onChange={(event) => {
                const nextLanguage = event.target.value;
                if (nextLanguage === "fr" || nextLanguage === "en") {
                  setLanguage(nextLanguage);
                }
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Début de semaine
            <select
              value={weekStartsOn}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (value === 0 || value === 1) setWeekStartsOn(value);
              }}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value={1}>Lundi / Monday</option>
              <option value={0}>Dimanche / Sunday</option>
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium text-stone-700">
          {language === "fr" ? "Titre de présentation" : "Calendar title"}
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value.slice(0, 36))}
            maxLength={36}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            placeholder={language === "fr" ? "Mon calendrier" : "My calendar"}
          />
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-stone-800">
            {language === "fr" ? "Dates clés" : "Key dates"}
          </legend>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-2">
            <label className="text-xs font-medium text-stone-600">
              {language === "fr" ? "Date" : "Date"}
              <input
                type="date"
                value={eventDate}
                min={`${year}-01-01`}
                max={`${year}-12-31`}
                onChange={(event) => setEventDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-2 text-xs text-stone-800"
              />
            </label>
            <label className="text-xs font-medium text-stone-600">
              {language === "fr" ? "Note / événement" : "Note / event"}
              <input
                type="text"
                value={eventLabel}
                maxLength={40}
                onChange={(event) => setEventLabel(event.target.value)}
                placeholder={language === "fr" ? "Ex. anniversaire" : "e.g. birthday"}
                className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-2 text-xs text-stone-800"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium text-stone-600">
              {language === "fr" ? "Couleur du repère" : "Marker color"}
              <select
                value={eventColor}
                onChange={(event) => {
                  const color = eventColors.find(
                    (item) => item.id === event.target.value
                  );
                  if (color) setEventColor(color.id);
                }}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
              >
                {eventColors.map((color) => (
                  <option key={color.id} value={color.id}>
                    {language === "fr" ? color.labelFr : color.labelEn}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleAddEvent}
              className="mt-5 rounded-lg border border-emerald-800 px-2 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
            >
              {language === "fr" ? "Ajouter la date" : "Add event"}
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs text-stone-600">
            <input
              type="checkbox"
              checked={showHolidays}
              onChange={(event) => setShowHolidays(event.target.checked)}
              className="h-4 w-4 accent-emerald-800"
            />
            {language === "fr"
              ? "Afficher les jours fériés"
              : "Show public holidays"}
          </label>
          {showHolidays && (
            <label className="block text-xs font-medium text-stone-600">
              {language === "fr" ? "Calendrier des jours fériés" : "Holiday calendar"}
              <select
                value={holidayRegion}
                onChange={(event) => {
                  if (
                    event.target.value === "fr" ||
                    event.target.value === "us" ||
                    event.target.value === "both"
                  ) {
                    setHolidayRegion(event.target.value);
                  }
                }}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
              >
                <option value="fr">France</option>
                <option value="us">{language === "fr" ? "États-Unis" : "United States"}</option>
                <option value="both">{language === "fr" ? "France et États-Unis" : "France and United States"}</option>
              </select>
            </label>
          )}
          {(showHolidays || events.length > 0) && (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-stone-600">
              {showHolidays && (
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      background:
                        holidayRegion === "fr"
                          ? "#8656a0"
                          : holidayRegion === "us"
                            ? "#3478a8"
                            : "linear-gradient(90deg, #8656a0 50%, #3478a8 50%)",
                    }}
                  />
                  {language === "fr" ? "Jour férié" : "Public holiday"}
                </span>
              )}
              {events.length > 0 && (
                Array.from(new Set(events.map((item) => item.color))).map(
                  (colorId) => (
                    <span
                      key={colorId}
                      className="inline-flex items-center gap-1"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: getEventColor(colorId) }}
                      />
                      {language === "fr"
                        ? eventColors.find((color) => color.id === colorId)
                            ?.labelFr
                        : eventColors.find((color) => color.id === colorId)
                            ?.labelEn}
                    </span>
                  )
                )
              )}
            </div>
          )}
          {events.length > 0 && (
            <ul className="max-h-28 space-y-1 overflow-y-auto">
              {events.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-md border-l-4 bg-stone-50 px-2 py-1.5 text-xs"
                  style={{ borderLeftColor: getEventColor(item.color) }}
                >
                  <span className="min-w-0 truncate text-stone-700">
                    {new Intl.DateTimeFormat(localeTag(language), {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(`${item.date}T12:00:00`))}
                    {" — "}
                    {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEvents((current) =>
                        current.filter((event) => event.id !== item.id)
                      )
                    }
                    aria-label={
                      language === "fr"
                        ? `Supprimer ${item.label}`
                        : `Remove ${item.label}`
                    }
                    className="shrink-0 rounded p-1 text-stone-500 hover:bg-stone-200 hover:text-stone-900"
                  >
                    <Icon icon="mdi:close" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <h3 className="text-xs font-semibold text-stone-800">
              {language === "fr"
                ? "Dupliquer des événements"
                : "Duplicate events"}
            </h3>
            <label className="block text-xs font-medium text-stone-600">
              {language === "fr" ? "Période source" : "Source period"}
              <select
                value={duplicateScope}
                onChange={(event) => {
                  if (
                    event.target.value === "month" ||
                    event.target.value === "year"
                  ) {
                    setDuplicateScope(event.target.value);
                  }
                }}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
              >
                <option value="month">
                  {language === "fr" ? "Un mois" : "One month"}
                </option>
                <option value="year">
                  {language === "fr" ? "Année complète" : "Full year"}
                </option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-medium text-stone-600">
                {language === "fr" ? "Année source" : "Source year"}
                <input
                  type="number"
                  min={1}
                  max={9999}
                  step={1}
                  value={duplicateSourceYear}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isInteger(value) && value >= 1 && value <= 9999) {
                      setDuplicateSourceYear(value);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                {language === "fr" ? "Année cible" : "Target year"}
                <input
                  type="number"
                  min={1}
                  max={9999}
                  step={1}
                  value={duplicateTargetYear}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isInteger(value) && value >= 1 && value <= 9999) {
                      setDuplicateTargetYear(value);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
                />
              </label>
            </div>
            {duplicateScope === "month" && (
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-medium text-stone-600">
                  {language === "fr" ? "Mois source" : "Source month"}
                  <select
                    value={duplicateSourceMonth}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (value >= 0 && value <= 11) {
                        setDuplicateSourceMonth(value);
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs capitalize text-stone-800"
                  >
                    {monthNames.map((name, index) => (
                      <option key={name} value={index}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-stone-600">
                  {language === "fr" ? "Mois cible" : "Target month"}
                  <select
                    value={duplicateTargetMonth}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (value >= 0 && value <= 11) {
                        setDuplicateTargetMonth(value);
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs capitalize text-stone-800"
                  >
                    {monthNames.map((name, index) => (
                      <option key={name} value={index}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            <label className="flex items-start gap-2 text-xs text-stone-600">
              <input
                type="checkbox"
                checked={skipExactDuplicates}
                onChange={(event) => setSkipExactDuplicates(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-800"
              />
              <span>
                {language === "fr"
                  ? "Ignorer les doublons exacts (date, libellé et couleur)"
                  : "Skip exact duplicates (date, label, and color)"}
              </span>
            </label>
            <p
              aria-live="polite"
              className="text-xs text-stone-600"
            >
              {language === "fr" ? "Événements source" : "Source events"}:{" "}
              <strong>{duplicateSourceEvents.length}</strong>
              {" · "}
              {language === "fr" ? "à ajouter" : "to add"}:{" "}
              <strong>{duplicateCount}</strong>
              {duplicateAdjustedCount > 0 && (
                <>
                  {" · "}
                  {language === "fr"
                    ? `${duplicateAdjustedCount} date(s) seront ajustées au dernier jour valide`
                    : `${duplicateAdjustedCount} date(s) will be clamped to the last valid day`}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={handleDuplicateEvents}
              disabled={
                duplicateSourceEvents.length === 0 || duplicateCount === 0
              }
              className="w-full rounded-lg border border-emerald-800 px-2 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {language === "fr"
                ? "Dupliquer vers l’année cible"
                : "Duplicate to target year"}
            </button>
            {lastDuplication && undoableDuplicateCount > 0 && (
              <button
                type="button"
                onClick={handleUndoDuplication}
                className="w-full rounded-lg border border-amber-700 bg-amber-50 px-2 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                {language === "fr"
                  ? "Annuler la dernière duplication"
                  : "Undo last duplication"}
                {" · "}
                {undoableDuplicateCount}{" "}
                {language === "fr" ? "événement(s)" : "event(s)"}
                {" — "}
                {lastDuplication.scope === "month"
                  ? `${monthNames[lastDuplication.targetMonth]} ${lastDuplication.targetYear}`
                  : `${lastDuplication.sourceYear} → ${lastDuplication.targetYear}`}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportEvents}
              className="rounded-lg border border-stone-300 px-2 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              {language === "fr" ? "Exporter JSON" : "Export JSON"}
            </button>
            <button
              type="button"
              onClick={() => importFileRef.current?.click()}
              className="rounded-lg border border-emerald-800 px-2 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
            >
              {language === "fr" ? "Importer JSON" : "Import JSON"}
            </button>
          </div>
          <label className="block text-xs font-medium text-stone-600">
            {language === "fr" ? "Comportement à l’import" : "Import behavior"}
            <select
              value={eventImportMode}
              onChange={(event) => {
                if (
                  event.target.value === "merge" ||
                  event.target.value === "replace"
                ) {
                  setEventImportMode(event.target.value);
                }
              }}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-800"
            >
              <option value="merge">
                {language === "fr"
                  ? "Fusionner (éviter les doublons)"
                  : "Merge (skip duplicates)"}
              </option>
              <option value="replace">
                {language === "fr" ? "Remplacer la liste actuelle" : "Replace current list"}
              </option>
            </select>
          </label>
          <input
            ref={importFileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportEvents}
            className="hidden"
          />
          {eventNotice && (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
            >
              {eventNotice}
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-stone-800">
            Ambiance graphique
          </legend>
          <div className="flex gap-3">
            {styles.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStyleId(item.id)}
                aria-label={`Style ${item.name}`}
                aria-pressed={styleId === item.id}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-2 py-2 text-xs font-medium transition ${
                  styleId === item.id
                    ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                    : "border-stone-200 text-stone-600 hover:border-stone-400"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ backgroundColor: item.accent }}
                />
                {item.name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-stone-800">
            Visuels intégrés · {calendarVisuals.length}
          </legend>
          <p className="mb-3 mt-1 text-xs text-stone-500">
            Illustrations vectorielles et photographies réelles locales, prêtes à utiliser sur tous les formats.
          </p>
          <label className="relative mb-3 block">
            <Icon
              icon="mdi:magnify"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={visualQuery}
              onChange={(event) => setVisualQuery(event.target.value)}
              placeholder="Rechercher un visuel..."
              aria-label="Rechercher dans les visuels intégrés"
              className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm text-stone-800 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <div className="mb-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVisualCategory("all")}
              aria-pressed={visualCategory === "all"}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                visualCategory === "all"
                  ? "bg-emerald-800 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              Tout
            </button>
            {calendarVisualCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setVisualCategory(category.id)}
                aria-pressed={visualCategory === category.id}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  visualCategory === category.id
                    ? "bg-emerald-800 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
          <p className="mb-2 text-xs text-stone-500" aria-live="polite">
            {filteredVisuals.length} visuel{filteredVisuals.length > 1 ? "s" : ""}
          </p>
          {filteredVisuals.length > 0 ? (
            <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1">
              {filteredVisuals.map((visual) => (
                <button
                  key={visual.id}
                  type="button"
                  onClick={() => handleVisualSelect(visual.id)}
                  aria-label={`Utiliser le visuel ${visual.name}`}
                  aria-pressed={selectedVisualId === visual.id}
                  title={visual.description}
                  className={`group overflow-hidden rounded-xl border text-left transition ${
                    selectedVisualId === visual.id
                      ? "border-emerald-700 ring-2 ring-emerald-200"
                      : "border-stone-200 hover:border-emerald-400"
                  }`}
                >
                  <span className="relative block aspect-[3/2] overflow-hidden bg-stone-100">
                    <Image
                      src={visual.src}
                      alt=""
                      width={360}
                      height={240}
                      unoptimized
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                    {selectedVisualId === visual.id && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-800 text-white shadow">
                        <Icon icon="mdi:check" className="h-4 w-4" />
                      </span>
                    )}
                  </span>
                  <span className="block truncate px-2 py-1.5 text-xs font-medium text-stone-700">
                    {visual.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-stone-50 px-3 py-5 text-center text-sm text-stone-500">
              Aucun visuel ne correspond à cette recherche.
            </p>
          )}
        </fieldset>

        <div>
          <label
            htmlFor="calendar-image"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 px-4 py-4 text-sm font-medium text-stone-700 transition hover:border-emerald-600 hover:bg-emerald-50"
          >
            <Icon icon="mdi:image-plus-outline" className="h-5 w-5" />
            {customImageDataUrl || selectedVisualId
              ? "Importer un visuel personnalisé"
              : "Ajouter un visuel personnalisé"}
          </label>
          <input
            id="calendar-image"
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleImageChange}
            className="sr-only"
          />
          <p className="mt-2 text-xs text-stone-500">
            PNG, JPG ou WebP · 10 Mo maximum · traitement local
          </p>
        </div>

        <fieldset className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
          <legend className="px-1 text-sm font-semibold text-stone-800">
            {language === "fr" ? "Génération d’image par IA" : "AI image generation"}
          </legend>
          <p className="text-xs leading-relaxed text-stone-600">
            {language === "fr"
              ? "Générez un visuel avec le quota gratuit de Cloudflare Workers AI. Si le binding manque, que le quota est épuisé ou qu’un appel échoue, une vraie photographie locale est appliquée."
              : "Generate artwork with the free Cloudflare Workers AI quota. If the binding is missing, the quota is exhausted, or a call fails, a real local photograph is applied."}
          </p>
          <label className="block text-xs font-medium text-stone-600">
            {language === "fr" ? "Type de génération" : "Generation type"}
            <select
              value={aiGenerationType}
              onChange={(event) => {
                if (
                  event.target.value === "artwork" ||
                  event.target.value === "scene"
                ) {
                  setAiGenerationType(event.target.value);
                }
              }}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm text-stone-800"
            >
              <option value="artwork">
                {language === "fr" ? "Visuel photo pour le calendrier" : "Photo artwork for the calendar"}
              </option>
              <option value="scene">
                {language === "fr" ? "Scène photo en arrière-plan" : "Photographic scene background"}
              </option>
            </select>
          </label>
          <div>
            <p className="mb-1.5 text-xs font-medium text-stone-600">
              {language === "fr" ? "Style de rendu IA" : "AI render style"}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {aiRenderStyles.map((renderStyle) => {
                const label =
                  language === "fr"
                    ? renderStyle.labelFr
                    : renderStyle.labelEn;
                const description =
                  language === "fr"
                    ? renderStyle.descriptionFr
                    : renderStyle.descriptionEn;
                const selected = aiRenderStyle === renderStyle.id;
                return (
                  <button
                    key={renderStyle.id}
                    type="button"
                    onClick={() => setAiRenderStyle(renderStyle.id)}
                    aria-label={`${language === "fr" ? "Style IA" : "AI style"} : ${label}. ${description}`}
                    aria-pressed={selected}
                    className={`rounded-lg border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      selected
                        ? "border-violet-700 bg-violet-100 text-violet-950 ring-1 ring-violet-300"
                        : "border-stone-200 bg-white text-stone-700 hover:border-violet-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      <Icon icon={renderStyle.icon} className="h-4 w-4" />
                      {label}
                    </span>
                    <span className="mt-1 block text-[10px] leading-snug text-stone-500">
                      {description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {aiGenerationType === "scene" && (
            <label className="block text-xs font-medium text-stone-600">
              {language === "fr" ? "Mise en scène" : "Scene format"}
              <select
                value={sceneFormat}
                onChange={(event) => {
                  if (
                    event.target.value === "wall" ||
                    event.target.value === "desk" ||
                    event.target.value === "stair"
                  ) {
                    setSceneFormat(event.target.value);
                  }
                }}
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm text-stone-800"
              >
                <option value="wall">{language === "fr" ? "Calendrier mural" : "Wall calendar"}</option>
                <option value="desk">{language === "fr" ? "Calendrier de bureau" : "Desk calendar"}</option>
                <option value="stair">{language === "fr" ? "Scène d’escalier" : "Staircase scene"}</option>
              </select>
            </label>
          )}
          <label className="block text-xs font-medium text-stone-600">
            {language === "fr" ? "Thème ou description" : "Theme or description"}
            <textarea
              value={aiPrompt}
              maxLength={500}
              onChange={(event) => {
                setAiPrompt(event.target.value);
                setActiveQuickPromptId(null);
              }}
              placeholder={
                language === "fr"
                  ? "Ex. intérieur moderne, lumière douce, bois clair et plantes"
                  : "e.g. modern interior, soft light, pale wood and plants"
              }
              rows={3}
              className="mt-1 w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-stone-600">
                {language === "fr"
                  ? "Suggestions de prompts rapides"
                  : "Quick prompt suggestions"}
              </p>
              <button
                type="button"
                onClick={handleRandomQuickPrompt}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-violet-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-900 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                aria-label={
                  language === "fr"
                    ? "Choisir un prompt aléatoire différent du précédent"
                    : "Choose a random prompt different from the previous one"
                }
              >
                <Icon icon="mdi:shuffle-variant" className="h-3.5 w-3.5" />
                {language === "fr" ? "Prompt aléatoire" : "Random prompt"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {aiQuickPrompts.map((suggestion) => {
                const label =
                  language === "fr"
                    ? suggestion.labelFr
                    : suggestion.labelEn;
                const styleLabel =
                  language === "fr"
                    ? aiRenderStyles.find(
                        (item) => item.id === suggestion.style
                      )?.labelFr
                    : aiRenderStyles.find(
                        (item) => item.id === suggestion.style
                      )?.labelEn;
                return (
                  <button
                    key={suggestion.id}
                    type="button"
                    onClick={() => handleQuickPromptSelect(suggestion)}
                    aria-label={
                      language === "fr"
                        ? `Préremplir le prompt : ${label}, style ${styleLabel}`
                        : `Fill prompt: ${label}, ${styleLabel} style`
                    }
                    title={
                      language === "fr"
                        ? "Préremplit le prompt et ses réglages; vous pourrez les modifier avant la génération."
                        : "Fills the prompt and its settings; you can edit them before generating."
                    }
                    className="flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-left text-[11px] font-medium leading-tight text-stone-700 transition hover:border-violet-400 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    <Icon
                      icon="mdi:lightning-bolt-outline"
                      className="h-3.5 w-3.5 shrink-0 text-violet-700"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-stone-500">
              {language === "fr"
                ? "Un clic préremplit le thème, le type, le style et le format utile. Modifiez le texte avant de lancer la génération."
                : "One click fills the theme, type, style, and relevant format. Edit the text before starting generation."}
            </p>
          </div>
          <p className="text-[11px] leading-relaxed text-stone-500">
            {language === "fr"
              ? "Le thème, le type et le format sont envoyés au service IA lorsque vous lancez la génération. Vos images importées restent dans le navigateur. Les rendus reçus sont intégrés localement pour l’export PNG et l’impression."
              : "The theme, generation type, and format are sent to the AI service when you generate. Uploaded images stay in your browser. Generated results are embedded locally for PNG export and printing."}
          </p>
          <button
            type="button"
            onClick={handleGenerateImage}
            disabled={isGeneratingImage || isReadingCustomImage}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-800 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-900 disabled:cursor-wait disabled:opacity-60"
          >
            <Icon icon="mdi:creation" className="h-5 w-5" />
            {isGeneratingImage
              ? language === "fr"
                ? "Génération en cours…"
                : "Generating…"
              : language === "fr"
                ? "Générer le visuel"
                : "Generate image"}
          </button>
          {generationNotice && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-emerald-800"
            >
              {generationNotice}
            </p>
          )}
        </fieldset>

        <fieldset className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <legend className="px-1 text-sm font-semibold text-stone-800">
            {language === "fr" ? "Export groupé" : "Bulk export"}
          </legend>
          <label className="block text-xs font-medium text-stone-600">
            {language === "fr" ? "Éléments à exporter" : "Items to export"}
            <select
              value={bulkExportScope}
              onChange={(event) => {
                if (
                  event.target.value === "formats" ||
                  event.target.value === "months" ||
                  event.target.value === "combined"
                ) {
                  setBulkExportScope(event.target.value);
                }
              }}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm text-stone-800"
            >
              <option value="formats">
                {language === "fr"
                  ? `Les ${modes.length} formats de mockup`
                  : `All ${modes.length} mockup formats`}
              </option>
              <option value="months">
                {language === "fr"
                  ? `${activeMonthCount} page(s) mensuelle(s)`
                  : `${activeMonthCount} monthly page(s)`}
              </option>
              <option value="combined">
                {language === "fr"
                  ? `Pack combiné (${modes.length} formats + ${activeMonthCount} pages)`
                  : `Combined pack (${modes.length} formats + ${activeMonthCount} pages)`}
              </option>
            </select>
          </label>
          <p className="text-xs leading-relaxed text-stone-500">
            {language === "fr"
              ? "Les pages mensuelles suivent le mois de départ et la durée choisis plus haut. Les PNG sont téléchargés séquentiellement; votre navigateur peut demander l’autorisation des téléchargements multiples."
              : "Monthly pages use the start month and duration selected above. PNGs download sequentially; your browser may ask permission for multiple downloads."}
          </p>
          <button
            type="button"
            onClick={handleBulkExport}
            disabled={isBulkExporting || isExporting}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-800 px-3 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 disabled:cursor-wait disabled:opacity-60"
          >
            <Icon icon="mdi:folder-download-outline" className="h-5 w-5" />
            {isBulkExporting
              ? language === "fr"
                ? "Export en cours…"
                : "Exporting…"
              : language === "fr"
                ? `Exporter ${bulkExportScope === "formats" ? modes.length : bulkExportScope === "months" ? activeMonthCount : modes.length + activeMonthCount} PNG`
                : `Export ${bulkExportScope === "formats" ? modes.length : bulkExportScope === "months" ? activeMonthCount : modes.length + activeMonthCount} PNGs`}
          </button>
          {bulkExportProgress && (
            <div
              role="status"
              aria-live="polite"
              className={`space-y-1.5 text-xs ${
                bulkExportProgress.phase === "error"
                  ? "text-red-700"
                  : "text-stone-600"
              }`}
            >
              <p>
                {bulkExportProgress.phase === "complete"
                  ? language === "fr"
                    ? `${bulkExportProgress.completed} fichier(s) exporté(s).`
                    : `${bulkExportProgress.completed} file(s) exported.`
                  : bulkExportProgress.phase === "error"
                    ? language === "fr"
                      ? `Export interrompu (${bulkExportProgress.completed}/${bulkExportProgress.total}).`
                      : `Export stopped (${bulkExportProgress.completed}/${bulkExportProgress.total}).`
                    : language === "fr"
                      ? `Téléchargement ${bulkExportProgress.completed}/${bulkExportProgress.total}…`
                      : `Downloading ${bulkExportProgress.completed}/${bulkExportProgress.total}…`}
              </p>
              <div
                role="progressbar"
                aria-label={
                  language === "fr" ? "Progression de l’export" : "Export progress"
                }
                aria-valuemin={0}
                aria-valuemax={bulkExportProgress.total}
                aria-valuenow={bulkExportProgress.completed}
                className="h-2 overflow-hidden rounded-full bg-stone-200"
              >
                <div
                  className={`h-full transition-all ${
                    bulkExportProgress.phase === "error"
                      ? "bg-red-600"
                      : bulkExportProgress.phase === "complete"
                        ? "bg-emerald-600"
                        : "bg-emerald-700"
                  }`}
                  style={{
                    width: `${(bulkExportProgress.completed / bulkExportProgress.total) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </fieldset>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting || isBulkExporting}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-3 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-70"
          >
            <Icon icon="mdi:download" className="h-5 w-5" />
            {isExporting
              ? "PNG…"
              : language === "fr"
                ? "Export rapide PNG"
                : "Quick export PNG"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-800 px-3 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
          >
            <Icon icon="mdi:printer-outline" className="h-5 w-5" />
            Imprimer / PDF
          </button>
        </div>
      </section>

      <section className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-stone-900">Aperçu en direct</h2>
            <p className="text-sm text-stone-500">
              Rendu haute résolution · export sans filigrane
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-stone-600 shadow-sm ring-1 ring-stone-200">
            <Icon icon="mdi:lock-outline" className="h-4 w-4 text-emerald-700" />
            Privé
          </span>
        </div>
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 p-3 shadow-sm sm:p-6">
          <canvas
            ref={canvasRef}
            aria-label={`Aperçu du calendrier ${
              month === -1
                ? language === "fr"
                  ? "année complète"
                  : "full year"
                : monthNames[month]
            } ${year}`}
            className="mx-auto block h-auto max-h-[75vh] w-auto max-w-full rounded-lg shadow-lg"
          />
        </div>
      </section>
    </div>
  );
}
