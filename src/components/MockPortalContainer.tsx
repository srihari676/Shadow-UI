import { MockGovPortal } from './mockWebsites/MockGovPortal';
import { MockHealthPortal } from './mockWebsites/MockHealthPortal';
import { MockEduPortal } from './mockWebsites/MockEduPortal';
import { MockLiveDomPortal } from './mockWebsites/MockLiveDomPortal';
import type { PageModel } from '../models/pageModel';

interface MockPortalContainerProps {
  activePageModel: PageModel;
  formValues: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
  isLiveDomMode?: boolean;
}

export const MockPortalContainer = ({
  activePageModel,
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
  isLiveDomMode,
}: MockPortalContainerProps) => {
  if (isLiveDomMode || activePageModel.id === 'live-dom-portal') {
    return (
      <MockLiveDomPortal
        formValues={formValues}
        onFieldChange={onFieldChange}
        highlightedField={highlightedField}
        onExplainField={onExplainField}
        simplifiedMode={simplifiedMode}
        useSimpleWording={useSimpleWording}
      />
    );
  }

  if (activePageModel.category === 'healthcare') {
    return (
      <MockHealthPortal
        formValues={formValues}
        onFieldChange={onFieldChange}
        highlightedField={highlightedField}
        onExplainField={onExplainField}
        simplifiedMode={simplifiedMode}
        useSimpleWording={useSimpleWording}
      />
    );
  }

  if (activePageModel.category === 'education') {
    return (
      <MockEduPortal
        formValues={formValues}
        onFieldChange={onFieldChange}
        highlightedField={highlightedField}
        onExplainField={onExplainField}
        simplifiedMode={simplifiedMode}
        useSimpleWording={useSimpleWording}
      />
    );
  }

  return (
    <MockGovPortal
      formValues={formValues}
      onFieldChange={onFieldChange}
      highlightedField={highlightedField}
      onExplainField={onExplainField}
      simplifiedMode={simplifiedMode}
      useSimpleWording={useSimpleWording}
    />
  );
};
