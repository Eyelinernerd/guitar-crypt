'use strict';
(()=>{
const KEY='guitarCrypt_v1', today=()=>keyOf(new Date()), keyOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function shift(k,n){let [y,m,d]=k.split('-').map(Number),x=new Date(y,m-1,d);x.setDate(x.getDate()+n);return keyOf(x)}
const uid=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
const exercises=[
{id:'chromatic',name:'The Candle Ladder',time:'4 min',level:'Beginner',summary:'One-finger-at-a-time chromatic climb across all six strings.',tab:'e|--1--2--3--4--|  high e\nB|--1--2--3--4--|\nG|--1--2--3--4--|\nD|--1--2--3--4--|\nA|--1--2--3--4--|\nE|--1--2--3--4--|  low E',steps:['Hold the guitar comfortably. The six strings are tuned E–A–D–G–B–e, thickest to thinnest.','On thick low E, place your index finger just behind fret 1 and pick once. Keep your thumb relaxed behind the neck.','Add middle finger at fret 2, ring finger at fret 3 and little finger at fret 4. Pick each note separately and aim for a clear sound without squeezing.','Repeat the same 1–2–3–4 pattern on A, D, G, B, then thin high e. Move slowly and keep each fingertip close to its fret wire.','If comfortable, reverse 4–3–2–1 on each string. Skip the reverse if it feels awkward; this is a gentle introduction.'],tip:'One fret per finger: index 1, middle 2, ring 3, little 4. Original exercise, not a song transcription.'},
{id:'open-strings',name:'The Six Lanterns',time:'2 min',level:'Beginner',summary:'Gentle open-string picking to learn string names and control.',tab:'e|--0-----------0---|\nB|-----0-----0------|\nG|--------0---------|\nD|------------------|\nA|------------------|\nE|------------------|',steps:['Rest your picking hand lightly near the bridge and keep shoulders and wrist loose.','Pick the open high e string (thinnest string) once. Do not fret it; “0” means open.','Pick B, then G, then B, then high e, following the tab left to right. Let each note ring briefly.','Repeat evenly and softly. With a pick, use a small relaxed downstroke; fingers are fine too.','Name the strings as you go: high e, B, G, B, high e.'],tip:'This short pattern uses only the three thinnest strings and no fretting fingers.'},
{id:'two-note',name:'The Quiet Echo',time:'3 min',level:'Beginner',summary:'Two nearby notes on high e, with a slow return.',tab:'e|--0--1--0-----|\nB|--------------|\nG|--------------|\nD|--------------|\nA|--------------|\nE|--------------|',steps:['Find the thinnest string, called high e. Rest a fretting-hand fingertip near fret 1.','Pick open high e (0), then press just behind fret 1 and pick again.','Lift your finger and pick the open string once more. Let the pitches ring separately.','Repeat slowly. Keep the fingertip curved so it does not touch neighboring strings.','If fret 1 buzzes, move your fingertip a little closer to the fret wire without placing it directly on top.'],tip:'A tiny original exercise: open high e, fret 1 on high e, open high e. Not a melody from a recording.'}
];
const demoNote=(string,fret,finger=null,pick='down')=>({string,fret,finger,pick});
const lessonPlans={
chromatic:[
{text:'Hold the guitar comfortably. The six strings are tuned E–A–D–G–B–e, thickest to thinnest.',notes:[]},
{text:'On thick low E, place your index finger just behind fret 1 and pick once. Keep your thumb relaxed behind the neck.',notes:[demoNote('E',1,1)]},
{text:'Add middle finger at fret 2, ring finger at fret 3 and little finger at fret 4. Pick each note separately and aim for a clear sound without squeezing.',notes:[demoNote('E',2,2),demoNote('E',3,3),demoNote('E',4,4)]},
{text:'Repeat the same 1–2–3–4 pattern on A, D, G, B, then thin high e. Move slowly and keep each fingertip close to its fret wire.',notes:['A','D','G','B','e'].flatMap(s=>[demoNote(s,1,1),demoNote(s,2,2),demoNote(s,3,3),demoNote(s,4,4)])},
{text:'If comfortable, reverse 4–3–2–1 on each string. Skip the reverse if it feels awkward; this is a gentle introduction.',notes:[]}
],
'open-strings':[
{text:'Rest your picking hand lightly near the bridge and keep shoulders and wrist loose.',notes:[]},
{text:'Pick the open high e string (thinnest string) once. Do not fret it; “0” means open.',notes:[demoNote('e',0)]},
{text:'Pick B, then G, then B, then high e, following the tab left to right. Let each note ring briefly.',notes:[demoNote('B',0),demoNote('G',0),demoNote('B',0),demoNote('e',0)]},
{text:'Repeat evenly and softly. With a pick, use a small relaxed downstroke; fingers are fine too.',notes:[demoNote('e',0),demoNote('B',0),demoNote('G',0),demoNote('B',0),demoNote('e',0)]},
{text:'Name the strings as you go: high e, B, G, B, high e.',notes:[]}
],
'two-note':[
{text:'Find the thinnest string, called high e. Rest a fretting-hand fingertip near fret 1.',notes:[]},
{text:'Pick open high e (0), then press just behind fret 1 and pick again.',notes:[demoNote('e',0),demoNote('e',1,1)]},
{text:'Lift your finger and pick the open string once more. Let the pitches ring separately.',notes:[demoNote('e',0)]},
{text:'Repeat slowly. Keep the fingertip curved so it does not touch neighboring strings.',notes:[demoNote('e',0),demoNote('e',1,1),demoNote('e',0)]},
{text:'If fret 1 buzzes, move your fingertip a little closer to the fret wire without placing it directly on top.',notes:[]}
],
mothwing:[
{text:'Use finger 1 (index) on fret 1. Keep it relaxed and lift it clear when the tab returns to 0.',notes:[]},
{text:'On high e, play open, fret 1 with finger 1, then open again. Pluck each note once with a gentle downstroke.',notes:[demoNote('e',0),demoNote('e',1,1),demoNote('e',0)]},
{text:'Move to B and repeat the same open–1–open shape. Only the named string should ring.',notes:[demoNote('B',0),demoNote('B',1,1),demoNote('B',0)]},
{text:'Try the two small shapes back-to-back at an easy pace. Pause between strings if your hand needs it.',notes:[]}
],
'moonlit-steps':[
{text:'Fret 2 uses finger 1 (index); fret 3 uses finger 2 (middle). Fret 0 is open.',notes:[]},
{text:'On D, play 0–2–3–2–0. Pick each note separately, alternating strokes as shown.',notes:[demoNote('D',0,null,'down'),demoNote('D',2,1,'up'),demoNote('D',3,2,'down'),demoNote('D',2,1,'up'),demoNote('D',0,null,'down')]},
{text:'Move to the neighbouring G string and play the same 0–2–3–2–0 shape. Keep your fingers curved.',notes:[demoNote('G',0,null,'up'),demoNote('G',2,1,'down'),demoNote('G',3,2,'up'),demoNote('G',2,1,'down'),demoNote('G',0,null,'up')]},
{text:'If stroke changes feel like too much, use gentle downstrokes for each note first; comfort comes before speed.',notes:[]}
],
ghostlight:[
{text:'Every note here is open (0), so your fretting hand can rest. Pluck one string at a time; do not strum across them.',notes:[]},
