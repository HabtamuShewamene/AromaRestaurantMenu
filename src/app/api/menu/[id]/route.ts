import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";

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
      categoryId: directCategoryId,
      id: _ignoredId,
      createdAt: _ignoredCreatedAt,
      updatedAt: _ignoredUpdatedAt,
      averageRating: _ignoredAvg,
      totalReviews: _ignoredReviews,
      ...otherUpdates 
    } = updates;

    let categoryId = directCategoryId || category;

    if (categoryName && !categoryId) {
      const { slugify } = await import("@/shared/utils/slugify");
      const slug = slugify(String(categoryName));
      const cat = await prisma.category.upsert({
        where: { slug },
        update: {},
        create: { name: categoryName, slug },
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

    const data: any = {
      ...otherUpdates,
    };

    if (categoryId) {
      data.categoryId = categoryId;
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

    return NextResponse.json(item);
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

    return NextResponse.json({ message: "Menu item deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete menu item" }, { status: 500 });
  }
}
