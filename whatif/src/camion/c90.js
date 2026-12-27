import './a0.js'; const m=new URLSearchParams(location.search).get('essai')||'rue'; await import(m==='rue'?'./essai.js':'./essai2.js');
