import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whatsappUrl } from "@/content/site";
import type { Dictionary } from "@/content/types";
import { asset } from "@/lib/asset";

/** Etijah's exclusive Sabre GDS agency for the Middle Euphrates region. */
export function SabreAgent({ dict }: { dict: Dictionary }) {
  const { sabre } = dict;
  return (
    <Reveal as="section" id="sabre" aria-labelledby="sabre-title" className="bg-white pt-16 sm:pt-24">
      <div className="container-site">
        <div className="surface-dark relative isolate grid items-center gap-9 overflow-hidden rounded-[2rem] bg-brand-950 p-6 shadow-lift sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 400"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-brand-400 rtl:-scale-x-100"
          >
            <path className="route-dash route-flow" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" d="M-20 380 C 320 360, 560 60, 1220 40" />
          </svg>

          <div data-reveal className="grid place-items-center rounded-3xl bg-white px-10 py-12 sm:py-16 lg:col-span-5 lg:px-12 lg:py-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/sabre.svg")} width={1777} height={372} alt={sabre.logoAlt} decoding="async" className="h-auto w-full max-w-72" />
          </div>

          <div className="lg:col-span-7">
            <SectionHeading id="sabre-title" tone="dark" eyebrow={sabre.eyebrow} title={sabre.title} lead={sabre.lead} />
            <div data-reveal className="mt-8">
              <ButtonLink
                href={whatsappUrl(sabre.whatsappText)}
                size="lg"
                variant="accent"
                external
                newTabHint={dict.general.opensInNewTab}
                icon={<WhatsAppIcon className="size-5" />}
              >
                {sabre.action}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
