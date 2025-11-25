
export interface Step {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export enum TabView {
  GUIDE = 'GUIDE',
  INTEGRATION = 'INTEGRATION',
  STUDIO = 'STUDIO',
  SETTINGS = 'SETTINGS'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64
  audioData?: string; // Base64 PCM
  videoUri?: string;
  groundingLinks?: Array<{title: string, uri: string}>;
}

export enum StudioMode {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  EDIT = 'EDIT',
  CANVAS = 'CANVAS'
}
