import { projectWorkflowView } from "@/core/business-workflow/projection";
import type {
  BusinessWorkflowInstance,
  BusinessWorkflowView,
  WorkflowRevision,
} from "@/core/business-workflow/types";

export interface WorkflowReadback<TStatus extends string> {
  view: BusinessWorkflowView<TStatus>;
  revision: WorkflowRevision;
}

export function readWorkflow<TStatus extends string>(
  instance: BusinessWorkflowInstance<TStatus>,
): WorkflowReadback<TStatus> {
  return {
    view: projectWorkflowView(instance),
    revision: instance.revision,
  };
}
