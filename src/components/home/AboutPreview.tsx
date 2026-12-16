"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Container from "@/components/ui/Container";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { siteConfig } from "@/lib/site-config";

// Igual ao anúncio de referência ("Torre Éther"): a foto não fica num
// cartão separado do texto — ela É o fundo da seção. Conforme a pessoa
// rola, a foto recua lateralmente (fade com borda diagonal) revelando
// o azul-marinho por trás, até sobrar só o azul com o texto. No mobile
// a foto vira um banner no topo, com fade simples para o azul embaixo,
// e o texto sempre abaixo dela.

export default function AboutPreview() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "start 10%"],
  });

  // Borda da foto (em % da largura da seção): começa cobrindo quase tudo
  // e recua até sobrar só uma faixa estreita à esquerda.
  const maskImage = useTransform(scrollYProgress, (p) => {
    const edge = 118 - p * 85;
    return `linear-gradient(100deg, black ${edge - 22}%, transparent ${edge}%)`;
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-ink-950 sm:flex sm:min-h-[640px] sm:items-center sm:py-28"
    >
      {/* Fundo (telas sm+): a foto ocupa o lado esquerdo e recua com o scroll. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[64%] sm:block"
        style={
          reduceMotion
            ? { opacity: 0.7 }
            : { WebkitMaskImage: maskImage, maskImage, scale }
        }
      >
        <Image
          src="/videos/obras/oberon-obra-poster.jpg"
          alt="Vista aérea do Oberon Itaquera, empreendimento entregue pela Evoluc"
          fill
          className="object-cover"
          sizes="64vw"
        />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-transparent via-ink-950/10 to-ink-950 sm:block" />

      {/* Banner no topo (mobile): foto cheia com fade simples para o azul. */}
      <div className="relative aspect-[4/3] w-full sm:hidden">
        <Image
          src="/videos/obras/oberon-obra-poster.jpg"
          alt="Vista aérea do Oberon Itaquera, empreendimento entregue pela Evoluc"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
      </div>

      <Container className="relative py-14 sm:py-0">
        <div className="flex justify-end">
          <ScrollReveal className="max-w-sm sm:max-w-xs lg:max-w-md">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-copper-400">
              Quem somos
            </p>
            <h2 className="font-feature-display mt-4 text-2xl uppercase leading-[1.05] tracking-tight text-white sm:text-[2.3rem]">
              Uma construtora que{" "}
              <span className="text-copper-400">cresce pela forma como trabalha</span>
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
