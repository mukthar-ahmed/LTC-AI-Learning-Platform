/**
 * Azure Blob Storage Service
 * Handles video file uploads to Azure Blob Storage
 */

import { azureConfig } from './azureConfig';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResult {
  blobUrl: string;
  blobName: string;
  size: number;
}

/**
 * Generate a unique blob name for a video file
 * @param fileName - Original file name
 * @param courseId - Course ID
 * @param lessonId - Lesson ID
 * @returns Unique blob name
 */
function generateBlobName(fileName: string, courseId: string, lessonId: string): string {
  const timestamp = Date.now();
  const extension = fileName.split('.').pop();
  return `courses/${courseId}/lessons/${lessonId}/${timestamp}.${extension}`;
}

/**
 * Upload a video file to Azure Blob Storage
 * Note: This is a simulated upload for development
 * In production, use Azure Blob Storage SDK or backend API
 * 
 * @param file - Video file to upload
 * @param courseId - Course ID
 * @param lessonId - Lesson ID
 * @param onProgress - Progress callback
 * @returns Upload result with blob URL
 */
export async function uploadVideoToBlob(
  file: File,
  courseId: string,
  lessonId: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // Validate file type
  const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only video files are supported (MP4, WebM, OGG, MOV)');
  }

  // Validate file size (max 500MB)
  const maxSize = 500 * 1024 * 1024; // 500MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 500MB limit');
  }

  const blobName = generateBlobName(file.name, courseId, lessonId);
  
  // Simulate upload with progress
  return new Promise((resolve) => {
    let loaded = 0;
    const total = file.size;
    
    const interval = setInterval(() => {
      loaded += total / 10; // Simulate 10 progress updates
      
      if (loaded > total) {
        loaded = total;
      }
      
      const percentage = Math.round((loaded / total) * 100);
      
      onProgress?.({
        loaded,
        total,
        percentage,
      });
      
      if (loaded >= total) {
        clearInterval(interval);
        
        // Construct the blob URL
        const blobUrl = `${azureConfig.storage.accountUrl}/${azureConfig.storage.containerName}/${blobName}`;
        
        resolve({
          blobUrl,
          blobName,
          size: file.size,
        });
      }
    }, 200);
  });
}

/**
 * Get blob URL for a stored video
 * @param blobName - Name of the blob
 * @returns Public URL of the blob
 */
export function getBlobUrl(blobName: string): string {
  return `${azureConfig.storage.accountUrl}/${azureConfig.storage.containerName}/${blobName}`;
}
