export type AgentMode = "plan" | "build";

export interface AgentConfig {
  webhookUrl: string;
  webhookSecret: string;
  modelName: string;
  workspace: string;
}

export interface AgentReply {
  text: string;
  raw: unknown;
}
