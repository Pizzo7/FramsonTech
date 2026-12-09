import Image from "next/image";
import Link from "next/link";
import { business } from "@/content/business";

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={className} aria-label={`${business.name}, home`}>
      <Image
        src={light ? "/brand/logo/framson-logo-white.svg" : "/brand/logo/framson-logo.svg"}
        alt=""
        width={140}
        height={36}
        priority
        unoptimized
        className="h-9 w-auto"
      />
    </Link>
  );
}
