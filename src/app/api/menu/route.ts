import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";
import { slugify } from "@/shared/utils/slugify";
import { resolveCategoryAm, resolveMenuItemAm } from "@/shared/i18n/aroma-catalog-am";
import {
  fetchFreshMenuItems,
  getCachedMenuItems,
  revalidateCatalog,
} from "@/server/services/catalog-cache";

export async function GET(request: NextRequest) {
  try {
    const fresh = request.nextUrl.searchParams.get("fresh") === "1";
    const items = fresh ? await fetchFreshMenuItems() : await getCachedMenuItems();

    return NextResponse.json(items, {
      headers: {
        "Cache-Control": fresh
          ? "no-store"
          : "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch menu items", error }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const price = Number(body.price);
    const trimmedName = typeof body.name === "string" ? body.name.trim() : "";
    const trimmedNameAm = typeof body.nameAm === "string" ? body.nameAm.trim() : "";

    if (!trimmedName || !trimmedNameAm || isNaN(price) || price < 0) {
      return NextResponse.json(
        { message: "Both English and Amharic item names and a non-negative price are required" },
        { status: 400 }
      );
    }

    let categoryId = body.categoryId || body.category;
    if (typeof categoryId === "object" && categoryId) {
      categoryId = categoryId.id;
    }

    if (body.categoryName && !categoryId) {
      const catName = String(body.categoryName).trim();
      const catNameAm = typeof body.categoryNameAm === "string" ? body.categoryNameAm.trim() : "";
      if (!catName || !catNameAm) {
        return NextResponse.json(
          { message: "Both English and Amharic category names are required" },
          { status: 400 }
        );
      }
      const slug = slugify(catName);
      const category = await prisma.category.upsert({
        where: { slug },
        update: {},
        create: { name: catName, nameAm: catNameAm, slug },
      });
      categoryId = category.id;
    }

    if (!categoryId) {
      // Default to first category if available
      const firstCat = await prisma.category.findFirst({ select: { id: true } });
      if (firstCat) {
        categoryId = firstCat.id;
      } else {
        return NextResponse.json({ message: "Category is required" }, { status: 400 });
      }
    }

    // Process recipe
    const recipeData = Array.isArray(body.recipe)
      ? body.recipe.map((r: any) => ({
          ingredientId: r.ingredientId,
          quantity: Number(r.quantity) || 0,
        }))
      : [];

    const item = await prisma.menuItem.create({
      data: {
        name: trimmedName,
        nameAm: trimmedNameAm,
        price,
        description: body.description ? body.description.trim() : "",
        descriptionAm: body.descriptionAm ? body.descriptionAm.trim() : null,
        categoryId: String(categoryId),
        image: body.image ? body.image.trim() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80",
        videoUrl: body.videoUrl ? body.videoUrl.trim() : null,
        isAvailable: body.isAvailable ?? true,
        isFeatured: body.isFeatured ?? false,
        vegetarian: body.vegetarian ?? false,
        vegan: body.vegan ?? false,
        spicy: body.spicy ?? false,
        sugarFree: body.sugarFree ?? false,
        allergens: Array.isArray(body.allergens) ? body.allergens : [],
        ingredients: {
          create: recipeData,
        },
      },
      include: {
        category: true,
      },
    });

    revalidateCatalog();

    const itemAm = resolveMenuItemAm(item);
    const catAm = item.category ? resolveCategoryAm(item.category) : null;
    return NextResponse.json(
      {
        ...item,
        ...itemAm,
        category: item.category ? { ...item.category, ...catAm } : item.category,
        averageRating: 0,
        totalReviews: 0,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create menu item:", error);
    return NextResponse.json({ 
      message: "Failed to create menu item", 
      error: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}
