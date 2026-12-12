import { Icon } from "@iconify/react";
import CalendarStudio from "@/components/calendar/CalendarStudio";

const benefits = [
  {
    icon: "mdi:brush-variant",
    label: "Huit mises en page",
  },
  {
    icon: "mdi:shield-lock-outline",
    label: "Images importées privées",
  },
  {
    icon: "mdi:file-image-outline",
    label: "Export PNG et impression",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f7f7f3]">
      <section className="px-4 pb-10 pt-14 sm:pt-20">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-3 py-1.5 text-sm font-medium text-emerald-900 shadow-sm">
            <Icon icon="mdi:calendar-heart" className="h-4 w-4" />
            Créateur de calendriers · édition locale et génération IA facultative
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-6xl">
            Votre année,
            <br className="sm:hidden" /> à votre image.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
            Transformez vos photos en calendriers élégants. Choisissez une
            présentation, personnalisez les détails et téléchargez votre
            création en haute résolution. La génération photo par IA est
            facultative; vos images importées ne quittent jamais votre appareil.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {benefits.map((benefit) => (
              <span
                key={benefit.label}
                className="inline-flex items-center gap-2 text-sm text-stone-600"
              >
                <Icon
                  icon={benefit.icon}
                  className="h-5 w-5 text-emerald-800"
                />
                {benefit.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="studio" className="mx-auto max-w-7xl px-4 pb-20">
        <CalendarStudio />
      </section>
    </div>
  );
}
