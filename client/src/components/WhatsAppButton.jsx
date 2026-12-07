import { MessageCircle } from 'lucide-react';

const WhatsAppButton = () => {
  const phone = '923001234567';
  return (
    <a
      href={`https://wa.me/${phone}?text=Hi Ghar Ka Zaiqa, I would like to ask about an order.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp support"
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-30 inline-flex items-center gap-2 bg-brand-basil text-white hover:bg-brand-basilInk px-3.5 py-2.5 rounded-xl shadow-md transition-[background-color,transform] duration-150 active:scale-98 text-xs font-medium"
    >
      <MessageCircle size={16} strokeWidth={1.5} />
      <span className="hidden sm:inline">WhatsApp help</span>
    </a>
  );
};

export default WhatsAppButton;
