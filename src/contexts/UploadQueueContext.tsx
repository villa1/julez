import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  applyWatermark, 
  adaptiveCompress, 
  getNetworkInfo, 
  compressImage 
} from '@/lib/imageProcessingService';
import { useWatermarkSettings } from '@/hooks/useWatermarkSettings';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { toast } from 'sonner';
import type {
  QueuedUploadItem,
  UploadBatch,
  QueueSettings,
  QueueStatistics,
  UploadPriority,
} from '@/types/uploadQueue';
import { DEFAULT_QUEUE_SETTINGS, PRIORITY_ORDER } from '@/types/uploadQueue';

// State
interface UploadQueueState {
  items: Map<string, QueuedUploadItem>;
  batches: Map<string, UploadBatch>;
  settings: QueueSettings;
  isPaused: boolean;
  isProcessing: boolean;
  panelOpen: boolean;
  panelMinimized: boolean;
}

// Actions
type UploadQueueAction =
  | { type: 'ADD_ITEMS'; payload: QueuedUploadItem[] }
  | { type: 'UPDATE_ITEM'; payload: { id: string; updates: Partial<QueuedUploadItem> } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'REMOVE_COMPLETED' }
  | { type: 'CLEAR_ALL' }
  | { type: 'SET_ITEM_PRIORITY'; payload: { id: string; priority: UploadPriority } }
  | { type: 'PAUSE_ITEM'; payload: string }
  | { type: 'RESUME_ITEM'; payload: string }
  | { type: 'CANCEL_ITEM'; payload: string }
  | { type: 'ADD_BATCH'; payload: UploadBatch }
  | { type: 'UPDATE_BATCH'; payload: { id: string; updates: Partial<UploadBatch> } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<QueueSettings> }
  | { type: 'SET_PAUSED'; payload: boolean }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_PANEL_OPEN'; payload: boolean }
  | { type: 'SET_PANEL_MINIMIZED'; payload: boolean }
  | { type: 'MARK_ITEMS_PROCESSING'; payload: string[] };

const initialState: UploadQueueState = {
  items: new Map(),
  batches: new Map(),
  settings: DEFAULT_QUEUE_SETTINGS,
  isPaused: false,
  isProcessing: false,
  panelOpen: false,
  panelMinimized: false,
};

