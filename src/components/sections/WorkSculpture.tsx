import coreArtwork from '../../assets/work-ai-core.png';

export function WorkSculpture({running}:{running:boolean}) {
  return <div className="work-spiral-sculpture" data-running={running} aria-hidden="true"><img className="work-spiral-sculpture-art" src={coreArtwork} alt="" loading="lazy" decoding="async" draggable={false}/></div>;
}
