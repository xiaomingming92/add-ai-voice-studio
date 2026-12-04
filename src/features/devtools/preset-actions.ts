import type {
  AcceptPresetInput,
  AcceptPresetResult,
  AcceptedArtifactPort,
} from "@/core/effect-workflow/artifact";

export class PresetActions<TPalette = unknown> {
  constructor(
    private readonly artifacts: AcceptedArtifactPort<TPalette>,
  ) {}

  publish(
    input: AcceptPresetInput<TPalette>,
  ): Promise<AcceptPresetResult<TPalette>> {
    return this.artifacts.accept(input);
  }
}
