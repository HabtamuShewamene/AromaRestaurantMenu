"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import OrderCard from "@/features/admin/components/OrderCard";
import { OrderRecord } from "@/shared/types/app";
import { useLanguage } from "@/components/providers/LanguageProvider";
import BottomNavigation from "@/features/menu/components/BottomNavigation";

export default function OrdersHistory() {
  const { data: session, status } = useSession();
  const { locale, t } = useLanguage();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    const loadOrders = async () => {
      setIsLoading(true);
      const response = await fetch("/api/orders");
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message ?? t("orders_page.load_error"));
        setIsLoading(false);
        return;
      }

      setOrders(Array.isArray(data) ? data : []);
      setIsLoading(false);
    };

    void loadOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div className={locale === "am" ? "font-amharic" : ""}>
      <div className="mb-10">
        <p className={`mb-3 text-sm uppercase text-primary font-semibold ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.3em]"}`}>
          {t("orders_page.eyebrow")}
        </p>
        <h1 className={`text-4xl sm:text-5xl font-bold tracking-tight text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
          {t("orders_page.title")}
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          {t("orders_page.subtitle")}
        </p>
      </div>

      {status === "loading" ? (
        <p className="text-muted-foreground">{t("orders_page.loading_account")}</p>
      ) : !session?.user ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <h2 className="mb-3 text-2xl font-bold text-foreground">{t("orders_page.sign_in_title")}</h2>
          <p className="mb-6 text-muted-foreground">{t("orders_page.sign_in_subtitle")}</p>
          <Link href="/login" className="inline-block rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary/90">
            {t("orders_page.go_login")}
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {message ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
              {message}
            </div>
          ) : null}
          {isLoading ? (
            <p className="text-muted-foreground">{t("orders_page.loading_orders")}</p>
          ) : orders.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center text-muted-foreground">
              {t("orders_page.empty")}
            </div>
          ) : (
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  localize={true}
                  detailHref={`/order/${order.id}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <BottomNavigation />
    </div>
  );
}
