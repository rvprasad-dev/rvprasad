export function buildWhatsappUrl(params: {
  whatsappUrl?: string;
  whatsappNumber: string;
  name: string;
  defaultMessage: string;
  serviceMessageTemplate: string;
  currentService?: string | null;
}): string {
  if (params.whatsappUrl && params.whatsappUrl.startsWith('https://wa.me/message/')) {
    return params.whatsappUrl;
  }
  const digits = params.whatsappNumber.replace(/\D/g, '');
  const rawMessage = params.currentService
    ? params.serviceMessageTemplate
        .replace(/\[Name\]/g, params.name)
        .replace(/\[Service\]/g, params.currentService)
    : params.defaultMessage.replace(/\[Name\]/g, params.name);

  return `https://wa.me/${digits}?text=${encodeURIComponent(rawMessage)}`;
}

export function buildCallHref(bookCallUrl: string): string | null {
  const trimmed = bookCallUrl.trim();
  if (!trimmed) {
    return null;
  }
  if (
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return `tel:${trimmed.replace(/\s+/g, '')}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
