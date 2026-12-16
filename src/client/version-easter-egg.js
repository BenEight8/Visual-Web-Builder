  // Easter egg du badge : 8 clics, nuances aléatoires contrastées et ordre renouvelé.
  // Aucun des 8 fonds n'est répété dans la tentative, ni repris dans la suivante.
  (function installVersionEasterEgg(){
    const badge=root.querySelector('#__vwb_brand_version');
    if(!badge)return;
    const REQUIRED_CLICKS=8;
    const CLICK_WINDOW_MS=3000;
    let clicks=0,idleTimer=0,rainbowTimer=0,locked=false;
    let activeRound=[],previousRound=[],rewardTip=null,discoveryRequest=null;
    const DISCOVERY_KEY='visualWebBuilderDev.versionDiscoveries';
    const REPOSITORY_URL='https://github.com/BenEight8/Visual-Web-Builder';
    badge.tabIndex=0;
    badge.setAttribute('role','button');
    badge.setAttribute('aria-label','Version de Visual Web Builder');
    // Le clin d’œil partage désormais EXACTEMENT la bulle animée des boutons
    // de la barre VWB. Le minuteur de 8 secondes reste propre au badge.
    badge.setAttribute('data-vwb-action-tip','👋😀');
    badge.addEventListener('click',function(){if(actionTipTarget===badge)hideActionTooltip();});


    // Le générateur du navigateur est préféré : les couleurs ne suivent plus de cycle fixe.
    function randomInt(max){
      if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
        const values=new Uint32Array(1);
        crypto.getRandomValues(values);
        return values[0]%max;
      }
      return Math.floor(Math.random()*max);
    }
    function hueDistance(a,b){const d=Math.abs(a-b);return Math.min(d,360-d);}
    function newRound(){
      // Un secteur de 45° par couleur, mélangé au hasard : 8 teintes bien distinctes.
      // La variation de 0..10° laisse au moins 35° entre deux teintes voisines.
      for(let trial=0;trial<200;trial++){
        const offset=randomInt(45);
        const candidate=Array.from({length:REQUIRED_CLICKS},function(_,index){
          const hue=(offset+index*45+randomInt(11))%360;
          return {hue:hue,saturation:46+randomInt(25),lightness:23+randomInt(8)};
        });
        for(let i=candidate.length-1;i>0;i--){
          const j=randomInt(i+1);
          const tmp=candidate[i];candidate[i]=candidate[j];candidate[j]=tmp;
        }
        if(previousRound.length && candidate.some(function(color,index){
          return previousRound.some(function(prior){return hueDistance(prior.hue,color.hue)<8;}) ||
            hueDistance(color.hue,previousRound[index].hue)<26;
        }))continue;
        previousRound=candidate.map(function(color){return {...color};});
        return candidate;
      }
      // Repli extrêmement improbable : décalage déterministe, jamais même couleur
      // ni même position que la tentative précédente si l'aléa est indisponible.
      const fallback=Array.from({length:REQUIRED_CLICKS},function(_,index){
        const old=previousRound[(index+5)%REQUIRED_CLICKS];
        return {hue:old?(old.hue+19)%360:(index*45+19)%360,saturation:55,lightness:27};
      });
      previousRound=fallback.map(function(color){return {...color};});
      return fallback;
    }
    function restore(){
      badge.style.removeProperty('background');
      badge.style.removeProperty('color');
      badge.style.removeProperty('border-color');
    }
    function tint(bg,fg,hue){
      badge.style.setProperty('background',bg,'important');
      badge.style.setProperty('color',fg,'important');
      badge.style.setProperty('border-color',fg,'important');
      if(rewardTip)paintReward(hue);
    }
    function paintReward(hue){
      if(!rewardTip)return;
      const fgHue=(hue+165)%360;
      for(const [key,value] of [['background','hsl('+hue+' 30% 20%)'],['color','hsl('+fgHue+' 36% 76%)'],['border-color','hsl('+fgHue+' 28% 43%)']])rewardTip.style.setProperty(key,value,'important');
    }
    function positionRewardTip(){
      if(rewardTip?.isConnected)positionActionTooltip(badge,true,rewardTip);
    }
    function renderDiscoveryCount(count){
      if(!rewardTip||!Number.isSafeInteger(count)||count<1)return;
      const title=rewardTip.querySelector('strong'),label=rewardTip.querySelector('small');
      title.textContent=count===1?'🎉 Tu as trouvé l’easter egg !':'🎉 Tu as retrouvé l’easter egg !';
      label.hidden=count<2;
      label.textContent=count>=2?'Découvert '+count+' fois':'';
      positionRewardTip();
    }
    function recordDiscovery(){
      // One message per completed sequence; the extension serializes durable increments.
      const id=Date.now().toString(36)+'-'+randomInt(2147483647).toString(36)+'-'+randomInt(2147483647).toString(36);
      discoveryRequest=id;
      if(NATIVE_DM){window.parent.postMessage({__vwbNativeVersionDiscovery:true,id},'*');return;}
      if(window.parent!==window){window.parent.postMessage({__vwbHost:'version-discovery',id},'*');return;}
      // Standalone browser fixture / preview without a VS Code host.
      let count=0;try{count=Number(window.localStorage.getItem(DISCOVERY_KEY));}catch(_){}
      count=Number.isSafeInteger(count)&&count>=0?Math.min(count+1,Number.MAX_SAFE_INTEGER):1;
      try{window.localStorage.setItem(DISCOVERY_KEY,String(count));}catch(_){}
      renderDiscoveryCount(count);
    }
    window.addEventListener('message',e=>{
      const d=e.data;
      if(e.source!==window.parent||!d||d.__vwbVersionDiscoveryResult!==true||d.id!==discoveryRequest)return;
      discoveryRequest=null;
      if(d.ok===true)renderDiscoveryCount(d.count);
    });
    function showRewardTip(hue){
      hideActionTooltip();badge.dataset.vwbCelebrating='1';
      const tip=document.createElement('div');tip.id='__vwb_version_reward_tip';tip.setAttribute('role','region');tip.setAttribute('aria-label','Easter egg VWB');
      const message=document.createElement('strong');message.textContent='🎉 Tu as trouvé l’easter egg !';
      // Like the other VWB tooltips, the celebration is not selectable or draggable.
      // Keep genuine primary clicks on the repository link and keyboard activation.
      for(const type of ['contextmenu','selectstart','dragstart']){
        tip.addEventListener(type,e=>{e.preventDefault();e.stopImmediatePropagation();},true);
      }
      for(const type of ['pointerdown','pointerup','mousedown','mouseup','auxclick']){
        tip.addEventListener(type,e=>{if(e.button!==0){e.preventDefault();e.stopImmediatePropagation();}},true);
      }
      const countLabel=document.createElement('small');countLabel.className='vwb-version-discovery-count';countLabel.hidden=true;
      const link=document.createElement('a');link.href=REPOSITORY_URL;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Découvrir VWB sur GitHub ↗';
      link.addEventListener('click',function(e){
        e.preventDefault();e.stopPropagation();if(!e.isTrusted||!tip.classList.contains('show'))return;
        if(NATIVE_DM)window.parent.postMessage({__vwbNativeOpenRepository:true},'*');
        else if(window.parent!==window)window.parent.postMessage({__vwbHost:'open-vwb-repository'},'*');
        else window.open(REPOSITORY_URL,'_blank','noopener,noreferrer');
      });
      tip.append(message,countLabel,link);rewardTip=tip;vwbUiMount.appendChild(tip);
      paintReward(hue);
      positionRewardTip();void tip.offsetHeight;
      requestAnimationFrame(()=>{if(rewardTip===tip){tip.classList.add('show');positionRewardTip();}});
      window.addEventListener('resize',positionRewardTip,{passive:true});
      window.visualViewport?.addEventListener('resize',positionRewardTip,{passive:true});
    }
    function hideRewardTip(){
      const tip=rewardTip;if(!tip)return;rewardTip=null;discoveryRequest=null;tip.classList.remove('show');tip.inert=true;
      window.removeEventListener('resize',positionRewardTip);window.visualViewport?.removeEventListener('resize',positionRewardTip);
      setTimeout(()=>{tip.remove();delete badge.dataset.vwbCelebrating;},190);
    }
    function clearIdle(){if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}}
    function reset(){clearIdle();clicks=0;activeRound=[];restore();}
    function confetti(){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const layer=document.createElement('div');layer.id='__vwb_confetti';layer.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;contain:layout style paint;';
      vwbUiMount.appendChild(layer);
      const colors=['#ffba58','#65b7ff','#e78cff','#50debb','#ff7999','#fff08a'];
      for(let i=0;i<75;i++){
        const particle=document.createElement('i');const x=(i*47.33)%100;const size=5+(i*7)%7;
        particle.style.cssText='position:absolute;top:-12px;left:'+x+'%;height:'+size+'px;width:'+(size*.7)+'px;border-radius:2px;background:'+colors[i%colors.length]+';pointer-events:none;';
        layer.appendChild(particle);
        particle.animate([{transform:'translate3d(0,0,0) rotate(0deg)',opacity:0},{opacity:1,offset:.12},{transform:'translate3d('+(((i*37)%240)-120)+'px,110vh,0) rotate('+((i%2?1:-1)*(360+i*33))+'deg)',opacity:0}],{duration:1800+(i*67)%2000,delay:(i*47)%430,easing:'cubic-bezier(.15,.55,.5,1)',fill:'forwards'});
      }
      setTimeout(function(){layer.remove();},4000);
    }
    function celebrate(hue){
      locked=true;clicks=0;activeRound=[];clearIdle();confetti();showRewardTip(hue);recordDiscovery();const start=performance.now();
      rainbowTimer=setInterval(function(){const hue=((performance.now()-start)/11)%360;tint('hsl('+hue+' 65% 26%)','hsl('+((hue+165)%360)+' 100% 87%)',hue);positionRewardTip();},65);
      setTimeout(function(){clearInterval(rainbowTimer);rainbowTimer=0;hideRewardTip();restore();setTimeout(function(){locked=false;},2000);},4000);
    }
    function tap(){
      if(locked)return;
      clearIdle();
      if(clicks===0)activeRound=newRound();
      const color=activeRound[clicks];
      clicks++;
      tint('hsl('+color.hue+' '+color.saturation+'% '+color.lightness+'%)',
           'hsl('+color.hue+' 95% 94%)',color.hue);
      if(clicks>=REQUIRED_CLICKS){celebrate(color.hue);return;}
      idleTimer=setTimeout(reset,CLICK_WINDOW_MS);
    }
    badge.addEventListener('click',function(e){
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();tap();
    });
    badge.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();tap();}
    });
  })();
