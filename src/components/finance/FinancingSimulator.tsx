"use client";

import { FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getFaixa } from "@/lib/mcmv";
import { getWhatsappUrl } from "@/lib/site-config";
import { submitLead } from "@/lib/submit-lead";

// Simulador em formato de quiz (uma pergunta de cada vez), no mesmo
// padrão do formulário "Fale Conosco" — pedido do cliente. Além das
// perguntas que entram na conta (renda, imóvel, FGTS, prazo), tem
// perguntas de perfil/estilo de vida (piscina, prioridade) que não
// mudam o cálculo, mas ajudam o time comercial a entender o cliente.

const INCOME_COMMITMENT = 0.3; // regra do Banco Central/Caixa: até 30% da renda bruta
// Imóvel na planta: valor de venda fica abaixo da avaliação, por isso o
// banco financia até 90% (contra os 80% usuais de imóvel pronto).
const MAX_LOAN_TO_VALUE = 0.9;
const DOWN_PAYMENT_INSTALLMENTS = 27;

const YEAR_OPTIONS = [15, 20, 25, 30, 35];
const PRIORITY_OPTIONS = [
  "Lazer completo",
  "Preço em conta",
  "Localização",
  "Metragem maior",
];

const TOTAL_STEPS = 7;

function currency(n: number) {
  return n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

type FormState = {
  income: number;
  propertyValue: number;
  useFgts: boolean | null;
  fgtsAmount: number;
  years: number | null;
  pool: boolean | null;
  priority: string | null;
  name: string;
  email: string;
  phone: string;
  agree: boolean;
};

export default function FinancingSimulator() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [status, setStatus] = useState<"quiz" | "loading" | "result">("quiz");
  const [data, setData] = useState<FormState>({
    income: 4000,
    propertyValue: 350000,
    useFgts: null,
    fgtsAmount: 15000,
    years: null,
    pool: null,
    priority: null,
    name: "",
    email: "",
    phone: "",
    agree: false,
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  const result = useMemo(() => {
    const years = data.years ?? 30;
    const faixa = getFaixa(data.income);
    const monthlyRate = Math.pow(1 + faixa.annualRate / 100, 1 / 12) - 1;
    const months = years * 12;

    const maxInstallment = data.income * INCOME_COMMITMENT;
    const maxFinanceable =
      monthlyRate > 0
        ? (maxInstallment * (1 - Math.pow(1 + monthlyRate, -months))) /
          monthlyRate
        : maxInstallment * months;

    const fgts = data.useFgts ? Math.min(data.fgtsAmount, data.propertyValue) : 0;

    const financing = Math.min(
      maxFinanceable,
      data.propertyValue * MAX_LOAN_TO_VALUE,
      Math.max(0, data.propertyValue - fgts)
    );

    const downPayment = Math.max(0, data.propertyValue - financing - fgts);
    const downPaymentInstallment =
      downPayment > 0 ? downPayment / DOWN_PAYMENT_INSTALLMENTS : 0;

    const installment =
      monthlyRate > 0
        ? (financing * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
        : financing / months;

    return { faixa, fgts, financing, downPayment, downPaymentInstallment, installment };
  }, [data.income, data.propertyValue, data.useFgts, data.fgtsAmount, data.years]);

  const canAdvance = [
    true,
    true,
    data.useFgts !== null,
    data.years !== null,
    data.pool !== null,
    data.priority !== null,
    Boolean(data.name.trim()) && /\S+@\S+\.\S+/.test(data.email) && Boolean(data.phone.trim()) && data.agree,
  ];

  function goNext() {
    if (!canAdvance[step]) return;
    setDirection(1);
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
  }

  function goBack() {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  }

  function pickAndAdvance<K extends keyof FormState>(key: K, value: FormState[K]) {
    update(key, value);
    setDirection(1);
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canAdvance[TOTAL_STEPS - 1]) return;
    setStatus("loading");
    await submitLead({
      nome: data.name,
      email: data.email,
      telefone: data.phone,
      origem: "Simulador de financiamento",
      rendaMensal: currency(data.income),
      temFgts: data.useFgts ? "Sim" : "Não",
      saldoFgts: data.useFgts ? currency(data.fgtsAmount) : undefined,
      mensagem: `Simulou imóvel de ${currency(data.propertyValue)} em ${data.years} anos. Quer piscina no quintal: ${
        data.pool ? "sim" : "não"
      }. Prioridade: ${data.priority}.`,
    });
    // O resultado é liberado mesmo se o envio falhar, para não travar o usuário.
    setStatus("result");
  }

  const slideVariants = {
    enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 24 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -24 }),
  };

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-ink-950 p-6 text-white sm:p-10">
      {status === "result" ? (
        <div>
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-copper-300">
            {result.faixa.label} do MCMV
          </p>
          <p className="mt-2 text-xs text-ink-400">
            Taxa de juros estimada: {result.faixa.annualRate.toFixed(2)}% a.a.
          </p>

          <p className="mt-6 text-sm text-ink-300">Você pode financiar até</p>
          <p className="font-display mt-1 text-4xl leading-[1.1] text-white">
            {currency(result.financing)}
          </p>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm">
            {result.fgts > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-ink-400">FGTS usado na entrada</span>
                <span className="font-medium">{currency(result.fgts)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-ink-400">Entrada</span>
              <span className="font-medium text-white">
                {currency(result.downPayment)}
              </span>
            </div>
            {result.downPayment > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-ink-400">
                  Entrada em até {DOWN_PAYMENT_INSTALLMENTS}x de
                </span>
                <span className="font-medium">
                  {currency(result.downPaymentInstallment)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-white/10 pt-5">
            <p className="text-xs text-ink-400">Parcela mensal do financiamento</p>
            <p className="font-display mt-1 text-2xl leading-[1.1] text-white">
              {currency(result.installment)}
            </p>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-400">
            Financiamento calculado com base em até 30% da renda familiar
            bruta (regra do Banco Central/Caixa) pela Tabela Price. Entrada
            parcelada diretamente com a Evoluc, em até{" "}
            {DOWN_PAYMENT_INSTALLMENTS}x. Faixa e taxa de juros variam por
            região e análise de crédito — confirme as condições vigentes com
            a Caixa ou nosso time comercial. Não constitui aprovação de
            crédito.
          </p>

          <Button
            href={getWhatsappUrl(
              `Olá, simulei um financiamento na Evoluc (${result.faixa.label}, até ${currency(
                result.financing
              )} financiados) e quero falar com um consultor.`
            )}
            variant="light"
            className="mt-6 w-full"
            size="lg"
          >
            Falar com um consultor
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? "bg-copper-400" : "bg-white/10"
                }`}
              />
            ))}
          </div>
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-ink-400">
            Pergunta {step + 1} de {TOTAL_STEPS}
          </p>

          <div className="relative mt-5 min-h-[260px]">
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
                  <Question title="Qual a renda mensal da sua família?" onNext={goNext}>
                    <SliderField
                      value={data.income}
                      onChange={(v) => update("income", v)}
                      min={1200}
                      max={12000}
                      step={100}
                      format={currency}
                    />
                  </Question>
                )}

                {step === 1 && (
                  <Question
                    title="Qual o valor do imóvel dos seus sonhos?"
                    onBack={goBack}
                    onNext={goNext}
                  >
                    <SliderField
                      value={data.propertyValue}
                      onChange={(v) => update("propertyValue", v)}
                      min={100000}
                      max={500000}
                      step={5000}
                      format={currency}
                    />
                  </Question>
                )}

                {step === 2 && (
                  <Question
                    title="Você tem saldo de FGTS pra usar na entrada?"
                    onBack={goBack}
                    onNext={data.useFgts ? goNext : undefined}
                  >
                    <ChipRow
                      options={["Sim", "Não"]}
                      selected={
                        data.useFgts === null ? null : data.useFgts ? "Sim" : "Não"
                      }
                      onPick={(v) =>
                        v === "Não"
                          ? pickAndAdvance("useFgts", false)
                          : update("useFgts", true)
                      }
                    />
                    {data.useFgts && (
                      <div className="mt-5">
                        <SliderField
                          value={data.fgtsAmount}
                          onChange={(v) => update("fgtsAmount", v)}
                          min={0}
                          max={80000}
                          step={1000}
                          format={currency}
                        />
                      </div>
                    )}
                  </Question>
                )}

                {step === 3 && (
                  <Question title="Em quantos anos você imagina pagar?" onBack={goBack}>
                    <ChipRow
                      options={YEAR_OPTIONS.map((y) => `${y} anos`)}
                      selected={data.years ? `${data.years} anos` : null}
                      onPick={(v) => pickAndAdvance("years", Number(v.split(" ")[0]))}
                    />
                  </Question>
                )}

                {step === 4 && (
                  <Question
                    title="Você gostaria que no seu quintal tivesse uma piscina?"
                    subtitle="Só pra gente entender o seu apê dos sonhos."
                    onBack={goBack}
                  >
                    <ChipRow
                      options={["Sim", "Não"]}
                      selected={data.pool === null ? null : data.pool ? "Sim" : "Não"}
                      onPick={(v) => pickAndAdvance("pool", v === "Sim")}
                    />
                  </Question>
                )}

                {step === 5 && (
                  <Question title="O que pesa mais na sua escolha?" onBack={goBack}>
                    <ChipRow
                      options={PRIORITY_OPTIONS}
                      selected={data.priority}
                      onPick={(v) => pickAndAdvance("priority", v)}
                    />
                  </Question>
                )}

                {step === 6 && (
                  <Question
                    title="Show! Só mais um passo pra ver o seu resultado."
                    onBack={goBack}
                  >
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <input
                        autoFocus
                        value={data.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Nome completo"
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-ink-400 focus:border-white/60 focus:outline-none"
                      />
                      <input
                        type="email"
                        value={data.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="E-mail"
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-ink-400 focus:border-white/60 focus:outline-none"
                      />
                      <input
                        value={data.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="WhatsApp"
                        className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-ink-400 focus:border-white/60 focus:outline-none"
                      />
                      <label className="flex items-start gap-2 text-xs text-ink-400">
                        <input
                          type="checkbox"
                          checked={data.agree}
                          onChange={(e) => update("agree", e.target.checked)}
                          className="mt-0.5"
                        />
                        Li e concordo com a{" "}
                        <a
                          href="/politica-de-privacidade"
                          className="border-b border-white/30 font-medium text-white hover:border-white"
                        >
                          Política de Privacidade
                        </a>
                        .
                      </label>
                      <Button
                        variant="light"
                        size="lg"
                        className="w-full"
                        disabled={!canAdvance[6] || status === "loading"}
                      >
                        {status === "loading" ? (
                          <>
                            <Loader2 className="animate-spin" size={18} />
                            Calculando
                          </>
                        ) : (
                          "Ver meu resultado"
                        )}
                      </Button>
                    </form>
                  </Question>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}

function Question({
  title,
  subtitle,
  children,
  onBack,
  onNext,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
}) {
  return (
    <div>
      <h3 className="font-display text-xl leading-[1.25] text-white sm:text-2xl">
        {title}
      </h3>
      {subtitle && <p className="mt-1.5 text-sm text-ink-400">{subtitle}</p>}
      <div className="mt-6">{children}</div>
      {(onBack || onNext) && (
        <div className="mt-6 flex items-center justify-between">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-ink-400 hover:text-white"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
          ) : (
            <span />
          )}
          {onNext && (
            <Button type="button" onClick={onNext} variant="light" className="!w-auto">
              Continuar
              <ArrowRight size={16} />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function ChipRow({
  options,
  selected,
  onPick,
}: {
  options: string[];
  selected: string | null;
  onPick: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onPick(option)}
          className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
            selected === option
              ? "border-copper-400 bg-copper-500 text-white"
              : "border-white/15 text-white hover:border-white/40"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function SliderField({
  value,
  onChange,
  min,
  max,
  step,
  format,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format: (n: number) => string;
}) {
  return (
    <div>
      <p className="font-display text-3xl text-copper-400">{format(value)}</p>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-copper-500"
      />
    </div>
  );
}
