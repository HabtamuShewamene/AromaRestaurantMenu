export type LocalizedPair = {
  nameAm: string;
  descriptionAm: string;
};

export const CATEGORY_AM_CATALOG: Record<string, LocalizedPair> = {
  "main dishes": {
    nameAm: "ዋና ምግቦች",
    descriptionAm: "የአሮማ ልዩ ዋና ምግቦች — የተጠበሱ እና በልዩ ቅመም የተዘጋጁ",
  },
  "pasta & italian": {
    nameAm: "ፓስታ እና የጣሊያን ምግቦች",
    descriptionAm: "ትኩስ የጣሊያን ፓስታ፣ ላዛኛ እና ስፓጌቲ",
  },
  pizza: {
    nameAm: "ፒዛ",
    descriptionAm: "በድንጋይ ምድጃ የተጋገሩ ልዩ ፒዛዎች",
  },
  burgers: {
    nameAm: "በርገሮች",
    descriptionAm: "ጣፋጭ የስጋ እና የዶሮ በርገሮች",
  },
  "sandwiches & wraps": {
    nameAm: "ሳንድዊቾች እና ራፕስ",
    descriptionAm: "ክለብ ሳንድዊቾች፣ ራፕስ እና የተጠበሱ ቀላል ምግቦች",
  },
  salads: {
    nameAm: "ሰላጣዎች",
    descriptionAm: "ትኩስ የጓሮ ሰላጣዎች እና ጤናማ ምግቦች",
  },
  "seafood & fish": {
    nameAm: "የባህር ምግቦች እና አሳ",
    descriptionAm: "ሙሉ አሳ፣ የተጠበሰ ፊሌት እና ፊሽ ኤንድ ቺፕስ",
  },
  "drinks & mocktails": {
    nameAm: "መጠጦች እና ሞክቴሎች",
    descriptionAm: "ቀዝቃዛ ቡናዎች፣ ሞክቴሎች፣ ስሙዚዎች እና ፍራፔዎች",
  },
  "cakes & desserts": {
    nameAm: "ኬኮች እና ጣፋጮች",
    descriptionAm: "የበዓል ኬኮች፣ ፔስትሪዎች እና ቶርታ ኬኮች",
  },
  breakfast: {
    nameAm: "ቁርስ",
    descriptionAm: "ሙሉ የቁርስ ፕላተሮች፣ ኦምሌት እና የጠዋት ምግቦች",
  },
};

