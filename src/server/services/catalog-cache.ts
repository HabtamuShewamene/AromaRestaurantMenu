import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import prisma from "@/server/db/prisma";
import { resolveCategoryAm, resolveMenuItemAm } from "@/shared/i18n/aroma-catalog-am";
import { CategoryRecord, MenuItemRecord } from "@/shared/types/app";

function toIsoString(value: Date | string | undefined): string | undefined {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

export async function fetchFreshMenuItems(): Promise<
  Array<MenuItemRecord & { averageRating: number; totalReviews: number }>
> {
  const [items, stats] = await Promise.all([
    prisma.menuItem.findMany({
      include: {
        category: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.groupBy({
      by: ["itemId"],
      _avg: { rating: true },
      _count: { rating: true },
      where: { isApproved: true },
    }),
  ]);

  const statsMap = new Map(stats.map((s) => [s.itemId, s]));

  return items.map((item) => {
    const itemStats = statsMap.get(item.id);
    const itemAm = resolveMenuItemAm(item);
    const catAm = item.category ? resolveCategoryAm(item.category) : null;
    return {
      ...item,
      ...itemAm,
      createdAt: toIsoString(item.createdAt),
      updatedAt: toIsoString(item.updatedAt),
      category:
        item.category && catAm
          ? {
              id: item.category.id,
              name: item.category.name,
              nameAm: catAm.nameAm,
              slug: item.category.slug,
              image: item.category.image,
              description: item.category.description,
              descriptionAm: catAm.descriptionAm,
              orderIndex: item.category.orderIndex,
              status: item.category.status,
            }
          : item.category,
      averageRating: itemStats?._avg.rating ? parseFloat(itemStats._avg.rating.toFixed(1)) : 0,
      totalReviews: itemStats?._count.rating || 0,
    };
  });
}

export async function fetchFreshCategoriesSummary(): Promise<CategoryRecord[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ orderIndex: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { menuItems: true },
      },
    },
  });

  return categories.map((cat) => {
    const catAm = resolveCategoryAm(cat);
    return {
      id: cat.id,
      name: cat.name,
      nameAm: catAm.nameAm,
      slug: cat.slug,
      image: cat.image,
      description: cat.description,
      descriptionAm: catAm.descriptionAm,
      orderIndex: cat.orderIndex,
      status: cat.status,
      itemCount: cat._count.menuItems,
      _count: { menuItems: cat._count.menuItems },
    };
  });
}

export async function fetchFreshRestaurant() {
  let restaurant = await prisma.restaurant.findFirst();

  if (!restaurant) {
    restaurant = await prisma.restaurant.create({
      data: {
        name: "Aroma Restaurant",
        description:
          "Luxury dining experience with premium crafted dishes and authentic Ethiopian cuisine.",
        phone: "+251 959 104 671",
        email: "contact@aromarestaurant.com",
        address: "Bole Medhanialem, Addis Ababa, Ethiopia",
        openingTime: "08:00 AM",
        closingTime: "11:00 PM",
      },
    });
  }

  return restaurant;
}

export const getCachedMenuItems = unstable_cache(
  fetchFreshMenuItems,
  ["aroma-menu-items"],
  { revalidate: 60, tags: ["menu", "categories"] }
);

export const getCachedCategoriesSummary = unstable_cache(
  fetchFreshCategoriesSummary,
  ["aroma-categories-summary"],
  { revalidate: 60, tags: ["categories", "menu"] }
);

export const getCachedRestaurant = unstable_cache(
  fetchFreshRestaurant,
  ["aroma-restaurant-profile"],
  { revalidate: 120, tags: ["restaurant"] }
);

export function revalidateCatalog() {
  revalidateTag("menu", { expire: 0 });
  revalidateTag("categories", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/menu");
}

export function revalidateRestaurantCache() {
  revalidateTag("restaurant", { expire: 0 });
  revalidatePath("/");
}

export async function safeGetCatalogForPage(): Promise<{
  items: Array<MenuItemRecord & { averageRating: number; totalReviews: number }> | null;
  categories: CategoryRecord[] | null;
}> {
  try {
    const [items, categories] = await Promise.all([
      getCachedMenuItems(),
      getCachedCategoriesSummary(),
    ]);
    return { items, categories };
  } catch {
    return { items: null, categories: null };
  }
}
