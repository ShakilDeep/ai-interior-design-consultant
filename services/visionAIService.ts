import { DetectedObject, RoomAnalysis } from '../types';

const MOCK_DETECTED_OBJECTS: DetectedObject[] = [
  {
    label: 'sofa',
    confidence: 0.95,
    boundingBox: { x: 50, y: 200, width: 300, height: 150 },
  },
  {
    label: 'coffee table',
    confidence: 0.88,
    boundingBox: { x: 150, y: 300, width: 100, height: 50 },
  },
  {
    label: 'window',
    confidence: 0.92,
    boundingBox: { x: 400, y: 100, width: 150, height: 200 },
  },
];

const MOCK_ROOM_ANALYSIS: RoomAnalysis = {
  roomType: 'Living Room',
  detectedObjects: MOCK_DETECTED_OBJECTS,
  dominantColors: ['#A7C7E7', '#F0F8FF', '#D3D3D3'],
  layoutDescription: 'A cozy living room with a sofa facing a coffee table, and a large window on the right side.',
};

export const analyzeRoomImage = async (base64Image: string, mimeType: string): Promise<RoomAnalysis> => {
  console.warn("DEMO MODE: Simulating advanced object recognition and scene understanding. Returning mock data.");
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500)); // Simulate processing time
  return MOCK_ROOM_ANALYSIS;
};
