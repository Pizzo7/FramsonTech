import Link from "next/link";
import { founderNames } from "@/config/founders";
import { contactInfo } from "@/config/contact";

/** One line above the final call to action, linking to the founders on the About page. */
export function FoundedLine() {
  return (
    <p className="mx-auto max-w-[1100px] px-5 py-8 text-center text-[15px] leading-6 text-[#475569] md:px-8">
      Founded in {contactInfo.location.split(",")[0]} by {founderNames}.{" "}
      <Link
        href="/about#founders"
        className="rounded-[4px] font-semibold whitespace-nowrap text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        Meet the team
      </Link>
    </p>
  );
}
