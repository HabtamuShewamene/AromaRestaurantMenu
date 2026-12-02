import { resolveMenuItemAm } from "@/shared/i18n/aroma-catalog-am";

type OrderWithRelations = {
  id: string;
  userId?: string | null;
  tableId?: string | null;
  tableSessionId?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  orderType?: string | null;
  status: string;
  totalAmount: number;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  table?: {
    number: number;
    label?: string | null;
  } | null;
  items: Array<{
    id: string;
    itemId: string;
    quantity: number;
    price: number;
    notes?: string | null;
    item?: {
      name: string;
      nameAm?: string | null;
    } | null;
  }>;
};

export function serializeOrder(order: OrderWithRelations) {
  return {
    id: order.id,
    userId: order.userId ?? null,
    tableId: order.tableId ?? null,
    tableNumber: order.table?.number ?? null,
    tableSessionId: order.tableSessionId ?? null,
    customerName: order.customerName ?? (order.table ? `Table ${order.table.number}` : "Guest Customer"),
    customerEmail: order.customerEmail ?? "",
    customerPhone: order.customerPhone ?? null,
    orderType: order.orderType ?? "DINE_IN",
    totalAmount: order.totalAmount,
    status: order.status,
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => {
      const name = item.item?.name ?? "Menu Item";
      const { nameAm } = resolveMenuItemAm({ name, nameAm: item.item?.nameAm });
      return {
        id: item.id,
        itemId: item.itemId,
        name,
        nameAm,
        price: item.price,
        quantity: item.quantity,
        notes: item.notes ?? null,
      };
    }),
  };
}
