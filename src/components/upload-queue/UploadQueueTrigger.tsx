import { useUploadQueue } from '@/contexts/UploadQueueContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadQueueTriggerProps {
  className?: string;
  variant?: 'default' | 'minimal';
}

const UploadQueueTrigger = ({ className, variant = 'default' }: UploadQueueTriggerProps) => {
  const { state, togglePanel, getStatistics } = useUploadQueue();
  const stats = getStatistics();

  if (stats.totalItems === 0 && !state.panelOpen) return null;

  const hasErrors = stats.errorItems > 0;
  const isProcessing = stats.processingItems > 0 || stats.queuedItems > 0;
  const allCompleted = stats.totalItems > 0 && stats.completedItems === stats.totalItems;

  if (variant === 'minimal') {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePanel}
        className={cn("relative", className)}
      >
        {isProcessing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : hasErrors ? (
          <AlertCircle className="w-5 h-5 text-red-500" />
        ) : allCompleted ? (
          <CheckCircle2 className="w-5 h-5 text-green-500" />
        ) : (
          <Upload className="w-5 h-5" />
        )}
        {stats.totalItems > 0 && (
          <Badge 
            variant="secondary" 
            className={cn(
              "absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px]",
              hasErrors && "bg-red-500 text-white",
              allCompleted && !hasErrors && "bg-green-500 text-white",
            )}
          >
            {stats.totalItems - stats.completedItems}
          </Badge>
        )}
      </Button>
    );
  }

  return (
    <Button
      variant={hasErrors ? "destructive" : isProcessing ? "default" : "outline"}
      size="sm"
      onClick={togglePanel}
      className={cn("gap-2", className)}
    >
      {isProcessing ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : hasErrors ? (
        <AlertCircle className="w-4 h-4" />
      ) : allCompleted ? (
        <CheckCircle2 className="w-4 h-4" />
      ) : (
        <Upload className="w-4 h-4" />
      )}
      <span>
        {stats.completedItems}/{stats.totalItems}
      </span>
      {isProcessing && (
        <span className="text-xs opacity-75">
          ({Math.round((stats.completedItems / stats.totalItems) * 100)}%)
        </span>
      )}
    </Button>
  );
};

export default UploadQueueTrigger;
