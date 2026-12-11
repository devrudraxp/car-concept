import { WishlistWorkspace } from "@/components/WishlistWorkspace";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function WishlistPage() {
  useDocumentTitle("Your Saved Cars", "Revisit your CAR CONCEPT wishlist, compare saved vehicles and continue your Indian car research.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero"><div className="container-xxl"><span className="eyebrow"><i />Your personal garage</span><h1>Saved for <em>later.</em></h1><p>Your wishlist lives in this browser, ready whenever you want to reconsider a favourite.</p></div></section>
      <WishlistWorkspace />
    </main>
  );
}
