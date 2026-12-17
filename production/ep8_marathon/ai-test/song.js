// Саундтрек: первые 58.1 с готового микса EP8 (../audio/out10/mix.m4a) -> out/music.wav, короткое затухание в конце.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const S = require('./score.js');
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
const src = path.join(__dirname, '..', 'audio', 'out10', 'mix.m4a');
const dst = path.join(__dirname, 'out', 'music.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-t', String(S.DURATION), '-af', `afade=t=out:st=${(S.DURATION - 0.3).toFixed(2)}:d=0.3`,
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', dst]);
console.log('out/music.wav', S.DURATION, 's');
