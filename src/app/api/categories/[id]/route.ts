import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";
import { slugify } from "@/shared/utils/slugify";
import { resolveCategoryAm } from "@/shared/i18n/aroma-catalog-am";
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
    const body = await request.json();
    const trimmedName = typeof body.name === "string" ? body.name.trim() : "";
    const trimmedNameAm = typeof body.nameAm === "string" ? body.nameAm.trim() : "";

    if (!trimmedName || !trimmedNameAm) {
      return NextResponse.json(
        { message: "Both English and Amharic category names are required" },
        { status: 400 }
      );
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: trimmedName,
        nameAm: trimmedNameAm,
        slug: slugify(String(body.slug ?? trimmedName)),
        image: body.image,
        description: typeof body.description === "string" ? body.description.trim() || null : null,
        descriptionAm: typeof body.descriptionAm === "string" ? body.descriptionAm.trim() || null : null,
        status: body.status ?? true,
        orderIndex: body.orderIndex ?? 0,
      },
      include: {
        _count: { select: { menuItems: true } },
      },
    });

    if (!category) {
      return NextResponse.json({ message: "Category not found" }, { status: 404 });
    }

    revalidateCatalog();

    return NextResponse.json({
      ...category,
      ...resolveCategoryAm(category),
      itemCount: category._count.menuItems,
    });
  } catch {
    return NextResponse.json({ message: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { id } = await context.params;
    const menuItemsInCategory = await prisma.menuItem.count({
      where: { categoryId: id },
    });
    if (menuItemsInCategory > 0) {
      return NextResponse.json(
        { message: "Cannot delete a category that is still assigned to menu items" },
        { status: 409 }
      );
    }

    const category = await prisma.category.delete({
      where: { id },
    });
    if (!category) {
      return NextResponse.json({ message: "Category not found" }, { status: 404 });
    }

    revalidateCatalog();

    return NextResponse.json({ message: "Category deleted" });
  } catch {
    return NextResponse.json({ message: "Failed to delete category" }, { status: 500 });
  }
}
