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
// cartão separado do texto — ela É o fundo da seção, do lado esquerdo,
// em QUALQUER tamanho de tela (sem empilhar foto em cima/texto embaixo
// no mobile). Conforme a pessoa rola, a foto recua lateralmente (fade
// com borda diagonal) revelando o azul-marinho por trás, até sobrar só
// o azul com o texto. Esse é o modelo-base pra repetir em outras seções
// parecidas — por ora só com a foto; quando o vídeo vertical do Oberon
// chegar, troca a <Image> por um <video> aqui.

export default function AboutPreview() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // Acompanha o CENTRO da seção (não o topo): assim a foto continua
  // completa enquanto a seção está na posição natural de leitura (no
  // meio da tela) e só começa a recuar depois que a pessoa já passou
  // desse ponto e segue rolando.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["center 55%", "center 0%"],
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
      className="relative isolate flex min-h-[460px] items-center overflow-hidden bg-ink-950 py-16 sm:min-h-[640px] sm:py-28"
    >
      {/* Fundo: a foto ocupa o lado esquerdo em qualquer tamanho de tela, e
          recua com o scroll. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[52%] sm:w-[58%] lg:w-[64%]"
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
          sizes="(min-width: 1024px) 64vw, (min-width: 640px) 58vw, 52vw"
        />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-ink-950/10 to-ink-950" />

      <Container className="relative">
        <div className="flex justify-end">
          <ScrollReveal className="max-w-[46%] sm:max-w-xs lg:max-w-md">
            <p className="text-[0.6rem] font-medium uppercase tracking-[0.2em] text-copper-400 sm:text-[0.7rem] sm:tracking-[0.3em]">
              Quem somos
            </p>
            <h2 className="font-feature-display mt-3 text-base uppercase leading-[1.1] tracking-tight text-white sm:mt-4 sm:text-2xl sm:leading-[1.05] lg:text-[2.3rem]">
              Uma construtora que{" "}
              <span className="text-copper-400">cresce pela forma como trabalha</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-ink-300 sm:mt-5 sm:text-base">
              Nascemos em {siteConfig.founded} com um compromisso simples:
              entregar o melhor a quem confia em nós. Crescemos pela
              competência e pela dedicação das nossas equipes, levando
              conforto, estética e segurança a cada bairro onde construímos.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-300 sm:mt-4 sm:text-base">
              Nossos processos são certificados pelo PBQP-H, e o
              relacionamento não termina na entrega das chaves: é para isso
              que existe a Área do Morador.
            </p>
            <Link
              href="/quem-somos"
              className="mt-4 inline-flex items-center gap-1 border-b border-white/20 pb-1 text-xs font-medium text-white transition-colors hover:border-white sm:mt-8 sm:text-sm"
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
