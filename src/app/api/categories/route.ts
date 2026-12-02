import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";
import { slugify } from "@/shared/utils/slugify";
import { resolveCategoryAm, resolveMenuItemAm } from "@/shared/i18n/aroma-catalog-am";
import {
  fetchFreshCategoriesSummary,
  getCachedCategoriesSummary,
  revalidateCatalog,
} from "@/server/services/catalog-cache";

export async function GET(request: NextRequest) {
  try {
    const fresh = request.nextUrl.searchParams.get("fresh") === "1";
    const includeItems = request.nextUrl.searchParams.get("includeItems") === "true";

    if (includeItems) {
      const categories = await prisma.category.findMany({
        orderBy: [{ orderIndex: "asc" }, { name: "asc" }],
        include: {
          menuItems: true,
        },
      });
      const localizedCategories = categories.map((cat) => {
        const catAm = resolveCategoryAm(cat);
        return {
          ...cat,
          ...catAm,
          itemCount: cat.menuItems.length,
          _count: { menuItems: cat.menuItems.length },
          menuItems: cat.menuItems.map((mi) => ({
            ...mi,
            ...resolveMenuItemAm(mi),
          })),
        };
      });
      return NextResponse.json(localizedCategories, {
        headers: {
          "Cache-Control": fresh
            ? "no-store"
            : "public, s-maxage=60, stale-while-revalidate=300",
        },
      });
    }

    const categories = fresh
      ? await fetchFreshCategoriesSummary()
      : await getCachedCategoriesSummary();

    return NextResponse.json(categories, {
      headers: {
        "Cache-Control": fresh
          ? "no-store"
          : "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch categories", error }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    if (!body.name) {
      return NextResponse.json({ message: "Category name is required" }, { status: 400 });
    }
    const slug = slugify(String(body.slug ?? body.name));

    const category = await prisma.category.create({
      data: {
        name: body.name,
        nameAm: body.nameAm,
        slug,
        image: body.image,
        description: body.description,
        descriptionAm: body.descriptionAm,
        status: body.status ?? true,
        orderIndex: body.orderIndex ?? 0,
      },
    });

    revalidateCatalog();

    return NextResponse.json(
      {
        ...category,
        ...resolveCategoryAm(category),
        itemCount: 0,
        _count: { menuItems: 0 },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ message: "Failed to create category" }, { status: 500 });
  }
}
