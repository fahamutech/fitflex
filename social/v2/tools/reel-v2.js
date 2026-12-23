#!/usr/bin/env node
// Build v2 reels from a post's `reel` spec: rendered cards, real app clips, an original sound bed,
// a subtitle file and the production pack (storyboard, voiceover, AI-video prompts).
//   node social/v2/tools/reel-v2.js <batch.json> <out-dir> [--only P02]
// Outputs per reel: <id>.mp4 (1080x1920, H.264 + AAC), <id>-cover.png, <id>.srt, reel-qa.json. pack-v2.js writes the storyboard.
// The sound bed is synthesised here (original, no licence needed). Music, if wanted, is added from
// Instagram's licensed library at posting. Exit 0 ok · 2 bad input · 3 build failed.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { layout } = require('../templates/families');

const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [batchPath, outDir, ...rest] = process.argv.slice(2);
if (!batchPath || !outDir) { console.error('usage: reel-v2.js <batch.json> <out-dir> [--only P02]'); process.exit(2); }
const only = rest.includes('--only') ? new Set(rest[rest.indexOf('--only') + 1].split(',')) : null;
const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const base = path.dirname(path.resolve(batchPath));
const abs = p => (p && !path.isAbsolute(p) ? path.resolve(base, p) : p);
const W = 1080, H = 1920, FPS = 30;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ffreel-'));
const ff = args => { try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['ignore', 'ignore', 'pipe'] }); } catch (e) { throw new Error(`ffmpeg exit ${e.status ?? e.signal}: ${String(e.stderr || '').trim().slice(-300) || 'no message (killed?)'}`); } };

function card(slide, post, i, n, png) {
  const f = path.join(tmp, `${post.id}-${i}.html`);
  fs.writeFileSync(f, layout({ ...slide, photo: abs(slide.photo), screen: abs(slide.screen) }, { ...post, format: 'reel' }, i, n, [W, H]));
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files',
    '--force-device-scale-factor=1', `--window-size=${W},${H}`, '--virtual-time-budget=4000', `--screenshot=${png}`, `file://${f}`], { stdio: 'ignore' });
}
const ts = s => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(se).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };

// Original sound design, synthesised: soft pulse bed + whoosh on cuts + ping per chat message + tap.
function soundBed(reel, dur, wav) {
  const parts = [], labels = [];
  const bed = reel.sound?.bed !== false;
  if (bed) {
    const bpm = reel.sound?.bpm || 104, beat = 60 / bpm;
    parts.push(`aevalsrc='0.10*sin(2*PI*55*t)*exp(-6*mod(t,${beat}))+0.035*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*0.25*t))+0.03*sin(2*PI*277.2*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.02*sin(2*PI*329.6*t)':s=44100:d=${dur},afade=t=in:d=0.6,afade=t=out:st=${Math.max(0, dur - 1)}:d=1[bed]`);
    labels.push('[bed]');
  }
  (reel.sound?.events || []).forEach((e, k) => {
    const d = Math.round(e.at * 1000);
    const src = e.type === 'ping' ? `aevalsrc='0.35*sin(2*PI*1320*t)*exp(-22*t)+0.2*sin(2*PI*1980*t)*exp(-30*t)':s=44100:d=0.35`
      : e.type === 'tap' ? `aevalsrc='0.4*sin(2*PI*900*t)*exp(-60*t)':s=44100:d=0.12`
      : e.type === 'thud' ? `aevalsrc='0.5*sin(2*PI*70*t)*exp(-9*t)':s=44100:d=0.5`
      : `anoisesrc=d=0.45:c=pink:a=0.35,bandpass=f=1800:w=1600,afade=t=in:d=0.2,afade=t=out:st=0.2:d=0.25`;
    parts.push(`${src},adelay=${d}|${d}[e${k}]`); labels.push(`[e${k}]`);
  });
  const filter = parts.join(';') + `;${labels.join('')}amix=inputs=${labels.length}:normalize=0,alimiter=limit=0.9,aformat=channel_layouts=stereo[a]`;
  ff(['-filter_complex', filter, '-map', '[a]', '-t', String(dur), '-ar', '44100', wav]);
}

