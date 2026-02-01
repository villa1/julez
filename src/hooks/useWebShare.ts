import { useCallback } from 'react';
import { toast } from 'sonner';

export interface ShareData {
  title?: string;
  text?: string;
  url?: string;
}

interface UseWebShareReturn {
  /** Whether the Web Share API is natively supported */
  isSupported: boolean;
  /** Share content using native API or fallback to clipboard */
  share: (data: ShareData) => Promise<boolean>;
  /** Copy URL to clipboard as fallback */
  copyToClipboard: (url: string) => Promise<boolean>;
}

/**
 * Hook for native Web Share API with graceful fallback
 * 
 * Supports sharing to:
 * - Instagram, Twitter, WhatsApp, Telegram (via native share sheet)
 * - Clipboard fallback for unsupported browsers
 */
export function useWebShare(): UseWebShareReturn {
  const isSupported = typeof navigator !== 'undefined' && !!navigator.share;

  const copyToClipboard = useCallback(async (url: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        toast.success('Link disalin ke clipboard', {
          description: 'Tempel di aplikasi favorit Anda untuk berbagi',
        });
        return true;
      }
      
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        toast.success('Link disalin ke clipboard', {
          description: 'Tempel di aplikasi favorit Anda untuk berbagi',
        });
        return true;
      }
      
      throw new Error('Copy failed');
    } catch (error) {
      toast.error('Gagal menyalin link', {
        description: 'Silakan salin URL secara manual',
      });
      return false;
    }
  }, []);

  const share = useCallback(async (data: ShareData): Promise<boolean> => {
    const shareUrl = data.url || window.location.href;
    const shareTitle = data.title || document.title;
    const shareText = data.text || '';

    // Try native Web Share API first
    if (isSupported) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return true;
      } catch (error) {
        // User cancelled or share failed
        if (error instanceof Error && error.name === 'AbortError') {
          // User cancelled - silent fail
          return false;
        }
        
        // If share failed for other reasons, fall back to clipboard
        console.warn('Web Share failed, falling back to clipboard:', error);
      }
    }

    // Fallback: copy to clipboard
    return copyToClipboard(shareUrl);
  }, [isSupported, copyToClipboard]);

  return {
    isSupported,
    share,
    copyToClipboard,
  };
}

export default useWebShare;
