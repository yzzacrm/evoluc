"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import ContactForm from "@/components/forms/ContactForm";

// Pedido do cliente: o botão "Falar com um consultor" (nas páginas de
// empreendimento e no simulador) e o botão flutuante do WhatsApp não devem
// mais abrir o WhatsApp — os dois abrem esse formulário interativo, igual
// ao da página Fale Conosco, numa janela flutuante por cima da página.

type OpenOptions = { empreendimento?: string };

const LeadFormContext = createContext<{ openForm: (opts?: OpenOptions) => void } | null>(
  null
);

export function useLeadForm() {
  const ctx = useContext(LeadFormContext);
  if (!ctx) {
    throw new Error("useLeadForm precisa estar dentro de <LeadFormProvider>");
  }
  return ctx;
}

export default function LeadFormProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [empreendimento, setEmpreendimento] = useState<string | undefined>(undefined);

  function openForm(opts?: OpenOptions) {
    setEmpreendimento(opts?.empreendimento);
    setOpen(true);
  }

  function close() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <LeadFormContext.Provider value={{ openForm }}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/80 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={close}
          >
            <motion.div
              className="relative w-full max-w-lg"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={close}
                aria-label="Fechar formulário"
                className="absolute -top-12 right-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-ink-950/80 text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-ink-950 sm:-right-12 sm:top-0"
              >
                <X size={18} />
              </button>
              <div className="max-h-[85vh] overflow-y-auto rounded-2xl scrollbar-hide">
                <ContactForm defaultEmpreendimento={empreendimento} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LeadFormContext.Provider>
  );
}
