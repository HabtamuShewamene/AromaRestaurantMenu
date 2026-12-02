import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";
import {
  fetchFreshRestaurant,
  getCachedRestaurant,
  revalidateRestaurantCache,
} from "@/server/services/catalog-cache";

export async function GET(request: NextRequest) {
  try {
    const fresh = request.nextUrl.searchParams.get("fresh") === "1";
    const restaurant = fresh ? await fetchFreshRestaurant() : await getCachedRestaurant();

    return NextResponse.json(restaurant, {
      headers: {
        "Cache-Control": fresh
          ? "no-store"
          : "public, s-maxage=120, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("Failed to fetch restaurant settings:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to fetch restaurant profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();

    let restaurant = await prisma.restaurant.findFirst();

    if (!restaurant) {
      restaurant = await prisma.restaurant.create({
        data: {
          name: "Aroma Restaurant",
          description: body.description?.trim() || null,
          phone: body.phone?.trim() || null,
          email: body.email?.trim() || null,
          address: body.address?.trim() || null,
          openingTime: body.openingTime?.trim() || null,
          closingTime: body.closingTime?.trim() || null,
          logo: body.logo?.trim() || null,
          coverImage: body.coverImage?.trim() || null,
        },
      });
    } else {
      restaurant = await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: {
          name: "Aroma Restaurant",
          ...(body.description !== undefined && { description: body.description?.trim() || null }),
          ...(body.phone !== undefined && { phone: body.phone?.trim() || null }),
          ...(body.email !== undefined && { email: body.email?.trim() || null }),
          ...(body.address !== undefined && { address: body.address?.trim() || null }),
          ...(body.openingTime !== undefined && { openingTime: body.openingTime?.trim() || null }),
          ...(body.closingTime !== undefined && { closingTime: body.closingTime?.trim() || null }),
          ...(body.logo !== undefined && { logo: body.logo?.trim() || null }),
          ...(body.coverImage !== undefined && { coverImage: body.coverImage?.trim() || null }),
        },
      });
    }

    revalidateRestaurantCache();
    return NextResponse.json(restaurant);
  } catch (error) {
    console.error("Failed to update restaurant settings:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to update restaurant profile" },
      { status: 500 }
    );
  }
}
