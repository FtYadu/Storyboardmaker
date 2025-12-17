export enum ImageSize {
  Size1K = "1K",
  Size2K = "2K",
  Size4K = "4K"
}

export enum AspectRatio {
  Ratio16_9 = "16:9",
  Ratio1_1 = "1:1",
  Ratio9_16 = "9:16",
  Ratio4_3 = "4:3",
  Ratio3_4 = "3:4"
}

export interface Scene {
  id: string;
  sceneNumber: number;
  visualDescription: string;
  animationPrompt: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
}

export interface StoryboardPlan {
  title: string;
  scenes: Scene[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface MediaInput {
  file: File | null;
  base64: string | null;
  mimeType: string | null;
}
