import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/features/menu/components/HeroSection";
import HomeShowcase from "@/features/menu/components/HomeShowcase";
import { safeGetCatalogForPage } from "@/server/services/catalog-cache";

export const revalidate = 60;

export default async function Home() {
  const { items, categories } = await safeGetCatalogForPage();

  return (
    <main className="relative min-h-screen bg-background">
      <Navbar />
      <HeroSection mode="compact" ctaHref="/menu" />
      <HomeShowcase initialItems={items} initialCategories={categories} />
      <Footer />
    </main>
  );
}
