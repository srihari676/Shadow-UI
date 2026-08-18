import type { PageModel } from '../../models/pageModel';
import type { AccessibilityReport, BarrierMapping } from './types';

export const accessibilityAnalyzer = {
  analyzeAccessibility: (pageModel: PageModel): AccessibilityReport => {
    const mappings: BarrierMapping[] = [];

    pageModel.barriers.forEach((barrier) => {
      let solution = 'Simplified UI & plain phrasing';
      let icon = '⚡';

      if (barrier.toLowerCase().includes('terminology') || barrier.toLowerCase().includes('jargon')) {
        solution = 'Simple language translation & instant explainer';
        icon = '🧠';
      } else if (barrier.toLowerCase().includes('choices') || barrier.toLowerCase().includes('elements')) {
        solution = `Reduced ${pageModel.elements.length + pageModel.formFields.length} choices to 4 clear actions`;
        icon = '🎯';
      } else if (barrier.toLowerCase().includes('form') || barrier.toLowerCase().includes('field')) {
        solution = 'One-question-at-a-time guided voice assistant';
        icon = '🎤';
      } else if (barrier.toLowerCase().includes('instruction') || barrier.toLowerCase().includes('compliance')) {
        solution = 'Prioritized essential content with original comparison tooltips';
        icon = '👁';
      }

      mappings.push({
        barrier,
        shadowSolution: solution,
        icon
      });
    });

    return {
      pageId: pageModel.id,
      detectedBarriers: pageModel.barriers,
      mappings
    };
  }
};
