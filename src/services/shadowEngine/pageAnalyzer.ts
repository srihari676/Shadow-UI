import type { PageModel } from '../../models/pageModel';
import type { PageAnalysisResult } from './types';

export const pageAnalyzer = {
  analyzePage: (pageModel: PageModel): PageAnalysisResult => {
    const totalFormFields = pageModel.formFields.length;
    const totalServices = pageModel.services.length;
    const totalComplexTerms = pageModel.complexTerms.length;
    const totalNavigationPaths = pageModel.elements.filter(e => e.type === 'navigation').length;
    
    // Total choices on the raw page
    const totalInteractiveElements = pageModel.elements.length + totalFormFields + totalServices;

    // Reduced choices provided by Shadow UI home (4 prioritized actions)
    const reducedChoicesCount = 4;

    return {
      pageId: pageModel.id,
      title: pageModel.title,
      totalInteractiveElements,
      totalFormFields,
      totalComplexTerms,
      totalServices,
      totalNavigationPaths,
      originalComplexity: totalInteractiveElements > 12 ? 'HIGH' : 'MEDIUM',
      shadowComplexity: 'LOW',
      reducedChoicesCount
    };
  }
};
