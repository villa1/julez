import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DynamicHeroSection from "@/components/sections/DynamicHeroSection";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  Users,
  Award,
  MapPin,
  Truck,
  Package,
  Clock,
  Shield,
  CheckCircle2,
  Send,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Section anchor navigation items
const sectionAnchors = [
  { id: "about", label: "About Us", icon: Building2 },
  { id: "team", label: "Our Team", icon: Users },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "contact", label: "Contact", icon: MessageCircle },
];
import { z } from "zod";

// Images
import greenhouseHero from "@/assets/greenhouse-hero.jpg";
import budiPhoto from "@/assets/team/budi-santoso.jpg";
import sitiPhoto from "@/assets/team/siti-aminah.jpg";
import agusPhoto from "@/assets/team/agus-wijaya.jpg";

// Team data
const teamMembers = [
  {
    name: "Budi Santoso",
    role: "CEO & Founder",
    bio: "With over 20 years of experience in the nursery and landscape industry, Budi founded BMJ Plant Store with a vision to become Indonesia's leading landscape plant supplier. His expertise in business development and industry connections have helped grow the company from a small nursery to a national supplier.",
    photo: budiPhoto,
  },
  {
    name: "Siti Aminah",
    role: "Head of Operations",
    bio: "Siti brings 15 years of supply chain management expertise to BMJ. She oversees all logistics operations, ensuring plants are delivered in optimal condition across Indonesia. Her innovative packaging solutions have significantly reduced transit damage.",
    photo: sitiPhoto,
  },
  {
    name: "Agus Wijaya",
    role: "Lead Horticulturist",
    bio: "As our lead horticulturist, Agus manages plant cultivation and quality control at our Kediri nursery. With a degree in Agricultural Science and 12 years of hands-on experience, he ensures every plant meets our premium quality standards.",
    photo: agusPhoto,
  },
];

// Form validation schema
const rfqSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100, "Nama maksimal 100 karakter"),
  company: z.string().trim().max(100, "Nama perusahaan maksimal 100 karakter").optional(),
  email: z.string().trim().email("Format email tidak valid").max(255, "Email maksimal 255 karakter"),
  phone: z.string().trim().min(1, "Nomor telepon wajib diisi").max(20, "Nomor telepon maksimal 20 karakter"),
  projectType: z.string().min(1, "Pilih jenis proyek"),
  message: z.string().trim().min(1, "Pesan wajib diisi").max(1000, "Pesan maksimal 1000 karakter"),
});

type RFQFormData = z.infer<typeof rfqSchema>;

const companyStats = [
  { icon: Building2, value: "15+", label: "Tahun Pengalaman" },
  { icon: Users, value: "500+", label: "Klien Aktif" },
  { icon: Award, value: "50+", label: "Proyek Besar" },
  { icon: MapPin, value: "34", label: "Provinsi Terjangkau" },
];

const shippingInfo = [
  {
    icon: Truck,
    title: "Pengiriman Nasional",
    description: "Layanan pengiriman ke seluruh wilayah Indonesia dengan armada khusus tanaman.",
    items: ["Pulau Jawa: 1-3 hari", "Luar Jawa: 3-7 hari", "Daerah Terpencil: 7-14 hari"],
  },
  {
    icon: Package,
    title: "Standar Pengemasan",
    description: "Protokol packing premium untuk menjamin kesegaran tanaman selama transit.",
    items: ["Peti kayu untuk tanaman besar", "Wrapping anti-transpirasi", "Soil stabilizer media"],
  },
  {
    icon: Clock,
    title: "Waktu Proses",
    description: "Timeline pemrosesan pesanan dari konfirmasi hingga pengiriman.",
    items: ["Verifikasi: 1 hari kerja", "Persiapan: 2-3 hari kerja", "Aklimatisasi: 3-5 hari kerja"],
  },
  {
    icon: Shield,
    title: "Garansi Pengiriman",
    description: "Perlindungan penuh untuk setiap pengiriman dengan dokumentasi lengkap.",
    items: ["Foto kondisi sebelum kirim", "Live tracking pengiriman", "Klaim kerusakan 24 jam"],
  },
];

