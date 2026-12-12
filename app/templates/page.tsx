import Link from "next/link";
import { Icon } from "@iconify/react";

const presentations = [
  {
    icon: "mdi:calendar-month-outline",
    title: "Page mensuelle",
    description:
      "Mettez un mois à l’honneur sur une page portrait, avec votre photo et une grille de dates claire.",
  },
  {
    icon: "mdi:book-open-page-variant-outline",
    title: "Double page",
    description:
      "Présentez votre visuel sur une page et le calendrier du mois en vis-à-vis.",
  },
  {
    icon: "mdi:layers-triple-outline",
    title: "Pack de présentation",
    description:
      "Composez un aperçu éditorial de trois mois superposés, prêt à partager.",
  },
  {
    icon: "mdi:calendar-month-outline",
    title: "Calendrier mural",
    description:
      "Affichez votre photo au-dessus de la grille mensuelle, avec une reliure à spirale et une accroche murale.",
  },
  {
    icon: "mdi:desk-lamp",
    title: "Calendrier de bureau",
    description:
      "Mettez en scène votre calendrier au format chevalet, avec un support posé sur une table.",
  },
  {
    icon: "mdi:calendar-multiselect",
    title: "Vue annuelle (12 mois)",
    description:
      "Consultez les douze mois de l’année choisie sur une seule page d’ensemble.",
  },
  {
    icon: "mdi:notebook-outline",
    title: "Semainier / Agenda",
    description:
      "Organisez une semaine complète avec une colonne et des lignes pour chaque journée.",
  },
];

export default function PresentationsPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f3] px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-emerald-900 shadow-sm">
            <Icon icon="mdi:calendar-star" className="h-4 w-4" />
            Formats de création
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            Une présentation pour chaque idée
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-stone-600">
            Choisissez un format, ajoutez votre visuel et personnalisez votre
            calendrier directement dans le studio.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {presentations.map((presentation) => (
            <article
              key={presentation.title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <Icon icon={presentation.icon} className="h-7 w-7" />
              </span>
              <h2 className="text-lg font-semibold text-stone-900">
                {presentation.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                {presentation.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/#studio"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            <Icon icon="mdi:creation" className="h-5 w-5" />
            Ouvrir le studio calendrier
          </Link>
        </div>
      </div>
    </main>
  );
}
