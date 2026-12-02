import { NextRequest, NextResponse } from "next/server";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const [
      totalItems,
      totalReviews,
      pendingReviews,
      avgRatingResult,
    ] = await Promise.all([
      prisma.menuItem.count(),
      prisma.review.count(),
      prisma.review.count({ where: { isApproved: false } }),
      prisma.review.aggregate({
        _avg: { rating: true },
        where: { isApproved: true }
      })
    ]);

    // Get most popular items (highest rated with at least 1 review)
    const topItems = await prisma.review.groupBy({
      by: ['itemId'],
      _avg: { rating: true },
      _count: { rating: true },
      where: { isApproved: true },
      orderBy: {
        _avg: { rating: 'desc' }
      },
      take: 5
    });

    // Fetch names for top items in a single batch query
    const topIds = topItems.map((item) => item.itemId);
    const menuItems = topIds.length > 0
      ? await prisma.menuItem.findMany({
          where: { id: { in: topIds } },
          select: { id: true, name: true },
        })
      : [];
    const nameMap = new Map(menuItems.map((m) => [m.id, m.name]));

    const topItemsWithNames = topItems.map((item) => ({
      id: item.itemId,
      name: nameMap.get(item.itemId) || "Unknown",
      avgRating: item._avg.rating || 0,
      count: item._count.rating,
    }));

    return NextResponse.json({
      totalItems,
      totalReviews,
      pendingReviews,
      averageRating: avgRatingResult._avg.rating || 0,
      topItems: topItemsWithNames
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
