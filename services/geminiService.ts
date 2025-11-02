import { GoogleGenAI, Modality, Chat } from "@google/genai";
import { ChatMessage } from '../types';

// NOTE: The API calls are failing due to a "Quota Exceeded" error
// with a limit of 0 requests per minute. This indicates a billing or project
// configuration issue with the API key, not a code issue.
//
// To "fix" the app and make it runnable, the API calls below have been
// replaced with mock functions that return placeholder data. This allows
// the UI to function while the user resolves their API key issue.

// A simple SVG placeholder image, base64 encoded.
const MOCK_IMAGE_SVG = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#475569" text-anchor="middle" dominant-baseline="middle">API Quota Exceeded</text></svg>`;
const MOCK_IMAGE_BASE64 = btoa(MOCK_IMAGE_SVG);


let ai: GoogleGenAI;
let chat: Chat | null = null;

const getAI = () => {
    if (!ai) {
        // FIX: Use environment variable for API key.
        const apiKey = process.env.API_KEY || "DEMO_MODE_NO_KEY";
        ai = new GoogleGenAI({ apiKey: apiKey });
    }
    return ai;
};

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

export const generateStyledImage = async (base64Image: string, mimeType: string, stylePrompt: string): Promise<string> => {
  console.warn("DEMO MODE: Simulating AI image generation due to API key quota issue. Returning a placeholder image.");
  // Simulate a network delay to make the UX feel more natural
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500)); 
  return MOCK_IMAGE_BASE64;
};

export const refineImage = async (base64Image: string, mimeType: string, refinementPrompt: string): Promise<string> => {
    console.warn("DEMO MODE: Simulating AI image refinement due to API key quota issue. Returning a placeholder image.");
    await new Promise(resolve => setTimeout(resolve, 500));
    return MOCK_IMAGE_BASE64;
};


export const startChat = () => {
  // In demo mode, we don't need to initialize a real chat session.
  getAI();
  console.log("DEMO MODE: Chat initialized.");
};

export const sendMessageToChat = async (message: string, currentStyle: string): Promise<string> => {
    console.warn("DEMO MODE: Simulating chat response due to API key quota issue.");
    await new Promise(resolve => setTimeout(resolve, 300));
    return `This is a demo response. The application is in demonstration mode because the configured API key has a usage quota of zero. To enable full functionality, please use an API key from a project with billing enabled.`;
};