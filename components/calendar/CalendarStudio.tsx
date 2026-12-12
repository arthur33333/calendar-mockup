"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import Image from "next/image";
import {
  calendarVisualCategories,
  calendarVisuals,
  type CalendarVisualCategoryId,
} from "@/lib/calendarVisuals";

type PresentationMode =
  | "month"
  | "spread"
  | "pack"
  | "wall"
  | "desk"
  | "year"
  | "week";
type CalendarStyle = "botanical" | "terracotta" | "midnight";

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

const monthNames = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long" }).format(
    new Date(2027, month, 1)
  )
);
const weekdays = ["L", "M", "M", "J", "V", "S", "D"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

interface CalendarCanvasOptions {
  mode: PresentationMode;
  style: (typeof styles)[number];
  image: HTMLImageElement | null;
  year: number;
  month: number;
  title: string;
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
  year: number,
  month: number,
  palette: CalendarCanvasOptions["style"],
  compact = false
) {
  const cellWidth = width / 7;
  const headerSize = compact ? 15 : 19;
  const dateSize = compact ? 17 : 21;
  const rowHeight = compact ? 30 : 39;
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const numberOfDays = new Date(year, month + 1, 0).getDate();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${headerSize}px Arial, sans-serif`;
  ctx.fillStyle = palette.accent;
  weekdays.forEach((day, index) => {
    ctx.fillText(day, x + cellWidth * (index + 0.5), y);
  });

  ctx.font = `${dateSize}px Arial, sans-serif`;
  for (let date = 1; date <= numberOfDays; date += 1) {
    const position = firstDay + date - 1;
    const column = position % 7;
    const row = Math.floor(position / 7);
    ctx.fillStyle = column > 4 ? palette.accent : palette.ink;
    ctx.fillText(
      String(date),
      x + cellWidth * (column + 0.5),
      y + 34 + row * rowHeight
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
  ctx.fillText(title.toLocaleUpperCase("fr-FR"), x + inset, y + 54);

  ctx.fillStyle = style.ink;
  ctx.font = `600 ${Math.max(28, width * 0.046)}px Georgia, serif`;
  ctx.fillText(monthNames[month][0].toLocaleUpperCase("fr-FR") + monthNames[month].slice(1), x + inset, y + 105);

  ctx.textAlign = "right";
  ctx.fillStyle = style.accent;
  ctx.font = `500 ${Math.max(23, width * 0.035)}px Georgia, serif`;
  ctx.fillText(String(year), x + width - inset, y + 104);

  const imageY = y + 132;
  const imageHeight = height * (showImage ? 0.43 : 0.12);
  if (showImage) {
    if (image) {
      drawImageCover(ctx, image, x + inset, imageY, contentWidth, imageHeight, 10);
    } else {
      drawPlaceholder(ctx, x + inset, imageY, contentWidth, imageHeight, style);
    }
  }

  const gridY = showImage ? imageY + imageHeight + 44 : imageY + 28;
  drawMonthGrid(
    ctx,
    x + inset,
    gridY,
    contentWidth,
    year,
    month,
    style,
    width < 600
  );
  ctx.textAlign = "center";
  ctx.fillStyle = style.muted;
  ctx.font = "13px Arial, sans-serif";
  ctx.fillText(
    `${monthNames[month].toLocaleUpperCase("fr-FR")} · ${year}`,
    x + width / 2,
    y + height - 24
  );
}

function drawCalendar(
  canvas: HTMLCanvasElement,
  options: CalendarCanvasOptions
) {
  const dimensions =
    options.mode === "month" || options.mode === "wall"
      ? {
          width: 1200,
          height: options.mode === "wall" ? 1650 : 1500,
        }
      : options.mode === "year" || options.mode === "desk"
        ? { width: 1600, height: 1200 }
        : { width: 1600, height: 1100 };
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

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
    ctx.fillText(options.title.toLocaleUpperCase("fr-FR"), x + inset, top + 74);
    ctx.fillStyle = options.style.ink;
    ctx.font = "600 44px Georgia, serif";
    ctx.fillText(monthNames[options.month], x + inset, top + 144);
    ctx.textAlign = "right";
    ctx.fillStyle = options.style.accent;
    ctx.font = "34px Georgia, serif";
    ctx.fillText(String(options.year), x + pageWidth - inset, top + 142);
    drawMonthGrid(
      ctx,
      x + inset,
      top + 240,
      pageWidth - inset * 2,
      options.year,
      options.month,
      options.style
    );
    ctx.textAlign = "center";
    ctx.fillStyle = options.style.muted;
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText(
      "UNE ANNÉE À VOTRE IMAGE",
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
    ctx.fillText(options.title.toLocaleUpperCase("fr-FR"), 800, 112);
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

    const columnGap = 54;
    const rowGap = 25;
    const cellWidth = (pageWidth - inset * 2 - columnGap * 2) / 3;
    const cellHeight = 185;
    for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
      const column = monthIndex % 3;
      const row = Math.floor(monthIndex / 3);
      const x = pageX + inset + column * (cellWidth + columnGap);
      const y = pageY + 205 + row * (cellHeight + rowGap);
      ctx.textAlign = "left";
      ctx.fillStyle = options.style.accent;
      ctx.font = "600 18px Arial, sans-serif";
      ctx.fillText(
        monthNames[monthIndex][0].toLocaleUpperCase("fr-FR") +
          monthNames[monthIndex].slice(1),
        x,
        y
      );
      drawMonthGrid(
        ctx,
        x,
        y + 28,
        cellWidth,
        options.year,
        monthIndex,
        options.style,
        true
      );
    }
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
    ctx.fillText(options.title.toLocaleUpperCase("fr-FR"), pageX + inset, pageY + 58);
    ctx.fillStyle = options.style.ink;
    ctx.font = "600 42px Georgia, serif";
    ctx.fillText("Ma semaine", pageX + inset, pageY + 112);

    const startDate = new Date(options.year, options.month, 1);
    startDate.setDate(startDate.getDate() - ((startDate.getDay() + 6) % 7));
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    const formatDate = (date: Date) =>
      new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
      }).format(date);
    ctx.textAlign = "right";
    ctx.fillStyle = options.style.accent;
    ctx.font = "17px Arial, sans-serif";
    ctx.fillText(
      `${formatDate(startDate)} — ${formatDate(endDate)} ${options.year}`,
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
      ctx.fillStyle = options.style.accent;
      ctx.font = "600 15px Arial, sans-serif";
      ctx.fillText(
        new Intl.DateTimeFormat("fr-FR", { weekday: "short" })
          .format(date)
          .replace(".", "")
          .toLocaleUpperCase("fr-FR"),
        x + dayWidth / 2,
        daysTop
      );
      ctx.fillStyle = options.style.ink;
      ctx.font = "22px Georgia, serif";
      ctx.fillText(String(date.getDate()), x + dayWidth / 2, daysTop + 34);
      ctx.strokeStyle = options.style.muted;
      ctx.lineWidth = 1;
      for (let line = 0; line < 5; line += 1) {
        const lineY = daysTop + 72 + line * 42;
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
  const cards = [
    { month: (options.month + 2) % 12, x: 280, y: 145, angle: -0.12 },
    { month: (options.month + 1) % 12, x: 560, y: 105, angle: 0.075 },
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
  const [title, setTitle] = useState("Mon calendrier");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedVisualId, setSelectedVisualId] = useState<string | null>(null);
  const [visualCategory, setVisualCategory] = useState<
    "all" | CalendarVisualCategoryId
  >("all");
  const [visualQuery, setVisualQuery] = useState("");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const style = styles.find((item) => item.id === styleId) ?? styles[0];
  const selectedVisual = calendarVisuals.find(
    (visual) => visual.id === selectedVisualId
  );
  const normalizedVisualQuery = visualQuery.trim().toLocaleLowerCase("fr-FR");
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
  const imageSourceUrl = imageUrl ?? selectedVisual?.src ?? null;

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
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCalendar(canvas, { mode, style, image, year, month, title });
  }, [mode, style, image, year, month, title]);

  useEffect(
    () => () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    },
    [imageUrl]
  );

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

    setImage(null);
    setSelectedVisualId(null);
    setImageUrl(URL.createObjectURL(file));
    event.target.value = "";
  };

  const handleVisualSelect = (visualId: string) => {
    setError(null);
    setImage(null);
    setImageUrl(null);
    setSelectedVisualId(visualId);
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setError("L’aperçu n’est pas encore prêt. Réessayez dans un instant.");
      return;
    }
    setIsExporting(true);
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          setError("L’export PNG a échoué. Réessayez.");
          setIsExporting(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `calendrier-${year}-${mode}.png`;
        link.click();
        URL.revokeObjectURL(url);
        setIsExporting(false);
      }, "image/png");
    } catch {
      setError("L’export PNG a échoué. Réessayez.");
      setIsExporting(false);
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
            <select
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              {Array.from({ length: 11 }, (_, index) => 2025 + index).map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                )
              )}
            </select>
          </label>
          <label className="text-sm font-medium text-stone-700">
            Mois
            <select
              value={month}
              onChange={(event) => setMonth(Number(event.target.value))}
              className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 capitalize text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              {monthNames.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium text-stone-700">
          Titre de présentation
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value.slice(0, 36))}
            maxLength={36}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            placeholder="Mon calendrier"
          />
        </label>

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
            Illustrations vectorielles locales, prêtes à utiliser sur tous les formats.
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
            {imageUrl || selectedVisualId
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

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-70"
        >
          <Icon icon="mdi:download" className="h-5 w-5" />
          {isExporting ? "Préparation du PNG…" : "Télécharger en PNG"}
        </button>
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
            aria-label={`Aperçu du calendrier ${monthNames[month]} ${year}`}
            className="mx-auto block h-auto max-h-[75vh] w-auto max-w-full rounded-lg shadow-lg"
          />
        </div>
      </section>
    </div>
  );
}
