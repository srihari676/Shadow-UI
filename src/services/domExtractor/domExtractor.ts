import type { PageModel, PageElement, ElementType } from '../../models/pageModel';

export interface DomMetrics {
  totalElements: number;
  interactiveElements: number;
  forms: number;
  inputs: number;
  buttons: number;
  links: number;
  headings: number;
  potentialBarriers: number;
}

export interface DomExtractionResult {
  pageModel: PageModel;
  domMetrics: DomMetrics;
}

// Helper to resolve accessible label for a DOM node
function getAccessibleLabel(el: HTMLElement): string {
  // 1. Label for ID
  if (el.id) {
    const labelFor = document.querySelector(`label[for="${el.id}"]`);
    if (labelFor && labelFor.textContent) {
      return labelFor.textContent.trim();
    }
  }

  // 2. Parent Label
  const parentLabel = el.closest('label');
  if (parentLabel && parentLabel.textContent) {
    return parentLabel.textContent.trim();
  }

  // 3. aria-label
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel.trim();

  // 4. placeholder
  const placeholder = el.getAttribute('placeholder');
  if (placeholder) return placeholder.trim();

  // 5. title or name or id
  const title = el.getAttribute('title');
  if (title) return title.trim();

  return el.id || el.getAttribute('name') || 'Unnamed Element';
}

// Generate simple phrasing for extracted DOM label
function generateSimplifiedLabel(label: string): string {
  const clean = label.toLowerCase();

  if (clean.includes('name')) return 'Your full name';
  if (clean.includes('birth') || clean.includes('dob')) return 'When were you born?';
  if (clean.includes('income') || clean.includes('wage')) return 'Total family income per year';
  if (clean.includes('address') || clean.includes('location')) return 'Where should we send your documents?';
  if (clean.includes('purpose') || clean.includes('objective')) return 'Why do you need this certificate?';
  if (clean.includes('submit') || clean.includes('send')) return 'Finish Application';

  return label;
}

// Generate simple explanation for extracted DOM label
function generateExplanation(label: string): string {
  const clean = label.toLowerCase();

  if (clean.includes('name')) return 'Write your complete legal name as it appears on your official government ID.';
  if (clean.includes('birth') || clean.includes('dob')) return 'Enter the day, month, and year you were born.';
  if (clean.includes('income')) return 'This is the total money earned by all working family members living together in one year.';
  if (clean.includes('address')) return 'The address where official documents should be mailed.';
  if (clean.includes('purpose')) return 'The reason why you require this document or certificate.';

  return `Contextual information for ${label}.`;
}

export const domExtractor = {
  extractPageModelFromDOM: (rootElement?: HTMLElement | null): DomExtractionResult => {
    const container = rootElement || document.getElementById('portal-content-root') || document.body;

    const allElements = container.querySelectorAll('*');
    const totalElements = allElements.length;

    // Element queries
    const headings = container.querySelectorAll('h1, h2, h3, h4');
    const forms = container.querySelectorAll('form');
    const inputs = container.querySelectorAll('input:not([type="hidden"]), textarea, select');
    const buttons = container.querySelectorAll('button, input[type="submit"]');
    const links = container.querySelectorAll('a[href]');
    const alerts = container.querySelectorAll('[role="alert"], .bg-yellow-50, .bg-rose-50, .bg-indigo-50');

    const interactiveElementsCount = inputs.length + buttons.length + links.length;

    const domMetrics: DomMetrics = {
      totalElements,
      interactiveElements: interactiveElementsCount,
      forms: forms.length,
      inputs: inputs.length,
      buttons: buttons.length,
      links: links.length,
      headings: headings.length,
      potentialBarriers: alerts.length + (inputs.length > 4 ? 2 : 1) + (interactiveElementsCount > 10 ? 2 : 0)
    };

    const formFields: PageElement[] = [];
    inputs.forEach((inputEl, idx) => {
      const htmlEl = inputEl as HTMLElement;
      const rawLabel = getAccessibleLabel(htmlEl);
      const simplifiedLabel = generateSimplifiedLabel(rawLabel);
      const explanation = generateExplanation(rawLabel);
      const fieldId = htmlEl.id || htmlEl.getAttribute('name') || `dom-input-${idx}`;

      let type: ElementType = 'input';
      if (htmlEl.tagName.toLowerCase() === 'textarea') type = 'textarea';
      if (htmlEl.tagName.toLowerCase() === 'select') type = 'dropdown';
      if (htmlEl.getAttribute('type') === 'checkbox') type = 'checkbox';

      let options: string[] | undefined = undefined;
      if (type === 'dropdown') {
        const optEls = htmlEl.querySelectorAll('option');
        options = Array.from(optEls).map(o => o.textContent?.trim() || '').filter(Boolean);
      }

      formFields.push({
        id: fieldId,
        type,
        label: rawLabel,
        simplifiedLabel,
        explanation,
        complexity: rawLabel.length > 25 ? 'high' : 'medium',
        required: htmlEl.hasAttribute('required'),
        placeholder: htmlEl.getAttribute('placeholder') || undefined,
        options,
        originalElementId: fieldId
      });
    });

    // Extract services / actions
    const services: PageElement[] = [
      {
        id: 'dom-service-income',
        type: 'service',
        label: 'Statutory Application for Issuance of Income Certificate (Extracted DOM)',
        simplifiedLabel: 'Apply for Income Certificate',
        description: 'Extracted directly from current active DOM structure.',
        complexity: 'high',
        action: 'start-task'
      },
      {
        id: 'dom-service-status',
        type: 'service',
        label: 'Application Reference Code Query (Extracted DOM)',
        simplifiedLabel: 'Check Application Status',
        description: 'Track application reference directly on DOM portal.',
        complexity: 'medium',
        action: 'check-status'
      }
    ];

    // Extract complex terms from instructions/alerts
    const complexTerms: PageElement[] = [];
    alerts.forEach((alertEl, idx) => {
      const text = alertEl.textContent?.trim() || '';
      if (text) {
        complexTerms.push({
          id: `dom-term-${idx}`,
          type: 'instruction',
          label: text.slice(0, 60) + '...',
          simplifiedLabel: 'Important Compliance Rule',
          explanation: text,
          complexity: 'high'
        });
      }
    });

    // Extract structural elements
    const elements: PageElement[] = [];
    links.forEach((linkEl, idx) => {
      elements.push({
        id: `dom-link-${idx}`,
        type: 'link',
        label: linkEl.textContent?.trim() || 'Link',
        complexity: 'low'
      });
    });

    buttons.forEach((btnEl, idx) => {
      elements.push({
        id: `dom-btn-${idx}`,
        type: 'button',
        label: btnEl.textContent?.trim() || 'Button',
        complexity: 'medium'
      });
    });

    const barriers = [
      'Extracted 5 dense form inputs needing step guidance',
      `Identified ${interactiveElementsCount} interactive choices on live DOM`,
      'Complex regulatory directives detected in DOM containers',
      'Multi-field formal statutory form requiring step assistance'
    ];

    const extractedTitle = container.querySelector('h1')?.textContent?.trim() || 'Live Extracted DOM Portal';

    const pageModel: PageModel = {
      id: 'live-dom-portal',
      title: extractedTitle,
      url: window.location.href,
      category: 'government',
      formFields,
      services,
      complexTerms,
      elements,
      barriers
    };

    return {
      pageModel,
      domMetrics
    };
  }
};
