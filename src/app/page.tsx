import ScrollFrameHero from "@/components/home/ScrollFrameHero";
import TrustBar from "@/components/home/TrustBar";
import DevelopmentsPreview from "@/components/home/DevelopmentsPreview";
import AboutPreview from "@/components/home/AboutPreview";
import BlogPreview from "@/components/home/BlogPreview";
import FinalCta from "@/components/home/FinalCta";

export default function Home() {
  return (
    <>
      <ScrollFrameHero />
      <TrustBar />
      <DevelopmentsPreview />
      <AboutPreview />
      <BlogPreview />
      <FinalCta />
    </>
  );
}
