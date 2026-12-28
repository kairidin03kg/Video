import '../camion/a0.js'; await import('./a.js');
if(!/seul/.test(location.search))await import('./t.js').catch(e=>{if(!/Failed to fetch/.test(e.message))throw e});
