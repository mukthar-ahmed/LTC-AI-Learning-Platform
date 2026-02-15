/**
 * Azure Services Configuration
 * Loads all Azure service credentials from environment variables
 */

export const azureConfig = {
  storage: {
    accountUrl: import.meta.env.VITE_AZURE_STORAGE_ACCOUNT_URL,
    containerName: import.meta.env.VITE_BLOB_CONTAINER_NAME,
  },
  speech: {
    endpoint: import.meta.env.VITE_AZURE_SPEECH_ENDPOINT?.replace(/\/$/, ''),
    key: import.meta.env.VITE_AZURE_SPEECH_KEY,
  },
  openai: {
    endpoint: import.meta.env.VITE_AZURE_OPENAI_ENDPOINT,
    apiKey: import.meta.env.VITE_AZURE_OPENAI_API_KEY,
    deployment: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT,
    apiVersion: import.meta.env.VITE_AZURE_OPENAI_API_VERSION,
  },
} as const;

/**
 * Validates that all required Azure configuration is present
 */
export function validateAzureConfig(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  if (!azureConfig.storage.accountUrl) missing.push('VITE_AZURE_STORAGE_ACCOUNT_URL');
  if (!azureConfig.storage.containerName) missing.push('VITE_BLOB_CONTAINER_NAME');
  if (!azureConfig.speech.endpoint) missing.push('VITE_AZURE_SPEECH_ENDPOINT');
  if (!azureConfig.speech.key) missing.push('VITE_AZURE_SPEECH_KEY');
  if (!azureConfig.openai.endpoint) missing.push('VITE_AZURE_OPENAI_ENDPOINT');
  if (!azureConfig.openai.apiKey) missing.push('VITE_AZURE_OPENAI_API_KEY');
  if (!azureConfig.openai.deployment) missing.push('VITE_AZURE_OPENAI_DEPLOYMENT');

  return {
    valid: missing.length === 0,
    missing,
  };
}
