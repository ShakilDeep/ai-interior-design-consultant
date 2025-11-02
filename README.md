# AI Interior Design Consultant

This project is an AI-powered interior design consultant application that allows users to upload an image of their room and receive design suggestions based on various styles. It leverages Google's Gemini API for image generation and chat-based design refinement.

## Features

- **Image Upload**: Users can upload an image of their room (PNG, JPG, WEBP).
- **Style Selection**: The application generates different design styles for the uploaded room image.
- **Image Comparison**: A before-and-after slider allows users to compare the original room with the AI-generated design.
- **Chat-based Refinement**: Users can interact with an AI chatbot to refine the generated design by providing natural language instructions.
- **Room Analysis (Mocked)**: The application includes a mocked Vision AI service for analyzing room characteristics like room type, detected objects, dominant colors, and layout description.

## Technologies Used

- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS (inferred from class names in `App.tsx`)
- **AI Services**: Google Gemini API (for image generation and chat), Vision AI (mocked for room analysis)
- **Build Tool**: Vite

## Setup and Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd ai-interior-design-consultant
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Variables**: Create a `.env.local` file in the root directory and add your Gemini API key:
    ```
    GEMINI_API_KEY=YOUR_GEMINI_API_KEY
    ```
    *Note: The application currently uses mocked API responses due to a quota issue with the provided API key. To enable full functionality, ensure your Gemini API key has billing enabled.*

4.  **Run the development server**:
    ```bash
    npm run dev
    ```
    The application will be accessible at `http://localhost:3000`.

## Project Structure

-   `public/`: Static assets.
-   `src/`:
    -   `App.tsx`: Main application component.
    -   `index.tsx`: Entry point of the React application.
    -   `components/`: Reusable React components (e.g., `Icons.tsx`).
    -   `services/`: AI service integrations (`geminiService.ts`, `visionAIService.ts`).
    -   `types.ts`: TypeScript type definitions.
    -   `constants.ts`: Application constants (e.g., `DESIGN_STYLES`, `LOADING_MESSAGES`).
-   `vite.config.ts`: Vite build configuration.
-   `package.json`: Project dependencies and scripts.
-   `tsconfig.json`: TypeScript configuration.

## Usage

1.  Upload an image of your room.
2.  Select a design style from the carousel.
3.  Use the image comparator to see the transformation.
4.  Chat with the AI to refine the design further.
