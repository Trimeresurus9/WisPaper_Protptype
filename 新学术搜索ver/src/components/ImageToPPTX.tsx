import React, { useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { Pause, Play, Spline } from 'lucide-react';
import { ImageToPptxDemo, imageToPptxDemoFrames, imageToPptxPosterFrame } from './image-to-pptx/ImageToPptxDemo';
import { strings } from './image-share/api';
import type { Locale, Format } from './image-share/types';

export function ImageDemo({ locale, format }: { locale: Locale; format: Format }) {
  const player = useRef<PlayerRef>(null);
  const t = strings(locale);
  const [autoplay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(autoplay);
  function toggle() {
    if (playing) player.current?.pause();
    else player.current?.play();
    setPlaying(!playing);
  }
  return (
    <div className="im-animation">
      {format === 'pptx' ? (
        <Player
          ref={player}
          component={ImageToPptxDemo}
          durationInFrames={imageToPptxDemoFrames}
          compositionWidth={900}
          compositionHeight={420}
          fps={30}
          autoPlay={autoplay}
          initialFrame={autoplay ? 0 : imageToPptxPosterFrame}
          loop
          initiallyMuted
          numberOfSharedAudioTags={0}
          controls={false}
          clickToPlay={false}
          acknowledgeRemotionLicense
          style={{ width: '100%', aspectRatio: '900/420' }}
        />
      ) : (
        <div className="im-svg-demo" data-playing={playing}>
          <span><Spline size={15} aria-hidden="true" />SVG</span>
          <img src="/tool-figures/optics.svg" alt={t('双光路干涉实验装置', 'Two-beam interferometer')} />
        </div>
      )}
      <button
        aria-label={playing ? t('暂停演示动画', 'Pause animation') : t('播放演示动画', 'Play animation')}
        onClick={toggle}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
    </div>
  );
}