export const MENU_ITEM_AM_CATALOG: Record<string, LocalizedPair> = {
  // ─── MAIN DISHES ───────────────────────────────────────────────────────────
  "aroma glazed chicken & rice": {
    nameAm: "አሮማ ግሌዝድ ዶሮ እና ሩዝ",
    descriptionAm: "በወርቃማ ማር እና ቅመም የተጠበሰ ግማሽ ዶሮ ከጥሩ ሳፍሮን ሩዝ እና ትኩስ ሰላጣ ጋር።",
  },
  "aroma braised beef & rice": {
    nameAm: "አሮማ ብሬዝድ የበሬ ስጋ እና ሩዝ",
    descriptionAm: "በልዩ የዕፅዋት መረቅ በዝግታ የበሰለ ምርጥ የበሬ ስጋ ከጣፋጭ ሩዝ ጋር።",
  },
  "aroma half & half platter": {
    nameAm: "አሮማ ግማሽ በግማሽ ፕላተር",
    descriptionAm: "የአሮማ ታዋቂ ልዩ የዶሮ እና የበሬ ስጋ ጥምረት ከመረጡት ማጀቢያ ጋር።",
  },
  "fine dining showcase platter": {
    nameAm: "የአሮማ ልዩ የምግብ ፕላተር",
    descriptionAm: "የአሮማ ኩሽና ምርጥ ምግቦችን ያካተተ ልዩ ፕላተር፤ ለልዩ አጋጣሚዎች ተስማሚ።",
  },
  "aroma grilled chicken special": {
    nameAm: "አሮማ የተጠበሰ ዶሮ ስፔሻል",
    descriptionAm: "በአሮማ ልዩ የቤት ቅመም የተነከረ የተጠበሰ ዶሮ ከማጀቢያዎች ጋር።",
  },
  "aroma signature beef steak": {
    nameAm: "አሮማ ልዩ የበሬ ስቴክ",
    descriptionAm: "በዕፅዋት ቅቤ እንደ ምርጫዎ የተጠበሰ ምርጥ የበሬ ስቴክ ከአትክልቶች ጋር።",
  },
  "bbq chicken wings platter": {
    nameAm: "ቢቢኪው የዶሮ ክንፍ ፕላተር",
    descriptionAm: "በአሮማ ልዩ ቢቢኪው መረቅ የተቀባ ወርቃማ የዶሮ ክንፍ ከመንከሪያ መረቅ ጋር።",
  },
  "roasted chicken supreme platter": {
    nameAm: "ሮስትድ ዶሮ ሱፕሪም ፕላተር",
    descriptionAm: "ሙሉ የተጠበሰ ዶሮ ከሳፍሮን ሩዝ፣ ትኩስ ሰላጣ እና የሼፍ ልዩ መረቅ ጋር።",
  },

  // ─── PASTA & ITALIAN ──────────────────────────────────────────────────────
  "chicken alfredo pasta": {
    nameAm: "ዶሮ አልፍሬዶ ፓስታ",
    descriptionAm: "ክሬም ያለው የአልፍሬዶ መረቅ ከተጠበሰ ዶሮ ጋር በፌቱቺኒ ፓስታ ላይ።",
  },
  "aroma classic lasagna": {
    nameAm: "አሮማ ክላሲክ ላዛኛ",
    descriptionAm: "በበለጸገ ቦሎኔዝ፣ ክሬም ቤሻሜል እና በቀለጠ ሞዛሬላ ቺዝ የተጋገረ ላዛኛ።",
  },
  "creamy mushroom pasta": {
    nameAm: "ክሬም የእንጉዳይ ፓስታ",
    descriptionAm: "በነጭ ሽንኩርት ክሬም መረቅ የተጠበሰ እንጉዳይ ከጣፋጭ ፓስታ ጋር።",
  },
  "penne arrabbiata": {
    nameAm: "ፔኔ አራቢያታ",
    descriptionAm: "ክላሲክ የጣሊያን ፔኔ ፓስታ በሚያቃጥል የቲማቲም መረቅ እና ባዚል።",
  },
  "spaghetti bolognese": {
    nameAm: "ስፓጌቲ ቦሎኔዝ",
    descriptionAm: "በዝግታ የበሰለ የበሬ ስጋ ቦሎኔዝ መረቅ በስፓጌቲ ላይ።",
  },
  "special seafood pasta": {
    nameAm: "ስፔሻል የባህር ምግብ ፓስታ",
    descriptionAm: "ትኩስ ሽሪምፕ እና ካላማሪ በነጭ ሽንኩርት መረቅ ከሊንጉዊኒ ፓስታ ጋር።",
  },

  // ─── PIZZA ────────────────────────────────────────────────────────────────
  "italian pepperoni pizza": {
    nameAm: "የጣሊያን ፔፐሮኒ ፒዛ",
    descriptionAm: "በቤት ውስጥ የተዘጋጀ የቲማቲም መረቅ፣ ሞዛሬላ እና ፔፐሮኒ ያለበት ትኩስ ፒዛ።",
  },
  "four cheese pizza": {
    nameAm: "አራት ቺዝ ፒዛ",
    descriptionAm: "ሞዛሬላ፣ ፓርሜዛን፣ ጎርጎንዞላ እና ሪኮታ ቺዝ በወርቃማ ሊጥ ላይ።",
  },
  "cheese & beef pizza": {
    nameAm: "ቺዝ እና የበሬ ስጋ ፒዛ",
    descriptionAm: "ቅመም ያለው የበሬ ስጋ፣ ድርብ ሞዛሬላ ቺዝ፣ ቀይ ሽንኩርት እና ቃሪያ።",
  },

  // ─── BURGERS ──────────────────────────────────────────────────────────────
  "aroma double beef burger": {
    nameAm: "አሮማ ድርብ የበሬ በርገር",
    descriptionAm: "ድርብ የተፈጨ የበሬ ስጋ ከቼዳር ቺዝ፣ ሰላጣ፣ ቲማቲም እና ልዩ ዳቦ ጋር።",
  },
  "crispy chicken burger": {
    nameAm: "ክሪስፒ የዶሮ በርገር",
    descriptionAm: "በቅመም የተጠበሰ የዶሮ ስጋ ከኮልስሎው ሰላጣ እና ከቤት መረቅ ጋር።",
  },
  "smash cheese burger": {
    nameAm: "ስማሽ ቺዝ በርገር",
    descriptionAm: "ክላሲክ ስማሽ በርገር ከቺዝ፣ ልዩ መረቅ እና ጥብስ ድንች ጋር።",
  },
  "spicy buffalo chicken burger": {
    nameAm: "ሚጥሚጣ ባፋሎ የዶሮ በርገር",
    descriptionAm: "በሚያቃጥል የባፋሎ መረቅ የተቀባ ክሪስፒ ዶሮ ከብሉ ቺዝ እና ሃላፔኖ ጋር።",
  },

  // ─── SANDWICHES & WRAPS ───────────────────────────────────────────────────
  "aroma club sandwich": {
    nameAm: "አሮማ ክለብ ሳንድዊች",
    descriptionAm: "ባለ ሶስት ድርብ ሳንድዊች ከተጠበሰ ዶሮ፣ ሰላጣ፣ ቲማቲም እና ማዮኔዝ ጋር።",
  },
  "grilled beef wrap": {
    nameAm: "የተጠበሰ የበሬ ስጋ ራፕ",
    descriptionAm: "ለስላሳ የተጠበሰ የበሬ ስጋ ከቃሪያ፣ አትክልት እና ነጭ ሽንኩርት መረቅ ጋር በሞቀ ራፕ።",
  },
  "tuna sandwich": {
    nameAm: "ቱና ሳንድዊች",
    descriptionAm: "ትኩስ የቱና ሰላጣ ከዕፅዋት እና የቤት ማዮኔዝ ጋር በተጠበሰ ዳቦ።",
  },

  // ─── SALADS ───────────────────────────────────────────────────────────────
  "aroma fresh chicken salad": {
    nameAm: "አሮማ ትኩስ የዶሮ ሰላጣ",
    descriptionAm: "ትኩስ አትክልቶች ከተጠበሰ ዶሮ፣ ቼሪ ቲማቲም እና ልዩ የሰላጣ መረቅ ጋር።",
  },
  "caesar salad": {
    nameAm: "ሲዛር ሰላጣ",
    descriptionAm: "ክላሲክ ሮሜን ሰላጣ ከፓርሜዛን ቺዝ፣ ክሩቶንስ እና የሲዛር መረቅ ጋር።",
  },
  "special avocado salad": {
    nameAm: "ስፔሻል የአቮካዶ ሰላጣ",
    descriptionAm: "ትኩስ አቮካዶ፣ የተቀላቀሉ አትክልቶች፣ ኪያር እና ቲማቲም ከሎሚ መረቅ ጋር።",
  },

  // ─── SEAFOOD & FISH ───────────────────────────────────────────────────────
  "aroma whole fish special": {
    nameAm: "አሮማ ሙሉ አሳ ስፔሻል",
    descriptionAm: "በዕፅዋት እና ቅመም የተዘጋጀ ሙሉ ትኩስ አሳ (የተጠበሰ ወይም በቅቤ) ከማጀቢያ ጋር።",
  },
  "grilled fish fillet": {
    nameAm: "የተጠበሰ የአሳ ፊሌት",
    descriptionAm: "ለስላሳ የተጠበሰ የአሳ ፊሌት በሎሚ ቅቤ መረቅ፣ አትክልቶች እና ሩዝ።",
  },
  "crispy fish & chips": {
    nameAm: "ክሪስፒ ፊሽ ኤንድ ቺፕስ",
    descriptionAm: "ወርቃማ የተጠበሰ አሳ ከጥብስ ድንች እና ከታርታር መረቅ ጋር።",
  },

  // ─── DRINKS & MOCKTAILS ───────────────────────────────────────────────────
  "aroma iced coffee selection": {
    nameAm: "አሮማ ቀዝቃዛ ቡና ምርጫ",
    descriptionAm: "ልዩ ኤስፕሬሶ በበረዶ እና በመረጡት ወተት የቀረበ መንፈስን የሚያድስ መጠጥ።",
  },
  "fresh mocktail collection": {
    nameAm: "ትኩስ የሞክቴል ስብስብ",
    descriptionAm: "ከትኩስ ፍራፍሬዎች፣ ዕፅዋት እና ስፓርክሊንግ ውሃ የተዘጋጁ አልኮል-አልባ መጠጦች።",
  },
  "strawberry smoothie & frappe": {
    nameAm: "ስትሮውበሪ ስሙዚ እና ፍራፔ",
    descriptionAm: "ትኩስ እንጆሪ ከእርጎ እና በረዶ ጋር የተፈጨ ወፍራም ጣፋጭ መጠጥ።",
  },
  "mango & passionfruit lemonade": {
    nameAm: "ማንጎ እና ፓሽን ፍሩት ሌሞኔድ",
    descriptionAm: "ትኩስ ማንጎ እና ፓሽን ፍሩት ከቤት ውስጥ የተዘጋጀ ሎሚ ጋር በበረዶ።",
  },
  "iced caramel macchiato": {
    nameAm: "ቀዝቃዛ ካራሜል ማኪያቶ",
    descriptionAm: "ኤስፕሬሶ ከቫኒላ ወተት እና የካራሜል ሽሮፕ ጋር በበረዶ የቀረበ።",
  },

  // ─── CAKES & DESSERTS ─────────────────────────────────────────────────────
  "red velvet celebration cake": {
    nameAm: "ሬድ ቬልቬት ልዩ ኬክ",
    descriptionAm: "ለስላሳ የሬድ ቬልቬት ኬክ በክሬም ቺዝ ፍሮስቲንግ፤ የአሮማ ልዩ ፊርማ።",
  },
  "aroma torta cake (custom order)": {
    nameAm: "አሮማ ቶርታ ኬክ (በትዕዛዝ)",
    descriptionAm: "ለልደት እና ለሠርግ በመረጡት ዲዛይን የሚዘጋጅ ልዩ የበዓል ቶርታ ኬክ።",
  },
  "chocolate opera cake": {
    nameAm: "ቾኮሌት ኦፔራ ኬክ",
    descriptionAm: "የፈረንሳይ ኦፔራ ኬክ በአልመንድ ስፖንጅ፣ በቡና ክሬም እና በቾኮሌት ንብርብር።",
  },
  "tiramisu slice": {
    nameAm: "ቲራሚሱ",
    descriptionAm: "ክላሲክ የጣሊያን ቲራሚሱ በማስካርፖኔ ክሬም፣ በቡና የረጠበ ብስኩት እና ኮኮዋ።",
  },
  "fruit tart & pastry box": {
    nameAm: "የፍራፍሬ ታርት እና ፔስትሪ ሳጥን",
    descriptionAm: "በየቀኑ በትኩሱ የሚጋገሩ የፍራፍሬ ታርቶች እና ፔስትሪዎች፤ ለስጦታም ተስማሚ።",
  },

  // ─── BREAKFAST ────────────────────────────────────────────────────────────
  "special aroma breakfast combination": {
    nameAm: "ልዩ የአሮማ ቁርስ ጥምረት",
    descriptionAm: "ሙሉ የአሮማ ቁርስ ከእንቁላል፣ ቶስት፣ የተጠበሰ ቲማቲም፣ ሶሴጅ እና ትኩስ ጭማቂ ጋር።",
  },
  "special breakfast platter": {
    nameAm: "ልዩ የቁርስ ፕላተር",
    descriptionAm: "የተመታ እንቁላል፣ የተጠበሰ ስጋ፣ አትክልቶች እና ዳቦ ያካተተ ሙሉ ቁርስ።",
  },
  "ethiopian traditional omelette": {
    nameAm: "የኢትዮጵያ ባህላዊ ኦምሌት",
    descriptionAm: "በበርበሬ እና ቅመማ ቅመም የተዘጋጀ ባህላዊ ኦምሌት ከትኩስ እንጀራ ጋር።",
  },
  "cheesy garlic bread breakfast": {
    nameAm: "ባለ ቺዝ ነጭ ሽንኩርት ዳቦ ቁርስ",
    descriptionAm: "በነጭ ሽንኩርት ቅቤ እና በቀለጠ ሞዛሬላ ቺዝ የተጠበሰ ወፍራም ዳቦ።",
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
