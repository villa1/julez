import React, { forwardRef, memo } from 'react';
import { useUploadQueue } from '@/contexts/UploadQueueContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Play,
  Pause,
  X,
  RefreshCw,
  MoreVertical,
  ArrowUp,
  ArrowDown,
  Minus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  PRIORITY_LABELS, 
  type QueuedUploadItem,
} from '@/types/uploadQueue';

interface UploadQueueItemProps {
  item: QueuedUploadItem;
}

const UploadQueueItem = memo(forwardRef<HTMLDivElement, UploadQueueItemProps>(({ item }, ref) => {
  const {
    pauseItem,
    resumeItem,
    cancelItem,
    retryItem,
    removeItem,
    setItemPriority,
  } = useUploadQueue();

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const getStatusIcon = () => {
    switch (item.status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
      case 'uploading':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />;
      case 'paused':
        return <Pause className="w-4 h-4 text-amber-500" />;
      case 'cancelled':
        return <X className="w-4 h-4 text-muted-foreground" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (item.status) {
      case 'completed': return 'Selesai';
      case 'error': return item.error || 'Error';
      case 'processing': return 'Memproses...';
      case 'uploading': return 'Mengupload...';
      case 'paused': return 'Dijeda';
      case 'cancelled': return 'Dibatalkan';
      default: return 'Menunggu';
    }
  };

  const canPause = item.status === 'queued';
  const canResume = item.status === 'paused';
  const canRetry = item.status === 'error';
  const canCancel = item.status === 'queued' || item.status === 'paused';
  const canChangePriority = item.status === 'queued';
  const isActive = item.status === 'processing' || item.status === 'uploading';

  return (
    <div 
      ref={ref}
      className={cn(
        "rounded-lg border p-2 bg-background transition-colors",
        isActive && "border-primary/50 bg-primary/5",
        item.status === 'completed' && "border-green-500/30 bg-green-50/50 dark:bg-green-950/20",
        item.status === 'error' && "border-red-500/30 bg-red-50/50 dark:bg-red-950/20",
      )}
    >
      <div className="flex items-start gap-2">
        {/* Preview */}
        <div className="w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
          {item.previewUrl ? (
            <img 
              src={item.previewUrl} 
              alt={item.fileName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium truncate">{item.fileName}</p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0">
                  <MoreVertical className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {canPause && (
                  <DropdownMenuItem onClick={() => pauseItem(item.id)}>
                    <Pause className="w-4 h-4 mr-2" />
                    Jeda
                  </DropdownMenuItem>
                )}
                {canResume && (
                  <DropdownMenuItem onClick={() => resumeItem(item.id)}>
                    <Play className="w-4 h-4 mr-2" />
                    Lanjutkan
                  </DropdownMenuItem>
                )}
                {canRetry && (
                  <DropdownMenuItem onClick={() => retryItem(item.id)}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Coba Lagi
                  </DropdownMenuItem>
                )}
                {canChangePriority && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => setItemPriority(item.id, 'high')}
                      disabled={item.priority === 'high'}
                    >
                      <ArrowUp className="w-4 h-4 mr-2 text-red-500" />
                      Prioritas Tinggi
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setItemPriority(item.id, 'normal')}
                      disabled={item.priority === 'normal'}
                    >
                      <Minus className="w-4 h-4 mr-2 text-blue-500" />
                      Prioritas Normal
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setItemPriority(item.id, 'low')}
                      disabled={item.priority === 'low'}
                    >
                      <ArrowDown className="w-4 h-4 mr-2 text-gray-500" />
                      Prioritas Rendah
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                {canCancel && (
                  <DropdownMenuItem onClick={() => cancelItem(item.id)} className="text-amber-600">
                    <X className="w-4 h-4 mr-2" />
                    Batalkan
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => removeItem(item.id)} className="text-destructive">
                  <X className="w-4 h-4 mr-2" />
                  Hapus
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">{formatBytes(item.fileSize)}</span>
            <Badge 
              variant="outline" 
              className={cn(
                "text-[10px] h-4 px-1",
                item.priority === 'high' && "border-red-500 text-red-500",
                item.priority === 'low' && "border-gray-400 text-gray-500",
              )}
            >
              {PRIORITY_LABELS[item.priority]}
            </Badge>
            {item.targetName && (
              <span className="text-xs text-muted-foreground truncate">
                → {item.targetName}
              </span>
            )}
          </div>

          {/* Progress or Status */}
          {(isActive || item.status === 'queued') && (
            <div className="mt-2">
              <Progress value={item.progress} className="h-1.5" />
            </div>
          )}

          <div className="flex items-center gap-1 mt-1.5 text-xs">
            {getStatusIcon()}
            <span className={cn(
              "text-muted-foreground",
              item.status === 'error' && "text-red-500",
              item.status === 'completed' && "text-green-600",
            )}>
              {getStatusText()}
            </span>
            {item.retryCount > 0 && item.status !== 'completed' && (
              <span className="text-amber-500 ml-1">
                (retry {item.retryCount}/{item.maxRetries})
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}));

UploadQueueItem.displayName = 'UploadQueueItem';

export default UploadQueueItem;
