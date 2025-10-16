export interface Scene {
  id: number;
  description: string;
  videoPrompt: string;
  videoPromptFragment: string;
  imageUrl: string | null;
}

export interface GeminiSceneResponse {
    sceneNumber: number;
    sceneDescription: string;
    videoPromptFragment: string;
}

export interface GeminiAnalysisResponse {
    characterDescription: string;
    settingDescription: string;
    scenes: GeminiSceneResponse[];
}