const projectTypes = [
  { value: "landscape", label: "Proyek Lanskap" },
  { value: "commercial", label: "Komersial / Perkantoran" },
  { value: "government", label: "Proyek Pemerintah" },
  { value: "residential", label: "Residensial / Perumahan" },
  { value: "retail", label: "Retail / Reseller" },
  { value: "other", label: "Lainnya" },
];

const Profile = () => {
  const { toast } = useToast();
  const location = useLocation();
  const [formData, setFormData] = useState<Partial<RFQFormData>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof RFQFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState("about");

  // Handle initial hash scroll
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, [location.hash]);

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = sectionAnchors.map(s => document.getElementById(s.id));
      const scrollPosition = window.scrollY + 150;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sectionAnchors[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const handleInputChange = (field: keyof RFQFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const validatedData = rfqSchema.parse(formData);
      
      // Build WhatsApp message
      const message = `*Request for Quotation*\n\nNama: ${validatedData.name}\nPerusahaan: ${validatedData.company || "-"}\nEmail: ${validatedData.email}\nTelepon: ${validatedData.phone}\nJenis Proyek: ${projectTypes.find(p => p.value === validatedData.projectType)?.label || validatedData.projectType}\n\nPesan:\n${validatedData.message}`;
      
      const whatsappUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank");

      toast({
        title: "Berhasil!",
        description: "Anda akan diarahkan ke WhatsApp untuk melanjutkan.",
      });

      // Reset form
      setFormData({});
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Partial<Record<keyof RFQFormData, string>> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof RFQFormData] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Profil Perusahaan - BMJ Plant Store"
        description="BMJ Plant Store adalah supplier tanaman hias dan lanskap terpercaya dengan 15+ tahun pengalaman. Melayani proyek properti, pemerintahan, dan komersial di seluruh Indonesia."
        path="/profil"
        type="website"
      />
      <div className="min-h-screen bg-background">
        <Header />

      <main className="main-content">
        {/* Breadcrumb Navigation */}
        <div className="container mx-auto px-4 mb-4">
          <Breadcrumbs 
            items={[{ label: "Profil Perusahaan" }]}
            enableSchemaOrg={true}
          />
        </div>

        {/* Dynamic Hero Section */}
        <DynamicHeroSection
          pageSlug="about"
          fallbackImage={greenhouseHero}
          defaultTitle="Company Profile\nBMJ Plant Store"
          defaultSubtitle="NATIONAL NURSERY AUTHORITY"
          defaultDescription="Mitra terpercaya dalam penyediaan tanaman lanskap berkualitas untuk proyek properti, pemerintahan, dan komersial di seluruh Indonesia."
        />

        {/* Section Anchor Navigation */}
        <nav className="sticky top-14 lg:top-16 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center gap-1 sm:gap-2 py-2 overflow-x-auto scrollbar-hide">
              {sectionAnchors.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <motion.button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{section.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Company Profile Section */}
        <section id="about" className="section-gap bg-background scroll-mt-28">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                PROFIL PERUSAHAAN
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Otoritas Suplier Tanaman Lanskap
              </h2>
              <p className="text-muted-foreground">
                Kami adalah penyedia tanaman hias dan lanskap terkemuka dengan fasilitas pembibitan mandiri di Kediri, Jawa Timur. Melayani kebutuhan proyek skala besar dengan standar kualitas tertinggi.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {companyStats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-card rounded-2xl p-6 border border-border text-center hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mx-auto mb-4">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <p className="font-serif text-3xl font-bold text-foreground mb-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section id="team" className="section-gap bg-accent/30 scroll-mt-28">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                OUR TEAM
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Meet The Nurserymen
              </h2>
              <p className="text-muted-foreground">
                Our dedicated team of professionals brings decades of combined experience in horticulture, logistics, and customer service to deliver excellence in every plant we supply.
              </p>
            </div>

            {/* Team Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {teamMembers.map((member, index) => (
                <motion.article
                  key={member.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all duration-300 group"
                >
                  {/* Photo */}
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img
                      src={member.photo}
                      alt={`${member.name} - ${member.role}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-6">
                    <h3 className="font-serif text-xl font-bold text-foreground mb-1">
                      {member.name}
                    </h3>
                    <p className="text-sm font-medium text-primary mb-3">
                      {member.role}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Shipping Information Section */}
        <section id="shipping" className="section-gap bg-muted/30 scroll-mt-28">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                INFORMASI PENGIRIMAN
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                Standar Logistik & Pengiriman
              </h2>
              <p className="text-muted-foreground">
                Sistem logistik terintegrasi untuk memastikan tanaman sampai dengan kondisi prima di seluruh Indonesia.
              </p>
            </div>

            {/* Shipping Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {shippingInfo.map((info, index) => (
                <div
                  key={index}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-4">
                    <info.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {info.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {info.description}
                  </p>
                  <ul className="space-y-2">
                    {info.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact / RFQ Form Section */}
        <section id="contact" className="section-gap bg-background scroll-mt-28">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
              {/* Contact Info */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  HUBUNGI KAMI
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Request for Quotation
                </h2>
                <p className="text-muted-foreground mb-8">
                  Siap membantu kebutuhan tanaman Anda. Isi formulir di samping atau hubungi kami langsung melalui kontak berikut.
                </p>

                {/* Contact Cards */}
                <div className="space-y-4">
                  <a
                    href="https://wa.me/6281234567890"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">WhatsApp</p>
                      <p className="text-sm text-muted-foreground">+62 812-3456-7890</p>
                    </div>
                  </a>

                  <a
                    href="tel:+6281234567890"
                    className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Phone className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Telepon</p>
                      <p className="text-sm text-muted-foreground">+62 812-3456-7890</p>
                    </div>
                  </a>

                  <a
                    href="mailto:info@bmjplant.com"
                    className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Mail className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Email</p>
                      <p className="text-sm text-muted-foreground">info@bmjplant.com</p>
                    </div>
                  </a>

                  <div className="flex items-start gap-4 p-4 bg-card rounded-xl border border-border">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Alamat</p>
                      <p className="text-sm text-muted-foreground">
                        Jl. Raya Nursery No. 123, Kediri, Jawa Timur 64100, Indonesia
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* RFQ Form */}
              <div className="bg-card rounded-2xl p-8 border border-border">
                <h3 className="font-serif text-xl font-bold text-foreground mb-6">
                  Formulir Permintaan Penawaran
                </h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nama Lengkap *</Label>
                      <Input
                        id="name"
                        placeholder="Nama Anda"
                        value={formData.name || ""}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        className={errors.name ? "border-destructive" : ""}
                      />
                      {errors.name && (
                        <p className="text-xs text-destructive">{errors.name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Nama Perusahaan</Label>
                      <Input
                        id="company"
                        placeholder="PT. / CV. / UD."
                        value={formData.company || ""}
                        onChange={(e) => handleInputChange("company", e.target.value)}
                        className={errors.company ? "border-destructive" : ""}
                      />
                      {errors.company && (
                        <p className="text-xs text-destructive">{errors.company}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="email@perusahaan.com"
                        value={formData.email || ""}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className={errors.email ? "border-destructive" : ""}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">{errors.email}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">No. Telepon / WA *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="08xx-xxxx-xxxx"
                        value={formData.phone || ""}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        className={errors.phone ? "border-destructive" : ""}
                      />
                      {errors.phone && (
                        <p className="text-xs text-destructive">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="projectType">Jenis Proyek *</Label>
                    <Select
                      value={formData.projectType || ""}
                      onValueChange={(value) => handleInputChange("projectType", value)}
                    >
                      <SelectTrigger className={errors.projectType ? "border-destructive" : ""}>
                        <SelectValue placeholder="Pilih jenis proyek" />
                      </SelectTrigger>
                      <SelectContent>
                        {projectTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.projectType && (
                      <p className="text-xs text-destructive">{errors.projectType}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Detail Kebutuhan *</Label>
                    <Textarea
                      id="message"
                      placeholder="Jelaskan kebutuhan tanaman Anda: jenis, jumlah, lokasi proyek, timeline, dll."
                      rows={4}
                      value={formData.message || ""}
                      onChange={(e) => handleInputChange("message", e.target.value)}
                      className={errors.message ? "border-destructive" : ""}
                    />
                    {errors.message && (
                      <p className="text-xs text-destructive">{errors.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
                    {isSubmitting ? "Mengirim..." : "Kirim Permintaan"}
                    <Send className="w-4 h-4" />
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    Dengan mengirim formulir ini, Anda akan diarahkan ke WhatsApp untuk konfirmasi lebih lanjut.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
    </>
  );
};

export default Profile;
