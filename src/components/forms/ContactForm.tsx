"use client";

import { KeyboardEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { submitLead } from "@/lib/submit-lead";

// Formulário em formato de quiz (uma pergunta de cada vez) — pedido do
// cliente depois de ver o formulário tradicional de uma vez só. Tom de
// linguagem casual, pensado para o público de 23 a 35 anos.

const SUBJECT_OPTIONS = [
  "Financiamento",
  "Conhecer um apartamento",
  "Minha unidade",
  "Outro assunto",
];

const TOTAL_STEPS = 5;

const inputClasses =
  "w-full rounded-lg border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-ink-400 focus:outline-none focus:ring-2 focus:ring-ink-950/10";

type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  agree: boolean;
};

export default function ContactForm({
  defaultEmpreendimento,
}: {
  defaultEmpreendimento?: string;
} = {}) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [status, setStatus] = useState<"idle" | "loading" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    agree: false,
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  const canAdvance = [
    data.name.trim().length > 1,
    /\S+@\S+\.\S+/.test(data.email),
    data.phone.trim().length >= 8,
    true,
    data.agree,
  ];

  async function handleSubmit() {
    setStatus("loading");
    setError(null);
    const result = await submitLead({
      nome: data.name,
      email: data.email,
      telefone: data.phone,
      origem: defaultEmpreendimento ? "Falar com um consultor" : "Fale conosco",
      empreendimento: defaultEmpreendimento,
      mensagem: [data.subject, data.message].filter(Boolean).join(" — "),
    });
    if (result.success) {
      setStatus("sent");
    } else {
      setStatus("idle");
      setError(
        "Não foi possível enviar agora. Tente novamente ou fale conosco pelo WhatsApp."
      );
    }
  }

  function goNext() {
    if (!canAdvance[step]) return;
    setDirection(1);
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
    else handleSubmit();
  }

  function goBack() {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  }

  function handleEnterKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      goNext();
    }
  }

  function pickSubject(option: string) {
    update("subject", option);
    setDirection(1);
    setStep((s) => s + 1);
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-ink-100 bg-ink-50 px-8 py-14 text-center">
        <CheckCircle2 className="text-ink-400" size={32} strokeWidth={1.5} />
        <h3 className="font-display mt-4 text-2xl leading-[1.15] text-ink-950">
          Fechou! Mensagem recebida.
        </h3>
        <p className="mt-2 max-w-sm text-sm text-ink-500">
          Valeu pelo contato, {data.name.split(" ")[0] || "tudo bem"}! Nossa
          equipe te chama em breve pelo WhatsApp ou e-mail que você deixou.
        </p>
      </div>
    );
  }

  const firstName = data.name.trim().split(" ")[0];

  const slideVariants = {
    enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 24 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -24 }),
  };

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
      {defaultEmpreendimento && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-copper-600">
          Sobre o {defaultEmpreendimento}
        </p>
      )}
      {/* Barra de progresso */}
      <div className="flex items-center gap-2">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= step ? "bg-ink-950" : "bg-ink-100"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-ink-400">
        Pergunta {step + 1} de {TOTAL_STEPS}
      </p>

      <div className="relative mt-5 min-h-[220px]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <Question
                title="Oi! Pra começar, qual seu nome?"
                onNext={goNext}
                nextDisabled={!canAdvance[0]}
              >
                <input
                  autoFocus
                  value={data.name}
                  onChange={(e) => update("name", e.target.value)}
                  onKeyDown={handleEnterKey}
                  placeholder="Seu nome"
                  className={inputClasses}
                />
              </Question>
            )}

            {step === 1 && (
              <Question
                title={`Prazer, ${firstName || "tudo bem"}! Qual seu e-mail?`}
                onBack={goBack}
                onNext={goNext}
                nextDisabled={!canAdvance[1]}
              >
                <input
                  autoFocus
                  type="email"
                  value={data.email}
                  onChange={(e) => update("email", e.target.value)}
                  onKeyDown={handleEnterKey}
                  placeholder="seuemail@exemplo.com"
                  className={inputClasses}
                />
              </Question>
            )}

            {step === 2 && (
              <Question
                title="Show. E o seu WhatsApp?"
                subtitle="É por ali que a gente responde mais rápido."
                onBack={goBack}
                onNext={goNext}
                nextDisabled={!canAdvance[2]}
              >
                <input
                  autoFocus
                  value={data.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  onKeyDown={handleEnterKey}
                  placeholder="(11) 90000-0000"
                  className={inputClasses}
                />
              </Question>
            )}

            {step === 3 && (
              <Question title="Sobre o que você quer falar?" onBack={goBack}>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SUBJECT_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => pickSubject(option)}
                      className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        data.subject === option
                          ? "border-ink-950 bg-ink-950 text-white"
                          : "border-ink-200 text-ink-900 hover:border-ink-400"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </Question>
            )}

            {step === 4 && (
              <Question
                title="Quer contar mais alguma coisa?"
                subtitle="Pode mandar os detalhes — ou só confirmar aqui embaixo."
                onBack={goBack}
              >
                <textarea
                  autoFocus
                  value={data.message}
                  onChange={(e) => update("message", e.target.value)}
                  placeholder="Conta mais sobre o que você precisa (opcional)"
                  rows={4}
                  className={inputClasses}
                />
                <label className="mt-4 flex items-start gap-2 text-xs text-ink-500">
                  <input
                    type="checkbox"
                    checked={data.agree}
                    onChange={(e) => update("agree", e.target.checked)}
                    className="mt-0.5"
                  />
                  Li e concordo com a{" "}
                  <a
                    href="/politica-de-privacidade"
                    className="border-b border-ink-950/20 pb-0.5 font-medium text-ink-950 hover:border-ink-950"
                  >
                    Política de Privacidade
                  </a>{" "}
                  do site.
                </label>
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                <Button
                  onClick={goNext}
                  size="lg"
                  className="mt-4 w-full"
                  disabled={!canAdvance[4] || status === "loading"}
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Enviando
                    </>
                  ) : (
                    "Enviar mensagem"
                  )}
                </Button>
              </Question>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Question({
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextDisabled,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextDisabled?: boolean;
}) {
  return (
    <div>
      <h3 className="font-display text-xl leading-[1.25] text-ink-950 sm:text-2xl">
        {title}
      </h3>
      {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
      <div className="mt-5">{children}</div>
      {(onBack || onNext) && (
        <div className="mt-5 flex items-center justify-between">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-ink-400 hover:text-ink-700"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
          ) : (
            <span />
          )}
          {onNext && (
            <Button
              type="button"
              onClick={onNext}
              disabled={nextDisabled}
              className="!w-auto"
            >
              Continuar
              <ArrowRight size={16} />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
