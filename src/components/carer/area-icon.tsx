import Svg, { Circle, Path } from 'react-native-svg';
import { sizes } from '@/theme/tokens';

const paths = {
  phone: 'M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z',
  accessibilityPerson: 'M14 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM3 8l9 2 9-2m-9 2v5m0 0-4 7m4-7 4 7',
  unlink: 'm2 2 20 20M10 6l2-2a5 5 0 0 1 7 7l-2 2m-3 5-2 2a5 5 0 0 1-7-7l2-2',
  logout: 'M9 3H4v18h5m6-15 6 6-6 6M8 12h13',
  settings: 'm9 3-1 3-3 1v4l3 1 1 3h4l1-3 3-1V7l-3-1-1-3ZM13 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  textSize: 'm3 19 5-14 5 14M5 14h6m4 5 3-8 3 8m-5-3h4',
  contrast: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 0v20',
  audio: 'M11 4 6 8H3v8h3l5 4ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  play: 'M8 5v14l11-7Z',
  copy: 'M9 9h12v13H9ZM15 9V2H3v14h6',
  refresh: 'M21 10a9 9 0 1 0 0 5M21 3v7h-7',
  shield: 'M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6ZM8 12l3 3 5-6',
  back: 'm15 5-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  camera: 'M3 7h4l2-3h6l2 3h4v14H3ZM16 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  keyboard: 'M2 5h20v14H2ZM6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M7 16h10',
  send: 'M4 12h16m-6-6 6 6-6 6',
  help: 'M9 8a3 3 0 0 1 6 0c0 2-3 2-3 4m0 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  activities: 'M4 5h16v16H4ZM8 2v6m8-6v6M4 10h16M8 14h2m4 0h2m-8 4h2',
  accessibility: 'M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  device: 'M7 2h10v20H7ZM10 5h4m-3 14h2',
  profiles: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M13 3.1a4 4 0 0 1 0 7.8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  support: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  bookOpen: 'M12 6c-2-1.5-4.5-2-8-2v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2Zm0 0v13m-6-11c1.5.1 2.7.4 4 1m-4 2c1.5.1 2.7.4 4 1m8-5c-1.5.1-2.7.4-4 1m4 2c-1.5.1-2.7.4-4 1',
  heartHandshake: 'M12 20s-7.5-4.7-7.5-9.5A4.5 4.5 0 0 1 12 7.7a4.5 4.5 0 0 1 7.5 2.8C19.5 15.3 12 20 12 20Zm-4.5-6 2.5 2.5 2-2 2 2 2.5-2.5m-4.5 2v3',
  bell: 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5ZM10 20h4',
  more: 'M12 4h.01M12 12h.01M12 20h.01',
  plus: 'M12 3v18M3 12h18',
  chevron: 'm9 4 8 8-8 8',
  chevronDown: 'm5 9 7 7 7-7',
  chevronUp: 'm5 15 7-7 7 7',
  info: 'M9 18h6m-5 3h4M9 15c0-3-3-3-3-7a6 6 0 0 1 12 0c0 4-3 4-3 7M10 8l2 2 2-2m-2 2v5',
  lightbulb: 'M9 18h6m-5 3h4M9 15c0-3-3-3-3-7a6 6 0 0 1 12 0c0 4-3 4-3 7',
  pencil: 'm15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14Z',
  imagePlus: 'M14 3H3v18h18V10M3 17l6-6 5 5 3-3 4 4M18 2v6m-3-3h6M7 7h.01',
  sparkles: 'm10 3 2.5 6.5L19 12l-6.5 2.5L10 21l-2.5-6.5L1 12l6.5-2.5ZM20 2v6m-3-3h6',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  check: 'm5 12 4 4L19 6',
  lock: 'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  steps: 'm3 5 2 2 3-4m3 2h10M3 12l2 2 3-4m3 2h10M3 19l2 2 3-4m3 2h10',
  drag: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
} as const;
export type AreaIconName = keyof typeof paths;
export function AreaIcon({ name, color, size = sizes.icon, backdrop }: {
  name: keyof typeof paths; color: string; size?: number; backdrop?: { size: number; color: string };
}) {
  const canvasSize = backdrop?.size ?? size;
  const viewSize = 24 * canvasSize / size;
  const origin = (24 - viewSize) / 2;
  return <Svg width={canvasSize} height={canvasSize} viewBox={`${origin} ${origin} ${viewSize} ${viewSize}`} accessible={false}>
    {backdrop && <Circle cx={12} cy={12} r={viewSize / 2} fill={backdrop.color} />}
    {name === 'contrast' && <Path d="M12 2a10 10 0 0 0 0 20Z" fill={color} />}
    <Path d={paths[name]} fill="none" stroke={color} strokeWidth={sizes.stroke} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
