import { Leaf, MapPin, Phone, Mail, Clock, Instagram, Facebook, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { usePublishedMandatoryPages } from "@/hooks/useMandatoryPages";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { data: mandatoryPages } = usePublishedMandatoryPages();

  const quickLinks = [
    { label: "Beranda", href: "/" },
    { label: "Galeri", href: "/gallery" },
    { label: "Profile", href: "/profile" },
  ];

  const socialLinks = [
    { icon: Instagram, href: "https://instagram.com/bmjplantstore", label: "Instagram" },
    { icon: Facebook, href: "https://facebook.com/bmjplantstore", label: "Facebook" },
    { icon: MessageCircle, href: "https://wa.me/6281234567890", label: "WhatsApp" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  } as const;

  return (
    <footer className="bg-foreground text-primary-foreground pb-16 md:pb-0">
      <div className="container mx-auto px-4 py-10">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-12 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Brand & Social */}
          <motion.div className="md:col-span-3" variants={itemVariants}>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-forest-light rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-forest" />
              </div>
              <span className="font-serif font-semibold text-lg">
                BMJ Plant Store
              </span>
            </Link>
            <p className="text-primary-foreground/60 text-sm mb-4">
              National Nursery Authority - Mitra andal penyedia tanaman lanskap berkualitas.
            </p>
            
            {/* Social Media */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-forest hover:text-white transition-colors"
                  aria-label={social.label}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <social.icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* NAP & Hours */}
          <motion.div className="md:col-span-3" variants={itemVariants}>
            <h4 className="font-semibold mb-3 text-sm">Kontak & Jam Operasional</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-forest mt-0.5 shrink-0" />
                <span className="text-primary-foreground/70">
                  Jl. Raya Nursery No. 123, Jakarta Selatan 12345
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-forest shrink-0" />
                <a 
                  href="tel:+6281234567890" 
                  className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                >
                  +62 812-3456-7890
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-forest shrink-0" />
                <a 
                  href="mailto:info@bmjplantstore.com" 
                  className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                >
                  info@bmjplantstore.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-forest shrink-0" />
                <span className="text-primary-foreground/70">
                  Sen - Sab: 08:00 - 17:00
                </span>
              </div>
            </div>
          </motion.div>

          {/* Quick Links & Legal */}
          <motion.div className="md:col-span-2" variants={itemVariants}>
            <h4 className="font-semibold mb-3 text-sm">Menu</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Legal/Policy Links */}
            {mandatoryPages && mandatoryPages.length > 0 && (
              <>
                <h4 className="font-semibold mb-3 text-sm mt-6">Informasi</h4>
                <ul className="space-y-2">
                  {mandatoryPages.slice(0, 4).map((page) => (
                    <li key={page.id}>
                      <Link
                        to={`/page/${page.slug}`}
                        className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors"
                      >
                        {page.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>

          {/* Map Block */}
          <motion.div className="md:col-span-4" variants={itemVariants}>
            <h4 className="font-semibold mb-3 text-sm">Lokasi Kami</h4>
            <motion.div 
              className="w-full h-36 rounded-lg overflow-hidden bg-muted/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.2904047078445!2d106.82712307476975!3d-6.2251551938047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3e4a0000001%3A0x1234567890abcdef!2sJakarta%20Selatan!5e0!3m2!1sen!2sid!4v1699999999999!5m2!1sen!2sid"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Lokasi BMJ Plant Store"
                className="grayscale hover:grayscale-0 transition-all duration-500"
              />
            </motion.div>
            <a 
              href="https://maps.google.com/?q=Jakarta+Selatan" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-forest hover:text-forest-light transition-colors mt-2 inline-block"
            >
              Lihat di Google Maps →
            </a>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Bar */}
      <motion.div 
        className="border-t border-primary-foreground/10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-primary-foreground/50">
            <p>© {currentYear} BMJ Plant Store. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {mandatoryPages?.slice(0, 3).map((page) => (
                <Link
                  key={page.id}
                  to={`/page/${page.slug}`}
                  className="hover:text-primary-foreground transition-colors"
                >
                  {page.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};

export default Footer;