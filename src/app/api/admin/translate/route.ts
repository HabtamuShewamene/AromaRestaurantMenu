import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/server/auth/session";
import { CATEGORY_AM_CATALOG, MENU_ITEM_AM_CATALOG } from "@/shared/i18n/aroma-catalog-am";

const ETHIOPIC_REGEX = /[\u1200-\u137F]/;

function hasEthiopic(text: string): boolean {
  return ETHIOPIC_REGEX.test(text);
}

function findCatalogTranslation(
  text: string,
  targetLang: "am" | "en",
  kind: "menu" | "category"
): string | null {
  const catalog = kind === "category" ? CATEGORY_AM_CATALOG : MENU_ITEM_AM_CATALOG;
  const normalized = text.toLowerCase().trim();

  if (targetLang === "am") {
    return catalog[normalized]?.nameAm ?? null;
  }

  for (const [enKey, pair] of Object.entries(catalog)) {
    if (pair.nameAm.trim() === text.trim()) {
      return enKey.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}

async function translateWithGemini(
  text: string,
  sourceLang: "en" | "am",
  targetLang: "en" | "am",
  kind: "menu" | "category",
  field: "name" | "description"
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const langNames = { en: "English", am: "Amharic (አማርኛ)" };
  const prompt = [
    `Translate this restaurant ${kind} ${field} from ${langNames[sourceLang]} to natural, appetizing ${langNames[targetLang]} suitable for an upscale Ethiopian restaurant digital menu (Aroma Restaurant).`,
    `Avoid stiff literal translations; use authentic culinary menu phrasing.`,
    `Return ONLY the translated text with no quotes, markdown, or explanation.`,
    `Text: ${text}`,
  ].join("\n");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 200 },
      }),
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return translated || null;
}

async function translateWithOpenAI(
  text: string,
  sourceLang: "en" | "am",
  targetLang: "en" | "am",
  kind: "menu" | "category",
  field: "name" | "description"
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const langNames = { en: "English", am: "Amharic" };
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `You translate restaurant ${kind} ${field} text from ${langNames[sourceLang]} to natural, appetizing ${langNames[targetLang]} for an Ethiopian restaurant digital menu. Return ONLY the translated string with no quotes or commentary.`,
        },
        { role: "user", content: text },
      ],
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const translated = data?.choices?.[0]?.message?.content?.trim();
  return translated || null;
}

async function translateWithFreeEndpoint(
  text: string,
  sourceLang: "en" | "am",
  targetLang: "en" | "am"
): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data?.[0])) return null;
  const combined = data[0]
    .map((chunk: unknown) => (Array.isArray(chunk) && typeof chunk[0] === "string" ? chunk[0] : ""))
    .join("")
    .trim();
  return combined || null;
}

async function translateText(
  text: string,
  targetLang: "en" | "am",
  kind: "menu" | "category",
  field: "name" | "description"
): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const detectedSource: "en" | "am" = hasEthiopic(trimmed) ? "am" : "en";
  if (detectedSource === targetLang) {
    return trimmed;
  }

  if (field === "name") {
    const catalogMatch = findCatalogTranslation(trimmed, targetLang, kind);
    if (catalogMatch) return catalogMatch;
  }

  const fromGemini = await translateWithGemini(trimmed, detectedSource, targetLang, kind, field).catch(() => null);
  if (fromGemini) return fromGemini;

  const fromOpenAI = await translateWithOpenAI(trimmed, detectedSource, targetLang, kind, field).catch(() => null);
  if (fromOpenAI) return fromOpenAI;

  return translateWithFreeEndpoint(trimmed, detectedSource, targetLang).catch(() => null);
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const kind: "menu" | "category" = body.kind === "category" ? "category" : "menu";

    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const rawNameAm = typeof body.nameAm === "string" ? body.nameAm.trim() : "";
    const rawDesc = typeof body.description === "string" ? body.description.trim() : "";
    const rawDescAm = typeof body.descriptionAm === "string" ? body.descriptionAm.trim() : "";

    let outName = rawName;
    let outNameAm = rawNameAm;
    let outDesc = rawDesc;
    let outDescAm = rawDescAm;

    // Handle cases where Amharic was entered in English field or vice versa
    if (rawName && !rawNameAm) {
      if (hasEthiopic(rawName)) {
        outNameAm = rawName;
        outName = (await translateText(rawName, "en", kind, "name")) ?? "";
      } else {
        outNameAm = (await translateText(rawName, "am", kind, "name")) ?? "";
      }
    } else if (rawNameAm && !rawName) {
      if (!hasEthiopic(rawNameAm)) {
        outName = rawNameAm;
        outNameAm = (await translateText(rawNameAm, "am", kind, "name")) ?? "";
      } else {
        outName = (await translateText(rawNameAm, "en", kind, "name")) ?? "";
      }
    }

    if (rawDesc && !rawDescAm) {
      if (hasEthiopic(rawDesc)) {
        outDescAm = rawDesc;
        outDesc = (await translateText(rawDesc, "en", kind, "description")) ?? "";
      } else {
        outDescAm = (await translateText(rawDesc, "am", kind, "description")) ?? "";
      }
    } else if (rawDescAm && !rawDesc) {
      if (!hasEthiopic(rawDescAm)) {
        outDesc = rawDescAm;
        outDescAm = (await translateText(rawDescAm, "am", kind, "description")) ?? "";
      } else {
        outDesc = (await translateText(rawDescAm, "en", kind, "description")) ?? "";
      }
    }

    if (
      (rawName && !outNameAm) ||
      (rawNameAm && !outName) ||
      (rawDesc && !outDescAm) ||
      (rawDescAm && !outDesc)
    ) {
      return NextResponse.json(
        {
          name: outName,
          nameAm: outNameAm,
          description: outDesc,
          descriptionAm: outDescAm,
          message: "Translation service could not translate some text. Please enter both languages manually.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      name: outName,
      nameAm: outNameAm,
      description: outDesc,
      descriptionAm: outDescAm,
    });
  } catch (error) {
    console.error("Admin translation error:", error);
    return NextResponse.json(
      { message: "Unable to auto-translate right now. Please enter both languages manually." },
      { status: 500 }
    );
  }
}
