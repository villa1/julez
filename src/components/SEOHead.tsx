import { useEffect } from 'react';

export interface SEOHeadProps {
  title: string;
  description: string;
  /** Page URL path (e.g., "/produk" or "/portfolio") */
  path?: string;
  /** Image URL for social sharing */
  image?: string;
  /** Page type for Open Graph */
  type?: 'website' | 'article' | 'product';
  /** Article-specific metadata */
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
  };
  /** Product-specific metadata */
  product?: {
    price?: number;
    currency?: string;
    availability?: 'in stock' | 'out of stock' | 'preorder';
  };
  /** Disable indexing for this page */
  noIndex?: boolean;
}

/**
 * SEO Head Component - Manages document title and meta tags
 * 
 * Features:
 * - Open Graph tags for Facebook, LinkedIn, etc.
 * - Twitter Card tags for Twitter/X
 * - Standard SEO meta tags
 * - Article and Product specific metadata
 * - Dynamic updates on route changes
 */
const SEOHead = ({
  title,
  description,
  path = '',
  image,
  type = 'website',
  article,
  product,
  noIndex = false,
}: SEOHeadProps) => {
  const siteName = 'BMJ Plant Store';
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://bmjplantstore.com';
  const fullUrl = `${baseUrl}${path}`;
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  
  // Default OG image if none provided
  const ogImage = image || `${baseUrl}/og-image.jpg`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Helper to update or create meta tags
    const setMetaTag = (property: string, content: string, isName = false) => {
      const attribute = isName ? 'name' : 'property';
      let element = document.querySelector(`meta[${attribute}="${property}"]`);
      
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, property);
        document.head.appendChild(element);
      }
      
      element.setAttribute('content', content);
    };

    // Standard SEO meta tags
    setMetaTag('description', description, true);
    if (noIndex) {
      setMetaTag('robots', 'noindex, nofollow', true);
    } else {
      setMetaTag('robots', 'index, follow', true);
    }

    // Open Graph tags
    setMetaTag('og:title', fullTitle);
    setMetaTag('og:description', description);
    setMetaTag('og:url', fullUrl);
    setMetaTag('og:type', type);
    setMetaTag('og:site_name', siteName);
    setMetaTag('og:image', ogImage);
    setMetaTag('og:image:alt', title);
    setMetaTag('og:locale', 'id_ID');

    // Twitter Card tags
    setMetaTag('twitter:card', 'summary_large_image', true);
    setMetaTag('twitter:title', fullTitle, true);
    setMetaTag('twitter:description', description, true);
    setMetaTag('twitter:image', ogImage, true);

    // Article-specific tags
    if (type === 'article' && article) {
      if (article.publishedTime) {
        setMetaTag('article:published_time', article.publishedTime);
      }
      if (article.modifiedTime) {
        setMetaTag('article:modified_time', article.modifiedTime);
      }
      if (article.author) {
        setMetaTag('article:author', article.author);
      }
      if (article.section) {
        setMetaTag('article:section', article.section);
      }
    }

    // Product-specific tags
    if (type === 'product' && product) {
      if (product.price) {
        setMetaTag('product:price:amount', product.price.toString());
        setMetaTag('product:price:currency', product.currency || 'IDR');
      }
      if (product.availability) {
        setMetaTag('product:availability', product.availability);
      }
    }

    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', fullUrl);

    // Cleanup function to reset title on unmount (optional)
    return () => {
      // Keep meta tags as they'll be updated by the next page
    };
  }, [fullTitle, description, fullUrl, type, ogImage, noIndex, article, product]);

  return null; // This component doesn't render anything
};

export default SEOHead;
