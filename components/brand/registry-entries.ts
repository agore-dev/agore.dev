export type PresetId = 'brand' | 'mark' | 'logo' | 'tokens';

/**
 * Real registry entries, mirroring registry.json / public/r/*.json exactly.
 * Every command and target path below is verifiable against the published
 * registry build output. Shared by the interactive terminal (client) and the
 * brand page (server) so both render identical content.
 */
export const REGISTRY_PRESETS: Record<PresetId, { label: string; command: string; files: string[] }> = {
  brand: {
    label: '@agore/agore-brand',
    command: 'pnpm dlx shadcn@latest add @agore/agore-brand --overwrite',
    files: [
      'assets/agore/agore-symbol.svg',
      'assets/agore/agore-symbol-dark.svg',
      'assets/agore/agore-lockup.svg',
      'assets/agore/agore-lockup-dark.svg',
      'assets/agore/agore-skill-lockup.svg',
      'assets/agore/agore-skill-lockup-dark.svg',
      'assets/agore/agore-eval-lockup.svg',
      'assets/agore/agore-eval-lockup-dark.svg',
      'assets/agore/app-icon.svg',
      'src/data/agore-projects.json',
    ],
  },
  mark: {
    label: '@agore/agore-mark',
    command: 'pnpm dlx shadcn@latest add @agore/agore-mark --overwrite',
    files: [
      'components/agore/agore-mark.tsx',
      'public/brand/agore-symbol.svg',
      'public/brand/agore-symbol-dark.svg',
      'public/app-icon.svg',
    ],
  },
  logo: {
    label: '@agore/agore-logo',
    command: 'pnpm dlx shadcn@latest add @agore/agore-logo --overwrite',
    files: [
      'components/brand/logo.tsx',
      'public/brand/agore-lockup.svg',
      'public/brand/agore-lockup-dark.svg',
      'public/brand/agore-skill-lockup.svg',
      'public/brand/agore-skill-lockup-dark.svg',
      'public/brand/agore-eval-lockup.svg',
      'public/brand/agore-eval-lockup-dark.svg',
    ],
  },
  tokens: {
    label: '@agore/agore-tokens',
    command: 'pnpm dlx shadcn@latest add @agore/agore-tokens --overwrite',
    files: ['styles/agore-tokens.css'],
  },
};

export const REGISTRY_PRESET_IDS = Object.keys(REGISTRY_PRESETS) as PresetId[];
