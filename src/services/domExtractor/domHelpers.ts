// Helper to wait for asynchronously hydrated CSR DOM elements (Next.js, React, Vue, Angular)
export const waitForHydratedDomElement = (elementId: string, timeoutMs: number = 1000): Promise<HTMLElement | null> => {
  return new Promise((resolve) => {
    const existing = document.getElementById(elementId);
    if (existing) return resolve(existing);

    const startTime = Date.now();
    const interval = setInterval(() => {
      const el = document.getElementById(elementId);
      if (el) {
        clearInterval(interval);
        resolve(el);
      } else if (Date.now() - startTime >= timeoutMs) {
        clearInterval(interval);
        resolve(null);
      }
    }, 100);
  });
};

// DOM Value Insertion with native event & React prototype setter dispatching
export const updateDomElementValue = (elementId: string, value: string): boolean => {
  const el = document.getElementById(elementId) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
  if (!el) {
    console.warn(`DOM element with ID "${elementId}" not found in current DOM. Retrying async hydration check...`);
    // Attempt fast inline retry for CSR hydration
    waitForHydratedDomElement(elementId, 500).then((hydratedEl) => {
      if (hydratedEl) {
        updateDomElementValue(elementId, value);
      }
    });
    return false;
  }

  // 1. Set element value natively using prototype setters so React/Vue state detects change
  try {
    if (el instanceof HTMLInputElement) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
    } else if (el instanceof HTMLTextAreaElement) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
    } else if (el instanceof HTMLSelectElement) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
    } else {
      (el as any).value = value;
    }
  } catch (err) {
    el.value = value;
  }

  // 2. Dispatch native input and change events so React/HTML handles changes
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));

  // 3. Apply visual highlight ring
  highlightDomElementBriefly(el);

  return true;
};

// Scroll to element and highlight visually
export const scrollToAndHighlightDomElement = (elementId: string): boolean => {
  const el = document.getElementById(elementId);
  if (!el) {
    console.warn(`DOM element with ID "${elementId}" not found for auto-scroll.`);
    return false;
  }

  // Scroll smoothly into view
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Focus element
  try {
    el.focus();
  } catch (e) {
    // Ignore focus error if non-focusable
  }

  // Apply visual highlight ring
  highlightDomElementBriefly(el);

  return true;
};

// Internal visual highlight helper
function highlightDomElementBriefly(el: HTMLElement) {
  const container = el.closest('div') || el;
  
  container.classList.add('ring-4', 'ring-teal-500', 'bg-teal-50/90', 'scale-[1.01]', 'transition-all', 'duration-300');
  
  setTimeout(() => {
    container.classList.remove('ring-4', 'ring-teal-500', 'bg-teal-50/90', 'scale-[1.01]');
  }, 1800);
}