function uploadQueueReducer(state: UploadQueueState, action: UploadQueueAction): UploadQueueState {
  switch (action.type) {
    case 'ADD_ITEMS': {
      const newItems = new Map(state.items);
      action.payload.forEach(item => newItems.set(item.id, item));
      return { ...state, items: newItems, panelOpen: true };
    }
    case 'UPDATE_ITEM': {
      const newItems = new Map(state.items);
      const existing = newItems.get(action.payload.id);
      if (existing) {
        newItems.set(action.payload.id, { ...existing, ...action.payload.updates });
      }
      return { ...state, items: newItems };
    }
    case 'MARK_ITEMS_PROCESSING': {
      // Atomically mark multiple items as processing
      const newItems = new Map(state.items);
      action.payload.forEach(id => {
        const existing = newItems.get(id);
        if (existing && existing.status === 'queued') {
          newItems.set(id, { ...existing, status: 'processing', startedAt: new Date() });
        }
      });
      return { ...state, items: newItems };
    }
    case 'REMOVE_ITEM': {
      const newItems = new Map(state.items);
      const item = newItems.get(action.payload);
      if (item?.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
      newItems.delete(action.payload);
      return { ...state, items: newItems };
    }
    case 'REMOVE_COMPLETED': {
      const newItems = new Map(state.items);
      newItems.forEach((item, key) => {
        if (item.status === 'completed') {
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
          newItems.delete(key);
        }
      });
      return { ...state, items: newItems };
    }
    case 'CLEAR_ALL': {
      state.items.forEach(item => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return { ...state, items: new Map(), batches: new Map() };
    }
    case 'SET_ITEM_PRIORITY': {
      const newItems = new Map(state.items);
      const existing = newItems.get(action.payload.id);
      if (existing && existing.status === 'queued') {
        newItems.set(action.payload.id, { ...existing, priority: action.payload.priority });
      }
      return { ...state, items: newItems };
    }
    case 'PAUSE_ITEM': {
      const newItems = new Map(state.items);
      const existing = newItems.get(action.payload);
      if (existing && (existing.status === 'queued' || existing.status === 'processing')) {
        newItems.set(action.payload, { ...existing, status: 'paused' });
      }
      return { ...state, items: newItems };
    }
    case 'RESUME_ITEM': {
      const newItems = new Map(state.items);
      const existing = newItems.get(action.payload);
      if (existing && existing.status === 'paused') {
        newItems.set(action.payload, { ...existing, status: 'queued' });
      }
      return { ...state, items: newItems };
    }
    case 'CANCEL_ITEM': {
      const newItems = new Map(state.items);
      const existing = newItems.get(action.payload);
      if (existing) {
        if (existing.previewUrl) URL.revokeObjectURL(existing.previewUrl);
        newItems.set(action.payload, { ...existing, status: 'cancelled' });
      }
      return { ...state, items: newItems };
    }
    case 'ADD_BATCH': {
      const newBatches = new Map(state.batches);
      newBatches.set(action.payload.id, action.payload);
      return { ...state, batches: newBatches };
    }
    case 'UPDATE_BATCH': {
      const newBatches = new Map(state.batches);
      const existing = newBatches.get(action.payload.id);
      if (existing) {
        newBatches.set(action.payload.id, { ...existing, ...action.payload.updates });
      }
      return { ...state, batches: newBatches };
    }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'SET_PAUSED':
      return { ...state, isPaused: action.payload };
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    case 'SET_PANEL_OPEN':
      return { ...state, panelOpen: action.payload };
    case 'SET_PANEL_MINIMIZED':
      return { ...state, panelMinimized: action.payload };
    default:
      return state;
  }
}

// Context
interface UploadQueueContextValue {
  state: UploadQueueState;
  // Item actions
  addToQueue: (files: File[], targetType: 'plant' | 'article' | 'general', targetId: string, targetName?: string, priority?: UploadPriority) => string;
  removeItem: (id: string) => void;
  removeCompleted: () => void;
  clearAll: () => void;
  setItemPriority: (id: string, priority: UploadPriority) => void;
  pauseItem: (id: string) => void;
  resumeItem: (id: string) => void;
  cancelItem: (id: string) => void;
  retryItem: (id: string) => void;
  // Queue actions
  pauseQueue: () => void;
  resumeQueue: () => void;
  startProcessing: () => void;
  // Settings
  updateSettings: (settings: Partial<QueueSettings>) => void;
  // Panel
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  minimizePanel: () => void;
  maximizePanel: () => void;
  // Stats
  getStatistics: () => QueueStatistics;
  // Helpers
  getQueuedItems: () => QueuedUploadItem[];
  getItemsByBatch: (batchId: string) => QueuedUploadItem[];
}

const UploadQueueContext = createContext<UploadQueueContextValue | undefined>(undefined);

// Provider
export function UploadQueueProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(uploadQueueReducer, initialState);
  
  // Refs for latest state access (prevents stale closures)
  const stateRef = useRef(state);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const processQueueTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);
  
  // Processing lock - using a ref object to track active processing IDs atomically
  const processingLockRef = useRef<{
    isLocked: boolean;
    activeItemIds: Set<string>;
  }>({
    isLocked: false,
    activeItemIds: new Set()
  });
  
  // Update stateRef whenever state changes
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      
      // Abort all ongoing uploads
      abortControllersRef.current.forEach(controller => {
        controller.abort();
      });
      abortControllersRef.current.clear();
      
      // Clear any pending timeout
      if (processQueueTimeoutRef.current) {
        clearTimeout(processQueueTimeoutRef.current);
        processQueueTimeoutRef.current = null;
      }
      
      // Revoke all blob URLs
      stateRef.current.items.forEach(item => {
        if (item.previewUrl) {
          try {
            URL.revokeObjectURL(item.previewUrl);
          } catch (e) {
            // Ignore errors during cleanup
          }
        }
      });
    };
  }, []);
  
  const { settings: watermarkSettings, sizeMultiplier, diagonalSizeMultiplier, logoSizeMultiplier, qualityValue } = useWatermarkSettings();
  const { sendNotification, permission: notificationPermission } = useNotificationPermission();
  
  // Refs for watermark settings to avoid stale closures
  const watermarkSettingsRef = useRef(watermarkSettings);
  const sizeMultiplierRef = useRef(sizeMultiplier);
  const diagonalSizeMultiplierRef = useRef(diagonalSizeMultiplier);
  const logoSizeMultiplierRef = useRef(logoSizeMultiplier);
  const qualityValueRef = useRef(qualityValue);
  const notificationPermissionRef = useRef(notificationPermission);
  const sendNotificationRef = useRef(sendNotification);
  
  useEffect(() => {
    watermarkSettingsRef.current = watermarkSettings;
    sizeMultiplierRef.current = sizeMultiplier;
    diagonalSizeMultiplierRef.current = diagonalSizeMultiplier;
    logoSizeMultiplierRef.current = logoSizeMultiplier;
    qualityValueRef.current = qualityValue;
  }, [watermarkSettings, sizeMultiplier, diagonalSizeMultiplier, logoSizeMultiplier, qualityValue]);
  
  useEffect(() => {
    notificationPermissionRef.current = notificationPermission;
    sendNotificationRef.current = sendNotification;
  }, [notificationPermission, sendNotification]);

  // Process upload for a single item
  const processUpload = useCallback(async (item: QueuedUploadItem): Promise<boolean> => {
    if (!isMountedRef.current) return false;
    
    const abortController = new AbortController();
    abortControllersRef.current.set(item.id, abortController);

    try {
      // Get latest state from ref
      const currentState = stateRef.current;
      const currentSettings = currentState.settings;
      
      dispatch({ type: 'UPDATE_ITEM', payload: { id: item.id, updates: { progress: 10 } } });

      // Check if aborted before each step
      if (abortController.signal.aborted || !isMountedRef.current) return false;

      // Step 1: Compress
      let processedBlob: Blob;
      if (currentSettings.adaptiveCompression) {
        const networkInfo = getNetworkInfo();
        processedBlob = await adaptiveCompress(item.file, networkInfo);
      } else {
        processedBlob = await compressImage(item.file, 1200, 1200, 0.85);
      }
      
      if (abortController.signal.aborted || !isMountedRef.current) return false;
      dispatch({ type: 'UPDATE_ITEM', payload: { id: item.id, updates: { progress: 35 } } });

      // Step 2: Apply watermark if enabled
      const currentWatermarkSettings = watermarkSettingsRef.current;
      if (currentSettings.applyWatermark && currentWatermarkSettings) {
        processedBlob = await applyWatermark(processedBlob, {
          settings: currentWatermarkSettings,
          sizeMultiplier: sizeMultiplierRef.current,
          diagonalSizeMultiplier: diagonalSizeMultiplierRef.current,
          logoSizeMultiplier: logoSizeMultiplierRef.current,
          qualityValue: qualityValueRef.current
        });
      }
      
      if (abortController.signal.aborted || !isMountedRef.current) return false;
      dispatch({ type: 'UPDATE_ITEM', payload: { id: item.id, updates: { status: 'uploading', progress: 65 } } });

      // Step 3: Upload to storage
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `${item.targetType}s/${item.targetId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('plant-images')
        .upload(filePath, processedBlob, { contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;
      
      if (abortController.signal.aborted || !isMountedRef.current) return false;
      dispatch({ type: 'UPDATE_ITEM', payload: { id: item.id, updates: { progress: 85 } } });

      // Step 4: Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('plant-images')
        .getPublicUrl(filePath);

      // Step 5: Insert into database (for plants)
      if (item.targetType === 'plant') {
        const { data: existingImages } = await supabase
          .from('plant_images')
          .select('id')
          .eq('plant_id', item.targetId);

        const sortOrder = existingImages?.length || 0;
        const isPrimary = sortOrder === 0;

        const { data: imageData, error: insertError } = await supabase
          .from('plant_images')
          .insert({
            plant_id: item.targetId,
            image_url: publicUrl,
            sort_order: sortOrder,
            is_primary: isPrimary
          })
          .select()
          .single();

        if (insertError) throw insertError;

        if (isMountedRef.current) {
          dispatch({ type: 'UPDATE_ITEM', payload: {
            id: item.id,
            updates: {
              status: 'completed',
              progress: 100,
              completedAt: new Date(),
              resultUrl: publicUrl,
              resultData: imageData
            }
          }});
        }
      } else {
        if (isMountedRef.current) {
          dispatch({ type: 'UPDATE_ITEM', payload: {
            id: item.id,
            updates: {
              status: 'completed',
              progress: 100,
              completedAt: new Date(),
              resultUrl: publicUrl
            }
          }});
        }
      }

      abortControllersRef.current.delete(item.id);
      return true;

    } catch (error: any) {
      console.error('Upload error:', error);
      abortControllersRef.current.delete(item.id);
      
      if (!isMountedRef.current) return false;

      // Get latest settings from ref
      const currentSettings = stateRef.current.settings;

      // Check if we should retry
      if (currentSettings.autoRetryEnabled && item.retryCount < item.maxRetries) {
        dispatch({ type: 'UPDATE_ITEM', payload: {
          id: item.id,
          updates: {
            status: 'queued',
            progress: 0,
            retryCount: item.retryCount + 1,
            error: `Retry ${item.retryCount + 1}/${item.maxRetries}...`
          }
        }});
        return false;
      }

      dispatch({ type: 'UPDATE_ITEM', payload: {
        id: item.id,
        updates: {
          status: 'error',
          progress: 0,
          error: error.message || 'Upload gagal'
        }
      }});

      if (currentSettings.pauseOnError) {
        dispatch({ type: 'SET_PAUSED', payload: true });
      }

      return false;
    } finally {
      // Remove from active tracking
      processingLockRef.current.activeItemIds.delete(item.id);
    }
  }, []);

  // Send completion notification
  const sendCompletionNotification = useCallback(() => {
    const finalState = stateRef.current;
    const items = Array.from(finalState.items.values());
    const allDone = items.length > 0 && items.every(item => 
      item.status === 'completed' || item.status === 'error' || item.status === 'cancelled'
    );

    if (allDone && items.length > 0) {
      const completed = items.filter(i => i.status === 'completed').length;
      const errors = items.filter(i => i.status === 'error').length;

      // In-app toast
      if (errors === 0) {
        toast.success(`✅ ${completed} gambar berhasil diupload!`, { duration: 5000 });
      } else {
        toast.warning(`Upload selesai: ${completed} berhasil, ${errors} gagal`, { duration: 5000 });
      }

      // Push notification
      if (finalState.settings.enablePushNotifications && notificationPermissionRef.current === 'granted') {
        sendNotificationRef.current?.('Upload Selesai', {
          body: errors === 0 
            ? `${completed} gambar berhasil diupload` 
            : `${completed} berhasil, ${errors} gagal`,
        });
      }

      // Sound notification
      if (finalState.settings.enableSoundNotifications) {
        try {
          const audio = new Audio('/notification.mp3');
          audio.volume = 0.5;
          audio.play().catch(() => {});
        } catch {}
      }
    }
  }, []);

  // Process queue with atomic locking mechanism
  const processQueue = useCallback(async () => {
    // Atomic lock acquisition
    if (processingLockRef.current.isLocked) {
      return;
    }
    
    // Check paused state from ref (latest value)
    if (stateRef.current.isPaused) {
      return;
    }
    
    // Acquire lock
    processingLockRef.current.isLocked = true;
    dispatch({ type: 'SET_PROCESSING', payload: true });

    try {
      while (isMountedRef.current) {
        // Always get fresh state from ref at loop start
        const latestState = stateRef.current;
        
        // Respect paused state - check at every iteration
        if (latestState.isPaused) {
          break;
        }

        // Get pending items sorted by priority, excluding items already being processed
        const activeIds = processingLockRef.current.activeItemIds;
        const pendingItems = Array.from(latestState.items.values())
          .filter(item => item.status === 'queued' && !activeIds.has(item.id))
          .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

        if (pendingItems.length === 0) {
          break;
        }

        // Process batch based on maxParallelUploads
        const currentlyProcessing = activeIds.size;
        const availableSlots = Math.max(0, latestState.settings.maxParallelUploads - currentlyProcessing);
        
        if (availableSlots === 0) {
          // Wait a bit and check again
          await new Promise(resolve => setTimeout(resolve, 100));
          continue;
        }

        const batch = pendingItems.slice(0, availableSlots);
        const batchIds = batch.map(item => item.id);
        
        // Atomically mark items as processing BEFORE starting uploads
        // This prevents other loop iterations from picking the same items
        batchIds.forEach(id => {
          processingLockRef.current.activeItemIds.add(id);
        });
        
        // Dispatch a single action to mark all items as processing
        dispatch({ type: 'MARK_ITEMS_PROCESSING', payload: batchIds });

        // Process all items in parallel
        await Promise.all(batch.map(item => processUpload(item)));

        // Small delay between batches to allow state to settle
        if (isMountedRef.current) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
    } finally {
      // Release lock
      processingLockRef.current.isLocked = false;
      
      if (isMountedRef.current) {
        dispatch({ type: 'SET_PROCESSING', payload: false });
        
        // Send completion notification after processing ends
        sendCompletionNotification();
      }
    }
  }, [processUpload, sendCompletionNotification]);

  // Debounced queue processing trigger
  const scheduleProcessQueue = useCallback(() => {
    // Clear any pending timeout
    if (processQueueTimeoutRef.current) {
      clearTimeout(processQueueTimeoutRef.current);
      processQueueTimeoutRef.current = null;
    }
    
    // Don't schedule if paused
    if (stateRef.current.isPaused) {
      return;
    }
    
    // Schedule processing with debounce
    processQueueTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current && !processingLockRef.current.isLocked) {
        processQueue();
      }
    }, 100); // 100ms debounce to batch rapid additions
  }, [processQueue]);

  // Start processing when new items added or queue resumed
  // Use a stable reference to track last processed items count
  const lastQueueCheckRef = useRef<{ itemCount: number; isPaused: boolean }>({ itemCount: 0, isPaused: false });
  
  useEffect(() => {
    const items = Array.from(state.items.values());
    const queuedCount = items.filter(i => i.status === 'queued').length;
    const lastCheck = lastQueueCheckRef.current;
    
    // Only trigger processing if:
    // 1. We have queued items AND
    // 2. Either: new items were added OR we just resumed from pause
    const hasNewItems = queuedCount > 0 && (queuedCount !== lastCheck.itemCount);
    const justResumed = !state.isPaused && lastCheck.isPaused;
    
    if ((hasNewItems || justResumed) && !processingLockRef.current.isLocked && !state.isPaused) {
      scheduleProcessQueue();
    }
    
    // Update last check
    lastQueueCheckRef.current = { itemCount: queuedCount, isPaused: state.isPaused };
  }, [state.items, state.isPaused, scheduleProcessQueue]);

  // Actions
  const addToQueue = useCallback((
    files: File[],
    targetType: 'plant' | 'article' | 'general',
    targetId: string,
    targetName?: string,
    priority: UploadPriority = 'normal'
  ): string => {
    const batchId = `batch-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    const items: QueuedUploadItem[] = [];
    const currentSettings = stateRef.current.settings;

    files.forEach(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} bukan file gambar`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} terlalu besar (max 10MB)`);
        return;
      }

      items.push({
        id: `item-${Date.now()}-${Math.random().toString(36).substring(2)}`,
        file,
        fileName: file.name,
        fileSize: file.size,
        previewUrl: URL.createObjectURL(file),
        status: 'queued',
        progress: 0,
        priority,
        retryCount: 0,
        maxRetries: currentSettings.maxRetries,
        createdAt: new Date(),
        targetType,
        targetId,
        targetName,
      });
    });

    if (items.length > 0) {
      dispatch({ type: 'ADD_ITEMS', payload: items });
      
      const batch: UploadBatch = {
        id: batchId,
        name: `Batch ${new Date().toLocaleTimeString()}`,
        targetType,
        targetId,
        targetName,
        items: items.map(i => i.id),
        status: 'pending',
        createdAt: new Date(),
        notificationSent: false,
      };
      dispatch({ type: 'ADD_BATCH', payload: batch });

      toast.info(`${items.length} gambar ditambahkan ke antrian`);
    }

    return batchId;
  }, []);

  const removeItem = useCallback((id: string) => {
    const controller = abortControllersRef.current.get(id);
    if (controller) controller.abort();
    processingLockRef.current.activeItemIds.delete(id);
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const removeCompleted = useCallback(() => {
    dispatch({ type: 'REMOVE_COMPLETED' });
  }, []);

  const clearAll = useCallback(() => {
    abortControllersRef.current.forEach(controller => controller.abort());
    abortControllersRef.current.clear();
    processingLockRef.current.activeItemIds.clear();
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const setItemPriority = useCallback((id: string, priority: UploadPriority) => {
    dispatch({ type: 'SET_ITEM_PRIORITY', payload: { id, priority } });
  }, []);

  const pauseItem = useCallback((id: string) => {
    const controller = abortControllersRef.current.get(id);
    if (controller) controller.abort();
    processingLockRef.current.activeItemIds.delete(id);
    dispatch({ type: 'PAUSE_ITEM', payload: id });
  }, []);

  const resumeItem = useCallback((id: string) => {
    dispatch({ type: 'RESUME_ITEM', payload: id });
    // Trigger queue processing for the resumed item
    scheduleProcessQueue();
  }, [scheduleProcessQueue]);

  const cancelItem = useCallback((id: string) => {
    const controller = abortControllersRef.current.get(id);
    if (controller) controller.abort();
    processingLockRef.current.activeItemIds.delete(id);
    dispatch({ type: 'CANCEL_ITEM', payload: id });
  }, []);

  const retryItem = useCallback((id: string) => {
    dispatch({ type: 'UPDATE_ITEM', payload: {
      id,
      updates: { status: 'queued', progress: 0, retryCount: 0, error: undefined }
    }});
    // Trigger queue processing for the retried item
    scheduleProcessQueue();
  }, [scheduleProcessQueue]);

  const pauseQueue = useCallback(() => {
    dispatch({ type: 'SET_PAUSED', payload: true });
    // Clear any pending timeout
    if (processQueueTimeoutRef.current) {
      clearTimeout(processQueueTimeoutRef.current);
      processQueueTimeoutRef.current = null;
    }
  }, []);

  const resumeQueue = useCallback(() => {
    dispatch({ type: 'SET_PAUSED', payload: false });
    // Schedule processing after resume
    scheduleProcessQueue();
  }, [scheduleProcessQueue]);

  const startProcessing = useCallback(() => {
    if (!processingLockRef.current.isLocked) {
      scheduleProcessQueue();
    }
  }, [scheduleProcessQueue]);

  const updateSettings = useCallback((settings: Partial<QueueSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  }, []);

  const openPanel = useCallback(() => {
    dispatch({ type: 'SET_PANEL_OPEN', payload: true });
  }, []);

  const closePanel = useCallback(() => {
    dispatch({ type: 'SET_PANEL_OPEN', payload: false });
  }, []);

  const togglePanel = useCallback(() => {
    dispatch({ type: 'SET_PANEL_OPEN', payload: !stateRef.current.panelOpen });
  }, []);

  const minimizePanel = useCallback(() => {
    dispatch({ type: 'SET_PANEL_MINIMIZED', payload: true });
  }, []);

  const maximizePanel = useCallback(() => {
    dispatch({ type: 'SET_PANEL_MINIMIZED', payload: false });
  }, []);

  const getStatistics = useCallback((): QueueStatistics => {
    const items = Array.from(stateRef.current.items.values());
    const completed = items.filter(i => i.status === 'completed');
    
    return {
      totalItems: items.length,
      completedItems: completed.length,
      errorItems: items.filter(i => i.status === 'error').length,
      pausedItems: items.filter(i => i.status === 'paused').length,
      queuedItems: items.filter(i => i.status === 'queued').length,
      processingItems: items.filter(i => i.status === 'processing' || i.status === 'uploading').length,
      totalBytes: items.reduce((sum, i) => sum + i.fileSize, 0),
      uploadedBytes: completed.reduce((sum, i) => sum + i.fileSize, 0),
      averageSpeed: 0,
      estimatedTimeRemaining: 0,
    };
  }, []);

  const getQueuedItems = useCallback((): QueuedUploadItem[] => {
    return Array.from(stateRef.current.items.values())
      .sort((a, b) => {
        const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });
  }, []);

  const getItemsByBatch = useCallback((batchId: string): QueuedUploadItem[] => {
    const currentState = stateRef.current;
    const batch = currentState.batches.get(batchId);
    if (!batch) return [];
    return batch.items
      .map(id => currentState.items.get(id))
      .filter((item): item is QueuedUploadItem => item !== undefined);
  }, []);

  const value: UploadQueueContextValue = {
    state,
    addToQueue,
    removeItem,
    removeCompleted,
    clearAll,
    setItemPriority,
    pauseItem,
    resumeItem,
    cancelItem,
    retryItem,
    pauseQueue,
    resumeQueue,
    startProcessing,
    updateSettings,
    openPanel,
    closePanel,
    togglePanel,
    minimizePanel,
    maximizePanel,
    getStatistics,
    getQueuedItems,
    getItemsByBatch,
  };

  return (
    <UploadQueueContext.Provider value={value}>
      {children}
    </UploadQueueContext.Provider>
  );
}

export function useUploadQueue() {
  const context = useContext(UploadQueueContext);
  if (!context) {
    throw new Error('useUploadQueue must be used within UploadQueueProvider');
  }
  return context;
}

export default UploadQueueContext;
