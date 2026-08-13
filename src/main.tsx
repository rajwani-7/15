import {useEffect,useState,type MouseEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {stories,Story} from './data/states';
import './style.css';
import './overrides.css';

const order=stories.map(s=>s.id);
const portraitMap:Record<string,string>={gj:'/sardar-vallabhbhai-patel.jpg',uk:'/portraits/uk.jpg',hr:'/portraits/hr.jpg',up:'/portraits/up.jpg',tn:'/portraits/tn.jpg',br:'/portraits/br.jpg',ap:'/portraits/ap.jpg',tg:'/portraits/tg.jpg',jh:'/portraits/jh.jpg',hp:'/portraits/hp.jpg',tr:'/portraits/tr.jpg',ka:'/portraits/ka.jpg',wb:'/portraits/wb.jpg',cg:'/portraits/cg.jpg',mp:'/portraits/mp.jpg',as:'/portraits/as.jpg',mh:'/portraits/mh.jpg',jk:'/portraits/jk.jpg',mn:'/portraits/mn.jpg',ml:'/portraits/ml.jpg'};
// Calibrated to the portrait centres in india-map-reference-8k.jpg.
const boardPoints:Record<string,[number,number]>={jk:[43.7,9.2],hp:[46.2,19.2],pb:[43.1,27.1],uk:[51.2,25.1],hr:[47.9,33.5],rj:[35.8,43.8],up:[51.1,38.5],br:[62.1,44.2],sk:[68.8,34.9],gj:[33.8,52.6],mp:[46.8,51.1],cg:[57.7,55.5],jh:[63.4,53],wb:[70.4,54],as:[76.4,37.6],ar:[86.5,31],ml:[75.5,43],mn:[84.5,44.5],mz:[83.4,52.1],tr:[77.5,47.7],nl:[82.2,39.8],or:[62.2,61.6],mh:[45,64.5],ga:[42.8,73.8],ka:[49.1,74.3],tg:[54.1,65],ap:[58.3,74.4],tn:[52.4,84.1],kl:[48.2,88.2]};
const compactStates=new Set(['sk','ar','as','ml','mn','mz','tr','nl','ga']);
const mapPoint=(story:Story):[number,number]=>boardPoints[story.id]||[story.pos[0],story.pos[1]];
const initials=(fighter:string)=>fighter.split(' ').filter(word=>word.length>2).slice(0,2).map(word=>word[0]).join('');
const musicTracks=[{id:'sare-jahan-se-acha',label:'Sare Jahan Se Achha',src:'/audio/sare-jahan-se-acha.ogg'},{id:'vande-mataram',label:'Vande Mataram · instrumental',src:'/audio/vande-mataram.ogg'}] as const;

function Chakra(){return <span className="chakra" aria-hidden="true">☸</span>}

function BackgroundMusic({enabled,src}:{enabled:boolean;src:string}){
  useEffect(()=>{
    if(!enabled)return;
    const audio=new Audio(src);
    audio.autoplay=true;
    audio.loop=true;
    audio.preload='auto';
    audio.volume=.32;
    audio.setAttribute('playsinline','');
    let disposed=false;
    const tryStart=()=>{
      if(disposed)return;
      audio.muted=false;
      void audio.play().catch(()=>{
        // Muted autoplay is allowed by browsers; unmute on the first gesture.
        audio.muted=true;
        void audio.play().catch(()=>{});
      });
    };
    const unlock=()=>{
      if(disposed)return;
      audio.muted=false;
      void audio.play().catch(()=>{});
    };
    tryStart();
    window.addEventListener('pointerdown',unlock);
    window.addEventListener('keydown',unlock);
    window.addEventListener('touchstart',unlock,{passive:true});
    return()=>{
      disposed=true;
      window.removeEventListener('pointerdown',unlock);
      window.removeEventListener('keydown',unlock);
      window.removeEventListener('touchstart',unlock);
      audio.pause();
      audio.currentTime=0;
      audio.src='';
    };
  },[enabled,src]);
  return null;
}

function IndiaMap({onSelect,seen,active}:{onSelect:(s:Story)=>void;seen:Set<string>;active?:string}){
  const chooseNearest=(event:MouseEvent<HTMLDivElement>)=>{
    const r=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-r.left)/r.width*100;
    const y=(event.clientY-r.top)/r.height*100;
    let nearest=stories[0],distance=Infinity;
    for(const story of stories){const point=mapPoint(story);const d=Math.hypot(point[0]-x,point[1]-y);if(d<distance){distance=d;nearest=story}}
    if(distance<12)onSelect(nearest);
  };
  return <div className="map-wrap" aria-label="Interactive map of India"><div className="map-poster image-poster"><div className="map-stage" onClick={chooseNearest}><img className="map-image" src="/india-map-reference-8k.jpg" alt="India map with freedom-fighter portraits integrated in the reference composition"/><svg className="map-hit-layer" viewBox="0 0 100 100" preserveAspectRatio="none" role="list" aria-label="Clickable regions on the map">{stories.map(s=>{const[x,y]=mapPoint(s);return <g key={s.id} role="listitem"><circle tabIndex={0} aria-label={`${s.state}: discover its story`} className={`state-dot ${seen.has(s.id)?'seen':''} ${active===s.id?'selected':''}`} cx={x} cy={y} r={compactStates.has(s.id)?'1.05':'1.5'} onClick={e=>{e.stopPropagation();onSelect(s)}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onSelect(s)}}/><title>{s.state} — Discover its story</title></g>})}</svg></div></div><p className="map-note">Click a region to discover its story</p></div>;
}

