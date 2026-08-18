import type { PageModel } from '../../models/pageModel';

export interface DynamicAction {
  id: string;
  title: string;
  subtitle: string;
  actionType: 'start-task' | 'check-status' | 'explain-field' | 'simplify-page';
  serviceId?: string;
  icon: string;
}

export const shadowUIBuilder = {
  buildDynamicActions: (pageModel: PageModel): DynamicAction[] => {
    const actions: DynamicAction[] = [];

    // Primary action from first service
    if (pageModel.services.length > 0) {
      const primary = pageModel.services[0];
      actions.push({
        id: `act-${primary.id}`,
        title: primary.simplifiedLabel || primary.label,
        subtitle: `Start guided step-by-step assistant`,
        actionType: 'start-task',
        serviceId: primary.id,
        icon: '✨'
      });
    }

    // Secondary action (e.g. status check or 2nd service)
    const statusService = pageModel.services.find(s => s.action === 'check-status') || pageModel.services[1];
    if (statusService) {
      actions.push({
        id: `act-${statusService.id}`,
        title: statusService.simplifiedLabel || statusService.label,
        subtitle: `Track or retrieve record status`,
        actionType: 'check-status',
        serviceId: statusService.id,
        icon: '🔎'
      });
    }

    // Page Simplification action
    actions.push({
      id: 'act-simplify',
      title: 'Simplify this page',
      subtitle: 'Translate jargon & remove clutter',
      actionType: 'simplify-page',
      icon: '🧠'
    });

    // Explain field action
    actions.push({
      id: 'act-explain',
      title: 'Explain complex field',
      subtitle: 'Understand confusing terminology',
      actionType: 'explain-field',
      icon: '📖'
    });

    return actions;
  }
};
