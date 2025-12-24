// Existing types...

export type ActiveTab =
  | 'home'
  | 'learning'
  | 'journal'
  | 'settings'
  | 'sensemaking-lab';

export type SensemakingLabDraft = {
  rawQuestion: string;
  focalQuestion: string;
  whatChanged: string;
  nextAction: string;
  falsifier: string;
  updatedAt: number;
};

export type SensemakingLabSession = {
  id: string;
  createdAt: number;
  draft: SensemakingLabDraft;
};
