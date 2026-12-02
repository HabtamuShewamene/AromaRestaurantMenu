import prisma from "@/server/db/prisma";
import { getOrCreateActiveSessionId } from "@/server/services/table.service";

const ORDER_LIST_SELECT = {
  id: true,
  userId: true,
  tableId: true,
  tableSessionId: true,
  customerName: true,
  customerEmail: true,
  customerPhone: true,
  orderType: true,
  status: true,
  totalAmount: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  table: {
    select: {
      number: true,
      label: true,
    },
  },
  items: {
    select: {
      id: true,
      itemId: true,
      quantity: true,
      price: true,
      notes: true,
      item: {
        select: {
          name: true,
          nameAm: true,
        },
      },
    },
  },
} as const;

export type CreateOrderItemInput = {
  itemId: string;
  quantity: number;
  notes?: string;
};

export type CreateOrderInput = {
  userId?: string | null;
  tableId?: string | null;
  tableNumber?: number | null;
  tableSessionId?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  orderType?: "DINE_IN" | "TAKEAWAY";
  notes?: string | null;
  items: CreateOrderItemInput[];
};

export async function createOrder(input: CreateOrderInput) {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("At least one item is required to place an order");
  }

  // 1. Resolve Table & Session if this is a Dine-in order with a table
  let resolvedTableId = input.tableId || null;
  let resolvedSessionId = input.tableSessionId || null;

  if (input.tableNumber && !resolvedTableId) {
    const table = await prisma.diningTable.findUnique({
      where: { number: input.tableNumber },
      select: { id: true },
    });
    if (table) {
      resolvedTableId = table.id;
    }
  }

  if (resolvedTableId && !resolvedSessionId) {
    resolvedSessionId = await getOrCreateActiveSessionId(resolvedTableId);
  }

  // 2. Fetch menu items to validate availability and pricing
  const itemIds = input.items.map((i) => i.itemId);
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: itemIds } },
    select: {
      id: true,
      name: true,
      price: true,
      isAvailable: true,
      ingredients: {
        select: {
          ingredientId: true,
          quantity: true,
        },
      },
    },
  });

  const itemMap = new Map(menuItems.map((item) => [item.id, item]));

  // 3. Compute normalized items with add-ons and calculate total
  let orderTotal = 0;
  const processedItems = input.items.map((inputItem) => {
    const dish = itemMap.get(inputItem.itemId);
    if (!dish) {
      throw new Error(`Menu item (${inputItem.itemId}) not found or removed`);
    }
    if (!dish.isAvailable) {
      throw new Error(`"${dish.name}" is currently sold out`);
    }

    const itemUnitPrice = dish.price;
    const itemTotal = itemUnitPrice * inputItem.quantity;
    orderTotal += itemTotal;

    return {
      itemId: dish.id,
      name: dish.name,
      price: itemUnitPrice,
      quantity: inputItem.quantity,
      notes: inputItem.notes || null,
      ingredients: dish.ingredients,
    };
  });

  // 4. Create Order in Database
  const order = await prisma.order.create({
    data: {
      userId: input.userId || null,
      tableId: resolvedTableId,
      tableSessionId: resolvedSessionId,
      customerName: input.customerName || (resolvedTableId ? "Table Guest" : "Guest Customer"),
      customerEmail: input.customerEmail || null,
      customerPhone: input.customerPhone || null,
      orderType: input.orderType || (resolvedTableId ? "DINE_IN" : "TAKEAWAY"),
      status: "NEW",
      totalAmount: Math.round(orderTotal * 100) / 100,
      notes: input.notes || null,
      items: {
        create: processedItems.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity,
          price: item.price,
          notes: item.notes,
        })),
      },
    },
    select: ORDER_LIST_SELECT,
  });

  // 5. Automatic Inventory Stock Deduction (if recipes configured)
  try {
    const stockDeductions = new Map<string, number>();

    for (const item of processedItems) {
      if (item.ingredients && item.ingredients.length > 0) {
        for (const recipeIng of item.ingredients) {
          const current = stockDeductions.get(recipeIng.ingredientId) || 0;
          stockDeductions.set(
            recipeIng.ingredientId,
            current + recipeIng.quantity * item.quantity
          );
        }
      }
    }

    if (stockDeductions.size > 0) {
      const deductionOps = Array.from(stockDeductions.entries()).map(
        ([ingredientId, qty]) =>
          prisma.ingredient.update({
            where: { id: ingredientId },
            data: { currentStock: { decrement: qty } },
          })
      );
      await prisma.$transaction(deductionOps);
    }
  } catch (stockErr) {
    console.error("Inventory stock deduction warning:", stockErr);
  }

  return order;
}

export async function updateOrderStatus(orderId: string, nextStatus: string) {
  const normalizedNext = nextStatus.toUpperCase();

  try {
    return await prisma.order.update({
      where: { id: orderId },
      data: { status: normalizedNext },
      select: ORDER_LIST_SELECT,
    });
  } catch (err: any) {
    if (err?.code === "P2025") {
      throw new Error("Order not found");
    }
    throw err;
  }
}

export async function getOrders(filters: {
  tableId?: string;
  tableSessionId?: string;
  userId?: string;
  status?: string;
  limit?: number;
} = {}) {
  const where: Record<string, any> = {};

  if (filters.tableId) where.tableId = filters.tableId;
  if (filters.tableSessionId) where.tableSessionId = filters.tableSessionId;
  if (filters.userId) where.userId = filters.userId;
  if (filters.status) where.status = filters.status;

  return prisma.order.findMany({
    where,
    select: ORDER_LIST_SELECT,
    orderBy: { createdAt: "desc" },
    take: filters.limit || 100,
  });
}

export async function getOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    select: ORDER_LIST_SELECT,
  });
}

export async function getKitchenOrders() {
  return prisma.order.findMany({
    where: {
      status: { in: ["NEW", "CONFIRMED", "PREPARING", "READY", "pending", "preparing", "ready"] },
    },
    select: ORDER_LIST_SELECT,
    orderBy: { createdAt: "asc" }, // FIFO: Oldest orders first
  });
}
