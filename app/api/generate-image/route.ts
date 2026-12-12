import { getCloudflareContext } from "@opennextjs/cloudflare";
import { calendarPhotoById } from "@/lib/calendarPhotos";

export const dynamic = "force-dynamic";

declare global {
  interface CloudflareEnv {
    OPENAI_API_KEY?: string;
  }
}

type GenerationKind = "artwork" | "scene";
type AiRenderStyle =
  | "photorealistic"
  | "editorial"
  | "studio"
  | "warm-interior";
type CalendarFormat =
  | "month"
  | "spread"
  | "pack"
  | "wall"
  | "desk"
  | "stair"
  | "year"
  | "week";

interface GenerationRequest {
  prompt: string;
  format: CalendarFormat;
  kind: GenerationKind;
  style: AiRenderStyle;
  language: "fr" | "en";
}

const formatDescriptions: Record<CalendarFormat, string> = {
  month: "a single-month calendar",
  spread: "an open two-page calendar",
  pack: "a premium calendar presentation pack",
  wall: "a wall calendar in an elegant interior",
  desk: "a desk calendar on a wooden tabletop",
  stair: "a calendar styled in a modern staircase interior",
  year: "a yearly calendar overview",
  week: "a weekly planner",
};

const fallbackVisualIds: Record<CalendarFormat, string> = {
  month: "photo-spring-meadow",
  spread: "photo-napali-coast",
  pack: "photo-working-space",
  wall: "photo-spring-flowers",
  desk: "photo-desks-cubicles",
  stair: "photo-staircase-bgk",
  year: "photo-winter-forest",
  week: "photo-rhossili-coast",
};

const fallbackStyleVisualIds: Record<AiRenderStyle, string> = {
  photorealistic: "photo-napali-coast",
  editorial: "photo-spring-flowers",
  studio: "photo-working-space",
  "warm-interior": "photo-interior-rostov",
};

const fallbackSceneVisualIds: Record<CalendarFormat, string> = {
  month: "photo-interior-rostov",
  spread: "photo-working-space",
  pack: "photo-interior-rostov",
  wall: "photo-interior-rostov",
  desk: "photo-desks-cubicles",
  stair: "photo-staircase-bgk",
  year: "photo-spring-meadow",
  week: "photo-working-space",
};

const renderStyleDescriptions: Record<AiRenderStyle, string> = {
  photorealistic:
    "natural photographic rendering, physically plausible real-world light, convincing depth of field, and lifelike material texture",
  editorial:
    "high-end magazine and catalogue art direction, deliberate refined composition, premium print styling, and a considered color palette",
  studio:
    "controlled studio lighting, a clean neutral background, crisp but soft-edged shadows, and clear product-focused presentation",
  "warm-interior":
    "a welcoming warm interior, soft golden light, natural wood, and tactile comfortable materials",
};

const requestWindow = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 4;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_IMAGE_BASE64_LENGTH = 14 * 1024 * 1024;
const MAX_REQUEST_LENGTH = 4096;

type JsonBodyResult =
  | { body: unknown }
  | { error: "invalid" | "too-large" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCalendarFormat(value: unknown): value is CalendarFormat {
  return typeof value === "string" && Object.hasOwn(formatDescriptions, value);
}

function isAiRenderStyle(value: unknown): value is AiRenderStyle {
  return (
    typeof value === "string" && Object.hasOwn(renderStyleDescriptions, value)
  );
}

function localized(language: "fr" | "en", french: string, english: string) {
  return language === "fr" ? french : english;
}

async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  const reader = request.body?.getReader();
  if (!reader) return { error: "invalid" };

  const chunks: Uint8Array[] = [];
  let totalLength = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      totalLength += value.byteLength;
      if (totalLength > MAX_REQUEST_LENGTH) {
        await reader.cancel();
        return { error: "too-large" };
      }
      chunks.push(value);
    }
  } catch {
    return { error: "invalid" };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return { body };
  } catch {
    return { error: "invalid" };
  }
}

