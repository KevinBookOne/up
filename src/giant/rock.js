'use strict';
// HIS ROCK, MOSS AND MEADOWS AT EVERY DISTANCE (?level=full; browser only): one look for the fine cubes near you, for the coarse ones behind them (middle.js) and for he himself (giant.js), so that nobody finds where one ends.
// The game's own scanned rock (assets/rock.js) lies over his, always in the size in which one of its dots is about one of the screen's: near you 5 m wide, twice as far away twice as wide; two sizes at a time, so that they go over into each other.
// giantRock.dress(text, cube): his fragment shader with the middle piece (what giant.js has for looking at him from kilometres away) taken out and this one put in. cube: for cubes, which know more (vG: how the rock really looks there, vK: 1 near .. 0 where they lie on him, vS: wood or metal, vO, vC).
// giantRock.uniforms(shared): what it wants. dotAt: how wide a dot of the screen is, 1 m away.
const giantRock=(()=>{
  const FROM='// Ten times finer:',TO='crack=.8*min(1.,split);';
  // Bark in every size: plates between furrows that run along y. q: the place (m), w: how wide a dot is there (m); g: how it bends the light. 0: in a furrow .. 1.
  const BARK=`float bark(vec3 q,float w,out vec3 g){q.y*=.13;float e=max(-5.,log2(w*10.)),j=floor(e),m=smoothstep(.1,.9,e-j),k=exp2(-j)/16.;
      vec4 a=mix(textureLod(grainMap,q*k,0.),textureLod(grainMap,q*k*.5,0.),m),b=mix(textureLod(grainMap,q.zyx*k*.25+.3,0.),textureLod(grainMap,q.zyx*k*.125+.3,0.),m);
      g=(a.xyz*.5+b.xyz*.7)*vec3(1.,.3,1.);return (.45*smoothstep(0.,.13,abs(a.a-.5))+.55*smoothstep(0.,.11,abs(b.a-.5)))*(.7+.6*textureLod(grainMap,q/40.,0.).a);}\n`;
  const HEAD=BARK+`uniform sampler2D colorMap,surfaceMap,rockNormal;uniform float dotAt;
    // The scanned rock from three sides: its dents, how light it is. (Its size jumps from one place to the next: so the card is told how fast the place changes, gx, gy, else it shows a line there. The same for the grain: lod.)
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}
    float wide;vec4 lump(vec3 q,float k){return textureLod(grainMap,q*k/16.,max(0.,log2(4.*k*wide)));}   // wide: how wide a dot is here (m)
    // Which way the face of a broken lump looks: every place in it the same way (the nearest of its cells).
    vec3 facet(vec3 p){vec3 i=floor(p-.5),b=vec3(0.);float d=9.;for(int k=0;k<8;k++){vec3 c=i+vec3(k&1,(k>>1)&1,k>>2),h=fract(sin(vec3(dot(c,vec3(12.99,78.23,37.72)),dot(c,vec3(39.35,11.14,83.16)),dot(c,vec3(73.16,52.24,9.15))))*43758.55),q=p-c-.15-.7*h;float e=dot(q,q);if(e<d){d=e;b=h;}}return b*2.-1.;}
    float midFar;vec3 midCol;   // how far away it is (m); its colour, moss and all\n    `;
  // What comes after his own first lines (big, middle, small lumps a, b, c, crumbs d, streaks run; rock: his colour there) and before the light.
  const LOOK=`midFar=distance(vW,cameraPosition);vec3 Q=q*10.,G=n;float K=0.;
      #ifdef CUBE
      G=normalize(vG);K=vK;
      #endif
      // Where only his far surface is, the relief that the graphics card pushes out of it.
      if(K<.97){vec4 z0=relief(q,tone,tight(vI.x));
        #ifdef HEAD
        z0*=worn*mix(.40,1.,smoothstep(300.,1500.,midFar));   // HEAD: some are smoother; from near its waves would look like cloth
        #endif
        vec3 b2=z0.xyz*mix(.9,.25,smoothstep(.45,.85,n.y));b2-=dot(b2,n)*n;G=normalize(G-b2*.75*(1.-K));rock*=mix(1.,mix(.80,1.10,smoothstep(-2.6,2.2,z0.w)),1.-K);}
      // Broken: lumps of three sizes with flat faces and hard edges between them.
      #ifndef CUBE
      {float broken=1.-smoothstep(500.,2200.,midFar);if(broken>0.){vec3 W=Q+c.xyz*5.+d.xyz*1.6,r=(facet(W*vec3(.030,.045,.030))*.48+(midFar<1300.?facet(W.zxy*.085+7.)*.38*(1.-smoothstep(900.,1300.,midFar)):vec3(0.))+(midFar<700.?facet(W.yzx*.26+3.)*.26*(1.-smoothstep(300.,700.,midFar)):vec3(0.)))*(1.-.75*smoothstep(.70,.92,n.y));r-=dot(r,G)*G;G=normalize(G-r*broken);}}
      #endif
      vec3 w=pow(abs(G),vec3(4.));w/=w.x+w.y+w.z;w=max(w-.02,0.);w/=w.x+w.y+w.z;gx=dFdx(Q);gy=dFdy(Q);wide=midFar*dotAt;
      float o=max(0.,log2(wide*150.)),i=floor(o),f=smoothstep(.1,.9,o-i),s=exp2(-i)*.1875,e=max(-3.,log2(wide*82.)),j=floor(e),m=smoothstep(.1,.9,e-j),k=exp2(-j);
      #ifdef CUBE
      vec3 P=i<.5?vC*s:Q*s,P1=k>.9?vC:Q,P2=k>1.9?vC:Q;
      #else
      vec3 P=Q*s,P1=Q,P2=Q;
      #endif
      vec4 t1=mix(scan(P,w,s),scan(Q*s*.5,w,s*.5),f),h1=mix(lump(P1,k),lump(P2,k*.5),m),h2=mix(lump(P1.zxy,k*4.),lump(P2.zxy,k*2.),m);
      nl=normalize(G+t1.xyz*2.1-(h2.xyz-dot(h2.xyz,G)*G)*.16-(h1.xyz-dot(h1.xyz,G)*G)*.14);float l1=t1.w,l2=.5;
      #ifdef CUBE
      if(midFar<14.){float near=1.-smoothstep(5.,14.,midFar);vec4 t2=scan(vC*.625,w,.625);l2=mix(.5,t2.w,near);nl=normalize(nl+t2.xyz*1.1*near);}
      #endif
      // Cracks: thin lines through it, in every size.
      float split=(1.-smoothstep(.006,.022,abs(h1.a-.5+.16*(h2.a-.5)+.10*(l1-.42))))*smoothstep(.44,.58,h2.a)*(1.-smoothstep(.4,.8,G.y))*smoothstep(25.,90.,midFar);crack=.35*split;
      rock=rock*1.30*(.34+1.50*l1)*(.62+.76*l2)*(.72+.56*h1.a)*(.80+.40*h2.a)*(1.-.45*split);
      rock=mix(rock,rock*vec3(1.16,1.02,.84),smoothstep(.45,.7,h1.a));   // (rusty here, grey there)
      // Moss and meadows: what looks up, and the damp hollows near it; they end in tufts, not in a mist.
      up=dot(nl,top)*.26+dot(G,top)*.42+dot(n,top)*.40;grow=up+.42*(a.a-.5)+.42*(b.a-.5)+.30*(c.a-.5)+.20*(1.-open)*smoothstep(-.3,.2,n.y)+.10*smoothstep(.55,.75,run.a)*open+.42*(h1.a-.5)+.34*(h2.a-.5)-.30*(l1-.42);
      float moss=smoothstep(.505,.575,grow)*smoothstep(.20,.42,G.y+.35*(h2.a-.5)+.25*(h1.a-.5));vec3 green=vec3(.07,.10,.03);
      if(moss>.004){vec4 h3=mix(lump(P1.yzx,k*16.),lump(P2.yzx,k*8.),m);float lush=h1.a*.45+c.a*.32+h2.a*.09+l1*.16,blade=max(.06,(h3.a-.5)*1.25+(l1-.42)*1.7+(h2.a-.5)*.25+.50);
        green=mix(vec3(.038,.062,.016),vec3(.122,.142,.046),smoothstep(.30,.68,lush))*(.42+1.15*blade);
        green=mix(green,vec3(.150,.138,.060)*(.45+1.1*blade),.75*smoothstep(.56,.70,h1.a*.5+a.a*.5)*smoothstep(.55,.8,G.y));   // dry grass
        green=mix(green,vec3(.100,.076,.050)*(.40+1.4*l1),smoothstep(.555,.640,h1.a*.40+h2.a*.35+l1*.35));   // bare earth
        green=mix(green,vec3(.040,.064,.020)*(.5+1.1*h3.a),smoothstep(.54,.66,h2.a*.40+c.a*.60)*.55);   // low scrub
        green*=mix(vec3(.80,.72,.74),vec3(1.16),smoothstep(.30,.78,G.y));   // on a wall it is darker and duller
        vec3 tb=h3.xyz*.60-t1.xyz*.8+h2.xyz*.16;tb-=dot(tb,G)*G;nl=normalize(mix(nl,normalize(G-tb),moss));}
      #ifdef CUBE
      // Bark: long threads, moss on what looks up.
      if(vS>.5&&vS<1.5){vec3 g,B=vec3(1.9,.27,1.9),x0=gx,y0=gy;gx*=B;gy*=B;vec4 u1=mix(scan(Q*B*s,w,s),scan(Q*B*s*.5,w,s*.5),f),u2=scan(Q*B*s*.22+.37,w,s*.22);gx=x0;gy=y0;float e=bark(Q,wide*9.,g);nl=normalize(G+(u1.xyz*2.6+u2.xyz*1.7)*vec3(1.,.4,1.)-(g-dot(g,G)*G)*.3);rock=mix(vec3(.036,.027,.019),vec3(.235,.180,.128),smoothstep(.12,.56,u1.w*.55+u2.w*.50))*(.62+.5*e)*(.8+.4*h2.a);moss=smoothstep(.72,.98,G.y+.5*(h1.a-.5))*.6;}
      #endif
      `;
  // [what is there, what comes in its place], in his own last lines. The shade: near you more light in it than from afar (the plain, the air: a hand has to find its hold there); so far out as one sees forms.
  const LIGHT=[
    ['float sky=vI.w*mix(.12,1.,open*open);',`float dim=smoothstep(500.,2600.,midFar),lift=mix(4.2,2.0,smoothstep(.35,.8,G.y));
      #ifdef CUBE
      lift*=.6+.4*smoothstep(-2.2,1.2,vO);
      #endif
      float sky=mix(max(.80,vI.w)*mix(.70,1.,open*open)*mix(mix(lift,1.8,smoothstep(60.,400.,midFar)),1.,smoothstep(0.,.5,night)),vI.w*mix(.12,1.,open*open),dim);`],
    // The lamps of his machines: where their light comes from tells how it grows over the rock; each lump turns to it or away, and it never burns out into one colour.
    ['shines+=(col+.008)*vLamp.rgb*lamps*7.*mix(.45,1.,open)*(.55+.9*c.a)*bright;',`{vec3 e=vLamp.rgb*lamps*7.,X=dFdx(vW),Y=dFdy(vW);float m=max(e.r,max(e.g,e.b));vec3 g=X*dFdx(m)/max(dot(X,X),1e-5)+Y*dFdy(m)/max(dot(Y,Y),1e-5);g/=length(g)+.004*m+1e-5;float to=max(0.,dot(N,normalize(normalize(vN)*.6+g*.8)));
        e*=mix(1.,(.10+1.30*to*to)/(1.+.45*m),1.-dim);shines+=(col+.004)*e*mix(.45,1.,open)*mix(1.,(.55+.9*c.a)*bright,dim);}`],
    ['gl_FragColor=vec4(show(air(seen,vW)+shines','{float m=max(shines.r,max(shines.g,shines.b))*.12/(.03+dot(col,vec3(.333)));shines*=mix(min(1.,.42*pow(max(m,.001),-.5)),1.,dim);shines*=mix(.30+1.25*l1+.30*(h1.a-.5)+.55*max(0.,dot(nl,G)-.5),1.,dim);shines+=mix(vec3(dot(shines,vec3(.10,.10,.10))),vec3(0.),dim)*vec3(1.,.75,.5);}gl_FragColor=vec4(show(air(seen,vW)+shines'],
    ['*sunlight(vW,normalize(vN))*mix(.18,1.,open)','*SUNLIGHT*mix(mix(.55,1.,open)*(1.+1.2*smoothstep(.4,1.,night)),mix(.18,1.,open),dim)']];
  function dress(text,cube){
    const bad=[],a=text.indexOf(FROM),b=text.indexOf(TO);if(a<0||b<0)bad.push(FROM);else text=text.slice(0,a)+LOOK.replace(/^/,'\n      ')+text.slice(b+TO.length);
    const put=(x,y)=>{if(!text.includes(x))bad.push(x);text=text.replace(x,()=>y);};
    const at=text.includes('uniform mat4 joints[')?'uniform mat4 joints[':'uniform mat4 turned;';put(at,(cube?'#define CUBE\nvarying vec3 vG,vC;varying float vK,vS,vO;\n':'')+(cube&&typeof tornArmour!=='undefined'&&tornArmour.marks?tornArmour.marks.head:'')/* VET */+HEAD+at);   // (the second: his machines)
    for(const [x,y] of LIGHT)put(x,y);
    // His head: the pieces that hover before it are lit from the fire within: as rock is lit, by its colour, on the side that looks there.
    text=text.replace('shine+=fire*(.10+.30*c.a)*smoothstep(.1,1.,dot(nl,normalize(vec3(0.,38.,8.)-vO)));','{vec3 to=vec3(0.,38.,8.)-vO;float d2=dot(to,to),t=max(0.,dot(nl,to/sqrt(d2)));shine+=fire*(col*4.2+.004)*t*t/(1.+d2/900.);}');
    if(cube&&typeof tornArmour!=='undefined'&&tornArmour.marks)text=tornArmour.marks.dress(text);// VET: what the armour left on his bare rock (veteran-armour-look.js)
    if(cube&&typeof fireLight!=='undefined')text=fireLight.dress(text);// CAMP FIRE: its light on the rock near you (camp-fire.js)
    if(cube&&typeof lavaGlow!=='undefined')text=lavaGlow.dress(text);// LAVA: a lava fall lights the rock beside it and behind it (lava-look.js)
    if(!cube)text=text.replace('SUNLIGHT','sunlight(vW,normalize(vN))');
    if(bad.length)console.error('giant: his shader has changed, rock.js does not find: '+bad.join(' | '));
    return text;
  }
  // His machines (tech.js): their stones look as he does; their metal has rust, scratches and grain as fine as the screen. m: a material of theirs; U: cubes.U.
  function metal(m,U){const at='gloss=(1.-.9*dirt)';if(!m.fragmentShader.includes(at)){console.error('giant: his machines have changed, rock.js does not find: '+at);return;}m.uniforms={...m.uniforms};for(const k of ['colorMap','surfaceMap','rockNormal','dotAt'])m.uniforms[k]=U[k];
    m.fragmentShader=dress(m.fragmentShader,false).replace(at,()=>`{float away=distance(vW,cameraPosition),w=away*dotAt,fine=1.-smoothstep(150.,500.,away);if(fine>0.){vec3 Q=vP*10.,W=pow(abs(n),vec3(4.));W/=W.x+W.y+W.z;gx=dFdx(Q);gy=dFdy(Q);wide=w;float o=max(0.,log2(w*150.)),i=floor(o),f=smoothstep(.1,.9,o-i),s=exp2(-i)*.1875;
          vec4 h=mix(scan(Q*s,W,s),scan(Q*s*.5,W,s*.5),f),g=scan(Q*s*.23+.4,W,s*.23);h.a=clamp(h.a*1.25,0.,1.);
          float rust=smoothstep(.40,.62,g.a*.75+h.a*.30+(b.a-.5)*.9);vec3 M=mix((col*1.5+.007)*(.55+.9*h.a),vec3(.085,.040,.018)*(.35+1.3*h.a),rust*.75*(1.-dirt));
          col=mix(col,M,fine);nl=normalize(nl+(h.xyz*(.6+1.1*rust+1.2*dirt)+g.xyz*.7)*fine);}}
      `+at);m.needsUpdate=true;}
  const uniforms=shared=>({colorMap:shared.colorMap,surfaceMap:shared.surfaceMap,rockNormal:shared.rockNormal,dotAt:{value:.001},...(typeof tornArmour!=='undefined'&&tornArmour.marks?tornArmour.marks.uniforms():{})/* VET */,...(typeof fireLight!=='undefined'?fireLight.uniforms():{})/* CAMP FIRE */,...(typeof lavaGlow!=='undefined'?lavaGlow.uniforms():{})/* LAVA */});
  return {dress,uniforms,metal,BARK,wants:[FROM,TO,...LIGHT.map(q=>q[0])]};
})();
if(typeof module!=='undefined')module.exports={giantRock};
