/**
 * Lesson AI Service
 * Orchestrates the complete pipeline: video transcription → AI summary generation
 */

import { transcribeVideo, TranscriptionResult } from './azureSpeechService';
import { generateLessonSummary } from './azureOpenAIService';

export interface LessonAIResult {
  transcript: string;
  aiSummary: string;
  processingTime?: number;
}

export interface ProcessingProgress {
  stage: 'transcription' | 'summarization' | 'complete' | 'error';
  message: string;
  progress?: number;
}

/**
 * Process a video URL to generate transcript and AI summary
 * @param videoUrl - Public URL of the video to process
 * @param onProgress - Callback for progress updates
 * @returns Complete lesson AI result with transcript and summary
 */
export async function processLessonVideo(
  videoUrl: string,
  onProgress?: (progress: ProcessingProgress) => void
): Promise<LessonAIResult> {
  const startTime = Date.now();

  try {
    // Step 1: Transcribe video
    onProgress?.({
      stage: 'transcription',
      message: 'Starting video transcription...',
      progress: 0,
    });

    const transcriptionResult: TranscriptionResult = await transcribeVideo(
      videoUrl,
      (status) => {
        onProgress?.({
          stage: 'transcription',
          message: `Transcription status: ${status}`,
          progress: status === 'Succeeded' ? 50 : 25,
        });
      }
    );

    // Step 2: Generate AI summary
    onProgress?.({
      stage: 'summarization',
      message: 'Generating AI summary...',
      progress: 60,
    });

    const aiSummary = await generateLessonSummary(transcriptionResult.transcript);

    onProgress?.({
      stage: 'summarization',
      message: 'AI summary generated',
      progress: 90,
    });

    const processingTime = Date.now() - startTime;

    onProgress?.({
      stage: 'complete',
      message: 'Processing complete',
      progress: 100,
    });

    return {
      transcript: transcriptionResult.transcript,
      aiSummary,
      processingTime,
    };
  } catch (error) {
    onProgress?.({
      stage: 'error',
      message: error instanceof Error ? error.message : 'Processing failed',
      progress: 0,
    });
    throw error;
  }
}

/**
 * Batch process multiple lesson videos
 * @param videoUrls - Array of video URLs to process
 * @param onProgress - Callback for overall progress
 * @returns Array of results corresponding to input videos
 */
export async function batchProcessLessons(
  videoUrls: string[],
  onProgress?: (completed: number, total: number) => void
): Promise<LessonAIResult[]> {
  const results: LessonAIResult[] = [];

  for (let i = 0; i < videoUrls.length; i++) {
    const result = await processLessonVideo(videoUrls[i]);
    results.push(result);
    onProgress?.(i + 1, videoUrls.length);
  }

  return results;
}

/**
 * Regenerate AI summary from existing transcript
 * Useful when you want a new summary without re-transcribing
 * @param transcript - Existing transcript text
 * @returns New AI-generated summary
 */
export async function regenerateSummary(transcript: string): Promise<string> {
  return generateLessonSummary(transcript);
}
