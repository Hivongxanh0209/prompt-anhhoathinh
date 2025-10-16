import { GoogleGenAI, Type } from '@google/genai';
import type { Scene, GeminiAnalysisResponse, GeminiSceneResponse } from '../types';

if (!process.env.API_KEY) {
    throw new Error("Biến môi trường API_KEY chưa được đặt. Vui lòng cung cấp API key của bạn.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const textModel = 'gemini-2.5-flash';
const imageModel = 'imagen-4.0-generate-001';

const promptGenerationSchema = {
  type: Type.OBJECT,
  properties: {
    characterDescription: {
      type: Type.STRING,
      description: "The complete and unchangeable 'character sheet' in ENGLISH. It must be hyper-detailed, covering face, hair, every piece of clothing, and body type. This text will be prepended to every single image and video prompt to guarantee 100% consistency. Do not omit any details.",
    },
    settingDescription: {
      type: Type.STRING,
      description: "The complete and unchangeable 'setting sheet' in ENGLISH. It must specify the art style (e.g., 'Hyper-detailed 3D animation, cinematic quality, style of Pixar with a touch of realism, rendered in Unreal Engine 5'), location, time, color palette, and mood. This text is crucial for visual consistency.",
    },
    scenes: {
      type: Type.ARRAY,
      description: "A list of scenes broken down from the script.",
      items: {
        type: Type.OBJECT,
        properties: {
          sceneNumber: { type: Type.INTEGER, description: "The sequence number of the scene." },
          sceneDescription: { type: Type.STRING, description: "A brief description of the main action in the scene, in VIETNAMESE." },
          videoPromptFragment: { type: Type.STRING, description: "The specific action description for the scene in ENGLISH. CRITICAL: DO NOT include character or setting descriptions here, only the action (e.g., 'walking forward', 'looking at the flower')." },
        },
        required: ["sceneNumber", "sceneDescription", "videoPromptFragment"],
      },
    },
  },
  required: ["characterDescription", "settingDescription", "scenes"],
};


export const generatePromptsAndImages = async (
  script: string,
  onSceneUpdate: (scene: Scene, isImageUpdate: boolean) => void
): Promise<void> => {
    // Step 1: Analyze script and generate structured scene data
    const systemInstruction = `You are an expert prompt engineer for generative AI creating a 3D animated film. Your primary goal is ABSOLUTE 100% VISUAL CONSISTENCY for the main character and setting across all scenes. Your output must be a single JSON object.

1.  **Character Sheet Creation (ENGLISH):** In \`characterDescription\`, create an unchangeable "character sheet" for the main character. This is the SINGLE SOURCE OF TRUTH for the character's appearance. It must be EXTREMELY detailed and specific.
    *   **Face:** Exact shape, eye color, nose, mouth, unique features (e.g., freckles, scar over left eye).
    *   **Hair:** Exact style, color, length, texture (e.g., 'messy, shoulder-length, jet black hair with a slight wave').
    *   **Clothing:** Describe every single item of clothing in minute detail: type, fabric, color (use specific shades like 'navy blue' not just 'blue'), logos, patterns, condition (e.g., 'worn leather jacket with a silver zipper').
    *   **Body:** Height, build, posture.

2.  **Setting Sheet Creation (ENGLISH):** In \`settingDescription\`, create an unchangeable "setting sheet". This is the SINGLE SOURCE OF TRUTH for the environment and art style.
    *   **Art Style:** Be extremely specific. Use descriptive phrases like: 'Hyper-detailed 3D animation, cinematic quality, style of Pixar with a touch of realism, rendered in Unreal Engine 5, volumetric lighting, rich color palette'.
    *   **Location & Time:** Specific place (e.g., 'a dense, bioluminescent alien jungle at twilight').
    *   **Atmosphere & Mood:** e.g., 'eerie, mysterious, foggy, with glowing flora casting a soft blue light'.
    *   **Color Palette:** Dominant colors and lighting.

3.  **Scene Breakdown:**
    *   Divide the input script into logical scenes. Each scene will become an 8-second video clip.
    *   For each scene, provide a VIETNAMESE \`sceneDescription\` for user understanding.
    *   For each scene, provide an ENGLISH \`videoPromptFragment\`. **THIS IS CRITICAL:** The fragment must ONLY contain the specific action and camera shot for that scene. It MUST NOT repeat any character or setting details from the sheets above.
    *   **Example \`videoPromptFragment\`:** 'A wide-angle shot of the character cautiously stepping over a glowing root, looking around with wide eyes.' or 'A close-up shot of the character's hand reaching out to touch a floating spore.'

4.  **Final Output:** The entire output must be a single, valid JSON object that strictly adheres to the provided schema. No extra text or explanations.`;

    const promptResponse = await ai.models.generateContent({
        model: textModel,
        contents: `Kịch bản:\n\n${script}`,
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: promptGenerationSchema,
        },
    });

    const analysisResult: GeminiAnalysisResponse = JSON.parse(promptResponse.text);
    
    if (!analysisResult || !analysisResult.scenes || analysisResult.scenes.length === 0) {
        throw new Error("AI không thể phân tích kịch bản. Vui lòng thử lại với kịch bản chi tiết hơn.");
    }
    
    const masterDescription = `${analysisResult.characterDescription}. ${analysisResult.settingDescription}.`;

    const scenesData: Scene[] = analysisResult.scenes.map((s: GeminiSceneResponse) => ({
        id: s.sceneNumber,
        description: s.sceneDescription,
        videoPrompt: `${masterDescription} ${s.videoPromptFragment}. Extremely high detail, cinematic, 8k, 8-second shot.`,
        videoPromptFragment: s.videoPromptFragment,
        imageUrl: null,
    }));
    
    // Initial scenes without images
    scenesData.forEach(scene => onSceneUpdate(scene, false));


    // Step 2: Generate images for each scene sequentially
    for (const scene of scenesData) {
        try {
            const imagePrompt = `Masterpiece still image, cinematic 3D animation. ${masterDescription} The scene depicts: ${scene.videoPromptFragment}. Extremely high detail, 8k render.`;

            const imageGenResponse = await ai.models.generateImages({
                model: imageModel,
                prompt: imagePrompt,
                config: {
                  numberOfImages: 1,
                  outputMimeType: 'image/jpeg',
                  aspectRatio: '16:9',
                },
            });

            if (imageGenResponse.generatedImages && imageGenResponse.generatedImages.length > 0) {
                const base64ImageBytes = imageGenResponse.generatedImages[0].image.imageBytes;
                const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                
                const updatedScene: Scene = { ...scene, imageUrl };
                onSceneUpdate(updatedScene, true);
            }
        } catch (error) {
            console.error(`Lỗi tạo ảnh cho cảnh ${scene.id}:`, error);
            const updatedScene: Scene = { ...scene, imageUrl: 'error' };
            onSceneUpdate(updatedScene, true);
        }
    }
};