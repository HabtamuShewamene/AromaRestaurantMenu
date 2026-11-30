import { NextRequest, NextResponse } from "next/server";
import { getTableByNumber, getOrCreateActiveSession } from "@/server/services/table.service";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";

type RouteContext = {
  params: Promise<{ number: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { number } = await context.params;
    const tableNum = parseInt(number, 10);
    if (isNaN(tableNum)) {
      return NextResponse.json({ message: "Invalid table number" }, { status: 400 });
    }

    const table = await getTableByNumber(tableNum);
    if (!table) {
      return NextResponse.json({ message: "Table not found" }, { status: 404 });
    }

    // Auto resolve or join existing active session
    const activeSession = await getOrCreateActiveSession(table.id);

    return NextResponse.json({
      table: {
        id: table.id,
        number: table.number,
        label: table.label,
        capacity: table.capacity,
        status: table.status,
      },
      activeSession: {
        id: activeSession.id,
        status: activeSession.status,
        guestCount: activeSession.guestCount,
        openedAt: activeSession.openedAt,
        orders: (activeSession as any).orders || [],
        waiterRequests: (activeSession as any).waiterRequests || [],
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to resolve table session" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { number } = await context.params;
    const tableNum = parseInt(number, 10);
    if (isNaN(tableNum)) {
      return NextResponse.json({ message: "Invalid table number" }, { status: 400 });
    }

    const body = await request.json();
    const updateData: Record<string, any> = {};
    if (body.label !== undefined) updateData.label = body.label ? String(body.label).trim() : null;
    if (body.capacity !== undefined) updateData.capacity = Number(body.capacity) || 2;
    if (body.status !== undefined) updateData.status = String(body.status);
    if (body.number !== undefined) updateData.number = Number(body.number);
    if (body.qrIdentifier !== undefined) updateData.qrIdentifier = String(body.qrIdentifier).trim();

    const updated = await prisma.diningTable.update({
      where: { number: tableNum },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to update table" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { number } = await context.params;
    const tableNum = parseInt(number, 10);
    if (isNaN(tableNum)) {
      return NextResponse.json({ message: "Invalid table number" }, { status: 400 });
    }

    const targetTable = await prisma.diningTable.findUnique({ where: { number: tableNum } });
    if (!targetTable) {
      return NextResponse.json({ message: "Table not found" }, { status: 404 });
    }

    await prisma.order.updateMany({
      where: { tableId: targetTable.id },
      data: { tableId: null, tableSessionId: null },
    });

    await prisma.diningTable.delete({
      where: { id: targetTable.id },
    });

    return NextResponse.json({ message: `Table #${tableNum} deleted successfully` });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to delete table" },
      { status: 500 }
    );
  }
}
