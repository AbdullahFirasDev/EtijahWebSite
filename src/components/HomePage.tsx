import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Destinations } from "@/components/sections/Destinations";
import { FeaturedAchievement } from "@/components/sections/FeaturedAchievement";
import { FeaturedPrograms } from "@/components/sections/FeaturedPrograms";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { Partners } from "@/components/sections/Partners";
import { Process } from "@/components/sections/Process";
import { SabreAgent } from "@/components/sections/SabreAgent";
import { Services } from "@/components/sections/Services";
import { WhyEtijah } from "@/components/sections/WhyEtijah";
import type { Dictionary } from "@/content/types";
import { travelAgencyJsonLd } from "@/lib/seo";

export function HomePage({ dict }: { dict: Dictionary }) {
  const jsonLd = JSON.stringify(travelAgencyJsonLd(dict)).replace(/</g, "\u003c");
  return (
    <>
      <SmoothScroll />
      <SiteHeader dict={dict} />
      <main id="main" tabIndex={-1}>
        <Hero dict={dict} />
        <SabreAgent dict={dict} />
        <FeaturedAchievement locale={dict.locale} />
        <Services dict={dict} />
        <WhyEtijah dict={dict} />
        <Partners dict={dict} />
        <Destinations dict={dict} />
        <FeaturedPrograms locale={dict.locale} />
        <Process dict={dict} />
        <About dict={dict} />
        <Contact dict={dict} />
        <FinalCta dict={dict} />
      </main>
      <SiteFooter dict={dict} />
      <FloatingWhatsApp dict={dict} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
