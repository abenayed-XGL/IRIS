/*
  Homepage hero beam (see _includes/hero-chamber.html).
  Draws the chamber photo darkened, then a steered antenna beam that lights the absorbers it passes,
  dust catching the light, wavefronts, and a glow at the probe when the beam points at it.
  Coordinates are in the photo's own pixels (2000 x 1500); the photo is drawn at 1800 x 1350 scaled up.
  Stays still for visitors who ask for reduced motion.
*/
document.addEventListener("DOMContentLoaded", function() {
  var cv=document.querySelector('.cine canvas'); if(!cv||!cv.getContext) return;
  var ctx=cv.getContext('2d'), img=new Image(); img.src=cv.dataset.src;
  var base=document.createElement('canvas'), lit=document.createElement('canvas'), m=document.createElement('canvas');
  var bx=base.getContext('2d'), lx=lit.getContext('2d'), mx=m.getContext('2d');
  var SX=858, SY=780, TX=1838, TY=850, TH=Math.atan2(TY-SY,TX-SX);
  var W,H,dpr,sc,ox,oy,motes=[], still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(var i=0;i<140;i++){var ang=TH+(Math.random()-.5)*.62, d=120+Math.random()*1150;motes.push({x:SX+d*Math.cos(ang),y:SY+d*Math.sin(ang),r:.6+Math.random()*1.6,v:.04+Math.random()*.1,p:Math.random()*6.28});}
  function size(){
    dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
    [cv,base,lit].forEach(function(c){c.width=W*dpr;c.height=H*dpr;}); m.width=Math.ceil(W*dpr/2);m.height=Math.ceil(H*dpr/2);
    var phone=W/H<1; sc=Math.max(W/(phone?1300:1720),H/1500);
    var fx=phone?1080:1200, fy=phone?800:700, px=W*.5, py=H*(phone?.62:.56);
    ox=Math.min(0,Math.max(W-2000*sc,px-fx*sc)); oy=Math.min(0,Math.max(H-1500*sc,py-fy*sc));
    // dark, graded room
    bx.setTransform(dpr,0,0,dpr,0,0); bx.fillStyle='#040b15';bx.fillRect(0,0,W,H);
    bx.filter='saturate(.85) contrast(1.08) brightness(.5)'; bx.drawImage(img,ox,oy,2000*sc,1500*sc); bx.filter='none';
    bx.fillStyle='rgba(8,30,60,.3)';bx.fillRect(0,0,W,H);
    var g=bx.createLinearGradient(0,0,W*.42,0);g.addColorStop(0,'rgba(4,11,21,.85)');g.addColorStop(1,'rgba(4,11,21,0)');bx.fillStyle=g;bx.fillRect(0,0,W,H);
    g=bx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(4,11,21,.88)');g.addColorStop(.42,'rgba(4,11,21,.25)');g.addColorStop(.8,'rgba(4,11,21,.2)');g.addColorStop(1,'rgba(4,11,21,.92)');bx.fillStyle=g;bx.fillRect(0,0,W,H);
    // the same room as the beam lights it: brighter, cooler
    lx.setTransform(dpr,0,0,dpr,0,0); lx.filter='saturate(1.25) contrast(1.15) brightness(1.35)'; lx.drawImage(img,ox,oy,2000*sc,1500*sc); lx.filter='none';
    lx.globalCompositeOperation='screen'; lx.fillStyle='rgba(60,150,255,.22)';lx.fillRect(0,0,W,H); lx.globalCompositeOperation='source-over';
  }
  function P(x,y){return [ox+x*sc,oy+y*sc];}
  function profile(c,a,cx,cy,sig,peak,rgb){
    var g=c.createConicGradient(a-Math.PI,cx,cy), k=[0,.5,1,1.5,2,2.6,3.4];
    for(var i=k.length-1;i>=0;i--) g.addColorStop(.5-k[i]*sig/6.2832,'rgba('+rgb+','+(peak*Math.exp(-k[i]*k[i]/2)).toFixed(4)+')');
    for(i=1;i<k.length;i++) g.addColorStop(.5+k[i]*sig/6.2832,'rgba('+rgb+','+(peak*Math.exp(-k[i]*k[i]/2)).toFixed(4)+')');
    g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+',0)');return g;}
  function falloff(c,cx,cy,L){var g=c.createRadialGradient(cx,cy,0,cx,cy,L);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');return g;}
  function frame(t){if(!cv.clientWidth||!base.width)return;if(base.width!==Math.round(cv.clientWidth*dpr))size();
    var s=Math.sin(t/3000), a=TH+0.17*s*s*s, S=P(SX,SY), L=1300*sc;
    ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; ctx.drawImage(base,0,0);
    // 1. the beam lights the absorbers it passes through
    var h=.5*dpr; mx.setTransform(h,0,0,h,0,0); mx.globalCompositeOperation='copy';
    mx.fillStyle=profile(mx,a,S[0],S[1],.085,1,'255,255,255'); mx.fillRect(0,0,W,H);
    mx.globalCompositeOperation='destination-in'; mx.fillStyle=falloff(mx,S[0],S[1],L); mx.fillRect(0,0,W,H);
    mx.globalCompositeOperation='source-in'; mx.setTransform(.5,0,0,.5,0,0); mx.drawImage(lit,0,0);
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.85; ctx.drawImage(m,0,0,W*dpr,H*dpr); ctx.globalAlpha=1;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // 2. haze and a bright core
    ctx.filter='blur('+(10*sc+3).toFixed(1)+'px)';
    ctx.fillStyle=profile(ctx,a,S[0],S[1],.16,.16,'70,160,255'); ctx.beginPath();ctx.arc(S[0],S[1],L,a-.6,a+.6);ctx.lineTo(S[0],S[1]);ctx.fill();
    ctx.fillStyle=profile(ctx,a,S[0],S[1],.025,.35,'215,240,255'); ctx.beginPath();ctx.arc(S[0],S[1],L*.85,a-.2,a+.2);ctx.lineTo(S[0],S[1]);ctx.fill();
    ctx.filter='none';
    // 3. dust in the air catches the beam as it sweeps past
    for(var i=0;i<motes.length;i++){var o=motes[i];o.p+=.02;
      var dx=o.x-SX, dy=o.y-SY, d=Math.hypot(dx,dy), da=Math.atan2(dy,dx)-a, I=Math.exp(-da*da/(2*.07*.07))*Math.max(0,1-d/1300);
      if(I<.02) continue; var q=P(o.x+Math.sin(t/4000+o.p)*6,o.y+Math.cos(t/5000+o.p)*4), al=I*(.55+.45*Math.sin(o.p*1.7));
      ctx.fillStyle='rgba(225,245,255,'+al.toFixed(3)+')';ctx.beginPath();ctx.arc(q[0],q[1],o.r*(.7+sc*.6),0,6.29);ctx.fill();}
    // 4. wavefronts travelling with the beam
    for(i=0;i<6;i++){var ph=((t/2400)+i/6)%1, r=(60+ph*1200)*sc, al2=Math.pow(1-ph,1.5)*Math.min(1,ph*8)*.32;
      ctx.strokeStyle=profile(ctx,a,S[0],S[1],.07,al2,'225,245,255'); ctx.lineWidth=(1+1.6*(1-ph))*Math.max(1,sc*1.5);
      ctx.beginPath();ctx.arc(S[0],S[1],r,a-.22,a+.22);ctx.stroke();}
    // 5. the aperture, and the probe when the beam reaches it
    function glow(x,y,r,al){var gg=ctx.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,'rgba(235,248,255,'+al+')');gg.addColorStop(.3,'rgba(150,215,255,'+al*.4+')');gg.addColorStop(1,'rgba(90,170,255,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();}
    glow(S[0],S[1],70*sc+10,.6);
    var hit=Math.max(0,1-Math.abs(a-TH)/.04), Q=P(TX,TY); if(hit>0) glow(Q[0],Q[1],120*sc+14,(.75*hit).toFixed(3));
  }
  function loop(n){frame(n);if(!still)requestAnimationFrame(loop);}
  img.onload=function(){size();requestAnimationFrame(loop);};
  addEventListener('resize',function(){size();if(still)frame(1500);});
});
