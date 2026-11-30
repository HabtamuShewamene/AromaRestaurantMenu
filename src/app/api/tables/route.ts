import { NextRequest, NextResponse } from "next/server";
import { getAllTables } from "@/server/services/table.service";
import prisma from "@/server/db/prisma";
import { isAdminRequest } from "@/server/auth/session";

export async function GET() {
  try {
    const tables = await getAllTables();
    return NextResponse.json(tables);
  } catch (error) {
    console.error("Failed to fetch tables:", error);
    return NextResponse.json({ message: "Failed to fetch tables" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const tableNumber = Number(body.number);
    if (!tableNumber || tableNumber <= 0) {
      return NextResponse.json({ message: "Valid positive table number is required" }, { status: 400 });
    }

    const qrIdentifier = body.qrIdentifier?.trim() || `table-${tableNumber}`;

    const table = await prisma.diningTable.upsert({
      where: { number: tableNumber },
      update: {
        label: body.label?.trim() || null,
        capacity: Number(body.capacity) || 2,
        status: body.status || "AVAILABLE",
        qrIdentifier,
        qrCodeUrl: `/table/${qrIdentifier}`,
      },
      create: {
        number: tableNumber,
        label: body.label?.trim() || null,
        capacity: Number(body.capacity) || 2,
        status: body.status || "AVAILABLE",
        qrIdentifier,
        qrCodeUrl: `/table/${qrIdentifier}`,
      },
    });

    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    console.error("Failed to save table:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to save table" },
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
    const tableId = body.id;
    const tableNumber = body.number ? Number(body.number) : undefined;

    if (!tableId && !tableNumber) {
      return NextResponse.json({ message: "Table ID or number is required" }, { status: 400 });
    }

    const where = tableId ? { id: tableId } : { number: tableNumber! };

    const updateData: Record<string, any> = {};
    if (body.label !== undefined) updateData.label = body.label ? String(body.label).trim() : null;
    if (body.capacity !== undefined) updateData.capacity = Number(body.capacity) || 2;
    if (body.status !== undefined) updateData.status = String(body.status);
    if (body.number !== undefined) updateData.number = Number(body.number);
    if (body.qrIdentifier !== undefined) updateData.qrIdentifier = String(body.qrIdentifier).trim();

    const updated = await prisma.diningTable.update({
      where,
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update table:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to update table" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const isAdmin = await isAdminRequest();
    if (!isAdmin) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const num = searchParams.get("number");

    let targetTable;
    if (id) {
      targetTable = await prisma.diningTable.findUnique({ where: { id } });
    } else if (num) {
      targetTable = await prisma.diningTable.findUnique({ where: { number: parseInt(num, 10) } });
    } else {
      const body = await request.json().catch(() => ({}));
      if (body.id) {
        targetTable = await prisma.diningTable.findUnique({ where: { id: body.id } });
      } else if (body.number) {
        targetTable = await prisma.diningTable.findUnique({ where: { number: Number(body.number) } });
      }
    }

    if (!targetTable) {
      return NextResponse.json({ message: "Table not found" }, { status: 404 });
    }

    // Safely decouple historical orders before deleting table
    await prisma.order.updateMany({
      where: { tableId: targetTable.id },
      data: { tableId: null, tableSessionId: null },
    });

    // Cascade delete tableSessions and waiterRequests
    await prisma.diningTable.delete({
      where: { id: targetTable.id },
    });

    return NextResponse.json({ message: `Table #${targetTable.number} deleted successfully` });
  } catch (error) {
    console.error("Failed to delete table:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to delete table" },
      { status: 500 }
    );
  }
}
