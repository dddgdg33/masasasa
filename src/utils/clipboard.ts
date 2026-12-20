import { logger } from './logger';

/**
 * Copies text to the clipboard using the async Clipboard API when available
 * in a secure context, falling back to a hidden `<textarea>` + `execCommand`.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    logger.warn('[copyToClipboard] navigator.clipboard failed, using fallback:', error);
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (error) {
    logger.error('[copyToClipboard] fallback copy failed:', error);
    return false;
  }
}
