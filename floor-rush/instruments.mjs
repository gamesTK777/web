// Our rack is a single gapless stereo clip. One cell = 25 MP3 frames at 48 kHz.
// Eight drums with two variations, then seven samples per instrument. Sustain
// textures use four cells each. Source offsets are seconds, also at 44.1 kHz.
const cell=.6;
const pitchRows={bass:0, brass:1, ivory:2, pluck:3, vowel:4, sky:5, pad:6};
const variants = {
  switch:  {sounds:['bass','brass','vowel','brass'], drums:[0,1,2,3], length:[.55,.54,.46,.57], tail:.12},
  bloom:   {sounds:['bass','ivory','pluck','sky'], drums:[0,1,4,5], length:[.57,.73,.77,.94], tail:.21},
  cherry:  {sounds:['bass','ivory','vowel','brass'], drums:[0,1,2,3], length:[.49,.62,.56,.51], tail:.11},
  orbit:   {sounds:['bass','pluck','vowel','sky'], drums:[0,3,2,4], length:[.43,.56,.53,.72], tail:.17},
  sunrise: {sounds:['bass','brass','ivory','sky'], drums:[0,1,4,3], length:[.55,.54,.69,.83], tail:.18}
};

export function buildKit(buffer,id) {
  const kit=variants[id];
  // Some mobile decoders keep the encoder delay. Locate the leading
  // transient once, so all drum attacks remain instant on those devices.
  const left=buffer.getChannelData(0);
  let start=0;
  while (start<buffer.sampleRate*.04 && Math.abs(left[start])<.008) start++;
  if(!kit || Math.abs(buffer.duration-51.6)>.12 || start>=buffer.sampleRate*.04)
    throw Error('鍵盤の音源を正しく読み込めませんでした。再読み込みしてください。');
  const lead=Math.max(0,(start-18)/buffer.sampleRate);
  const slice=(index,rate=1,cells=1)=>({
    buffer,offset:index*cell+lead,rate,span:(cell*cells-.009)/rate
  });
  return {
    ...kit,
    drum(index,take=0,rate=1) {return slice(index+8*(take&1),rate);},
    tone(instrument,midi) {
      const i=Math.max(0,Math.min(6,Math.round((midi-45)/6)));
      const row=pitchRows[instrument];
      const cells=row===6 ? 4 : 1;
      return slice(16+row*7+i*cells,2**((midi-(45+i*6))/12),cells);
    }
  };
}
