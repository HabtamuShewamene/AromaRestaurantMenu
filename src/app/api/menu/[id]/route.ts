import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";
import { resolveCategoryAm, resolveMenuItemAm } from "@/shared/i18n/aroma-catalog-am";
import { revalidateCatalog } from "@/server/services/catalog-cache";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { id } = await context.params;
    const updates = await request.json();
    
    const { 
      recipe, 
      category, 
      categoryName, 
      categoryNameAm,
      categoryId: directCategoryId,
      id: _ignoredId,
      createdAt: _ignoredCreatedAt,
      updatedAt: _ignoredUpdatedAt,
      averageRating: _ignoredAvg,
      totalReviews: _ignoredReviews,
      ingredients: _ignoredIngredients,
      orderItems: _ignoredOrderItems,
      reviews: _ignoredReviewsList,
      ...otherUpdates 
    } = updates;

    if (otherUpdates.name !== undefined && !String(otherUpdates.name).trim()) {
      return NextResponse.json({ message: "English item name cannot be empty" }, { status: 400 });
    }
    if (otherUpdates.nameAm !== undefined && !String(otherUpdates.nameAm).trim()) {
      return NextResponse.json({ message: "Amharic item name cannot be empty" }, { status: 400 });
    }

    // Resolve categoryId from any possible representation
    let categoryId = directCategoryId || (typeof category === "object" && category ? category.id : category);

    if (categoryName && !categoryId) {
      const trimmedCatName = String(categoryName).trim();
      const trimmedCatNameAm = typeof categoryNameAm === "string" ? categoryNameAm.trim() : "";
      if (!trimmedCatName || !trimmedCatNameAm) {
        return NextResponse.json(
          { message: "Both English and Amharic category names are required" },
          { status: 400 }
        );
      }
      const { slugify } = await import("@/shared/utils/slugify");
      const slug = slugify(trimmedCatName);
      const cat = await prisma.category.upsert({
        where: { slug },
        update: {},
        create: { name: trimmedCatName, nameAm: trimmedCatNameAm, slug },
      });
      categoryId = cat.id;
    }

    let ingredientsUpdate = undefined;
    if (Array.isArray(recipe)) {
      ingredientsUpdate = {
        deleteMany: {},
        create: recipe.map((r: any) => ({
          ingredientId: r.ingredientId,
          quantity: Number(r.quantity) || 0
        }))
      };
    }

    const data: Record<string, any> = {
      ...otherUpdates,
    };

    // Clean relation and non-scalar keys
    delete data.category;
    delete data.ingredients;
    delete data.orderItems;
    delete data.reviews;

    // Type coercion for numeric & boolean fields
    if (data.price !== undefined) {
      data.price = Number(data.price);
    }
    if (data.viewCount !== undefined) {
      data.viewCount = Number(data.viewCount);
    }
    if (data.rating !== undefined) {
      data.rating = Number(data.rating);
    }
    if (data.isAvailable !== undefined) {
      data.isAvailable = Boolean(data.isAvailable);
    }
    if (data.isFeatured !== undefined) {
      data.isFeatured = Boolean(data.isFeatured);
    }
    if (data.vegetarian !== undefined) {
      data.vegetarian = Boolean(data.vegetarian);
    }
    if (data.vegan !== undefined) {
      data.vegan = Boolean(data.vegan);
    }
    if (data.spicy !== undefined) {
      data.spicy = Boolean(data.spicy);
    }
    if (data.sugarFree !== undefined) {
      data.sugarFree = Boolean(data.sugarFree);
    }

    if (categoryId) {
      data.categoryId = String(categoryId);
    }

    if (ingredientsUpdate) {
      data.ingredients = ingredientsUpdate;
    }

    const item = await prisma.menuItem.update({
      where: { id },
      data,
      include: { category: true },
    });

    if (!item) {
      return NextResponse.json({ message: "Menu item not found" }, { status: 404 });
    }

    revalidateCatalog();

    const itemAm = resolveMenuItemAm(item);
    const catAm = item.category ? resolveCategoryAm(item.category) : null;
    return NextResponse.json({
      ...item,
      ...itemAm,
      category: item.category ? { ...item.category, ...catAm } : item.category,
    });
  } catch (error) {
    console.error("Failed to update menu item:", error);
    return NextResponse.json({ 
      message: "Failed to update menu item", 
      error: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { id } = await context.params;
    const item = await prisma.menuItem.delete({
      where: { id },
    });

    if (!item) {
      return NextResponse.json({ message: "Menu item not found" }, { status: 404 });
    }

    revalidateCatalog();

    return NextResponse.json({ message: "Menu item deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete menu item" }, { status: 500 });
  }
}
