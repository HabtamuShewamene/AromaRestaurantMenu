import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";

export async function GET() {
  try {
    let restaurant = await prisma.restaurant.findFirst();

    if (!restaurant) {
      restaurant = await prisma.restaurant.create({
        data: {
          name: "Aroma Restaurant",
          description: "Luxury dining experience with premium crafted dishes and authentic Ethiopian cuisine.",
          phone: "+251 959 104 671",
          email: "contact@aromarestaurant.com",
          address: "Bole Medhanialem, Addis Ababa, Ethiopia",
          openingTime: "08:00 AM",
          closingTime: "11:00 PM",
        },
      });
    }

    return NextResponse.json(restaurant);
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
          name: body.name?.trim() || "Aroma Restaurant",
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
          ...(body.name !== undefined && { name: body.name.trim() }),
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

    return NextResponse.json(restaurant);
  } catch (error) {
    console.error("Failed to update restaurant settings:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to update restaurant profile" },
      { status: 500 }
    );
  }
}
