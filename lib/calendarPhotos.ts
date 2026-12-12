import type { CalendarVisualCategoryId } from "./calendarVisuals";

export interface CalendarPhoto {
  id: string;
  name: string;
  description: string;
  category: CalendarVisualCategoryId;
  src: string;
}

export const calendarPhotoVisuals: CalendarPhoto[] = [
  {
    id: "photo-spring-meadow",
    name: "Prairie printanière · photo",
    description: "Photographie locale — Mois & saisons",
    category: "seasons",
    src: "/photos/spring-meadow.jpg",
  },
  {
    id: "photo-spring-flowers",
    name: "Fleurs de printemps · photo",
    description: "Photographie locale — Mois & saisons",
    category: "seasons",
    src: "/photos/spring-flowers.jpg",
  },
  {
    id: "photo-winter-forest",
    name: "Forêt enneigée · photo",
    description: "Photographie locale — Mois & saisons",
    category: "seasons",
    src: "/photos/winter-forest.jpg",
  },
  {
    id: "photo-napali-coast",
    name: "Côte de Nā Pali · photo",
    description: "Photographie locale — Nature & paysages",
    category: "landscapes",
    src: "/photos/napali-coast.jpg",
  },
  {
    id: "photo-rhossili-coast",
    name: "Côte de Rhossili · photo",
    description: "Photographie locale — Nature & paysages",
    category: "landscapes",
    src: "/photos/rhossili-coast.jpg",
  },
  {
    id: "photo-desks-cubicles",
    name: "Espace de travail · photo",
    description: "Photographie locale — Lifestyle & ambiances",
    category: "lifestyle",
    src: "/photos/desks-cubicles.jpg",
  },
  {
    id: "photo-working-space",
    name: "Bureau lumineux · photo",
    description: "Photographie locale — Lifestyle & ambiances",
    category: "lifestyle",
    src: "/photos/working-space.jpg",
  },
  {
    id: "photo-interior-rostov",
    name: "Intérieur chaleureux · photo",
    description: "Photographie locale — Lifestyle & ambiances",
    category: "lifestyle",
    src: "/photos/interior-rostov.jpg",
  },
  {
    id: "photo-staircase-bgk",
    name: "Escalier contemporain · photo",
    description: "Photographie locale — Architecture & ambiances",
    category: "lifestyle",
    src: "/photos/staircase-gdynia.jpg",
  },
];

export const calendarPhotoPaths = new Set(
  calendarPhotoVisuals.map((visual) => visual.src)
);

export const calendarPhotoById = new Map(
  calendarPhotoVisuals.map((visual) => [visual.id, visual])
);
