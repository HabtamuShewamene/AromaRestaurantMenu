import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import OrdersHistory from "@/features/orders/components/OrdersHistory";

export default function OrdersPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <section className="mx-auto max-w-5xl px-4 pt-32 pb-28 sm:pb-24">
        <OrdersHistory />
      </section>
      <Footer />
    </main>
  );
}
