import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useIsMobilePhone } from "@/hooks/use-mobile-phone";

const WhatsAppButton = () => {
  const isMobilePhone = useIsMobilePhone();
  const phoneNumber = "6281234567890";
  const message = "Halo, saya tertarik dengan produk tanaman Anda. Mohon informasi lebih lanjut.";
  
  const handleClick = () => {
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  // Hide on mobile phones since WhatsApp is integrated in bottom nav
  if (isMobilePhone) return null;

  return (
    <motion.button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center group"
      aria-label="Chat via WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.5 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <MessageCircle className="w-7 h-7" />
      
      {/* Tooltip */}
      <span className="absolute right-full mr-3 px-3 py-2 bg-foreground text-background text-sm font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        Chat via WhatsApp
      </span>
      
      {/* Pulse ring animation */}
      <motion.span
        className="absolute inset-0 rounded-full bg-[#25D366]"
        initial={{ scale: 1, opacity: 0.5 }}
        animate={{ 
          scale: [1, 1.5, 1.8],
          opacity: [0.5, 0.25, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeOut"
        }}
      />
      <motion.span
        className="absolute inset-0 rounded-full bg-[#25D366]"
        initial={{ scale: 1, opacity: 0.4 }}
        animate={{ 
          scale: [1, 1.3, 1.5],
          opacity: [0.4, 0.2, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeOut",
          delay: 0.5
        }}
      />
    </motion.button>
  );
};

export default WhatsAppButton;
