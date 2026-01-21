import { BaseAIEngine, execCommand } from "./base.ts";
import type { AIResult, EngineOptions } from "./types.ts";

/**
 * GitHub Copilot CLI AI Engine
 *
 * Uses the standalone `copilot` CLI (https://github.com/github/copilot-cli).
 *
 * Notes:
 * - Ralphy runs engines non-interactively (stdin closed), so we must enable auto-approval.
 * - Copilot CLI supports non-interactive prompts via `-p/--prompt`.
 */
export class CopilotEngine extends BaseAIEngine {
	name = "GitHub Copilot CLI";
	cliCommand = "copilot";

	async execute(prompt: string, workDir: string, options?: EngineOptions): Promise<AIResult> {
		const args: string[] = [
			"--no-color",
			"--no-ask-user",
			"--stream",
			"off",
			// Enable full permissions for non-interactive execution
			"--yolo",
		];

		if (options?.modelOverride) {
			args.push("--model", options.modelOverride);
		}

		args.push("-p", prompt);

		const { stdout, stderr, exitCode } = await execCommand(this.cliCommand, args, workDir);
		const output = (stdout + stderr).trim();

		if (exitCode !== 0) {
			return {
				success: false,
				response: "",
				inputTokens: 0,
				outputTokens: 0,
				error: output || `Copilot CLI exited with code ${exitCode}`,
			};
		}

		return {
			success: true,
			response: output || "Task completed",
			inputTokens: 0,
			outputTokens: 0,
		};
	}
}
