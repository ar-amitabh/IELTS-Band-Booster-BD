/**
 * The essay being written, kept in this page's memory so that opening another
 * tab of the app, or signing in for AI comments, never loses it.
 */
export interface WritingDraft {
  essay: string;
  promptId: string;
  isCustomPrompt: boolean;
  customPrompt: string;
}

let current: WritingDraft | null = null;

export const getWritingDraft = () => current;
export const setWritingDraft = (draft: WritingDraft) => {
  current = draft;
};
