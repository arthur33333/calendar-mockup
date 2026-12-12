import Link from "next/link";
import { Icon } from "@iconify/react";

const Footer = () => {
  return (
    <footer className="w-full bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <Link href="/" className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white">
                <Icon icon="mdi:calendar-month" className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold text-gray-900">
                Calendrier Studio
              </span>
            </Link>
            <p className="mb-4 max-w-md text-sm text-gray-600">
              Créez des calendriers personnalisés et téléchargez-les en PNG.
              Tout le traitement de vos images reste dans votre navigateur.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/#studio"
                target="_blank"
                className="text-gray-500 transition-colors hover:text-emerald-800"
                aria-label="Créer un calendrier"
              >
                <Icon icon="mdi:calendar-plus" className="h-6 w-6" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-gray-900">Explorer</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/templates"
                  className="text-sm text-gray-600 transition-colors hover:text-emerald-800"
                >
                  Formats de calendrier
                </Link>
              </li>
              <li>
                <Link
                  href="/#studio"
                  className="text-sm text-gray-600 transition-colors hover:text-emerald-800"
                >
                  Créer mon calendrier
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Calendrier Studio
          </p>
          <p className="flex items-center gap-1 text-sm text-gray-500">
            Vos images ne quittent jamais votre appareil
            <Icon icon="mdi:shield-check" className="h-4 w-4 text-emerald-700" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
