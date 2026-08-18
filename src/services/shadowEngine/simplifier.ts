import type { PageModel, PageElement } from '../../models/pageModel';

export const simplifier = {
  simplifyElements: (pageModel: PageModel): Record<string, PageElement> => {
    const map: Record<string, PageElement> = {};

    pageModel.formFields.forEach((field) => {
      map[field.id] = {
        ...field,
        originalElementId: field.originalElementId || `orig-${field.id}`
      };
    });

    pageModel.services.forEach((service) => {
      map[service.id] = {
        ...service,
        originalElementId: `orig-${service.id}`
      };
    });

    return map;
  }
};
