import { home } from "@/content/business";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/** Hero button: "Let's Build Together" (Contact). */
export function HeroCta() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <ButtonLink href={home.primaryCta.href} className="min-h-13 px-7 text-base">
        {home.primaryCta.label}
        <Icon name="arrow" className="h-4 w-4" />
      </ButtonLink>
    </div>
  );
}
