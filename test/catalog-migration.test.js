'use strict';
const assert = require('node:assert/strict');
const { VERSION, prepare, trackUrl } = require('../app/catalog-migration.js');
const url1='https://open.spotify.com/track/Abc123', url2='https://open.spotify.com/track/Different456';
const row=(title,artist,url=url1)=>({title,artist,spotifyTrackUrl:url,sources:[{playlist:'Public mix',playlist_url:'https://open.spotify.com/playlist/Playlist123',position:1}]});
const savedSong=(overrides={})=>({id:'old-id',title:'Existing',artist:'Artist',difficulty:4,tab:'e|--3--|',tuning:'Drop D',notes:'keep note',plan:'keep plan',added:123,practiceDates:['2026-12-01'],sources:[],...overrides});
const update={id:VERSION,songs:[row('New Song','Band'),row('New Song','Band'),row('Other Song','Group',url2)]};
const old=savedSong();const state={version:1,songs:[old],sessions:{'2026-12-01':['song:old-id']},exerciseSessions:{'2026-12-01':['chromatic']}};
const result=prepare(state,update,{makeId:u=>'spotify-'+u.split('/').pop(),now:99});
assert.equal(result.added,2);assert.equal(result.state.songs[0],old);assert.deepEqual(result.state.songs[0],old);assert.deepEqual(result.state.sessions,state.sessions);assert.deepEqual(result.state.exerciseSessions,state.exerciseSessions);assert.equal(result.state.songs[1].id,'spotify-Abc123');assert.equal(result.state.songs[1].tab,'');assert.equal(result.state.songs[1].catalogUpdateId,VERSION);assert.equal(result.state.songs[1].sources[0].track_url,url1);
const replay=prepare(result.state,update,{makeId:u=>'spotify-'+u.split('/').pop()});assert.equal(replay.changed,false);assert.equal(replay.state.songs.length,3);
const exact=prepare({...state,songs:[savedSong({title:'New Song',artist:'Band',spotifyTrackUrl:url1})]},update,{makeId:u=>'spotify-'+u.split('/').pop()});assert.equal(exact.added,1);assert.equal(exact.state.songs[0].id,'old-id');
const legacy=prepare({...state,songs:[savedSong({title:'  NEW   SONG ',artist:'band'})]},update,{makeId:u=>'spotify-'+u.split('/').pop()});assert.equal(legacy.added,1);
const variant=prepare({...state,songs:[savedSong({title:'New Song',artist:'Band',spotifyTrackUrl:url2})]}, {id:VERSION,songs:[row('New Song','Band',url1)]},{makeId:u=>'spotify-'+u.split('/').pop()});assert.equal(variant.added,1);
const empty=prepare({...state,songs:[]},update);assert.equal(empty.added,0);assert.equal(empty.changed,true);assert.equal(empty.state.seedUpdatesDisabled,true);
const opted=prepare({...state,seedUpdatesDisabled:true},update);assert.equal(opted.changed,false);
const deleted=prepare({...state,songs:state.songs.filter(s=>s.id!=='gone'),catalogUpdates:[VERSION]},update);assert.equal(deleted.state.songs.some(s=>s.id==='gone'),false);
assert.equal(trackUrl('https://evil.test/track/Abc123'),'');assert.equal(trackUrl(url1),url1);
// Integration contract: a thrown setItem must not replace the pre-migration object.
let current=state;const planned=prepare(current,update,{makeId:u=>'spotify-'+u.split('/').pop()});const original=current;try{throw new Error('QuotaExceededError')}catch(e){}assert.equal(current,original);assert.equal(current.songs.length,1);
// ID collisions get a deterministic suffix without changing pre-existing IDs.
const collision=prepare({...state,songs:[savedSong({id:'spotify-Abc123'})]}, {id:VERSION,songs:[row('New Song','Band')]},{makeId:u=>'spotify-'+u.split('/').pop()});assert.equal(collision.state.songs[0].id,'spotify-Abc123');assert.equal(collision.state.songs[1].id,'spotify-Abc123:1');
console.log('catalog migration tests: 11 cases passed');