function Overlay({story,onClose,onNavigate,index}:{story:Story;onClose:()=>void;onNavigate:(d:number)=>void;index:number}){
  return <section className="overlay" role="dialog" aria-modal="true" aria-label={`${story.state} story`}><button className="back" onClick={onClose}>← Back to India</button><div className={`portrait ${story.portrait?'portrait-photo':''}`}>{story.portrait?<img src={story.portrait} alt={`Portrait of ${story.fighter}`}/>:<div className="portrait-mark">{initials(story.fighter)}</div>}<div className="portrait-wash"/><span>ARCHIVE / STORY</span>{story.portraitCredit&&<small>{story.portraitCredit}</small>}</div><article className="story"><p className="eyebrow">{story.state}</p><h2>{story.fighter}</h2><h3>{story.title}</h3><p className="copy">{story.story}</p><div className="region-card"><div className="region-mini"><img src="/india-map-reference-8k.jpg" alt={`India map with ${story.state} region`}/><b>{story.state}</b></div><div><p className="eyebrow">{story.id==='gj'?'Region of courage':'Regional story'}</p><p>{story.id==='gj'?'From Kheda to Bardoli, Gujarat became a stage for disciplined, non-violent resistance.':`${story.fighter} is remembered through the ${story.movement.toLowerCase()} and the legacy it left in ${story.state}.`}</p></div></div><dl><div><dt>Born</dt><dd>{story.born}</dd></div><div><dt>Known for</dt><dd>{story.movement}</dd></div><div><dt>Legacy</dt><dd>{story.legacy}</dd></div></dl><a href={story.source} target="_blank" rel="noreferrer">Historical source ↗</a><footer><button onClick={()=>onNavigate(-1)}>← Previous</button><span>{String(index+1).padStart(2,'0')} / {stories.length}</span><button onClick={()=>onNavigate(1)}>Next →</button></footer></article></section>;
}

