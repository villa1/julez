import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle, Home, RefreshCw, ArrowRight, Phone, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

/**
 * ServerError (500) Page
 * 
 * SEO-optimized error page with:
 * - Proper meta tags for search engines
 * - Clear messaging and brand consistency
 * - Retry and navigation options
 * - Accessible design
 */
const ServerError = () => {
  // Log 500 error for debugging
  console.error("500 Error: Server error encountered");

  const handleRefresh = () => {
    window.location.reload();
  };

  const quickLinks = [
    { label: "Beranda", href: "/", icon: Home, description: "Kembali ke halaman utama" },
    { label: "Produk", href: "/produk", icon: Leaf, description: "Jelajahi koleksi tanaman" },
  ];

  return (
    <>
      <SEOHead
        title="Terjadi Kesalahan Server"
        description="Terjadi kesalahan pada server kami. Tim teknis sedang bekerja untuk memperbaikinya. Silakan coba lagi dalam beberapa saat."
        path="/500"
        noIndex={true}
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        
        <main className="flex-1 flex items-center justify-center px-4 py-20 md:py-24">
        <div className="container max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            {/* Decorative Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
              className="mx-auto mb-6 w-24 h-24 md:w-32 md:h-32 bg-destructive/10 rounded-full flex items-center justify-center relative"
            >
              <AlertTriangle className="w-12 h-12 md:w-16 md:h-16 text-destructive" />
              {/* Pulsing effect */}
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute inset-0 bg-destructive/10 rounded-full"
              />
            </motion.div>

            {/* Error Code */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4"
            >
              <span className="text-7xl md:text-9xl font-serif font-bold text-destructive/20">
                500
              </span>
            </motion.div>

            {/* Main Message */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3"
            >
              Terjadi Kesalahan Server
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground text-base md:text-lg mb-8 max-w-md mx-auto"
            >
              Sepertinya greenhouse kami sedang dalam perbaikan. 
              Tim teknis sedang bekerja keras untuk memulihkan layanan.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10"
            >
              <Button 
                onClick={handleRefresh}
                className="gap-2 h-12 px-6"
              >
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </Button>
              <Button 
                variant="outline"
                asChild
                className="gap-2 h-12 px-6"
              >
                <Link to="/">
                  <Home className="w-4 h-4" />
                  Kembali ke Beranda
                </Link>
              </Button>
            </motion.div>

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-10"
            >
              {quickLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ y: -4 }}
                >
                  <Link
                    to={link.href}
                    className="group block p-5 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <link.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1 flex items-center gap-1">
                      {link.label}
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {link.description}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </motion.div>

            {/* Status Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="bg-muted/50 rounded-xl p-4 max-w-md mx-auto mb-6"
            >
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Status:</span> Tim kami telah diberitahu dan sedang menangani masalah ini.
              </p>
            </motion.div>

            {/* Help Text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="text-sm text-muted-foreground"
            >
              <p className="mb-2">Masalah berlanjut? Hubungi kami</p>
              <a 
                href="tel:+6281234567890" 
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                <Phone className="w-4 h-4" />
                +62 812-3456-7890
              </a>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
    </>
  );
};

export default ServerError;
