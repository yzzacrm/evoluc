"use client";

import { WhatsappIcon } from "@/components/ui/SocialIcons";
import { useLeadForm } from "@/components/forms/LeadFormProvider";

// Pedido do cliente: esse botão (visual de WhatsApp) não abre mais o
// WhatsApp direto — agora abre o formulário interativo de contato.
export default function WhatsappButton() {
  const { openForm } = useLeadForm();

  return (
    <button
      type="button"
      onClick={() => openForm()}
      aria-label="Falar com a Evoluc"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105"
    >
      <WhatsappIcon width={28} height={28} />
    </button>
  );
}
