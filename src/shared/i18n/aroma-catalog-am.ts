export type LocalizedPair = {
  nameAm: string;
  descriptionAm: string;
};

export const CATEGORY_AM_CATALOG: Record<string, LocalizedPair> = {
  "main dishes": {
    nameAm: "ዋና ምግቦች",
    descriptionAm: "የአሮማ ልዩ ዋና ምግቦች — የተጠበሱ እና በመረቅ የተሰሩ",
  },
  "pasta & italian": {
    nameAm: "ፓስታ እና የጣሊያን ምግቦች",
    descriptionAm: "ትኩስ የጣሊያን ፓስታ፣ ላዛኛ እና ስፓጌቲ",
  },
  pizza: {
    nameAm: "ፒዛ",
    descriptionAm: "በትኩሱ የተጋገሩ ልዩ ፒዛዎች",
  },
  burgers: {
    nameAm: "በርገሮች",
    descriptionAm: "ጣፋጭ የበሬ ሥጋ እና የዶሮ በርገሮች",
  },
  "sandwiches & wraps": {
    nameAm: "ሳንድዊቾች",
    descriptionAm: "ክለብ ሳንድዊቾች፣ ጥቅል ምግቦች እና የተጠበሱ ዳቦዎች",
  },
  salads: {
    nameAm: "ሰላጣዎች",
    descriptionAm: "ትኩስ አትክልቶች እና ጤናማ ሰላጣዎች",
  },
  "seafood & fish": {
    nameAm: "የአሳ እና የባህር ምግቦች",
    descriptionAm: "ሙሉ አሳ ጥብስ፣ ያለ አጥንት አሳ እና ፊሽ ኤንድ ቺፕስ",
  },
  "drinks & mocktails": {
    nameAm: "መጠጦች እና ጭማቂዎች",
    descriptionAm: "ቀዝቃዛ ቡና፣ ትኩስ የፍራፍሬ ጭማቂዎች እና ልዩ መጠጦች",
  },
  "cakes & desserts": {
    nameAm: "ኬኮች እና ጣፋጮች",
    descriptionAm: "የበዓል ኬኮች፣ ፔስትሪዎች እና ቶርታ ኬኮች",
  },
  breakfast: {
    nameAm: "ቁርስ",
    descriptionAm: "የጠዋት ሙሉ ቁርስ፣ እንቁላል ጥብስ እና ትኩስ ዳቦዎች",
  },
};

