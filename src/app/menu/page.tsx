import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import MenuExplorer from "@/features/menu/components/MenuExplorer";
import { safeGetCatalogForPage } from "@/server/services/catalog-cache";

export const revalidate = 60;

export const metadata = {
  title: "Aroma Restaurant | Fine Dining Menu",
  description: "Explore our premium selection of dishes, culinary creations, and handcrafted beverages.",
};

export default async function MenuPage() {
  const { items, categories } = await safeGetCatalogForPage();

  return (
    <main className="bg-background min-h-screen">
      <Navbar />
      <MenuExplorer
        showHero={false}
        showHeader={true}
        initialItems={items}
        initialCategories={categories}
      />
      <Footer />
    </main>
  );
}
