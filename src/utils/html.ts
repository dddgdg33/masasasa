const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape plain text before placing it into HTML markup. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

const UNSAFE_PRINT_TAGS = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'APPLET', 'BASE']);

function normalizeUrlForCheck(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code > 32) {
      out += value[i];
    }
  }
  return out.toLowerCase();
}

function isUnsafeUrlAttribute(value: string): boolean {
  const normalized = normalizeUrlForCheck(value);
  if (normalized.startsWith('javascript:') || normalized.startsWith('vbscript:')) {
    return true;
  }
  if (normalized.startsWith('data:') && !normalized.startsWith('data:image/')) {
    return true;
  }
  return false;
}

/**
 * Clone a DOM element for isolated print windows while removing executable
 * elements, inline event handlers, and unsafe URL schemes.
 */
export function sanitizePrintClone(source: HTMLElement): HTMLElement {
  const clone = source.cloneNode(true) as HTMLElement;

  const walker = clone.ownerDocument.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
  const toRemove: Element[] = [];
  let current = walker.nextNode();
  while (current) {
    const el = current as Element;
    if (UNSAFE_PRINT_TAGS.has(el.tagName.toUpperCase())) {
      toRemove.push(el);
    } else {
      for (const attr of Array.from(el.attributes)) {
        const attrName = attr.name.toLowerCase();
        if (attrName.startsWith('on')) {
          el.removeAttribute(attr.name);
        } else if (
          (attrName === 'href' || attrName === 'src' || attrName === 'xlink:href' || attrName === 'formaction') &&
          isUnsafeUrlAttribute(attr.value)
        ) {
          el.removeAttribute(attr.name);
        }
      }
    }
    current = walker.nextNode();
  }

  for (const el of toRemove) {
    el.remove();
  }

  return clone;
}
