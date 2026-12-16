import Container from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { siteConfig } from "@/lib/site-config";

export default function FinalCta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <ScrollReveal
          variant="scale"
          className="overflow-hidden rounded-3xl bg-ink-950 px-8 py-16 text-center sm:px-16 sm:py-20"
        >
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-copper-300">
            Financiamento
          </p>
          <h2 className="font-feature-display mx-auto mt-5 max-w-xl text-2xl uppercase leading-[1.05] tracking-tight text-white sm:text-[2.3rem]">
            Descubra quanto <span className="text-copper-400">você pode financiar</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-ink-300">
            Uma simulação rápida mostra as condições possíveis para o seu
            apartamento Evoluc.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Button href="/simular-financiamento" variant="light" size="lg">
              Simular financiamento
            </Button>
            <a
              href={`tel:+55${siteConfig.phone.replace(/\D/g, "")}`}
              className="text-sm text-white/75 transition-colors hover:text-white"
            >
              ou ligue {siteConfig.phone}
            </a>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
