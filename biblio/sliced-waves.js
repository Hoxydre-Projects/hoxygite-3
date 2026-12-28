import{m as dt}from"./commun-GXI5Y7BK.js";import{c as ue,e as k}from"./commun-URRXLMAL.js";import{m as W}from"./commun-642U7NGE.js";import"./commun-3I6VS67R.js";dt();var Pe=`.sliced-waves-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.sliced-waves-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
`;var pt=`#version 300 es
in vec2 aCorner;
in vec4 aShape;
in vec4 aTop;
in vec4 aBottom;
uniform vec2 uView;
uniform float uAngle;
out vec2 vLocal;
out vec4 vShape;
out vec4 vTop;
out vec4 vBottom;
void main() {
  float halo = aShape.z + 5.0;
  float reachX = aShape.z + max(aTop.w * 2.5, halo * 2.0);
  float reachY = aShape.w + max(aTop.w * 2.5, halo * 2.0);
  vec2 local = aCorner * vec2(reachX, reachY);
  vLocal = local;
  vShape = aShape;
  vTop = aTop;
  vBottom = aBottom;
  float c = cos(uAngle);
  float s = sin(uAngle);
  vec2 p = aShape.xy + local - uView * 0.5;
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uView * 0.5;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`,gt=`#version 300 es
precision highp float;
in vec2 vLocal;
in vec4 vShape;
in vec4 vTop;
in vec4 vBottom;
uniform float uGlow;
uniform float uSlices;
uniform float uBase;
uniform float uHalfBar;
uniform float uScale;
out vec4 outColor;

float erfApprox(float x) {
  float a = x * x;
  float t = 1.0 - exp(-a * (1.2732395 + 0.147 * a) / (1.0 + 0.147 * a));
  return sign(x) * sqrt(max(t, 0.0));
}

float box(float d, float h, float s) {
  float k = 0.70710678 / max(s, 0.3);
  return 0.5 * (erfApprox((h - d) * k) + erfApprox((h + d) * k));
}

void main() {
  float blur = vTop.w;
  float body = box(vLocal.x, vShape.z, blur) * box(vLocal.y, vShape.w, blur * 1.15);
  float halo = vShape.z + 5.0;
  float glow = box(vLocal.x, vShape.z, halo) * box(vLocal.y, vShape.w, halo);
  float t = clamp(vLocal.y / max(vShape.w, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 color = mix(vTop.rgb, vBottom.rgb, t);
  float v = clamp(vLocal.y / max(vShape.w, 0.001), -1.0, 1.0);
  float core = exp(-pow(vLocal.x / max(vShape.z + blur * 0.5, 0.5), 2.0) * 1.5);
  body *= (1.0 + 0.35 * core) * (1.0 - 0.35 * v * v * v * v);
  if (uSlices > 0.0) {
    float cell = vShape.z / max(uHalfBar, 0.00001) / uSlices;
    float y = (uBase - vShape.y - vLocal.y) / max(cell, 0.001);
    float f = 1.0 - abs(fract(y) - 0.5) * 2.0;
    float soft = clamp(blur / max(cell, 0.001) * 1.6, 0.04, 1.0);
    body *= smoothstep(0.28 - soft, 0.28 + soft, f);
  }
  vec3 tint = color * color / max(max(color.r, max(color.g, color.b)), 0.05);
  outColor = vec4((color * body + tint * uGlow * glow * 0.16) * vBottom.w * uScale, 1.0);
}`,vt=`#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`,xt=`#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uResolution;
uniform float uScale;
uniform float uExposure;
uniform float uGrain;
uniform float uTime;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec3 hdr = texelFetch(uLight, ivec2(gl_FragCoord.xy), 0).rgb / uScale * uExposure;
  vec2 uv = gl_FragCoord.xy / uResolution;
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  mask *= uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) - 0.5) * uGrain;
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  if (uLightMode > 0.5) {
    vec3 hue = hdr / max(peak, 0.0001);
    float tone = dot(hue, vec3(0.2126, 0.7152, 0.0722));
    vec3 color = pow(clamp(hue * min(1.0, 0.66 / max(tone, 0.001)), 0.0, 1.0), vec3(1.0 / 2.2));
    float alpha = clamp((1.0 - exp(-peak * 1.1)) * 0.85 * (1.0 + grain), 0.0, 1.0) * mask;
    outColor = vec4(color * alpha, alpha);
  } else {
    vec3 mapped = 1.0 - exp(-hdr);
    mapped = mix(mapped, vec3(1.0), smoothstep(1.1, 3.2, peak) * 0.75);
    float level = max(mapped.r, max(mapped.g, mapped.b));
    mapped = clamp(mapped + grain * (0.25 + level), 0.0, 1.0) * mask;
    outColor = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
  }
}`,fe=Math.PI*2,Et=6,At=1.1,D=2.6,Rt=1.5,Ce=2560,A=(o,f,d)=>Math.min(d,Math.max(f,o)),De=o=>{let f=Math.sin(o*127.1+311.7)*43758.5453;return f-Math.floor(f)},Tt=o=>{let f=Math.floor(o),d=o-f,m=d*d*(3-2*d);return De(f)*(1-m)+De(f+1)*m},Ue=(o,f,d)=>{let m=o.createShader(f);return m?(o.shaderSource(m,d),o.compileShader(m),o.getShaderParameter(m,o.COMPILE_STATUS)?m:(o.deleteShader(m),null)):null},Ve=(o,f,d,m)=>{let w=Ue(o,o.VERTEX_SHADER,f),U=Ue(o,o.FRAGMENT_SHADER,d),x=o.createProgram();return!w||!U||!x?null:(o.attachShader(x,w),o.attachShader(x,U),m.forEach((J,j)=>o.bindAttribLocation(x,j,J)),o.linkProgram(x),o.deleteShader(w),o.deleteShader(U),o.getProgramParameter(x,o.LINK_STATUS)?x:(o.deleteProgram(x),null))},Ie=(o,f,d)=>{let m={};for(let w of d)m[w]=o.getUniformLocation(f,w);return m},wt=({color1:o="#ffd9a8",color2:f="#ff5fa2",color3:d="#5b8cff",ribbons:m=3,spacing:w=28,barWidth:U=.5,ribbonHeight:x=.26,spread:J=.1,amplitude:j=.1,frequency:Oe=1,speed:Ge=1,perspective:Ne=.45,curve:He=.5,blur:We=.6,glow:ke=1,brightness:Ye=1.25,position:qe=.78,rotation:ze=0,slices:Ze=0,grain:$e=.08,mouseInteraction:Ke=!0,intro:Qe=!0,fade:Je=0,opacity:je=1,lightMode:et=!1,paused:tt=!1,dpr:ot,className:me="",...rt})=>{let he=k(null),de=k(null),ee=k(null),be={color1:String(o),color2:String(f),color3:String(d),ribbons:Math.round(A(m,1,Et)),spacing:A(w,4,200),barWidth:A(U,.05,1),ribbonHeight:Math.max(0,x),spread:Math.max(0,J),amplitude:Math.max(0,j),frequency:Math.max(0,Oe),speed:Ge,perspective:A(Ne,0,1),curve:A(He,0,1),blur:A(We,0,2),glow:Math.max(0,ke),brightness:Math.max(0,Ye),position:A(qe,0,1),rotation:ze,slices:Math.max(0,Math.round(Ze)),grain:Math.max(0,$e),mouseInteraction:Ke,intro:Qe,fade:A(Je,0,1),opacity:A(je,0,1),lightMode:et,paused:tt,dpr:ot},V=k(be);return V.current=be,ue(()=>{let S=he.current,s=de.current,e=s?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!S||!s||!e)return;let pe=!!e.getExtension("EXT_color_buffer_float"),ge=pe?1:.25,Y=Ve(e,pt,gt,["aCorner","aShape","aTop","aBottom"]),q=Ve(e,vt,xt,["aCorner"]);if(!Y||!q)return;let y=Ie(e,Y,["uView","uAngle","uGlow","uSlices","uBase","uHalfBar","uScale"]),R=Ie(e,q,["uLight","uResolution","uScale","uExposure","uGrain","uTime","uFade","uOpacity","uLightMode"]),te=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,te),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let oe=e.createBuffer(),re=e.createVertexArray();e.bindVertexArray(re),e.bindBuffer(e.ARRAY_BUFFER,te),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,oe);for(let t=1;t<=3;t++)e.enableVertexAttribArray(t),e.vertexAttribPointer(t,4,e.FLOAT,!1,48,(t-1)*16),e.vertexAttribDivisor(t,1);let ve=e.createBuffer(),ne=e.createVertexArray();e.bindVertexArray(ne),e.bindBuffer(e.ARRAY_BUFFER,ve),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);let I=e.createTexture();e.bindTexture(e.TEXTURE_2D,I),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let ae=e.createFramebuffer(),F=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),z=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,xe=new Map,E=new Float32Array(0),g={x:0,y:0,inside:!1},r={width:1,height:1,targetWidth:0,targetHeight:0,time:0,intro:V.current.intro&&!z?0:1,focus:D,focusVelocity:0,lift:0,liftX:0},B=0,_=0,Z=!0,ie=!0,nt=t=>{let n=xe.get(t);if(n)return n;let a=[1,1,1];if(F&&t){F.clearRect(0,0,1,1),F.fillStyle="#000000",F.fillStyle=/^[0-9a-f]{3,8}$/i.test(t)?`#${t}`:t,F.fillRect(0,0,1,1);let[i,c,l]=F.getImageData(0,0,1,1).data;a=[i,c,l].map(u=>Math.pow(u/255,2.2))}return xe.set(t,a),a},Ee=(t,n,a)=>{let i=t.length,c=(n%i+i)%i,l=Math.floor(c),u=c-l;u=u*u*(3-2*u);let v=t[l],b=t[(l+1)%i];for(let p=0;p<3;p++)E[a+p]=v[p]+(b[p]-v[p])*u},at=()=>{r.targetWidth===s.width&&r.targetHeight===s.height||(r.targetWidth=s.width,r.targetHeight=s.height,e.bindTexture(e.TEXTURE_2D,I),pe?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,s.width,s.height,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,s.width,s.height,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,ae),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,I,0),e.bindFramebuffer(e.FRAMEBUFFER,null))},Ae=t=>{let{width:n,height:a}=r,i=a*At,c=i/D,l=t.spacing/c,u=l*t.barWidth*.5,v=t.perspective*.66,b=Math.cos(v),p=Math.sin(v),se=t.curve*.6,$=t.rotation*Math.PI/180,X=Math.abs(Math.cos($))*n*.5+Math.abs(Math.sin($))*a*.5,O=Math.ceil(Math.max(n,a)/i*D*2.4/l),K=[];for(let P=-O;P<=O;P++){let C=P*l,G=se*Math.sin(C*.9+.8),N=C*b-G*p,h=C*p+G*b+D;if(h<.45)continue;let H=i/h,Q=n*.5+N*H;Math.abs(Q-n*.5)>X+u*H+80||K.push({i:P,x:C,Z:h,sx:Q,scale:H})}return{bars:K,halfBar:u,centerScale:c}},it=(t,n)=>{let{width:a,height:i}=r,{bars:c,halfBar:l,centerScale:u}=n,v=[t.color1,t.color2,t.color3].map(nt),b=r.time,p=t.ribbonHeight*i*.5/u,se=t.spread*i/u,$=t.amplitude*i/u,X=.22*t.frequency,O=i*t.position,K=r.focus,P=t.blur*16,C=1.6+.04*(t.ribbons-1),G=c.length*t.ribbons*12;G>E.length&&(E=new Float32Array(G+1200));let N=0;for(let h of c){let H=l*h.scale,Q=h.sx/Math.max(a,1),st=r.lift*Math.exp(-Math.pow((h.sx-r.liftX)/Math.max(a*.12,60),2)),lt=(.5+t.blur*.6+P*Math.abs(K/h.Z-1))*(t.lightMode?.55:1);for(let T=0;T<t.ribbons;T++){let ut=(T-(t.ribbons-1)/2)*se,ft=.62*Math.sin(fe*X*h.x-b*1.6+T*2.1)+.38*Math.sin(fe*X*1.9*h.x+b*2.25+T*1.3),mt=ut+ft*$,ht=.5+.5*Math.sin(fe*X*.7*h.x+b*1.1+T*2.7),le=A((r.intro*C-Q-T*.04)/.6,0,1),Be=le*le*(3-2*le),_e=p*(.6+.4*ht)*Be*h.scale;if(_e<.4)continue;let Le=T*1.15+h.x*.3+b*.12,M=N*12;E[M]=h.sx,E[M+1]=O-mt*h.scale,E[M+2]=H,E[M+3]=_e,Ee(v,Le-.22,M+4),E[M+7]=lt,Ee(v,Le+.22,M+8),E[M+11]=(.75+.25*Tt(h.i*.9+T*7.7-b*1.2))*(1+st*.6)*(.4+.6*Be),N++}}return{count:N,halfBar:l,base:O}},ce=(t,n=Ae(t))=>{at();let{count:a,halfBar:i,base:c}=it(t,n);e.bindFramebuffer(e.FRAMEBUFFER,ae),e.viewport(0,0,s.width,s.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),a>0&&(e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(Y),e.uniform2f(y.uView,r.width,r.height),e.uniform1f(y.uAngle,t.rotation*Math.PI/180),e.uniform1f(y.uGlow,t.lightMode?t.glow*.4:t.glow),e.uniform1f(y.uSlices,t.slices),e.uniform1f(y.uBase,c),e.uniform1f(y.uHalfBar,i),e.uniform1f(y.uScale,ge),e.bindVertexArray(re),e.bindBuffer(e.ARRAY_BUFFER,oe),e.bufferData(e.ARRAY_BUFFER,E.subarray(0,a*12),e.DYNAMIC_DRAW),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,a),e.disable(e.BLEND)),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,s.width,s.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(q),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,I),e.uniform1i(R.uLight,0),e.uniform2f(R.uResolution,s.width,s.height),e.uniform1f(R.uScale,ge),e.uniform1f(R.uExposure,1.6*t.brightness),e.uniform1f(R.uGrain,t.grain),e.uniform1f(R.uTime,r.time%1e3),e.uniform1f(R.uFade,t.fade),e.uniform1f(R.uOpacity,t.opacity),e.uniform1f(R.uLightMode,t.lightMode?1:0),e.bindVertexArray(ne),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null)},ct=(t,n)=>{let a=null;for(let i of t.bars)(!a||Math.abs(i.sx-n)<Math.abs(a.sx-n))&&(a=i);return a?a.Z:D},Re=t=>{if(B=0,!ie||!Z||document.hidden)return;let n=V.current,a=_?Math.min(.05,(t-_)/1e3):1/60;_=t;let i=!n.paused&&!z;i&&(r.time+=a*n.speed),!n.intro||z?r.intro=1:r.intro<1&&(r.intro=Math.min(1,r.intro+a/Rt));let c=n.mouseInteraction&&g.inside&&!z,l=n.rotation*Math.PI/180,u=Math.cos(l)*(g.x-r.width*.5)+Math.sin(l)*(g.y-r.height*.5)+r.width*.5,v=Ae(n),b=c?ct(v,u):D;r.focusVelocity+=(36*(b-r.focus)-11*r.focusVelocity)*a,r.focus+=r.focusVelocity*a,r.lift+=((c?1:0)-r.lift)*(1-Math.exp(-a/(c?.25:.6))),r.liftX+=(u-r.liftX)*(1-Math.exp(-a/.12)),ce(n,v);let p=r.intro<1||Math.abs(b-r.focus)>.001||Math.abs(r.focusVelocity)>.001||r.lift>.002||c;i||p?B=requestAnimationFrame(Re):_=0},L=()=>{!B&&ie&&Z&&!document.hidden&&(B=requestAnimationFrame(Re))},Te=()=>{let t=V.current,n=Math.max(1,S.clientWidth),a=Math.max(1,S.clientHeight),i=Math.min(t.dpr||window.devicePixelRatio||1,2),c=Math.max(n,a)*i,l=c>Ce?i*Ce/c:i;r.width=n,r.height=a,s.width=Math.max(1,Math.round(n*l)),s.height=Math.max(1,Math.round(a*l)),ce(t),L()},we=t=>{let n=S.getBoundingClientRect();g.x=t.clientX-n.left,g.y=t.clientY-n.top,g.inside=g.x>=0&&g.y>=0&&g.x<=n.width&&g.y<=n.height,L()},Me=()=>{g.inside=!1,L()},ye=()=>{_=0,L()},Se=new ResizeObserver(Te);Se.observe(S);let Fe=new IntersectionObserver(t=>{Z=t.some(n=>n.isIntersecting),Z&&(_=0,L())});return Fe.observe(S),window.addEventListener("pointermove",we,{passive:!0}),document.documentElement.addEventListener("pointerleave",Me),document.addEventListener("visibilitychange",ye),Te(),ee.current=()=>{B||ce(V.current),L()},()=>{ie=!1,cancelAnimationFrame(B),ee.current=null,Se.disconnect(),Fe.disconnect(),window.removeEventListener("pointermove",we),document.documentElement.removeEventListener("pointerleave",Me),document.removeEventListener("visibilitychange",ye),e.deleteFramebuffer(ae),e.deleteTexture(I),e.deleteBuffer(te),e.deleteBuffer(oe),e.deleteBuffer(ve),e.deleteVertexArray(re),e.deleteVertexArray(ne),e.deleteProgram(Y),e.deleteProgram(q)}},[]),ue(()=>{ee.current?.()}),W("div",{ref:he,className:`sliced-waves-container${me?` ${me}`:""}`,...rt,children:W("canvas",{ref:de,className:"sliced-waves-canvas","aria-hidden":"true"})})},Xe=wt;var Pt={famille:"fond",lueur:!0,css:Pe,vue:o=>W(Xe,{color1:o.nuance,color2:o.trait,color3:o.nuance,glow:.3,brightness:.8,speed:.6,lightMode:o.clair})};export{Pt as default};
