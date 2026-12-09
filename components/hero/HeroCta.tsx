import { home } from "@/content/business";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/** Hero buttons: "Let's Build Together" (Contact) and "Build your CV". Both lift on hover. */
export function HeroCta() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <ButtonLink href={home.primaryCta.href} className="min-h-13 px-7 text-base">
        {home.primaryCta.label}
        <Icon name="arrow" className="h-4 w-4" />
      </ButtonLink>
      <ButtonLink href={home.secondaryCta.href} variant="secondary" className="min-h-13 px-7 text-base">
        <Icon name="file" className="h-4 w-4" />
        {home.secondaryCta.label}
      </ButtonLink>
    </div>
  );
}
