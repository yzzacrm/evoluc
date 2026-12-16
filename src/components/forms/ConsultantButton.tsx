"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useLeadForm } from "@/components/forms/LeadFormProvider";

// Wrapper client-side do botão "Falar com um consultor" para poder ser
// usado dentro de páginas que são Server Component (como a de
// empreendimento): abre o formulário de contato em vez de ir para o
// WhatsApp, já com o nome do empreendimento preenchido.
export default function ConsultantButton({
  empreendimento,
  children,
  variant,
  size,
  className,
}: {
  empreendimento: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "light" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { openForm } = useLeadForm();
  return (
    <Button
      type="button"
      onClick={() => openForm({ empreendimento })}
      variant={variant}
      size={size}
      className={className}
    >
      {children}
    </Button>
  );
}
