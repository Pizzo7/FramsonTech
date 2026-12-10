import { FileText } from "lucide-react";
import { formatGhs, getProduct } from "@/content/business";

/** The CV Builder row shown with the services in the header menus. */
const cv = getProduct("cv")!;

export const cvBuilderLink = { label: cv.name, href: cv.href, Icon: FileText };

/** Small price tag ("GHS 20"). The price comes from content/business.ts. */
export function CvPricePill() {
  if (cv.priceGhs === null) return null;
  return (
    <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-xs leading-4 font-semibold text-[#1D4ED8]">
      {formatGhs(cv.priceGhs)}
    </span>
  );
}
