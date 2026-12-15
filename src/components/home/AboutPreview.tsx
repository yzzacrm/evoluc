import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { siteConfig } from "@/lib/site-config";

export default function AboutPreview() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:items-center">
          <Reveal
            variant="left"
            className="relative aspect-video overflow-hidden rounded-2xl bg-ink-900"
          >
            <Image
              src="/videos/obras/oberon-obra-poster.jpg"
              alt="Vista aérea do Oberon Itaquera, empreendimento entregue pela Evoluc"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </Reveal>

          <Reveal delay={0.1}>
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
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
