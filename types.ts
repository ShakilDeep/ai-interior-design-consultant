
export interface DesignStyle {
  name: string;
  prompt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
}

export interface DetectedObject {
  label: string;
  confidence: number;
  boundingBox: { x: number; y: number; width: number; height: number };
}

export interface RoomAnalysis {
  roomType: string;
  detectedObjects: DetectedObject[];
  dominantColors: string[];
  layoutDescription: string;
}
