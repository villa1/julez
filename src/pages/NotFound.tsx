import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, Home, Search, ArrowRight, BookOpen, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

/**
 * NotFound (404) Page
 * 
 * SEO-optimized error page with:
 * - Proper meta tags for search engines
 * - Clear messaging and brand consistency
 * - Multiple navigation options
 * - Accessible design
 */
const NotFound = () => {
  const location = useLocation();

  // Log 404 error for debugging
  console.error("404 Error: User attempted to access non-existent route:", location.pathname);

  const quickLinks = [
    { label: "Beranda", href: "/", icon: Home, description: "Kembali ke halaman utama" },
    { label: "Produk", href: "/produk", icon: Leaf, description: "Jelajahi koleksi tanaman" },
    { label: "Knowledge", href: "/knowledge", icon: BookOpen, description: "Tips & panduan tanaman" },
  ];

  return (
    <>
      <SEOHead
        title="Halaman Tidak Ditemukan"
        description="Halaman yang Anda cari tidak ditemukan. Kembali ke beranda BMJ Plant Store untuk menjelajahi koleksi tanaman premium kami."
        path={location.pathname}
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
              className="mx-auto mb-6 w-24 h-24 md:w-32 md:h-32 bg-accent rounded-full flex items-center justify-center relative"
            >
              <Leaf className="w-12 h-12 md:w-16 md:h-16 text-primary" />
              {/* Floating particles */}
              <motion.div
                animate={{ y: [-5, 5, -5], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute -top-2 -right-2 w-4 h-4 bg-primary/20 rounded-full"
              />
              <motion.div
                animate={{ y: [5, -5, 5], opacity: [0.3, 0.7, 0.3] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut", delay: 0.5 }}
                className="absolute -bottom-1 -left-3 w-3 h-3 bg-primary/30 rounded-full"
              />
            </motion.div>

            {/* Error Code */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4"
            >
              <span className="text-7xl md:text-9xl font-serif font-bold text-primary/20">
                404
              </span>
            </motion.div>

            {/* Main Message */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3"
            >
              Halaman Tidak Ditemukan
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground text-base md:text-lg mb-8 max-w-md mx-auto"
            >
              Sepertinya tanaman yang Anda cari telah berpindah ke greenhouse lain. 
              Mari kita bantu Anda menemukan jalan kembali.
            </motion.p>

            {/* Search Box */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="max-w-md mx-auto mb-10"
            >
              <form 
                action="/produk" 
                method="get"
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    name="search"
                    placeholder="Cari tanaman yang Anda inginkan..."
                    className="pl-11 h-12 bg-card border-border"
                  />
                </div>
                <Button type="submit" className="h-12 px-6">
                  Cari
                </Button>
              </form>
            </motion.div>

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-10"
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

            {/* Help Text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="text-sm text-muted-foreground"
            >
              <p className="mb-2">Butuh bantuan? Hubungi kami</p>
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

export default NotFound;
