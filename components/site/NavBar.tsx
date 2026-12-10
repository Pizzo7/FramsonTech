/** Shared look of a desktop header link. */
export const navLinkClass =
  "group inline-flex items-center gap-1 rounded-sm text-[15px] leading-6 font-medium whitespace-nowrap text-[#0B1B3F] transition-colors duration-200 hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] aria-[current=page]:text-[#1D4ED8] xl:text-base";

/**
 * A link's text with its 3px blue bar 6px underneath, exactly as wide as the text.
 * The bar slides in from the left on hover and stays on the current page.
 */
export function NavBar({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative">
      {children}
      <span
        aria-hidden="true"
        data-bar
        className="pointer-events-none absolute top-[calc(100%+6px)] left-0 h-[3px] w-full origin-left scale-x-0 rounded-full bg-[#1D4ED8] transition-transform duration-200 ease-out group-hover:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none"
      />
    </span>
  );
}
