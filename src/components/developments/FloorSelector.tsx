"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2, LayoutGrid, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Development } from "@/lib/data";
import { getWhatsappUrl } from "@/lib/site-config";

type Tab = "planta" | "decorado";

export default function FloorSelector({ dev }: { dev: Development }) {
  const ranges = dev.floorSelector;
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState<Tab>("planta");

  if (!ranges || ranges.length === 0) return null;

  const current = ranges[selected];
  const hasDecorado = Boolean(current.decoratedImages?.length);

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
            Selecione uma faixa de andares do {dev.name} e veja a planta do
            apartamento correspondente.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          {/* Lista de andares — imita a ordem real do prédio, de cima para baixo */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {ranges.map((range, i) => (
              <button
                key={range.floors}
                type="button"
                onClick={() => {
                  setSelected(i);
                  setTab("planta");
                }}
                className={`group flex shrink-0 items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors lg:shrink ${
                  i === selected
                    ? "border-copper-400/60 bg-copper-400/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Building2
                    size={16}
                    className={i === selected ? "text-copper-400" : "text-white/40"}
                  />
                  <span>
                    <span
                      className={`block whitespace-nowrap text-sm font-semibold ${
                        i === selected ? "text-white" : "text-ink-200"
                      }`}
                    >
                      {range.floors}
                    </span>
                    <span className="block whitespace-nowrap text-xs text-ink-400">
                      {range.label}
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>

          {/* Painel: planta ou decorado da faixa selecionada */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-copper-400">
                  {current.floors}
                </p>
                <p className="font-feature-display mt-1 text-lg uppercase text-white sm:text-xl">
                  {current.label}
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
                  key={current.planImage}
                  src={current.planImage}
                  alt={`Planta — ${current.label}, ${current.floors}`}
                  fill
                  className="object-contain p-3 sm:p-6"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                />
              ) : hasDecorado ? (
                <Image
                  key={current.decoratedImages![0]}
                  src={current.decoratedImages![0]}
                  alt={`Decorado — ${current.label}`}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                  <p className="text-sm text-ink-300">
                    O decorado dessa planta ainda não está disponível em
                    fotos. Fale com a equipe para conhecer de perto.
                  </p>
                  <Button
                    href={getWhatsappUrl(
                      `Olá! Vi a planta ${current.label} (${current.floors}) do ${dev.name} e quero saber mais sobre o decorado.`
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
          </div>
        </div>
      </div>
    </section>
  );
}
