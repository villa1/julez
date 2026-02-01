import { forwardRef } from 'react';
import { Share2 } from 'lucide-react';
import { Button, ButtonProps } from '@/components/ui/button';
import { useWebShare, ShareData } from '@/hooks/useWebShare';
import { cn } from '@/lib/utils';

interface ShareButtonProps extends Omit<ButtonProps, 'onClick'> {
  /** Custom share data */
  shareData?: ShareData;
  /** Show text label */
  showLabel?: boolean;
  /** Custom label text */
  label?: string;
  /** Icon size */
  iconSize?: number;
}

/**
 * Reusable share button with native Web Share API support
 * Falls back to clipboard copy on unsupported browsers
 */
const ShareButton = forwardRef<HTMLButtonElement, ShareButtonProps>(
  (
    {
      shareData,
      showLabel = false,
      label = 'Bagikan',
      iconSize = 18,
      className,
      variant = 'outline',
      size = 'icon',
      ...props
    },
    ref
  ) => {
    const { share } = useWebShare();

    const handleShare = async () => {
      await share({
        title: shareData?.title || document.title,
        text: shareData?.text || '',
        url: shareData?.url || window.location.href,
      });
    };

    return (
      <Button
        ref={ref}
        variant={variant}
        size={showLabel ? 'default' : size}
        onClick={handleShare}
        className={cn('gap-2', className)}
        aria-label={label}
        {...props}
      >
        <Share2 style={{ width: iconSize, height: iconSize }} />
        {showLabel && <span>{label}</span>}
      </Button>
    );
  }
);

ShareButton.displayName = 'ShareButton';

export default ShareButton;
