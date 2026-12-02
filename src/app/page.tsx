import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/features/menu/components/HeroSection";
import HomeShowcase from "@/features/menu/components/HomeShowcase";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-background">
      <Navbar />
      <HeroSection mode="compact" ctaHref="/menu" />
      <HomeShowcase />
      <Footer />
    </main>
  );
}