let failed = 0;
for (const post of batch.posts) {
  if (only && !only.has(post.id)) continue;
  const reel = post.reel; if (!reel || !reel.scenes) continue;
  const dir = path.join(outDir, post.id); fs.mkdirSync(dir, { recursive: true });
  try {
    const segs = [];
    reel.scenes.forEach((sc, i) => {
      const dur = +(sc.t1 - sc.t0).toFixed(3), seg = path.join(tmp, `${post.id}-seg${i}.mp4`);
      const fade = `fade=t=in:st=0:d=0.2,fade=t=out:st=${Math.max(0, dur - 0.2)}:d=0.2`;
      if (sc.card) {
        const png = path.join(tmp, `${post.id}-c${i}.png`); card(sc.card, post, i, reel.scenes.length, png);
        if (sc.zoom) {
          // zoompan must get ONE input frame (no -loop), otherwise it emits d frames per looped frame
          const fr = Math.round(dur * FPS);
          ff(['-i', png, '-vf', `scale=${W * 2}:-1,zoompan=z='1+0.06*on/${fr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${fr}:s=${W}x${H}:fps=${FPS},setsar=1,format=yuv420p,${fade}`, '-frames:v', String(fr), '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', seg]);
        } else {
          ff(['-loop', '1', '-t', String(dur), '-i', png, '-vf', `scale=${W}:${H},setsar=1,fps=${FPS},format=yuv420p,${fade}`, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', seg]);
        }
      } else if (sc.clip) {
        // real app recording: phone screen cropped and placed on a branded backdrop card
        const bg = path.join(tmp, `${post.id}-bg${i}.png`); card(sc.backdrop || { type: 'statement', sw: '', theme: 'ink', chrome: true }, post, i, reel.scenes.length, bg);
        const c = sc.clip; const crop = c.crop || '720:1560:180:236'; const sw = c.width || 720;
        // shortest=1 + capped threads: without them ffmpeg can be killed for memory (exit 137) on this Mac
        ff(['-threads', '2', '-loop', '1', '-t', String(dur), '-i', bg, '-threads', '2', '-ss', String(c.from), '-t', String(dur), '-i', abs(c.src), '-filter_threads', '2',
          '-filter_complex', `[1:v]crop=${crop},scale=${sw}:-2,pad=iw+16:ih+16:8:8:color=0x1E293B[p];[0:v][p]overlay=(W-w)/2:${c.y || 300}:shortest=1,setsar=1,fps=${FPS},format=yuv420p,${fade}[v]`,
          '-map', '[v]', '-an', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '19', seg]);
      } else throw new Error(`scene ${i} has neither card nor clip`);
      segs.push(seg);
    });
    const dur = reel.scenes[reel.scenes.length - 1].t1;
    const list = path.join(tmp, `${post.id}-list.txt`); fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
    const silent = path.join(tmp, `${post.id}-v.mp4`); ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
    const wav = path.join(tmp, `${post.id}.wav`); soundBed(reel, dur, wav);
    const mp4 = path.join(dir, `${post.id}.mp4`);
    ff(['-i', silent, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4]);
    if (reel.cover) card(reel.cover, post, 0, 1, path.join(dir, `${post.id}-cover.png`));
    // subtitles
    const srt = (reel.subtitles || []).map((s, k) => `${k + 1}\n${ts(s.t0)} --> ${ts(s.t1)}\n${s.text}\n`).join('\n');
    if (srt) fs.writeFileSync(path.join(dir, `${post.id}.srt`), srt);
    // check: audio stream present and duration matches
    const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', mp4], { encoding: 'utf8' });
    const pj = JSON.parse(probe); const v = pj.streams.find(s => s.codec_type === 'video');
    const hasAudio = pj.streams.some(s => s.codec_type === 'audio');
    const qa = { post: post.id, duration: +(+pj.format.duration).toFixed(2), size: `${v.width}x${v.height}`, audio: hasAudio, problems: [] };
    if (!hasAudio) qa.problems.push('no-audio');
    if (v.width !== W || v.height !== H) qa.problems.push('dimensions');
    if (Math.abs(qa.duration - dur) > 0.3) qa.problems.push(`duration ${qa.duration}s, spec ${dur}s`);
    const rt = batch.posts && post.reel_type; const lim = rt && JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'strategy.json'), 'utf8')).reel_types[rt];
    if (lim && (dur < lim.seconds[0] - 1 || dur > lim.seconds[1] + 1)) qa.problems.push(`duration ${dur}s outside ${rt} range ${lim.seconds.join('-')}s`);
    fs.writeFileSync(path.join(dir, 'reel-qa.json'), JSON.stringify(qa, null, 2));
    console.log(`${post.id}: ${qa.duration}s ${qa.size} audio=${hasAudio}${qa.problems.length ? ' PROBLEMS ' + qa.problems : ''}`);
    if (qa.problems.length) failed++;
  } catch (e) { failed++; console.error(`${post.id}: FAILED ${e.message}`); }
}
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 3 : 0);
