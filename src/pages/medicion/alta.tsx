import { useEffect } from "react";
import { disableAnalytics, choice, preference, verifiedSignup } from "@/lib/web-analytics";

const portal = "https://app.capellaops.com";

// A separate page avoids the public layout, page views and any tag on private routes.
export default function RegistrationReceipt() {
  useEffect(() => {
    if (window.parent === window || window.top !== window.parent ||
        window.location.origin !== "https://www.capellaops.com" ||
        window.location.search || window.location.hash) return;
    function receive(event:MessageEvent) {
      if (event.origin !== portal || event.source !== window.parent ||
          event.data?.type !== "capella:verified") return;
      window.removeEventListener("message", receive);
      void verifiedSignup(event.data.ref);
    }
    function revoked(event:StorageEvent) {
      if ((event.key === preference || event.key === null) && choice() !== "yes") disableAnalytics();
    }
    window.addEventListener("message", receive);
    window.addEventListener("storage", revoked);
    window.parent.postMessage("capella:ready", portal);
    return () => {
      window.removeEventListener("message", receive);
      window.removeEventListener("storage", revoked);
    };
  }, []);
  return null;
}
