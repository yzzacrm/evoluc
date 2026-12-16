"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { LayoutGrid, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Development, FloorUnit } from "@/lib/data";
import { getWhatsappUrl } from "@/lib/site-config";

/** -1 representa o térreo; 1..N são os andares, de baixo para cima. */
type Selection = number | null;

export default function FloorSelector({ dev }: { dev: Development }) {
  const map = dev.floorMap;
  const floorCount = map ? map.floors.length : 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Selection>(null);
  const [opened, setOpened] = useState<Selection>(null);
  // Em quem não tem cursor de mouse, arrastar o dedo em cima da fachada pra
  // acertar uma faixa fina de andar é impreciso e ainda briga com o gesto
  // de rolar a página. Para esses dispositivos (toque), o andar em
  // destaque passa a acompanhar sozinho o quanto a pessoa já rolou a
  // página (ver useScroll abaixo), e um toque na imagem abre a planta de
  // quem estiver em destaque no momento.
  // Começa em false (igual ao HTML renderizado no servidor, que não sabe
  // se quem vai abrir tem mouse ou toque) e só corrige depois de montado,
  // para não dar erro de hidratação.
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com matchMedia (API só existe no navegador); não dá pra saber isso durante o render do servidor.
    setCoarsePointer(mq.matches);
    const handler = (e: MediaQueryListEvent) => setCoarsePointer(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Acompanha o quanto a fachada já passou pela tela (0 = acabou de entrar
  // por baixo, 1 = está saindo por cima) para decidir qual andar destacar
  // em quem usa toque.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!coarsePointer || floorCount === 0) return;
    const totalSteps = floorCount + 1; // andares + térreo
    const idx = Math.min(totalSteps - 1, Math.max(0, Math.floor(p * totalSteps)));
    setHover(idx === totalSteps - 1 ? -1 : floorCount - idx);
  });

  useEffect(() => {
    if (coarsePointer && hover === null && floorCount > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- só define o andar inicial (o mais alto) antes do primeiro scroll.
      setHover(floorCount);
    }
  }, [coarsePointer, floorCount, hover]);

  if (!map) return null;

  function unitFor(sel: Selection): FloorUnit | null {
    if (sel === null) return null;
    if (sel === -1) return map!.terreo;
    return map!.floors[sel - 1] ?? null;
  }

  function floorLabel(sel: Selection) {
    if (sel === -1) return "Térreo";
    return `${sel}º andar`;
  }

  // Converte a posição do ponteiro (ou toque) em cima da imagem em um
  // andar, usando a calibração feita na própria foto da fachada.
  function floorFromClientY(clientY: number): Selection {
    const el = containerRef.current;
    if (!el || !map) return null;
    const rect = el.getBoundingClientRect();
    const fracY = (clientY - rect.top) / rect.height;

    const { topFrac, floorHeightFrac, terreoFrac } = map;
    const bottomFrac = topFrac + floorHeightFrac * floorCount;

    if (fracY >= terreoFrac.start && fracY <= terreoFrac.end) return -1;
    if (fracY < topFrac || fracY > bottomFrac) return null;

    const fromTop = Math.floor((fracY - topFrac) / floorHeightFrac);
    const floor = floorCount - fromTop;
    return Math.min(floorCount, Math.max(1, floor));
  }

  function handleMove(clientY: number) {
    setHover(floorFromClientY(clientY));
  }

  function handlePick(clientY: number) {
    const floor = floorFromClientY(clientY);
    if (floor === null) return;
    setOpened(floor);
  }

  const active = hover;
  const activeUnit = unitFor(active);

  return (
    <section className="bg-ink-950 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-copper-400">
            Escolha seu andar
          </p>
          <h2 className="font-feature-display mt-5 text-[1.9rem] uppercase leading-[1.05] tracking-tight text-white sm:text-5xl">
            Encontre o{" "}
            <span className="text-copper-400">andar ideal</span> para você
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-ink-300 sm:text-base">
            {coarsePointer ? (
              <>
                Role a tela: o andar em destaque na fachada do {dev.name} vai
                descendo conforme você rola. Toque na imagem para entrar no
                apartamento.
              </>
            ) : (
              <>
                Passe o mouse sobre a fachada do {dev.name} para ver cada
                andar, e clique para entrar no apartamento.
              </>
            )}
          </p>
        </div>

        {/* Fachada interativa — em quem tem mouse, passar por cima já
            prevê o andar; em quem usa toque, o andar em destaque acompanha
            o scroll da página (ver coarsePointer) e o toque abre a planta. */}
        <div
          ref={containerRef}
          className="relative mt-12 cursor-pointer select-none overflow-hidden rounded-2xl"
          style={{ aspectRatio: `${map.imageWidth} / ${map.imageHeight}` }}
          onMouseMove={coarsePointer ? undefined : (e) => handleMove(e.clientY)}
          onMouseLeave={coarsePointer ? undefined : () => setHover(null)}
          onClick={
            coarsePointer
              ? () => active !== null && setOpened(active)
              : (e) => handlePick(e.clientY)
          }
        >
          <Image
            src={map.image}
            alt={`Fachada do ${dev.name} — selecione um andar`}
            fill
            className="object-cover"
            sizes="100vw"
            priority={false}
          />

          {/* Faixa iluminada do andar em destaque */}
          {active !== null && active !== -1 && (
            <div
              className="pointer-events-none absolute inset-x-0 border-y-2 border-copper-300 bg-gradient-to-r from-copper-400/10 via-copper-300/55 to-copper-400/10 shadow-[0_0_40px_rgba(243,112,33,0.55)] mix-blend-screen transition-all duration-150"
              style={{
                top: `${(map.topFrac + map.floorHeightFrac * (floorCount - active)) * 100}%`,
                height: `${map.floorHeightFrac * 100}%`,
              }}
            />
          )}
          {active === -1 && (
            <div
              className="pointer-events-none absolute inset-x-0 border-y-2 border-copper-300 bg-gradient-to-r from-copper-400/10 via-copper-300/55 to-copper-400/10 shadow-[0_0_40px_rgba(243,112,33,0.55)] mix-blend-screen transition-all duration-150"
              style={{
                top: `${map.terreoFrac.start * 100}%`,
                height: `${(map.terreoFrac.end - map.terreoFrac.start) * 100}%`,
              }}
            />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {/* Selo com o andar em destaque */}
          <div
            className={`pointer-events-none absolute left-4 top-4 rounded-full border border-white/20 bg-ink-950/80 px-4 py-2 backdrop-blur transition-opacity ${
              active !== null ? "opacity-100" : "opacity-0"
            }`}
          >
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-copper-400">
              {active !== null ? floorLabel(active) : ""}
            </p>
            <p className="text-sm font-semibold text-white">
              {activeUnit?.label ?? ""}
            </p>
          </div>

          {!coarsePointer && active === null && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
              <span className="rounded-full border border-white/25 bg-ink-950/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur">
                Passe o mouse sobre o prédio
              </span>
            </div>
          )}
          {coarsePointer && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
              <span className="rounded-full border border-white/25 bg-ink-950/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur">
                Toque para ver a planta
              </span>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {opened !== null && (
          <FloorPanel
            dev={dev}
            unit={unitFor(opened)}
            label={floorLabel(opened)}
            onClose={() => setOpened(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function FloorPanel({
  dev,
  unit,
  label,
  onClose,
}: {
  dev: Development;
  unit: FloorUnit | null;
  label: string;
  onClose: () => void;
}) {
  // Trava o scroll da página por trás enquanto a aba flutuante está aberta.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!unit) return null;

  const hasReveal = Boolean(unit.decoratedVideo || unit.decoratedImages?.length);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/80 p-3 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className="relative flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-ink-900 shadow-2xl"
        // "Entrando no apartamento": zoom a partir de dentro da fachada,
        // como se a câmera avançasse até o andar escolhido.
        initial={{ opacity: 0, scale: 0.35 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.4 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar e escolher outro andar"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-ink-950/70 text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-ink-950"
        >
          <X size={20} />
        </button>

        <div className="absolute left-4 top-4 z-10 rounded-full border border-white/15 bg-ink-950/70 px-4 py-2 backdrop-blur">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-copper-400">
            {label}
          </p>
          <p className="text-sm font-semibold text-white">{unit.label}</p>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {hasReveal && (
            <div className="relative h-full min-h-[70vh] w-full">
              {unit.decoratedVideo ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={unit.decoratedVideo}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <Image
                  src={unit.decoratedImages![0]}
                  alt={`Decorado — ${unit.label}`}
                  fill
                  className="object-cover"
                  sizes="100vw"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
              <div className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-1 text-white">
                <span className="text-xs font-medium uppercase tracking-[0.3em]">
                  Role para ver a planta
                </span>
                <span className="text-lg">↓</span>
              </div>
            </div>
          )}

          <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-6 p-6 sm:p-10">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-copper-400">
              Planta — {unit.label}
            </p>
            <div className="relative aspect-[4/3] w-full max-w-xl flex-1">
              <Image
                src={unit.planImage}
                alt={`Planta — ${unit.label}, ${label}`}
                fill
                className="object-contain"
                sizes="(min-width: 640px) 600px, 100vw"
              />
            </div>
            {!hasReveal && (
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="max-w-sm text-sm text-ink-300">
                  O decorado dessa planta ainda não está disponível em
                  fotos ou vídeo. Fale com a equipe para conhecer de perto.
                </p>
                <Button
                  href={getWhatsappUrl(
                    `Olá! Vi a planta ${unit.label} (${label}) do ${dev.name} e quero saber mais sobre o decorado.`
                  )}
                  variant="light"
                  size="sm"
                >
                  <MessageCircle size={15} />
                  Falar com um consultor
                </Button>
              </div>
            )}
            <Button onClick={onClose} variant="ghost" size="sm">
              <LayoutGrid size={14} />
              Escolher outro andar
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
