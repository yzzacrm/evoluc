import clsx from "clsx";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = true,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** O site é azul-marinho por padrão — passe light={false} só nas seções que ainda têm fundo claro. */
  light?: boolean;
}) {
  return (
    <div
      className={clsx(
        "max-w-2xl",
        align === "center" && "mx-auto text-center"
      )}
    >
      {eyebrow && (
        <p
          className={clsx(
            "text-[0.7rem] font-medium uppercase tracking-[0.3em]",
            light ? "text-copper-300" : "text-copper-600"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={clsx(
          "font-feature-display mt-4 text-2xl uppercase leading-[1.05] tracking-tight sm:text-[2.3rem]",
          light ? "text-white" : "text-ink-950"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={clsx(
            "mt-5 text-base leading-relaxed",
            light ? "text-ink-300" : "text-ink-500"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
