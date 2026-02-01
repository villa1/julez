import { useParams, Link } from 'react-router-dom';
import { useMandatoryPageBySlug } from '@/hooks/useMandatoryPages';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileX } from 'lucide-react';
import { useEffect, useMemo } from 'react';

const MandatoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: page, isLoading, error } = useMandatoryPageBySlug(slug || '');

  // Build breadcrumb items based on page type - must be before early returns
  const breadcrumbItems = useMemo(() => {
    if (!page) return [{ label: 'Halaman' }];
    
    const pageTypeLabels: Record<string, string> = {
      'about-us': 'Tentang Kami',
      'cookie-policy': 'Kebijakan Cookie',
      'return-policy': 'Kebijakan Pengembalian',
      'privacy-policy': 'Kebijakan Privasi',
      'terms-conditions': 'Syarat & Ketentuan',
      'shipping-policy': 'Kebijakan Pengiriman',
      'faq': 'FAQ',
      'contact': 'Kontak',
    };
    
    return [{ label: pageTypeLabels[page.page_type] || page.title }];
  }, [page]);

  // Update document title and meta tags
  useEffect(() => {
    if (page) {
      document.title = page.meta_title || page.title;
      
      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription && page.meta_description) {
        metaDescription.setAttribute('content', page.meta_description);
      }
    }
  }, [page]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
          <Skeleton className="h-10 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center space-y-4">
            <FileX className="w-16 h-16 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-serif font-semibold">Halaman Tidak Ditemukan</h1>
            <p className="text-muted-foreground">
              Halaman yang Anda cari tidak tersedia atau belum dipublikasikan.
            </p>
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali ke Beranda
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={page.meta_title || page.title}
        description={page.meta_description || `Baca informasi lengkap tentang ${page.title} di BMJ Plant Store.`}
        path={`/${page.slug}`}
        type="website"
      />
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary/5 to-background py-12 md:py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            {/* Breadcrumb Navigation */}
            <div className="mb-6">
              <Breadcrumbs 
                items={breadcrumbItems}
                enableSchemaOrg={true}
              />
            </div>
            
            <h1 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-3">
              {page.title}
            </h1>
            
            {page.subtitle && (
              <p className="text-lg text-muted-foreground">
                {page.subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Content Section */}
        <section className="py-8 md:py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            {page.content ? (
              <article 
                className="prose prose-lg prose-neutral dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>Konten halaman ini sedang dalam pengembangan.</p>
              </div>
            )}
          </div>
        </section>

        {/* Last Updated */}
        <section className="py-6 border-t">
          <div className="container mx-auto px-4 max-w-4xl">
            <p className="text-sm text-muted-foreground">
              Terakhir diperbarui: {new Date(page.updated_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
    </>
  );
};

export default MandatoryPage;