function fallbackResponse(
  format: CalendarFormat,
  style: AiRenderStyle,
  kind: GenerationKind,
  language: "fr" | "en",
  reason?: "missing-key" | "service-error"
) {
  const message =
    reason === "service-error"
      ? localized(
          language,
          "Génération IA indisponible : une photographie locale est utilisée.",
          "AI generation is unavailable: a local photograph is being used."
        )
      : localized(
          language,
          "Aucune clé IA configurée : une photographie locale est utilisée.",
          "No AI key configured: a local photograph is being used."
        );
  if (kind === "scene") {
    const photo = calendarPhotoById.get(fallbackSceneVisualIds[format]);
    if (!photo) throw new Error("Missing local fallback scene photograph.");
    return Response.json(
      { source: "local", sceneImageUrl: photo.src, message },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return Response.json(
    {
      source: "local",
      visualId:
        style === "photorealistic"
          ? fallbackVisualIds[format]
          : fallbackStyleVisualIds[style],
      message,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

async function getApiKey(): Promise<string | undefined> {
  const localKey = process.env.OPENAI_API_KEY?.trim();
  if (localKey) return localKey;

  try {
    const { env } = await getCloudflareContext({ async: true });
    return env.OPENAI_API_KEY?.trim();
  } catch (error) {
    if (process.env.NODE_ENV === "production") {
      console.error("Could not read the OpenAI binding from Cloudflare context:", error);
    }
    return undefined;
  }
}

function checkRateLimit(request: Request): boolean {
  const clientIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const current = requestWindow.get(clientIp);

  if (!current || current.resetAt <= now) {
    if (requestWindow.size > 2000) {
      for (const [ip, entry] of requestWindow) {
        if (entry.resetAt <= now) requestWindow.delete(ip);
      }
    }
    requestWindow.set(clientIp, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT) return false;
  current.count += 1;
  return true;
}

function buildPrompt(input: GenerationRequest): string {
  const subject = input.prompt.replace(/\s+/g, " ").trim();
  const format = formatDescriptions[input.format];
  const style = renderStyleDescriptions[input.style];
  if (input.kind === "scene") {
    return [
      `Create a high-quality landscape 3:2 scene to be used as a background for a calendar mockup. Apply this rendering direction: ${style}.`,
      `The setting should suit ${format}.`,
      "Keep a clear, uncluttered, front-facing area near the center for a real calendar page to be composited later.",
      "Do not include calendars, writing, letters, numbers, logos, watermarks, or people.",
      `Visual theme: ${subject}.`,
    ].join(" ");
  }
  return [
    `Create a high-quality image for the artwork area of a printed calendar. Apply this rendering direction: ${style}.`,
    `The composition should suit ${format}.`,
    "Image only: do not include a calendar, grid, writing, letters, numbers, logos, watermarks, or people.",
    `Visual theme: ${subject}.`,
  ].join(" ");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    const declaredLength = Number(request.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_LENGTH) {
      return Response.json(
        { error: "Request body is too large." },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }
    const bodyResult = await readJsonBody(request);
    if ("error" in bodyResult && bodyResult.error === "too-large") {
      return Response.json(
        { error: "Request body is too large." },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }
    if ("error" in bodyResult) {
      return Response.json(
        { error: "Invalid JSON request." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    body = bodyResult.body;
  } catch {
    return Response.json(
      { error: "Invalid JSON request." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (
    !isRecord(body) ||
    typeof body.prompt !== "string" ||
    body.prompt.trim().length < 3 ||
    body.prompt.trim().length > 500 ||
    (body.kind !== "artwork" && body.kind !== "scene") ||
    (body.language !== "fr" && body.language !== "en") ||
    !isAiRenderStyle(body.style) ||
    !isCalendarFormat(body.format)
  ) {
    return Response.json(
      { error: "Invalid image generation settings." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const input: GenerationRequest = {
    prompt: body.prompt,
    format: body.format,
    kind: body.kind,
    style: body.style,
    language: body.language,
  };
  const apiKey = await getApiKey();
  if (!apiKey) {
    return fallbackResponse(
      input.format,
      input.style,
      input.kind,
      input.language,
      "missing-key"
    );
  }
  if (!checkRateLimit(request)) {
    return Response.json(
      {
        error: localized(
          input.language,
          "Limite temporaire atteinte. Réessayez dans quelques minutes.",
          "Temporary generation limit reached. Try again in a few minutes."
        ),
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const imageResponse = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt: buildPrompt(input),
        size: "1536x1024",
        quality: "medium",
        output_format: "jpeg",
      }),
      signal: AbortSignal.timeout(60_000),
    });

    if (!imageResponse.ok) {
      console.error(
        "OpenAI image generation returned status:",
        imageResponse.status
      );
      return fallbackResponse(
        input.format,
        input.style,
        input.kind,
        input.language,
        "service-error"
      );
    }

    const responseBody: unknown = await imageResponse.json();
    if (
      !isRecord(responseBody) ||
      !Array.isArray(responseBody.data) ||
      !isRecord(responseBody.data[0])
    ) {
      return fallbackResponse(
        input.format,
        input.style,
        input.kind,
        input.language,
        "service-error"
      );
    }
    const encodedImage = responseBody.data[0].b64_json;
    if (
      typeof encodedImage !== "string" ||
      encodedImage.length === 0 ||
      encodedImage.length > MAX_IMAGE_BASE64_LENGTH ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedImage)
    ) {
      console.error("OpenAI image generation returned invalid image data.");
      return fallbackResponse(
        input.format,
        input.style,
        input.kind,
        input.language,
        "service-error"
      );
    }

    return Response.json(
      {
        source: "ai",
        imageDataUrl: `data:image/jpeg;base64,${encodedImage}`,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("OpenAI image generation request failed:", error);
    return fallbackResponse(
      input.format,
      input.style,
      input.kind,
      input.language,
      "service-error"
    );
  }
}
