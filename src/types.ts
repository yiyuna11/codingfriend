/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlockInfo {
  name: string;
  category: string;
  color: string; // hex value
  textColor?: string;
  isNesting?: boolean;
  innerLabelBefore?: string;
  innerLabelAfter?: string;
  childrenBlocks?: BlockInfo[];
}

export interface QuizOption {
  id: string;
  block: BlockInfo;
  feedback: string;
}

export interface Quiz {
  id: string;
  difficulty: '하' | '중' | '상';
  level: number;
  title: string;
  situation: string;
  goal: string;
  baseBlock: BlockInfo;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}
