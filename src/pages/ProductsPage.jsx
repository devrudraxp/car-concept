import { useSearchParams } from "react-router-dom";
import { Catalogue } from "@/components/Catalogue";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { useGarage } from "@/components/GarageProvider";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ChooserFlow } from "@/components/ChooserFlow";

export default function ProductsPage() {
  useDocumentTitle("Explore Indian Cars, SUVs, Sedans & EVs", "Search and filter Indian-market cars by brand, INR price, body type, fuel, transmission, seating and efficiency. Save, compare and calculate EMI.");
  const [searchParams] = useSearchParams();
  const { cars } = useGarage();
  const maxPrice = searchParams.get("maxPrice");
  return (
    <main id="main-content" className="inner-page products-page">
      <section className="catalogue-hero"><div className="container-xxl"><span className="eyebrow"><i />The Indian automobile collection</span><h1>Find the car that<br /><em>fits your life.</em></h1><p>{cars.length} carefully detailed vehicles. Every filter works together, so your shortlist gets more useful with every choice.</p></div></section>
      <ChooserFlow />
      <Catalogue initialQuery={searchParams.get("q") ?? ""} initialBrand={searchParams.get("brand") ?? ""} initialCategory={searchParams.get("category") ?? ""} initialCollection={searchParams.get("collection") ?? ""} initialMaxPrice={maxPrice ? Number(maxPrice) : 20000000} initialMinPrice={searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : 0} initialFuel={searchParams.get("fuel") ?? ""} />
      <RecentlyViewed />
    </main>
  );
}
