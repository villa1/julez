// Upload Queue Types for Batch Upload System

export type UploadPriority = 'high' | 'normal' | 'low';

export type UploadStatus = 
  | 'queued' 
  | 'processing' 
  | 'uploading' 
  | 'completed' 
  | 'error' 
  | 'paused'
  | 'cancelled';

export interface QueuedUploadItem {
  id: string;
  file: File;
  fileName: string;
  fileSize: number;
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  priority: UploadPriority;
  error?: string;
  retryCount: number;
  maxRetries: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  // Target info
  targetType: 'plant' | 'article' | 'general';
  targetId: string;
  targetName?: string;
  // Result
  resultUrl?: string;
  resultData?: any;
}

export interface UploadBatch {
  id: string;
  name: string;
  targetType: 'plant' | 'article' | 'general';
  targetId: string;
  targetName?: string;
  items: string[]; // Item IDs
  status: 'pending' | 'processing' | 'completed' | 'paused' | 'error';
  createdAt: Date;
  completedAt?: Date;
  notificationSent: boolean;
}

export interface QueueSettings {
  maxParallelUploads: number;
  autoRetryEnabled: boolean;
  maxRetries: number;
  retryDelayMs: number;
  enablePushNotifications: boolean;
  enableSoundNotifications: boolean;
  pauseOnError: boolean;
  applyWatermark: boolean;
  adaptiveCompression: boolean;
}

export interface QueueStatistics {
  totalItems: number;
  completedItems: number;
  errorItems: number;
  pausedItems: number;
  queuedItems: number;
  processingItems: number;
  totalBytes: number;
  uploadedBytes: number;
  averageSpeed: number; // bytes per second
  estimatedTimeRemaining: number; // seconds
}

export const DEFAULT_QUEUE_SETTINGS: QueueSettings = {
  maxParallelUploads: 3,
  autoRetryEnabled: true,
  maxRetries: 3,
  retryDelayMs: 2000,
  enablePushNotifications: true,
  enableSoundNotifications: true,
  pauseOnError: false,
  applyWatermark: true,
  adaptiveCompression: true,
};

export const PRIORITY_ORDER: Record<UploadPriority, number> = {
  high: 0,
  normal: 1,
  low: 2,
};

export const PRIORITY_LABELS: Record<UploadPriority, string> = {
  high: 'Tinggi',
  normal: 'Normal',
  low: 'Rendah',
};

export const PRIORITY_COLORS: Record<UploadPriority, string> = {
  high: 'bg-red-500',
  normal: 'bg-blue-500',
  low: 'bg-gray-500',
};
