export enum AppState {
  LANDING = 'LANDING',
  UPLOAD = 'UPLOAD',
  CONFIGURE = 'CONFIGURE',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface HeadshotStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string;
}

export interface GenerationResult {
  imageUrl: string;
  originalPrompt: string;
}

export const PRESET_STYLES: HeadshotStyle[] = [
  {
    id: 'corporate',
    name: 'Corporate Grey',
    description: 'Clean, professional studio look with a neutral grey backdrop.',
    prompt: 'Attire: Professional business suit. Background: Clean, solid neutral grey studio backdrop. Lighting: Even, soft studio lighting. Vibe: Executive, trustworthy, polished.',
    icon: 'briefcase'
  },
  {
    id: 'tech',
    name: 'Modern Tech',
    description: 'Smart casual attire in a bright, modern office environment.',
    prompt: 'Attire: Modern smart casual (e.g., quality blazer, tech-company style). Background: Blurred modern office interior with glass elements and depth of field. Lighting: Bright, natural, soft window light.',
    icon: 'monitor'
  },
  {
    id: 'outdoor',
    name: 'Outdoor Natural',
    description: 'Friendly vibe with natural lighting and blurred greenery.',
    prompt: 'Attire: Professional but approachable. Background: Softly blurred outdoor park or urban garden environment (bokeh). Lighting: Warm natural golden hour sunlight.',
    icon: 'sun'
  },
  {
    id: 'studio-bw',
    name: 'Cinematic B&W',
    description: 'High-contrast, artistic black and white portrait.',
    prompt: 'Style: Professional black and white photography. Lighting: Dramatic, high-contrast studio lighting with rim light. Vibe: Artistic, serious, author/actor headshot style.',
    icon: 'camera'
  }
];