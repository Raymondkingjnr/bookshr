import type { Metadata } from "next";
import { Hero } from "./_home/hero";
import { AuctionsSection, ClubsSection, HowItWorks, SwapsSection } from "./_home/sections";
import { ShelfBanner } from "./_home/shelf-banner";

export const metadata: Metadata = {
  title: "Bookshr · Swap, bid on and talk about books",
  description: "Swap books with readers near you, bid on rare finds, and join book clubs across Nigeria.",
};

export default function Home() {
  return (
    <>
      <Hero />
      <AuctionsSection />
      <SwapsSection />
      <ClubsSection />
      <ShelfBanner />
      <HowItWorks />
    </>
  );
}