const enrichStory=(s:Story):Story=>s.portrait?s:{...s,portrait:portraitMap[s.id],portraitCredit:portraitMap[s.id]?'Archival thumbnail: Wikimedia Commons':''};
const storyFromHash=()=>{const id=window.location.hash.match(/^#story\/(.+)$/)?.[1];return id?stories.find(s=>s.id===id)||null:null};

function App(){
  const[active,setActive]=useState<Story|null>(()=>{const s=storyFromHash();return s?enrichStory(s):null});
  const[seen,setSeen]=useState<Set<string>>(()=>new Set(JSON.parse(localStorage.getItem('heroes-seen')||'[]')));
  const[journey,setJourney]=useState(false);
  // Sound is on for every fresh page load. Clicking Off turns it off immediately.
  const[music,setMusic]=useState(true);
  const[trackId,setTrackId]=useState(()=>localStorage.getItem('heroes-track')||musicTracks[0].id);
  const currentTrack=musicTracks.find(track=>track.id===trackId)||musicTracks[0];
  const select=(s:Story)=>{const enriched=enrichStory(s);window.history.pushState({story:s.id},'',`#story/${s.id}`);setActive(enriched);setSeen(p=>{const n=new Set(p).add(s.id);localStorage.setItem('heroes-seen',JSON.stringify([...n]));return n})};
  useEffect(()=>{const onRoute=()=>{const s=storyFromHash();setActive(s?enrichStory(s):null)};window.addEventListener('popstate',onRoute);window.addEventListener('hashchange',onRoute);return()=>{window.removeEventListener('popstate',onRoute);window.removeEventListener('hashchange',onRoute)}},[]);
  useEffect(()=>{localStorage.setItem('heroes-track',trackId)},[trackId]);
  useEffect(()=>{if(!journey)return;const t=window.setInterval(()=>{const next=stories[(Math.max(0,order.indexOf(active?.id||order[0]))+1)%stories.length];select(next)},5000);return()=>clearInterval(t)},[journey,active?.id]);
  const nav=(d:number)=>{if(!active)return;select(stories[(order.indexOf(active.id)+d+stories.length)%stories.length])};
  const closeStory=()=>{window.history.pushState({},'',window.location.pathname+window.location.search);setActive(null);setJourney(false)};
  const complete=seen.size===stories.length;
  return <main><BackgroundMusic enabled={music} src={currentTrack.src}/><header><a href="#top" className="brand"><Chakra/> Many Heroes</a><nav><a href="#explore">Explore</a><button onClick={()=>setJourney(v=>!v)}>{journey?'Pause journey':'Journey'}</button><select className="music-select" aria-label="Choose independence song" value={trackId} onChange={e=>setTrackId(e.target.value)}><option value="sare-jahan-se-acha">Sare Jahan Se Achha</option><option value="vande-mataram">Vande Mataram · instrumental</option></select><button aria-label="Toggle music" onClick={()=>setMusic(v=>!v)}>{music?'🔊 Music on':'🔇 Music off'}</button></nav></header><div className="grain"/><section id="top" className="hero"><p className="date">80th</p><h1>HAPPY <em>INDEPENDENCE DAY</em></h1><p className="intro">Explore the stories of courage, sacrifice and freedom across India.</p><div id="explore"><IndiaMap onSelect={select} seen={seen} active={active?.id}/></div><div className="action-row"><button className="primary" onClick={()=>{setJourney(true);select(stories[0])}}>Start the journey <span>→</span></button><p>Stories discovered <b>{String(seen.size).padStart(2,'0')} / {stories.length}</b></p></div></section><section className="about"><p className="eyebrow">A living remembrance</p><h2>India’s freedom was not one story.</h2><p>made by RAJWANI</p></section>{complete&&<section className="final"><p className="date">The journey is complete</p><h2>Many heroes.<br/><i>One India.</i></h2><p>Different lands. Different stories. Different struggles. One dream of freedom.</p><b>JAI HIND</b></section>}{active&&<Overlay story={active} index={order.indexOf(active.id)} onClose={closeStory} onNavigate={nav}/>}</main>;
}

createRoot(document.getElementById('root')!).render(<App/>);