export const MENU_ITEM_AM_CATALOG: Record<string, LocalizedPair> = {
  // ─── MAIN DISHES ───────────────────────────────────────────────────────────
  "aroma glazed chicken & rice": {
    nameAm: "የአሮማ ልዩ የዶሮ ጥብስ ከሩዝ ጋር",
    descriptionAm: "በልዩ ቅመም የተጠበሰ ግማሽ ዶሮ ከጣፋጭ ሩዝ እና ትኩስ ሰላጣ ጋር።",
  },
  "aroma braised beef & rice": {
    nameAm: "የአሮማ ልዩ የበሬ ሥጋ ከሩዝ ጋር",
    descriptionAm: "በዝግታ እና በልዩ መረቅ የበሰለ ለስላሳ የበሬ ሥጋ ከሩዝ ጋር።",
  },
  "aroma half & half platter": {
    nameAm: "የአሮማ ጥምር ምግብ (ዶሮ እና የበሬ ሥጋ)",
    descriptionAm: "የአሮማ ታዋቂ ልዩ የዶሮ እና የበሬ ሥጋ ጥምረት ከማጀቢያ ጋር።",
  },
  "fine dining showcase platter": {
    nameAm: "የአሮማ ልዩ የምግብ ገበታ",
    descriptionAm: "የአሮማ ኩሽና ምርጥ ምግቦችን በአንድ ላይ ያካተተ ልዩ ገበታ።",
  },
  "aroma grilled chicken special": {
    nameAm: "የአሮማ ልዩ የተጠበሰ ዶሮ",
    descriptionAm: "በአሮማ የቤት ቅመም ተነክሮ የተጠበሰ ዶሮ ከማጀቢያዎች ጋር።",
  },
  "aroma signature beef steak": {
    nameAm: "የአሮማ ልዩ የበሬ ሥጋ ስቴክ",
    descriptionAm: "በቅቤ እና በቅመም እንደ ምርጫዎ የተጠበሰ ምርጥ የበሬ ሥጋ ከአትክልቶች ጋር።",
  },
  "bbq chicken wings platter": {
    nameAm: "የተጠበሰ የዶሮ ክንፍ በልዩ መረቅ",
    descriptionAm: "ጥርት ብለው የተጠበሱ የዶሮ ክንፎች በልዩ የባርቤኪው መረቅ እና ከመንከሪያ ጋር።",
  },
  "roasted chicken supreme platter": {
    nameAm: "ሙሉ የተጠበሰ ዶሮ ከሩዝ ጋር",
    descriptionAm: "ሙሉ የተጠበሰ ዶሮ ከሩዝ፣ ትኩስ ሰላጣ እና ከልዩ የሼፉ መረቅ ጋር።",
  },

  // ─── PASTA & ITALIAN ──────────────────────────────────────────────────────
  "chicken alfredo pasta": {
    nameAm: "ክሬም የዶሮ ፓስታ (አልፍሬዶ)",
    descriptionAm: "በክሬም መረቅ እና በተጠበሰ የዶሮ ሥጋ የተዘጋጀ ጣፋጭ ፓስታ።",
  },
  "aroma classic lasagna": {
    nameAm: "የአሮማ ልዩ ላዛኛ",
    descriptionAm: "በሥጋ መረቅ፣ በክሬም እና በቀለጠ ቺዝ በምድጃ የተጋገረ ላዛኛ።",
  },
  "creamy mushroom pasta": {
    nameAm: "ክሬም የእንጉዳይ ፓስታ",
    descriptionAm: "በነጭ ሽንኩርት እና በክሬም መረቅ የተሰራ ጣፋጭ የእንጉዳይ ፓስታ።",
  },
  "penne arrabbiata": {
    nameAm: "ሚጥሚጣ ያለበት የቲማቲም ፓስታ",
    descriptionAm: "በትኩስ የቲማቲም መረቅ እና በቅመም የተዘጋጀ ጣፋጭ ፓስታ።",
  },
  "spaghetti bolognese": {
    nameAm: "ስፓጌቲ በሥጋ መረቅ",
    descriptionAm: "በዝግታ ከበሰለ ጣፋጭ የበሬ ሥጋ መረቅ ጋር የቀረበ ስፓጌቲ።",
  },
  "special seafood pasta": {
    nameAm: "ልዩ የባህር ምግብ ፓስታ",
    descriptionAm: "ትኩስ የባህር ምግቦች በነጭ ሽንኩርት መረቅ ከፓስታ ጋር የተዘጋጀ።",
  },

  // ─── PIZZA ────────────────────────────────────────────────────────────────
  "italian pepperoni pizza": {
    nameAm: "የጣሊያን ፔፐሮኒ ፒዛ",
    descriptionAm: "በቤት የቲማቲም መረቅ፣ በሞዛሬላ ቺዝ እና በፔፐሮኒ የተጋገረ ፒዛ።",
  },
  "four cheese pizza": {
    nameAm: "ባለ አራት ቺዝ ፒዛ",
    descriptionAm: "በአራት የተለያዩ ምርጥ የቺዝ ዓይነቶች በወርቃማ ሊጥ የተጋገረ ፒዛ።",
  },
  "cheese & beef pizza": {
    nameAm: "የበሬ ሥጋ እና ቺዝ ፒዛ",
    descriptionAm: "በቅመም የተሰራ የበሬ ሥጋ ከተትረፈረፈ ቺዝ እና ከቃሪያ ጋር የተጋገረ ፒዛ።",
  },

  // ─── BURGERS ──────────────────────────────────────────────────────────────
  "aroma double beef burger": {
    nameAm: "የአሮማ ድርብ የበሬ በርገር",
    descriptionAm: "ድርብ የበሬ ሥጋ ከቺዝ፣ ሰላጣ እና ቲማቲም ጋር በለስላሳ ዳቦ የቀረበ።",
  },
  "crispy chicken burger": {
    nameAm: "ክሪስፒ የዶሮ በርገር",
    descriptionAm: "ጥርት ብሎ የተጠበሰ የዶሮ ሥጋ ከሰላጣ እና ከልዩ መረቅ ጋር።",
  },
  "smash cheese burger": {
    nameAm: "ልዩ የቺዝ በርገር",
    descriptionAm: "ጣፋጭ የበሬ በርገር ከቀለጠ ቺዝ፣ ከልዩ መረቅ እና ከጥብስ ድንች ጋር።",
  },
  "spicy buffalo chicken burger": {
    nameAm: "ቅመም ያለው የዶሮ በርገር",
    descriptionAm: "በቅመም እና በቃሪያ መረቅ የተዘጋጀ የዶሮ በርገር ከቺዝ መረቅ ጋር።",
  },

  // ─── SANDWICHES & WRAPS ───────────────────────────────────────────────────
  "aroma club sandwich": {
    nameAm: "የአሮማ ክለብ ሳንድዊች",
    descriptionAm: "ባለ ሶስት ንብርብር ሳንድዊች ከተጠበሰ ዶሮ፣ ሰላጣ፣ ቲማቲም እና ማዮኔዝ ጋር።",
  },
  "grilled beef wrap": {
    nameAm: "የተጠበሰ የበሬ ሥጋ ጥቅል",
    descriptionAm: "ለስላሳ የተጠበሰ የበሬ ሥጋ ከአትክልት እና ከነጭ ሽንኩርት መረቅ ጋር።",
  },
  "tuna sandwich": {
    nameAm: "የቱና ሳንድዊች",
    descriptionAm: "ትኩስ የቱና ሰላጣ ከዕፅዋት እና ከማዮኔዝ ጋር በተጠበሰ ዳቦ የቀረበ።",
  },

  // ─── SALADS ───────────────────────────────────────────────────────────────
  "aroma fresh chicken salad": {
    nameAm: "የአሮማ ትኩስ የዶሮ ሰላጣ",
    descriptionAm: "ትኩስ አትክልቶች ከተጠበሰ ዶሮ እና ከልዩ የሰላጣ መረቅ ጋር።",
  },
  "caesar salad": {
    nameAm: "ሲዛር ሰላጣ",
    descriptionAm: "ትኩስ ሰላጣ ከቺዝ፣ ከተጠበሰ ዳቦ እና ከሲዛር መረቅ ጋር።",
  },
  "special avocado salad": {
    nameAm: "ልዩ የአቮካዶ ሰላጣ",
    descriptionAm: "ትኩስ አቮካዶ ከተቀላቀሉ አትክልቶች፣ ኪያር፣ ቲማቲም እና ሎሚ ጋር።",
  },

  // ─── SEAFOOD & FISH ───────────────────────────────────────────────────────
  "aroma whole fish special": {
    nameAm: "የአሮማ ልዩ ሙሉ አሳ ጥብስ",
    descriptionAm: "በቅመም የተጠበሰ ሙሉ ትኩስ አሳ ከአትክልት እና ከልዩ መረቅ ጋር።",
  },
  "grilled fish fillet": {
    nameAm: "ያለ አጥንት የተጠበሰ አሳ",
    descriptionAm: "ለስላሳ የተጠበሰ አሳ በሎሚ እና ቅቤ መረቅ ከአትክልት እና ሩዝ ጋር።",
  },
  "crispy fish & chips": {
    nameAm: "የተጠበሰ አሳ እና ቺፕስ",
    descriptionAm: "ወርቃማ ሆኖ የተጠበሰ አሳ ከድንች ጥብስ እና ከልዩ መረቅ ጋር።",
  },

  // ─── DRINKS & MOCKTAILS ───────────────────────────────────────────────────
  "aroma iced coffee selection": {
    nameAm: "የአሮማ ቀዝቃዛ ቡና",
    descriptionAm: "ልዩ ኤስፕሬሶ ቡና በበረዶ እና በመረጡት ወተት የቀረበ።",
  },
  "fresh mocktail collection": {
    nameAm: "ትኩስ የፍራፍሬ መጠጦች",
    descriptionAm: "ከትኩስ ፍራፍሬዎች እና ከዕፅዋት የተዘጋጁ አልኮል-አልባ መንፈስ አዳሽ መጠጦች።",
  },
  "strawberry smoothie & frappe": {
    nameAm: "የእንጆሪ ስሙዚ",
    descriptionAm: "ትኩስ እንጆሪ ከእርጎ እና በረዶ ጋር የተፈጨ ጣፋጭ መጠጥ።",
  },
  "mango & passionfruit lemonade": {
    nameAm: "የማንጎ እና የሎሚ ጭማቂ",
    descriptionAm: "ትኩስ የማንጎ እና የፓሽን ፍሩት ጭማቂ ከሎሚ እና በረዶ ጋር።",
  },
  "iced caramel macchiato": {
    nameAm: "ቀዝቃዛ ካራሜል ማኪያቶ",
    descriptionAm: "ኤስፕሬሶ ቡና ከወተት እና ከጣፋጭ የካራሜል ሽሮፕ ጋር በበረዶ።",
  },

  // ─── CAKES & DESSERTS ─────────────────────────────────────────────────────
  "red velvet celebration cake": {
    nameAm: "ሬድ ቬልቬት ኬክ",
    descriptionAm: "ለስላሳ የሬድ ቬልቬት ኬክ ከክሬም ቺዝ ጋር፤ የአሮማ ልዩ ምርጫ።",
  },
  "aroma torta cake (custom order)": {
    nameAm: "የአሮማ ልዩ ቶርታ ኬክ (በትዕዛዝ)",
    descriptionAm: "ለልደት፣ ለሠርግ እና ለልዩ በዓላት በመረጡት ዲዛይን የሚዘጋጅ ቶርታ ኬክ።",
  },
  "chocolate opera cake": {
    nameAm: "የቾኮሌት እና የቡና ኬክ",
    descriptionAm: "በአልመንድ፣ በቡና ክሬም እና በጥቁር ቾኮሌት የተሰራ ጣፋጭ ኬክ።",
  },
  "tiramisu slice": {
    nameAm: "ቲራሚሱ ኬክ",
    descriptionAm: "በቡና እና በክሬም የተዘጋጀ ክላሲክ የጣሊያን ቲራሚሱ ኬክ።",
  },
  "fruit tart & pastry box": {
    nameAm: "የፍራፍሬ ኬክ እና ፔስትሪ",
    descriptionAm: "በየዕለቱ በትኩሱ የሚጋገሩ የፍራፍሬ ታርቶች እና ፔስትሪዎች።",
  },

  // ─── BREAKFAST ────────────────────────────────────────────────────────────
  "special aroma breakfast combination": {
    nameAm: "የአሮማ ልዩ ሙሉ ቁርስ",
    descriptionAm: "እንቁላል፣ የተጠበሰ ዳቦ፣ ቲማቲም፣ ሶሴጅ እና ትኩስ ጭማቂ ያካተተ ሙሉ ቁርስ።",
  },
  "special breakfast platter": {
    nameAm: "ልዩ የቁርስ ገበታ",
    descriptionAm: "የተመታ እንቁላል፣ የተጠበሰ ሥጋ፣ አትክልቶች እና ዳቦ ያካተተ ቁርስ።",
  },
  "ethiopian traditional omelette": {
    nameAm: "የኢትዮጵያ ባህላዊ እንቁላል ጥብስ",
    descriptionAm: "በበርበሬ እና በቅመም የተሰራ ባህላዊ እንቁላል ጥብስ ከትኩስ እንጀራ ጋር።",
  },
  "cheesy garlic bread breakfast": {
    nameAm: "በቺዝ እና በነጭ ሽንኩርት የተጠበሰ ዳቦ",
    descriptionAm: "በነጭ ሽንኩርት ቅቤ እና በቀለጠ ቺዝ የተጠበሰ ወፍራም ዳቦ።",
  },
};

