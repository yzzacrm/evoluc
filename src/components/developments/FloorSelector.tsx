"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { LayoutGrid, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Development } from "@/lib/data";
import { getWhatsappUrl } from "@/lib/site-config";

type Tab = "planta" | "decorado";

/** -1 representa o térreo; 1..N são os andares, de baixo para cima. */
type Selection = number | null;

export default function FloorSelector({ dev }: { dev: Development }) {
  const map = dev.floorMap;
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Selection>(null);
  const [selected, setSelected] = useState<Selection>(null);
  const [tab, setTab] = useState<Tab>("planta");

  if (!map) return null;

  const floorCount = map.floors.length;
  const active = hover ?? selected;

  function unitFor(sel: Selection) {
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
    setSelected(floor);
    setTab("planta");
  }

  const current = unitFor(active);
  const hasDecorado = Boolean(current?.decoratedImages?.length);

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
            Passe o mouse (ou toque, no celular) sobre a fachada do{" "}
            {dev.name} para ver cada andar, e clique para abrir a planta.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          {/* Fachada interativa */}
          <div
            ref={containerRef}
            className="relative cursor-pointer select-none overflow-hidden rounded-2xl"
            style={{ aspectRatio: `${map.imageWidth} / ${map.imageHeight}` }}
            onMouseMove={(e) => handleMove(e.clientY)}
            onMouseLeave={() => setHover(null)}
            onClick={(e) => handlePick(e.clientY)}
            onTouchMove={(e) => handleMove(e.touches[0].clientY)}
            onTouchStart={(e) => handleMove(e.touches[0].clientY)}
            onTouchEnd={(e) => handlePick(e.changedTouches[0].clientY)}
          >
            <Image
              src={map.image}
              alt={`Fachada do ${dev.name} — selecione um andar`}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority={false}
            />

            {/* Faixa iluminada do andar em destaque (hover ou selecionado) */}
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
                {current?.label ?? ""}
              </p>
            </div>

            {active === null && (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                <span className="rounded-full border border-white/25 bg-ink-950/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur">
                  Passe o mouse sobre o prédio
                </span>
              </div>
            )}
          </div>

          {/* Painel: planta ou decorado do andar selecionado */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
            {selected === null ? (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 px-6 text-center">
                <p className="font-feature-display text-lg uppercase text-white">
                  Selecione um andar
                </p>
                <p className="text-sm text-ink-300">
                  Clique em qualquer ponto da fachada ao lado para ver a
                  planta daquele andar.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-copper-400">
                      {floorLabel(selected)}
                    </p>
                    <p className="font-feature-display mt-1 text-lg uppercase text-white sm:text-xl">
                      {unitFor(selected)?.label}
                    </p>
                  </div>

                  <div className="flex rounded-full border border-white/15 p-1">
                    <button
                      type="button"
                      onClick={() => setTab("planta")}
                      className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                        tab === "planta"
                          ? "bg-white text-ink-950"
                          : "text-ink-300 hover:text-white"
                      }`}
                    >
                      <LayoutGrid size={13} />
                      Planta
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("decorado")}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                        tab === "decorado"
                          ? "bg-white text-ink-950"
                          : "text-ink-300 hover:text-white"
                      }`}
                    >
                      Decorado
                    </button>
                  </div>
                </div>

                <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-xl bg-ink-900 sm:aspect-[16/9]">
                  {tab === "planta" ? (
                    <Image
                      key={unitFor(selected)!.planImage}
                      src={unitFor(selected)!.planImage}
                      alt={`Planta — ${unitFor(selected)!.label}, ${floorLabel(selected)}`}
                      fill
                      className="object-contain p-3 sm:p-6"
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                  ) : hasDecorado ? (
                    <Image
                      key={unitFor(selected)!.decoratedImages![0]}
                      src={unitFor(selected)!.decoratedImages![0]}
                      alt={`Decorado — ${unitFor(selected)!.label}`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                      <p className="text-sm text-ink-300">
                        O decorado dessa planta ainda não está disponível em
                        fotos. Fale com a equipe para conhecer de perto.
                      </p>
                      <Button
                        href={getWhatsappUrl(
                          `Olá! Vi a planta ${unitFor(selected)!.label} (${floorLabel(selected)}) do ${dev.name} e quero saber mais sobre o decorado.`
                        )}
                        variant="light"
                        size="sm"
                      >
                        <MessageCircle size={15} />
                        Falar com um consultor
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
