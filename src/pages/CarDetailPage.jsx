import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CarDetail } from "@/components/CarDetail";
import { useGarage } from "@/components/GarageProvider";
import { getCar, getSimilarCars } from "@/data/cars";
import { formatLakh, fullName } from "@/utils/formatters";
import { carService } from "@/services/carService";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import NotFoundPage from "@/pages/NotFoundPage";

export default function CarDetailPage() {
  const { slug } = useParams();
  const { cars, addRecentlyViewed } = useGarage();
  const [apiCar, setApiCar] = useState(null);
  const [apiTried, setApiTried] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await carService.get(slug);
        if (!cancelled && data?.car) setApiCar(data.car);
      } catch {
        // Fall back to catalogue data already in GarageContext.
      } finally {
        if (!cancelled) setApiTried(true);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const localCar = getCar(slug, cars);
  // API scalars win, but the curated verified gallery (front photo first,
  // no engine shots) from the catalogue always wins for imagery.
  const car = apiCar
    ? {
        ...apiCar,
        image: localCar?.image ?? apiCar.image,
        gallery: localCar?.gallery ?? apiCar.gallery,
        galleryLabels: localCar?.galleryLabels ?? apiCar.galleryLabels,
        galleryCredits: localCar?.galleryCredits ?? apiCar.galleryCredits,
        imageCredit: localCar?.imageCredit ?? apiCar.imageCredit,
        color: localCar?.color ?? apiCar.color,
      }
    : localCar;

  useEffect(() => {
    if (car?.slug) addRecentlyViewed(car.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car?.slug]);

  useDocumentTitle(car ? `${fullName(car)} — Indicative Price & Specifications` : "Vehicle not found", car ? `Explore the ${fullName(car)}: indicative ${formatLakh(car.price)} pricing, engine, mileage or range, safety, dimensions, EMI calculator and enquiry tools from CAR CONCEPT.` : undefined);

  if (apiTried && !car) return <NotFoundPage />;
  if (!car) {
    return (
      <main id="main-content" className="inner-page">
          <section className="section-space text-center"><p>Loading vehicle details…</p></section>
      </main>
    );
  }

  const name = fullName(car);
  const vehicleSchema = {
    "@context": "https://schema.org", "@type": "Car", name, url: `/cars/${car.slug}`, image: car.gallery ?? [car.image], description: car.description,
    brand: { "@type": "Brand", name: car.brand }, model: car.model, bodyType: car.bodyType, fuelType: car.fuel,
    vehicleTransmission: car.transmission, seatingCapacity: car.seats, vehicleEngine: { "@type": "EngineSpecification", name: car.engine, enginePower: car.power },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Indicative ex-showroom estimate (INR)", value: car.price, unitCode: "INR" },
      { "@type": "PropertyValue", name: "Mileage or claimed range", value: car.mileage },
      { "@type": "PropertyValue", name: "Dimensions", value: car.dimensions },
    ],
  };

  return (
    <main id="main-content" className="inner-page vehicle-page">
      <CarDetail car={car} similar={getSimilarCars(car, 3, cars)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleSchema).replace(/</g, "\\u003c") }} />
    </main>
  );
}
