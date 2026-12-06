// Warm quilt synthesizer; WebAudio is created only after a real user gesture.
export class WorkshopAudio {
  constructor(){this.ctx=null;this.master=null;this.sfxBus=null;this.bgmBus=null;this.oscillators=[];this.mode='title';this.noAuto=false;this.muted=false;this.beatClock=0;this.beat=0;this.pending=[];try{this.muted=localStorage.getItem('ppw.mute')==='1';}catch{}}
  get supported(){return typeof window!=='undefined'&&!!(window.AudioContext||window.webkitAudioContext);}
  unlock(){
    if(this.muted||this.noAuto||!this.supported)return false;
    if(!this.ctx){
      const Context=window.AudioContext||window.webkitAudioContext;this.ctx=new Context();this.master=this.ctx.createGain();this.sfxBus=this.ctx.createGain();this.bgmBus=this.ctx.createGain();
      this.master.gain.value=.55;this.sfxBus.gain.value=.26;this.bgmBus.gain.value=.05;this.sfxBus.connect(this.master);this.bgmBus.connect(this.master);this.master.connect(this.ctx.destination);
      const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=680;filter.Q.value=.5;filter.connect(this.bgmBus);
      const a=this.ctx.createOscillator(),b=this.ctx.createOscillator(),ga=this.ctx.createGain(),gb=this.ctx.createGain();a.type='triangle';b.type='sine';ga.gain.value=.24;gb.gain.value=.13;a.connect(ga);b.connect(gb);ga.connect(filter);gb.connect(filter);a.start();b.start();this.oscillators=[a,b];this.setMode(this.mode);
    }
    if(this.ctx.state==='suspended')this.ctx.resume().then(()=>{for(const name of this.pending.splice(0))this.play(name);}).catch(()=>{});return true;
  }
  setMode(mode){this.mode=mode;if(!this.ctx||this.oscillators.length<2)return;const roots={title:[55,82.41],editor:[49,73.42],play:[65.41,98],result:[46.25,69.3]},pair=roots[mode]||roots.title,now=this.ctx.currentTime;this.oscillators[0].frequency.setTargetAtTime(pair[0],now,.18);this.oscillators[1].frequency.setTargetAtTime(pair[1],now,.18);}
  setMuted(value){this.muted=!!value;try{localStorage.setItem('ppw.mute',this.muted?'1':'0');}catch{}this.applyMaster();return this.muted;}
  toggleMute(){return this.setMuted(!this.muted);}
  setNoAuto(value){this.noAuto=!!value;this.applyMaster();}
  applyMaster(){if(!this.ctx||!this.master)return;const now=this.ctx.currentTime;this.master.gain.cancelScheduledValues(now);this.master.gain.setTargetAtTime(this.muted||this.noAuto?0:.55,now,.015);}
  tone(frequency,duration=.1,type='triangle',volume=.1,delay=0,endFrequency=null){
    if(!this.ctx||this.muted||this.noAuto||this.ctx.state!=='running')return;const now=this.ctx.currentTime+delay,osc=this.ctx.createOscillator(),gain=this.ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(frequency,now);if(endFrequency)osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFrequency),now+duration);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+Math.min(.012,duration*.2));gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(this.sfxBus);osc.start(now);osc.stop(now+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  play(name){
    if(!this.ctx||this.muted||this.noAuto)return;if(this.ctx.state==='suspended'){if(this.pending.length<4&&!this.pending.includes(name))this.pending.push(name);return;}
    if(name==='place'){this.tone(330,.06,'triangle',.1);this.tone(495,.11,'sine',.07,.035);}
    else if(name==='rotate')this.tone(410,.045,'square',.045,0,520);
    else if(name==='flip'){this.tone(520,.05,'triangle',.06);this.tone(390,.07,'triangle',.05,.035);}
    else if(name==='invalid'||name==='deadend')this.tone(name==='deadend'?145:180,.2,'sawtooth',.07,0,65);
    else if(name==='undo')this.tone(360,.09,'triangle',.06,0,240);
    else if(name==='hint'){this.tone(660,.12,'sine',.075);this.tone(880,.14,'sine',.06,.08);}
    else if(name==='complete')[392,523.25,659.25,783.99].forEach((f,i)=>this.tone(f,.24,'triangle',.1,i*.085));
    else if(name==='save'){this.tone(440,.08,'sine',.07);this.tone(660,.12,'sine',.06,.06);}
    else if(name==='click')this.tone(390,.035,'square',.04);
  }
  update(dt){if(!this.ctx||this.muted||this.noAuto||this.ctx.state!=='running'||this.mode!=='play')return;this.beatClock-=dt;if(this.beatClock<=0){this.beatClock+=.64;const notes=[220,261.63,329.63,293.66,246.94,329.63,261.63,196];this.tone(notes[this.beat++%notes.length],.2,'triangle',.022);}}
  state(){return{supported:this.supported,created:!!this.ctx,muted:this.muted,mode:this.mode,noAuto:this.noAuto,bgmActive:this.oscillators.length===2};}
}
