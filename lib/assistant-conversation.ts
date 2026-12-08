export const assistantName = 'Atlas'

export interface AssistantMessage {
  role: 'user' | 'assistant'
  content: string
}

export const assistantTurnLimit = 3000
export const assistantHistoryLimit = 12
