// Day and night follow the group site, and a change made here carries back to it.
const root=document.documentElement,KEY='srg-theme';
const saved=()=>{try{return localStorage.getItem(KEY)==='light'?'light':'dark'}catch{return'dark'}};
const show=t=>{root.dataset.theme=t;const b=document.querySelector('.theme-btn');if(b){b.textContent=t==='dark'?'Day':'Night';b.setAttribute('aria-label',`Switch to ${b.textContent.toLowerCase()} colors`)}};
show(saved());
addEventListener('storage',e=>e.key===KEY&&show(saved()));
addEventListener('DOMContentLoaded',()=>{
 show(root.dataset.theme);
 document.querySelector('.theme-btn')?.addEventListener('click',()=>{const t=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(KEY,t)}catch{}show(t)});
 // a link to the methods opens the closed box
 document.querySelectorAll('a[href="#methods"]').forEach(a=>a.addEventListener('click',()=>{const d=document.querySelector('#methods details');if(d)d.open=true}));
});
