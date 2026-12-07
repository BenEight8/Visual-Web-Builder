'use strict';
const shadow=document.querySelector('#lab-shadow').attachShadow({mode:'open'});const sample=document.createElement('span');sample.textContent='Élément du Shadow DOM ouvert';shadow.append(sample);
const list=document.querySelector('#lab-dynamic');let count=0;
document.querySelector('#lab-add').addEventListener('click',()=>{const f=document.createDocumentFragment();for(let i=0;i<100;i++){const el=document.createElement('div');el.className='lab-card';el.textContent='Dynamique '+(++count);f.append(el);}list.append(f);});
document.querySelector('#lab-remove').addEventListener('click',()=>{list.replaceChildren();count=0;});
document.querySelector('#lab-check').addEventListener('change',e=>document.querySelector('#lab-event').textContent='change : '+e.target.checked);
document.querySelector('#lab-animate').addEventListener('click',()=>document.querySelector('#lab-animated').animate([{transform:'translateX(0)'},{transform:'translateX(80px)'},{transform:'translateX(0)'}],{duration:900}));
