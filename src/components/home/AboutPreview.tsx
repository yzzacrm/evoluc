import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ScrollRevealImage from "@/components/ui/ScrollRevealImage";
import { siteConfig } from "@/lib/site-config";

export default function AboutPreview() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:items-center">
          <ScrollReveal variant="left">
            <ScrollRevealImage
              src="/videos/obras/oberon-obra-poster.jpg"
              alt="Vista aérea do Oberon Itaquera, empreendimento entregue pela Evoluc"
              className="aspect-video rounded-2xl bg-ink-900"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </ScrollReveal>

          <ScrollReveal>
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-copper-400">
              Quem somos
            </p>
            <h2 className="font-feature-display mt-4 text-2xl uppercase leading-[1.05] tracking-tight text-white sm:text-[2.3rem]">
              Uma construtora que <span className="text-copper-400">cresce pela forma como trabalha</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-300">
              Nascemos em {siteConfig.founded} com um compromisso simples:
              entregar o melhor a quem confia em nós. Crescemos pela
              competência e pela dedicação das nossas equipes, levando
              conforto, estética e segurança a cada bairro onde construímos.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-300">
              Nossos processos são certificados pelo PBQP-H, e o
              relacionamento não termina na entrega das chaves: é para isso
              que existe a Área do Morador.
            </p>
            <Link
              href="/quem-somos"
              className="mt-8 inline-flex items-center gap-1 border-b border-white/20 pb-1 text-sm font-medium text-white transition-colors hover:border-white"
            >
              Conhecer a nossa história
              <ArrowRight size={16} />
            </Link>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