function normalizeLookupKey(value?: string | null): string {
  return (value ?? "").trim().toLowerCase();
}

export function resolveCategoryAm(category: {
  name?: string | null;
  nameAm?: string | null;
  description?: string | null;
  descriptionAm?: string | null;
}): { nameAm: string | null; descriptionAm: string | null } {
  const entry = CATEGORY_AM_CATALOG[normalizeLookupKey(category.name)];
  return {
    nameAm: category.nameAm?.trim() || entry?.nameAm || null,
    descriptionAm: category.descriptionAm?.trim() || entry?.descriptionAm || null,
  };
}

export function resolveMenuItemAm(item: {
  name?: string | null;
  nameAm?: string | null;
  description?: string | null;
  descriptionAm?: string | null;
}): { nameAm: string | null; descriptionAm: string | null } {
  const entry = MENU_ITEM_AM_CATALOG[normalizeLookupKey(item.name)];
  return {
    nameAm: item.nameAm?.trim() || entry?.nameAm || null,
    descriptionAm: item.descriptionAm?.trim() || entry?.descriptionAm || null,
  };
}

export function translateItemNameToAm(name: string, explicitNameAm?: string | null): string {
  if (explicitNameAm?.trim()) return explicitNameAm.trim();
  const entry = MENU_ITEM_AM_CATALOG[normalizeLookupKey(name)];
  return entry?.nameAm || name;
}

export function translateCategoryNameToAm(name: string, explicitNameAm?: string | null): string {
  if (explicitNameAm?.trim()) return explicitNameAm.trim();
  const entry = CATEGORY_AM_CATALOG[normalizeLookupKey(name)];
  return entry?.nameAm || name;
}
