export interface CalendarVisual {
  id: string;
  name: string;
  description: string;
  src: string;
}

function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function visual(
  id: string,
  name: string,
  description: string,
  art: string
): CalendarVisual {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 1200 800">${art}</svg>`;
  return { id, name, description, src: toSvgDataUrl(svg) };
}

export const calendarVisuals: CalendarVisual[] = [
  visual(
    "botanical",
    "Prairie botanique",
    "Paysage botanique",
    `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f6eadb"/><stop offset="1" stop-color="#e7d8c6"/></linearGradient>
      <linearGradient id="field" x2="0" y2="1"><stop stop-color="#87977a"/><stop offset="1" stop-color="#485f4d"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v800H0z"/>
    <circle cx="890" cy="225" r="118" fill="#d99c72" opacity=".8"/>
    <path fill="#bac0a1" d="M0 475q170-115 340-12t342-5 310-9 208 23v328H0z"/>
    <path fill="url(#field)" d="M0 575q190-100 374 0t370-8 456-12v245H0z"/>
    <path fill="#344c42" opacity=".8" d="M0 676q180-92 380 5t390-16 430-14v149H0z"/>
    <g fill="none" stroke="#f2d5a5" stroke-width="8" stroke-linecap="round">
      <path d="M154 800q18-184 90-275M295 800q-4-143 44-218M1010 800q-25-180-96-280M1112 800q-8-130-52-208"/>
    </g>
    <g fill="#e7b77f">
      <ellipse cx="231" cy="533" rx="31" ry="13" transform="rotate(-35 231 533)"/>
      <ellipse cx="248" cy="505" rx="31" ry="13" transform="rotate(32 248 505)"/>
      <ellipse cx="340" cy="600" rx="27" ry="12" transform="rotate(-32 340 600)"/>
      <ellipse cx="930" cy="522" rx="34" ry="13" transform="rotate(32 930 522)"/>
      <ellipse cx="906" cy="495" rx="31" ry="13" transform="rotate(-31 906 495)"/>
      <ellipse cx="1061" cy="590" rx="28" ry="12" transform="rotate(34 1061 590)"/>
    </g>
    <g fill="#fbf4e8"><circle cx="238" cy="519" r="10"/><circle cx="919" cy="509" r="10"/><circle cx="1052" cy="583" r="8"/></g>`
  ),
  visual(
    "mountains",
    "Lignes des sommets",
    "Montagnes minimalistes",
    `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#dce8ed"/><stop offset="1" stop-color="#f7e8d2"/></linearGradient>
      <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#97b9c3"/><stop offset="1" stop-color="#426c7a"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v800H0z"/>
    <circle cx="865" cy="226" r="93" fill="#e9b879"/>
    <path fill="#7e9ba2" d="m0 526 205-206 104 104 234-276 264 322 125-151 268 252v229H0z"/>
    <path fill="#f7f5eb" d="m543 148 80 98-59-20-42 45-36-38zM205 320l59 60-47-11-18 25-32-37zM932 319l74 90-49-20-29 22-29-39z"/>
    <path fill="#536f79" d="m0 566 185-126 123 126 197-185 222 201 163-132 310 141v209H0z"/>
    <path fill="url(#lake)" d="M0 605q190-22 380 9t400-4 420-3v193H0z"/>
    <g fill="none" stroke="#dbe8e2" stroke-width="8" opacity=".78">
      <path d="M190 665q210 20 415 0t408 4M288 718q190 14 375 0t340 2M450 765q152 12 300 0"/>
    </g>`
  ),
  visual(
    "architecture",
    "Cour intérieure",
    "Architecture éditoriale",
    `<defs>
      <linearGradient id="paper" x2="1" y2="1"><stop stop-color="#f3e5d1"/><stop offset="1" stop-color="#ddc3a7"/></linearGradient>
    </defs>
    <path fill="url(#paper)" d="M0 0h1200v800H0z"/>
    <circle cx="895" cy="174" r="78" fill="#cc8062"/>
    <path fill="#f7f0e5" d="M95 800V345q0-171 171-171t171 171v455z"/>
    <path fill="#b7664d" d="M192 800V385q0-77 77-77t77 77v415z"/>
    <path fill="#d3a982" d="M496 800V248h228v552z"/>
    <path fill="#f2e4d1" d="M552 800V322q0-57 58-57t58 57v478z"/>
    <path fill="#536b62" d="M788 800V376q0-132 132-132t132 132v424z"/>
    <path fill="#eee2cf" d="M850 800V418q0-67 70-67t70 67v382z"/>
    <path fill="#9e553f" d="M0 668q226-66 460 6t421-8 319-2v136H0z" opacity=".78"/>
    <g fill="#596b57"><circle cx="1050" cy="440" r="32"/><circle cx="1090" cy="490" r="43"/><circle cx="1031" cy="526" r="38"/></g>`
  ),
  visual(
    "abstract",
    "Formes libres",
    "Motif abstrait",
    `<defs>
      <linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f6d8c5"/><stop offset="1" stop-color="#e8b4a1"/></linearGradient>
      <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#604e54" opacity=".28"/></pattern>
    </defs>
    <path fill="url(#bg)" d="M0 0h1200v800H0z"/>
    <path fill="#edb568" d="M0 0h426v800H0z"/>
    <circle cx="276" cy="220" r="154" fill="#f3e8d5"/>
    <path fill="#475f69" d="M435 800V376q0-196 196-196t196 196v424z"/>
    <path fill="#a2aaa0" d="M744 800V485q0-157 157-157t157 157v315z"/>
    <circle cx="940" cy="212" r="91" fill="#bc6653"/>
    <path fill="none" stroke="#f9f0e1" stroke-width="18" d="M95 562q154-127 307 0t307 0"/>
    <path fill="url(#dots)" d="M0 0h1200v800H0z"/>`
  ),
  visual(
    "ocean",
    "Heure bleue",
    "Océan serein",
    `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e7c7b6"/><stop offset=".62" stop-color="#f1dbc4"/><stop offset="1" stop-color="#bfd1cd"/></linearGradient>
      <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#718f91"/><stop offset="1" stop-color="#345e69"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v800H0z"/>
    <circle cx="612" cy="310" r="118" fill="#d78668"/>
    <path fill="#8ca7a1" d="M0 461q160-45 320 0t320 0 320 0 240 0v339H0z"/>
    <path fill="url(#sea)" d="M0 509q135-41 270 0t270 0 270 0 270 0 120 0v291H0z"/>
    <g fill="none" stroke="#d6e0d5" stroke-width="9" stroke-linecap="round" opacity=".8">
      <path d="M91 575q110-31 220 0t220 0M600 617q103-28 206 0t206 0M210 697q120-34 240 0t240 0M721 747q92-25 184 0t184 0"/>
    </g>
    <path fill="#233f4b" d="M0 758q188-55 380 0t410-4 410 0v46H0z"/>`
  ),
  visual(
    "autumn",
    "Forêt dorée",
    "Automne doré",
    `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#593f45"/><stop offset="1" stop-color="#c4774d"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v800H0z"/>
    <circle cx="827" cy="238" r="122" fill="#f0bd68"/>
    <path fill="#664b42" d="M0 579q194-116 391 4t405-12 404 8v221H0z"/>
    <path fill="#3d4940" d="M0 664q208-91 410 2t393-5 397-4v143H0z"/>
    <g stroke="#493b35" stroke-width="20" stroke-linecap="round" fill="none">
      <path d="M173 800q21-168 11-339m8 129L86 459m106 170 107-154M968 800q-10-192 14-360m-9 155 116-126m-119 172-105-144"/>
    </g>
    <g fill="#dc8d45">
      <circle cx="87" cy="444" r="49"/><circle cx="162" cy="411" r="58"/><circle cx="250" cy="460" r="62"/>
      <circle cx="100" cy="509" r="45"/><circle cx="289" cy="525" r="47"/>
    </g>
    <g fill="#e7b657">
      <circle cx="891" cy="410" r="58"/><circle cx="987" cy="390" r="61"/><circle cx="1070" cy="431" r="54"/>
      <circle cx="918" cy="488" r="48"/><circle cx="1040" cy="501" r="49"/>
    </g>
    <g fill="#f3cf83" opacity=".9"><circle cx="134" cy="389" r="18"/><circle cx="1018" cy="362" r="17"/><circle cx="225" cy="520" r="15"/></g>`
  ),
  visual(
    "lavender",
    "Champ de lavande",
    "Jardin de lavande",
    `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e6d9e7"/><stop offset="1" stop-color="#f4d7be"/></linearGradient>
      <linearGradient id="field" x2="0" y2="1"><stop stop-color="#9382a8"/><stop offset="1" stop-color="#514b72"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v800H0z"/>
    <circle cx="871" cy="222" r="96" fill="#e8b37e"/>
    <path fill="#879486" d="M0 465q180-89 372 0t390-2 438-3v340H0z"/>
    <path fill="url(#field)" d="M0 548q242-60 480 0t445-3 275-2v257H0z"/>
    <g fill="none" stroke="#514b72" stroke-width="10" stroke-linecap="round">
      <path d="M112 800q120-104 265-251M290 800q130-123 289-280M493 800q116-91 240-232M715 800q106-123 231-263M931 800q72-78 167-193"/>
    </g>
    <g fill="#b9a2c6">
      <ellipse cx="365" cy="540" rx="32" ry="12" transform="rotate(-35 365 540)"/><ellipse cx="388" cy="514" rx="32" ry="12" transform="rotate(28 388 514)"/>
      <ellipse cx="579" cy="500" rx="34" ry="13" transform="rotate(-32 579 500)"/><ellipse cx="604" cy="476" rx="34" ry="13" transform="rotate(30 604 476)"/>
      <ellipse cx="952" cy="525" rx="32" ry="12" transform="rotate(-31 952 525)"/><ellipse cx="978" cy="501" rx="32" ry="12" transform="rotate(30 978 501)"/>
    </g>
    <path fill="#3b4260" d="M0 725q257-102 505 0t419-1 276 2v74H0z"/>`
  ),
  visual(
    "citrus",
    "Jardin d’agrumes",
    "Motif d’agrumes",
    `<defs>
      <linearGradient id="bg" x2="0" y2="1"><stop stop-color="#e3eee0"/><stop offset="1" stop-color="#f4e6c8"/></linearGradient>
      <pattern id="grain" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.5" fill="#56715b" opacity=".22"/></pattern>
    </defs>
    <path fill="url(#bg)" d="M0 0h1200v800H0z"/>
    <path fill="none" stroke="#496c55" stroke-width="22" stroke-linecap="round" d="M-50 700Q280 540 421 306T820 70m-286 357q173 42 307-62m-482 290q-46-150-192-220m543-131q141 17 229-75m-392 236q128 28 204-36"/>
    <g fill="#f2a344">
      <circle cx="191" cy="420" r="92"/><circle cx="561" cy="314" r="104"/><circle cx="852" cy="217" r="82"/><circle cx="986" cy="478" r="97"/>
    </g>
    <g fill="#f6c96d" opacity=".8">
      <circle cx="191" cy="420" r="67"/><circle cx="561" cy="314" r="78"/><circle cx="852" cy="217" r="58"/><circle cx="986" cy="478" r="70"/>
    </g>
    <g fill="#608263">
      <ellipse cx="299" cy="331" rx="86" ry="34" transform="rotate(-34 299 331)"/><ellipse cx="464" cy="401" rx="91" ry="33" transform="rotate(27 464 401)"/>
      <ellipse cx="740" cy="198" rx="79" ry="30" transform="rotate(-29 740 198)"/><ellipse cx="1090" cy="365" rx="85" ry="31" transform="rotate(32 1090 365)"/>
      <ellipse cx="866" cy="580" rx="91" ry="33" transform="rotate(-28 866 580)"/>
    </g>
    <path fill="url(#grain)" d="M0 0h1200v800H0z"/>
    <path fill="#d17d4b" d="M0 690q202-44 393 0t403 0 404-2v112H0z" opacity=".75"/>`
  ),
];
