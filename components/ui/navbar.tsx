import Link from "next/link";
import { Icon } from "@iconify/react";

const Navbar = () => {
  return (
    <nav className="w-full border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white">
              <Icon icon="mdi:calendar-month" className="h-5 w-5" />
            </span>
            <span className="font-semibold text-gray-900 text-lg">Calendrier Studio</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/templates"
              className="text-gray-600 hover:text-emerald-800 transition-colors"
            >
              Présentations
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/#studio"
              className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-900"
            >
              Créer un calendrier
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
