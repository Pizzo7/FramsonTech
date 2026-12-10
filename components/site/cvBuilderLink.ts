import { getProduct } from "@/content/business";

/** The CV Builder row shown with the services in the header menus. */
const cv = getProduct("cv")!;

export const cvBuilderLink = { label: cv.name, href: cv.href };
