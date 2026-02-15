/**
 * Azure Speech Service Integration
 * Handles video transcription using Azure Speech-to-Text API
 */

import { azureConfig } from './azureConfig';

export interface TranscriptionStatus {
  status: 'NotStarted' | 'Running' | 'Succeeded' | 'Failed';
  links?: {
    files: string;
  };
  error?: string;
}

export interface TranscriptionResult {
  transcript: string;
  duration?: number;
}

/**
 * Submit a video for transcription
 * @param videoUrl - Public URL of the video blob
 * @returns Transcription URL for status polling
 */
export async function submitTranscription(videoUrl: string): Promise<string> {
  const url = `${azureConfig.speech.endpoint}/speechtotext/v3.1/transcriptions`;

  const headers = {
    'Ocp-Apim-Subscription-Key': azureConfig.speech.key!,
    'Content-Type': 'application/json',
  };

  const body = {
    displayName: 'LMS Video Transcription',
    locale: 'en-US',
    contentUrls: [videoUrl],
    properties: {
      punctuationMode: 'DictatedAndAutomatic',
      profanityFilterMode: 'Masked',
      diarizationEnabled: false,
      wordLevelTimestampsEnabled: false,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Transcription submission failed: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const transcriptionUrl = response.headers.get('Location') || data.self;

  if (!transcriptionUrl) {
    throw new Error('Azure did not return transcription URL');
  }

  return transcriptionUrl;
}

/**
 * Check the status of a transcription job
 * @param transcriptionUrl - URL returned from submitTranscription
 * @returns Current status of the transcription
 */
export async function getTranscriptionStatus(
  transcriptionUrl: string
): Promise<TranscriptionStatus> {
  const headers = {
    'Ocp-Apim-Subscription-Key': azureConfig.speech.key!,
  };

  const response = await fetch(transcriptionUrl, { headers });

  if (!response.ok) {
    throw new Error(`Failed to get transcription status: ${response.status}`);
  }

  const data = await response.json();
  return {
    status: data.status,
    links: data.links,
    error: data.error,
  };
}

/**
 * Poll transcription status until completion
 * @param transcriptionUrl - URL returned from submitTranscription
 * @param onProgress - Callback for progress updates
 * @returns Files URL when transcription succeeds
 */
export async function waitForTranscription(
  transcriptionUrl: string,
  onProgress?: (status: string) => void
): Promise<string> {
  const maxAttempts = 60; // 10 minutes max (60 * 10 seconds)
  let attempts = 0;

  while (attempts < maxAttempts) {
    const status = await getTranscriptionStatus(transcriptionUrl);

    onProgress?.(status.status);

    if (status.status === 'Succeeded') {
      if (!status.links?.files) {
        throw new Error('Transcription succeeded but no files URL returned');
      }
      return status.links.files;
    }

    if (status.status === 'Failed') {
      throw new Error(`Transcription failed: ${status.error || 'Unknown error'}`);
    }

    // Wait 10 seconds before next poll
    await new Promise((resolve) => setTimeout(resolve, 10000));
    attempts++;
  }

  throw new Error('Transcription timed out after 10 minutes');
}

/**
 * Fetch the transcript text from files URL
 * @param filesUrl - Files URL returned from waitForTranscription
 * @returns Transcript text
 */
export async function fetchTranscript(filesUrl: string): Promise<TranscriptionResult> {
  const headers = {
    'Ocp-Apim-Subscription-Key': azureConfig.speech.key!,
  };

  const response = await fetch(filesUrl, { headers });

  if (!response.ok) {
    throw new Error(`Failed to fetch transcript files: ${response.status}`);
  }

  const data = await response.json();
  const files = data.values || [];

  for (const file of files) {
    if (file.kind === 'Transcription') {
      const contentResponse = await fetch(file.links.contentUrl);
      const transcript = await contentResponse.json();

      const phrases = transcript.recognizedPhrases || [];
      const texts: string[] = [];

      for (const phrase of phrases) {
        // Prefer display text
        if (phrase.display) {
          texts.push(phrase.display);
        }
        // Fallback to nBest
        else if (phrase.nBest && phrase.nBest.length > 0) {
          texts.push(phrase.nBest[0].display || '');
        }
      }

      return {
        transcript: texts.join(' '),
      };
    }
  }

  throw new Error('No transcription file found in results');
}

/**
 * Complete transcription pipeline - submit, wait, and fetch
 * @param videoUrl - Public URL of the video blob
 * @param onProgress - Callback for progress updates
 * @returns Transcript text
 */
export async function transcribeVideo(
  videoUrl: string,
  onProgress?: (status: string) => void
): Promise<TranscriptionResult> {
  onProgress?.('Submitting transcription...');
  const transcriptionUrl = await submitTranscription(videoUrl);

  onProgress?.('Waiting for transcription...');
  const filesUrl = await waitForTranscription(transcriptionUrl, (status) => {
    onProgress?.(status);
  });

  onProgress?.('Fetching transcript...');
  const result = await fetchTranscript(filesUrl);

  onProgress?.('Complete');
  return result;
}
