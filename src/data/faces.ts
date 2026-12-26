import type { SpeakerId } from './plum.ts';

const files = import.meta.glob<{ default: ImageMetadata }>('../../design/art/face-*.png', { eager: true });
/** Two-ink portraits. The craft speakers are printed on blue and the code speakers on coral. */
export const FACES = Object.fromEntries(
  Object.entries(files).map(([path, file]) => [path.match(/face-(\w+)/)![1], file.default]),
) as Partial<Record<SpeakerId, ImageMetadata>>;
