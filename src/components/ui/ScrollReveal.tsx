"use client";

import { ReactNode, useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

// Entrada ligada DIRETO à posição do scroll (não um fade de duração fixa
// disparado uma vez ao entrar na tela) — pedido do cliente depois de
// comparar com o anúncio de referência, onde o conteúdo está sempre "em
// movimento" conforme a pessoa rola a página, não surgindo de repente.

type RevealVariant = "up" | "left" | "scale";

export default function ScrollReveal({
  children,
  variant = "up",
  className,
  startPct = 92,
  endPct = 55,
}: {
  children: ReactNode;
  variant?: RevealVariant;
  className?: string;
  /** Em que % da altura da tela o elemento começa/termina de revelar. */
  startPct?: number;
  endPct?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${startPct}%`, `start ${endPct}%`],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const yUp = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const xLeft = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  const style =
    variant === "left"
      ? { opacity, x: xLeft }
      : variant === "scale"
        ? { opacity, y: yUp, scale }
        : { opacity, y: yUp };

  return (
    <motion.div ref={ref} style={style} className={className}>
      {children}
    </motion.div>
  );
}

/** Escalona filhos diretos (cards de uma grade) variando o ponto de disparo de cada um. */
export function ScrollRevealGroup({
  children,
  variant = "scale",
  className,
}: {
  children: ReactNode;
  variant?: RevealVariant;
  className?: string;
}) {
  const items = Array.isArray(children) ? children : [children];
  return (
    <div className={className}>
      {items.map((child, i) => (
        <ScrollReveal
          key={i}
          variant={variant}
          startPct={Math.max(70, 92 - i * 5)}
          endPct={Math.max(40, 55 - i * 5)}
        >
          {child}
        </ScrollReveal>
      ))}
    </div>
  );
}
