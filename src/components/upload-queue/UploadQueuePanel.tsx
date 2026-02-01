import React, { useState, forwardRef, memo } from 'react';
import { useUploadQueue } from '@/contexts/UploadQueueContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Collapsible,
  CollapsibleContent,
} from '@/components/ui/collapsible';
import {
  X,
  Minimize2,
  Maximize2,
  Play,
  Pause,
  Trash2,
  Settings,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  Image,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import UploadQueueItem from './UploadQueueItem';

const UploadQueuePanel = memo(forwardRef<HTMLDivElement>((_, ref) => {
  const {
    state,
    pauseQueue,
    resumeQueue,
    removeCompleted,
    clearAll,
    updateSettings,
    closePanel,
    minimizePanel,
    maximizePanel,
    getStatistics,
    getQueuedItems,
  } = useUploadQueue();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const items = getQueuedItems();
  const stats = getStatistics();

  if (!state.panelOpen) return null;

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const overallProgress = stats.totalItems > 0 
    ? Math.round((stats.completedItems / stats.totalItems) * 100) 
    : 0;

  // Minimized view
  if (state.panelMinimized) {
    return (
      <div 
        ref={ref}
        className="fixed bottom-4 right-4 z-50 bg-background border rounded-lg shadow-lg p-3 flex items-center gap-3 animate-in slide-in-from-bottom-2"
      >
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">
            {stats.completedItems}/{stats.totalItems}
          </span>
        </div>
        <Progress value={overallProgress} className="w-24 h-2" />
        <div className="flex items-center gap-1">
          {state.isProcessing && (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          )}
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={maximizePanel}>
            <Maximize2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closePanel}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={ref}
      className="fixed right-4 bottom-4 top-20 w-96 z-50 bg-background border rounded-lg shadow-xl flex flex-col animate-in slide-in-from-right-2"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/30 rounded-t-lg">
        <div className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary" />
          <span className="font-semibold">Antrian Upload</span>
          {stats.totalItems > 0 && (
            <Badge variant="secondary" className="text-xs">
              {stats.completedItems}/{stats.totalItems}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSettingsOpen(!settingsOpen)}>
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={minimizePanel}>
            <Minimize2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closePanel}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Overall Progress */}
      {stats.totalItems > 0 && (
        <div className="p-3 border-b space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress Keseluruhan</span>
            <span className="font-medium">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatBytes(stats.uploadedBytes)} / {formatBytes(stats.totalBytes)}</span>
            <div className="flex items-center gap-3">
              {stats.processingItems > 0 && (
                <span className="flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {stats.processingItems} proses
                </span>
              )}
              {stats.queuedItems > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {stats.queuedItems} antri
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Queue Controls */}
      <div className="p-2 border-b flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-1">
          {state.isPaused ? (
            <Button variant="default" size="sm" onClick={resumeQueue} className="h-8">
              <Play className="w-4 h-4 mr-1" />
              Lanjut
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={pauseQueue} className="h-8">
              <Pause className="w-4 h-4 mr-1" />
              Jeda
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1">
          {stats.completedItems > 0 && (
            <Button variant="ghost" size="sm" onClick={removeCompleted} className="h-8 text-xs">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Hapus Selesai
            </Button>
          )}
          {stats.totalItems > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAll} className="h-8 text-xs text-destructive hover:text-destructive">
              <Trash2 className="w-3 h-3 mr-1" />
              Hapus Semua
            </Button>
          )}
        </div>
      </div>

      {/* Settings Collapsible */}
      <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
        <CollapsibleContent className="border-b">
          <div className="p-3 space-y-4 bg-muted/10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Upload Paralel</Label>
                <span className="text-sm font-medium">{state.settings.maxParallelUploads}</span>
              </div>
              <Slider
                value={[state.settings.maxParallelUploads]}
                min={1}
                max={6}
                step={1}
                onValueChange={([value]) => updateSettings({ maxParallelUploads: value })}
              />
              <p className="text-xs text-muted-foreground">
                Jumlah upload yang berjalan bersamaan
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Auto Retry</Label>
                <Switch
                  checked={state.settings.autoRetryEnabled}
                  onCheckedChange={(checked) => updateSettings({ autoRetryEnabled: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Notifikasi Push</Label>
                <Switch
                  checked={state.settings.enablePushNotifications}
                  onCheckedChange={(checked) => updateSettings({ enablePushNotifications: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Watermark</Label>
                <Switch
                  checked={state.settings.applyWatermark}
                  onCheckedChange={(checked) => updateSettings({ applyWatermark: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Kompresi Adaptif</Label>
                <Switch
                  checked={state.settings.adaptiveCompression}
                  onCheckedChange={(checked) => updateSettings({ adaptiveCompression: checked })}
                />
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Queue Items */}
      <ScrollArea className="flex-1">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-muted-foreground">
            <Image className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">Antrian kosong</p>
            <p className="text-xs">Tambahkan gambar untuk memulai upload</p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {items.map(item => (
              <UploadQueueItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Status Summary */}
      {stats.totalItems > 0 && (
        <div className="p-2 border-t flex items-center justify-around text-xs bg-muted/20">
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle2 className="w-3 h-3" />
            <span>{stats.completedItems} selesai</span>
          </div>
          {stats.errorItems > 0 && (
            <div className="flex items-center gap-1 text-red-500">
              <AlertCircle className="w-3 h-3" />
              <span>{stats.errorItems} error</span>
            </div>
          )}
          {stats.pausedItems > 0 && (
            <div className="flex items-center gap-1 text-amber-500">
              <Pause className="w-3 h-3" />
              <span>{stats.pausedItems} dijeda</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}));

UploadQueuePanel.displayName = 'UploadQueuePanel';

export default UploadQueuePanel;
