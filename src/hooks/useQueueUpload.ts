import { useCallback, useRef } from 'react';
import { useUploadQueue } from '@/contexts/UploadQueueContext';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { toast } from 'sonner';
import type { UploadPriority } from '@/types/uploadQueue';

interface UseQueueUploadOptions {
  targetType: 'plant' | 'article' | 'general';
  targetId: string;
  targetName?: string;
  defaultPriority?: UploadPriority;
  onComplete?: (results: any[]) => void;
}

export const useQueueUpload = (options: UseQueueUploadOptions) => {
  const { addToQueue, state, openPanel } = useUploadQueue();
  const { permission, requestPermission, isSupported } = useNotificationPermission();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requestNotificationPermission = useCallback(async () => {
    if (isSupported && permission === 'default') {
      const granted = await requestPermission();
      if (granted) {
        toast.success('Notifikasi diaktifkan! Anda akan menerima pemberitahuan saat upload selesai.');
      }
    }
  }, [isSupported, permission, requestPermission]);

  const addFiles = useCallback((files: File[] | FileList) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return null;

    // Request notification permission on first upload
    if (isSupported && permission === 'default') {
      requestNotificationPermission();
    }

    const batchId = addToQueue(
      fileArray,
      options.targetType,
      options.targetId,
      options.targetName,
      options.defaultPriority || 'normal'
    );

    openPanel();
    return batchId;
  }, [addToQueue, openPanel, options, isSupported, permission, requestNotificationPermission]);

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      // Reset input
      e.target.value = '';
    }
  }, [addFiles]);

  return {
    addFiles,
    openFilePicker,
    fileInputRef,
    handleFileInputChange,
    isPaused: state.isPaused,
    isProcessing: state.isProcessing,
    panelOpen: state.panelOpen,
    notificationPermission: permission,
    requestNotificationPermission,
  };
};

export default useQueueUpload;
