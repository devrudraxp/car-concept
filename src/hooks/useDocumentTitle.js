import { useEffect } from "react";

export function useDocumentTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | CAR CONCEPT` : "CAR CONCEPT | Premium Indian Car Marketplace";
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute("content", description);
      }
    }
  }, [title, description]);
}
