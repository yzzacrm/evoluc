"use client";

import { useEffect, useRef } from "react";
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
// no mobile). O vídeo da obra do Oberon só roda enquanto a pessoa rola a
// página (acelerado, para dar mais sensação de movimento) e pausa assim
// que o scroll para — e tem só um fade lateral fixo, suave, onde encontra
// o azul-marinho; ele não some nem recua com o scroll. Esse é o
// modelo-base pra repetir em outras seções parecidas; quando o vídeo
// VERTICAL do Oberon chegar, só trocar o src abaixo.

export default function AboutPreview() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  // Acompanha o CENTRO da seção (não o topo): usado só para um leve
  // zoom contínuo (profundidade), não para esconder a imagem.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["center 55%", "center 0%"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  // Fade lateral fixo (não depende do scroll): a foto/vídeo fica sempre
  // completo, só com uma borda diagonal suave onde encontra o fundo.
  const lateralFade =
    "linear-gradient(100deg, black 0%, black 78%, transparent 97%)";

  useEffect(() => {
    if (reduceMotion) return;
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = 1.6;

    // O vídeo só avança enquanto a pessoa está rolando a página: toca a
    // cada evento de scroll e pausa pouco depois que o scroll para, dando
    // a sensação de que o movimento do vídeo é "puxado" pelo scroll.
    let pauseTimer: ReturnType<typeof setTimeout>;
    const handleScroll = () => {
      video.play().catch(() => {});
      clearTimeout(pauseTimer);
      pauseTimer = setTimeout(() => video.pause(), 220);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(pauseTimer);
    };
  }, [reduceMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[460px] items-center overflow-hidden bg-ink-950 py-16 sm:min-h-[640px] sm:py-28"
    >
      {/* Fundo: o vídeo da obra ocupa o lado esquerdo em qualquer tamanho de
          tela, com um fade lateral fixo para casar com o azul-marinho. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[52%] sm:w-[58%] lg:w-[64%]"
        style={{
          WebkitMaskImage: lateralFade,
          maskImage: lateralFade,
          scale: reduceMotion ? 1 : scale,
        }}
      >
        {reduceMotion ? (
          <Image
            src="/videos/obras/oberon-obra-poster.jpg"
            alt="Vista aérea do Oberon Itaquera, empreendimento entregue pela Evoluc"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 64vw, (min-width: 640px) 58vw, 52vw"
          />
        ) : (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            poster="/videos/obras/oberon-obra-poster.jpg"
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/videos/obras/oberon-obra.mp4" type="video/mp4" />
          </video>
        )}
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
