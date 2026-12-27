// Сурет салушы: жер (шейдер) + кейіпкер суреттері (атлас)
(function () {
const { W, H, GW, GH, LAKE, RIV } = PE;
const VS = `#version 300 es
in vec2 a;out vec2 p;uniform vec4 c;void main(){gl_Position=vec4(a,0,1);p=c.xy+vec2(a.x,-a.y)*c.zw;}`;
const FS = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D L,G,R;uniform float V,t;uniform vec2 F;uniform vec4 K;uniform vec4 hero;uniform float night;
float h(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 vo(vec2 q){vec2 i=floor(q),f=fract(q);float a=8.,b=8.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec2 r=g+vec2(h(i+g),h(i+g+7.3))*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b));}
vec3 C(int x){return vec3(float((x>>16)&255),float((x>>8)&255),float(x&255))/255.;}
float fld(vec2 q){vec2 u=(q-K.xy)/K.zw;vec2 d=max(vec2(0),max(-u,u-1.))*K.zw;return texture(L,clamp(u,.002,.998)).r+length(d)*.0012;}
void main(){vec2 q=p;float n1=n(q*.011),n2=n(q*.045),n3=n(q*.0035);
 float g=texture(G,q/vec2(${W}.,${H}.)).r+(n1-.5)*.34+(n2-.5)*.13;
 // құм
 float w=sin(q.y*.055+n1*7.+q.x*.012);vec3 sand=mix(C(0xf4d28a),C(0xecc177),smoothstep(-.1,.0,w));sand=mix(sand,C(0xffe3a6),smoothstep(.80,.86,w)*.7);sand=mix(sand,C(0xe3b266),smoothstep(.62,.66,n3)*.5);
 // шөп
 vec3 gr=mix(C(0x8fd14f),C(0x7fc544),smoothstep(.48,.52,n1));gr=mix(gr,C(0xa6de62),smoothstep(.66,.69,n2)*.55);gr=mix(gr,C(0x6db83f),smoothstep(.60,.63,n(q*.006+9.))*.55);
 float e=smoothstep(.445,.465,g);vec3 c=mix(sand,gr,e);c=mix(c,C(0x5c9e38),smoothstep(.435,.45,g)*(1.-smoothstep(.485,.50,g)));c=mix(c,sand*.86,smoothstep(.375,.39,g)*(1.-smoothstep(.435,.45,g))*.8);
 // өзен
 vec4 rv=texture(R,q/vec2(${W}.,${H}.));float f=fld(q);
 for(int i=0;i<2;i++){float d=(i==0?rv.r:rv.g)*200.+(n2-.5)*9.,wd=10.+30.*(i==0?F.x:F.y),s=(i==0?rv.b:rv.a)*2000.;float bk=1.-smoothstep(wd+10.,wd+13.,d);c=mix(c,C(0xc79a5b),bk);c=mix(c,C(0xa87a44),bk*(1.-smoothstep(wd+3.,wd+5.,d)));
  vec3 rc=mix(C(0x35b5ea),C(0x5fd3f3),smoothstep(wd*.55,wd*.6,d));float st=n(vec2(s*.03-t*2.6,d*.16+float(i)*9.));rc=mix(rc,vec3(.93,1,1),smoothstep(.70,.74,st)*.75);c=mix(c,rc,1.-smoothstep(wd-1.,wd+1.,d));}
 // көлдің түбі
 float bed=1.-smoothstep(.992,1.,f);if(f<1.02){vec2 v=vo(q*.028);vec3 b=mix(C(0xf0e4c6),C(0xe4d2a8),smoothstep(.45,.5,n1));b=mix(b,C(0xfffaf0),smoothstep(.58,.62,n(q*.013+4.))*.8);b=mix(b,C(0xc7ab78),(1.-smoothstep(.03,.07,v.y-v.x))*.75);b=mix(b,C(0xc9ad7c),1.-smoothstep(.015,.04,f-V));
  float rd=min(rv.r*200.-(10.+30.*F.x),rv.g*200.-(10.+30.*F.y));float k=bed*smoothstep(0.,2.,rd+(n2-.5)*9.);c=mix(c,C(0xa98a58),(1.-smoothstep(1.,1.02,f))*(1.-bed)*.8*step(0.,rd));c=mix(c,b,k);}
 // су
 float D=V-f+sin(t*1.3+q.x*.012+q.y*.009)*.0025;
 if(D>-.01){vec2 v=vo(q*.0125+vec2(sin(t*.25),cos(t*.2))*.35);vec3 wa=mix(C(0x6fe0f0),C(0x43c6ee),smoothstep(.030,.036,D+(n1-.5)*.02));wa=mix(wa,C(0x2caae8),smoothstep(.12,.127,D+(n1-.5)*.05));wa=mix(wa,C(0x2392da),smoothstep(.34,.35,D+(n1-.5)*.08));
  float ca=1.-smoothstep(.02,.055,v.y-v.x);wa=mix(wa,vec3(.80,.97,1.),ca*.22);float sp=smoothstep(.955,.965,n(q*.05+vec2(t*.5,0))*n(q*.021-vec2(0,t*.3))*1.55);wa=mix(wa,vec3(1),sp*.8);
  float fo=1.-smoothstep(.007,.0085,D);float r2=fract(D*17.-t*.16);fo=max(fo,(1.-smoothstep(.05,.075,r2))*(1.-smoothstep(.05,.075,D))*.75);
  float hd=length((q-hero.xy)*vec2(1,1.5));if(hero.z>0.){float rr=fract(hd*.022-t*1.6);fo=max(fo,(1.-smoothstep(.10,.16,rr))*(1.-smoothstep(30.,85.,hd))*hero.z*.8);}
  wa=mix(wa,vec3(1),fo);c=mix(c,wa,smoothstep(-.0012,.0004,D));}
 // бұлт көлеңкесі, шет
 c*=1.-.10*smoothstep(.52,.60,n(q*.0022+vec2(t*.03,t*.012)));vec2 m=min(q,vec2(${W}.,${H}.)-q);float ed=min(m.x,m.y);c=mix(C(0xe0aa5e),c,smoothstep(-20.,120.,ed+n1*70.));
 c=mix(c,c*vec3(1.05,.80,.72),night);o=vec4(c,1);}`;
const VS2 = `#version 300 es
in vec2 a;in vec2 u;in vec4 k;in vec4 m;out vec2 U;out vec4 kk;out vec4 mm;uniform vec4 c;void main(){gl_Position=vec4((a.x-c.x)/c.z,-(a.y-c.y)/c.w,0,1);U=u;kk=k;mm=m;}`;
const FS2 = `#version 300 es
precision mediump float;in vec2 U;in vec4 kk;in vec4 mm;out vec4 o;uniform sampler2D A,B,C,D;void main(){vec4 x=mm.y<.17?texture(A,U):mm.y<.5?texture(B,U):mm.y<.83?texture(C,U):texture(D,U);vec3 r=mix(x.rgb*kk.rgb,vec3(x.a),mm.x);r=mm.w>.9?kk.rgb*x.a:mix(r,vec3(dot(r,vec3(.3,.55,.15))),mm.w);o=vec4(r,x.a)*kk.a;o.a*=1.-mm.z;}`;
// ---------- екінші деңгей: тасқын. Су деңгейі физикадан, жағасы биіктік картасынан шығады
const FS3 = FS.slice(0, FS.indexOf('float fld(')).replace('uniform sampler2D L,G,R;', 'uniform sampler2D L,G,R,Hh,Zz,Im;uniform float melt,tint,mud;uniform vec4 rs;') + `
void main(){vec2 q=p,s=vec2(${W}.,${H}.);float n1=n(q*.011),n2=n(q*.045),n3=n(q*.0035);vec2 uv=q/s;
 float z=texture(Zz,uv).r,zl=texture(Zz,(q+vec2(-26,-30))/s).r;vec2 hd=texture(Hh,uv).rg;
 float g=texture(G,uv).r+(n1-.5)*.34+(n2-.5)*.13;
 vec3 br=mix(C(0xc79b62),C(0xb98c55),smoothstep(.45,.5,n1));br=mix(br,C(0xd8b27a),smoothstep(.62,.66,n2)*.6);
 vec3 gr=mix(C(0x9ccb55),C(0x86bd48),smoothstep(.48,.52,n1));gr=mix(gr,C(0xb4db6b),smoothstep(.66,.69,n2)*.55);gr=mix(gr,C(0x72ab3f),smoothstep(.60,.63,n(q*.006+9.))*.5);
 float e=smoothstep(.445,.465,g);vec3 c=mix(br,gr,e);c=mix(c,C(0x5f9438),smoothstep(.435,.45,g)*(1.-smoothstep(.485,.50,g))*.8);
 float sn=n(q*.0062+3.)*.6+n1*.3+n2*.12+(z-1.)*.10,sk=.52+melt*.42;float so=smoothstep(sk,sk+.012,sn);c=mix(c,C(0x8a7350),smoothstep(sk-.02,sk-.008,sn)*(1.-so)*.55);c=mix(c,mix(C(0xf1f7fb),C(0xe3eef6),smoothstep(.40,.64,n2)),so);
 if(tint>0.){vec3 im=texture(Im,uv).rgb;float lu=dot(im,vec3(.3,.5,.2));lu=floor(lu*7.+n2*.8)/7.;c*=mix(vec3(1),clamp(vec3(.62)+lu*.85+(im-dot(im,vec3(.333)))*.9,.55,1.4),tint*(1.-so*.88));}
 float sh=clamp((z-zl)*1.15,-.5,.5);sh=floor(sh*7.+.5)/7.;c*=1.+sh*.62;
 float D=hd.r-z+(n2-.5)*.035+sin(t*1.6+q.x*.02+q.y*.016)*.006;D=min(D,hd.g*3.2-.03);
 if(D>0.){float cl=1.-smoothstep(1.02,1.3,length((q-rs.xy)/rs.zw));vec2 v=vo(q*.0125+vec2(sin(t*.25),t*.10));
  vec3 mu=mix(C(0xa9d9d4),C(0x74c3d2),smoothstep(.07,.085,D+(n1-.5)*.03));mu=mix(mu,C(0x51aeca),smoothstep(.26,.28,D+(n1-.5)*.08));mu=mix(mu,C(0x3d98bf),smoothstep(.55,.58,D+(n1-.5)*.1));
  vec3 bl=mix(C(0x6fe0f0),C(0x43c6ee),smoothstep(.10,.12,D));bl=mix(bl,C(0x2caae8),smoothstep(.4,.42,D+(n1-.5)*.1));vec3 wa=mix(mu,bl,cl);
  wa=mix(wa,mix(C(0xc08a58),C(0x8a5a38),smoothstep(.1,.5,D+(n1-.5)*.1)),mud*(1.-cl*.6));float ca=1.-smoothstep(.02,.06,v.y-v.x);wa=mix(wa,vec3(.8,.97,1.),ca*mix(.10,.24,cl));
  float st=n(vec2(q.x*.055+n1*4.,q.y*.015+t*1.5));wa=mix(wa,mix(C(0xe9fbff),C(0xa9744a),mud),smoothstep(.77,.81,st)*(1.-cl)*.75);
  float fo=1.-smoothstep(.022,.028,D);float r2=fract(D*7.-t*.22);fo=max(fo,(1.-smoothstep(.07,.10,r2))*(1.-smoothstep(.12,.17,D))*.6);
  float hq=length((q-hero.xy)*vec2(1,1.5));if(hero.z>0.){float rr=fract(hq*.022-t*1.6);fo=max(fo,(1.-smoothstep(.10,.16,rr))*(1.-smoothstep(30.,85.,hq))*hero.z*.8);}
  wa=mix(wa,mix(mix(C(0xfff1d6),vec3(1),cl),C(0xe2bd90),mud),fo);c=mix(c,wa,smoothstep(0.,.006,D));}
 c*=1.-.10*smoothstep(.52,.60,n(q*.0022+vec2(t*.03,t*.012)));vec2 m=min(q,s-q);float ed=min(m.x,m.y);c=mix(C(0xe3eef5),c,smoothstep(-20.,120.,ed+n1*70.));
 c=mix(c,c*vec3(.72,.82,1.02),night);o=vec4(c,1);}`;
// ---------- үшінші деңгей: жас Марс. Ауа көпіршігі, көл, магнит өрісі, полюстердегі шұғыла
const O = Qyz.OA, Q = Qyz.LK;
const FS4 = FS.slice(0, FS.indexOf('float fld(')).replace('uniform sampler2D L,G,R;', 'uniform sampler2D G;uniform vec4 k[6];uniform vec2 au;uniform float lk;') + `
void main(){vec2 q=p,s=vec2(${W}.,${H}.);float n1=n(q*.011),n2=n(q*.045),n3=n(q*.0035);float g=texture(G,q/s).r+(n1-.5)*.30+(n2-.5)*.13;
 float w=sin(q.y*.05+n1*7.+q.x*.014);vec3 c=mix(C(0xdb7f4d),C(0xcf6f40),smoothstep(-.1,0.,w));c=mix(c,C(0xeb9a66),smoothstep(.80,.86,w)*.75);c=mix(c,C(0xb5583a),smoothstep(.60,.63,n3)*.75);c=mix(c,C(0x9a4a38),smoothstep(.70,.73,n3+(n1-.5)*.1)*.7);
 vec2 v0=vo(q*.0042);float cd=v0.x+(n1-.5)*.03,cr=1.-smoothstep(.17,.19,cd);c=mix(c,C(0xa9553a),cr*(1.-smoothstep(.11,.14,cd))*.45);c=mix(c,C(0xf0a876),cr*smoothstep(.135,.155,cd)*.36);
 vec3 gr=mix(C(0x9fce62),C(0x86bf52),smoothstep(.48,.52,n1));gr=mix(gr,C(0xbfe27c),smoothstep(.66,.69,n2)*.55);gr=mix(gr,C(0x6aa84a),smoothstep(.60,.63,n(q*.006+9.))*.5);float e=smoothstep(.445,.465,g);c=mix(c,gr,e);c=mix(c,C(0x5c9440),smoothstep(.435,.45,g)*(1.-smoothstep(.485,.50,g))*.85);
 float f=length((q-vec2(${Q.x}.,${Q.y}.))/vec2(${Q.a}.,${Q.b}.))+(n1-.5)*.22+(n(q*.02+5.)-.5)*.08;
 float bed=1.-smoothstep(1.13,1.15,f);vec2 v=vo(q*.028);vec3 b=mix(C(0xe9bd92),C(0xdba57a),smoothstep(.45,.5,n1));b=mix(b,C(0xb9805c),(1.-smoothstep(.03,.07,v.y-v.x))*.7);c=mix(c,C(0xa5603f),(1.-smoothstep(1.17,1.19,f))*.7);c=mix(c,b,bed);
 float D=lk-f+sin(t*1.3+q.x*.012+q.y*.009)*.006;if(D>0.){vec2 u=vo(q*.0125+vec2(sin(t*.25),cos(t*.2))*.35);vec3 wa=mix(C(0x6fe0f0),C(0x43c6ee),smoothstep(.09,.10,D));wa=mix(wa,C(0x2caae8),smoothstep(.30,.31,D+(n1-.5)*.1));wa=mix(wa,vec3(.80,.97,1.),(1.-smoothstep(.02,.055,u.y-u.x))*.22);wa=mix(wa,vec3(1),smoothstep(.955,.965,n(q*.05+vec2(t*.5,0))*n(q*.021-vec2(0,t*.3))*1.55)*.8);
  float fo=1.-smoothstep(.02,.026,D);float hd=length((q-hero.xy)*vec2(1,1.5));if(hero.z>0.){float rr=fract(hd*.022-t*1.6);fo=max(fo,(1.-smoothstep(.10,.16,rr))*(1.-smoothstep(30.,85.,hd))*hero.z*.8);}c=mix(c,mix(wa,vec3(1),fo),smoothstep(0.,.004,D));}
 // магнит өрісі
 for(int i=0;i<6;i++){vec4 m=k[i];if(m.z==0.)continue;float d=length((q-m.xy)*vec2(1,1.12)),r=d/m.w;if(r<1.75){vec3 co=m.z>0.?C(0x3fb4ff):C(0xff5a4d);float a=exp(-r*r)*min(1.,abs(m.z));float rr=fract(r*4.2-t*.35*sign(m.z));c=mix(c,co,a*.30);c=mix(c,mix(co,vec3(1),.45),(smoothstep(.0,.06,rr)-smoothstep(.10,.17,rr))*(1.-smoothstep(1.2,1.7,r))*.62*min(1.,abs(m.z)));}}
 // ауа
 {vec2 u=(q-vec2(${O.x}.,${O.y}.))/vec2(${O.a}.,${O.b}.);float an=atan(u.y,u.x),r=length(u)+sin(an*5.+t*.7)*.012+sin(an*3.-t*.5)*.014;float a=1.-smoothstep(.995,1.,r);c=mix(c,C(0x8fdcff),a*(.05+.15*V+.22*V*smoothstep(.55,1.,r)));c=mix(c,C(0xe8fbff),(smoothstep(.968,.975,r)-smoothstep(.998,1.004,r))*(.25+.7*V));c=mix(c,vec3(1),a*smoothstep(.60,.63,n(q*.0032+vec2(-t*.05,0)))*.26*V);}
 // шұғыла: екі полюс
 for(int i=0;i<2;i++){float y=i==0?q.y:${H}.-q.y,a=i==0?au.x:au.y;float cu=n(vec2(q.x*.010+sin(y*.012+t*.5)*.6,t*.25+float(i)*7.)),h2=(190.+400.*a)*(.55+.9*cu);float l=(1.-smoothstep(h2*.35,h2,y))*(.30+.75*a)*(.55+.45*n(vec2(q.x*.05,t*.8)));c=mix(c,mix(C(0x5dffb0),C(0xa06bff),smoothstep(.2,.9,y/h2)),clamp(l,0.,.85));}
 c=mix(c,C(0xffdf8a),smoothstep(1980.,2480.,q.x)*.55);c*=1.-.08*smoothstep(.52,.60,n(q*.0022+vec2(-t*.05,t*.012)));
 c=mix(c,c*vec3(.62,.56,.86),night);o=vec4(c,1);}`;
const G = window.Gfx = { cam: { x: 1000, y: 900, z: 1 }, n: 0 };
let P3, P4, hb, gl, P1, P2, cv, tx = {}, at, buf, f32, u8, vb, gd;
const MAXQ = 6000, KB = new Float32Array(24);
function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } const A = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const a = gl.getActiveAttrib(p, i); A[a.name] = gl.getAttribLocation(p, a.name); } return { p, u, A }; }
function tex(unit, mip) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
G.load = async (canvas, on) => {
  cv = canvas; gl = cv.getContext('webgl2', { antialias: !!G.d3, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl2');
  const [lk, b0, js] = await Promise.all([Boot.img('img/lake.png', 32789), ...(G.d3 ? [] : [Boot.img('img/boot.webp', 300764), Boot.json('img/boot.json', 3526)])]); if (!G.d3) { at = js; G.at = js; G.imgs = [b0]; }
  const c2 = document.createElement('canvas'); c2.width = LAKE.iw; c2.height = LAKE.ih; const x2 = c2.getContext('2d', { willReadFrequently: true }); x2.drawImage(lk, 0, 0); const d = x2.getImageData(0, 0, LAKE.iw, LAKE.ih).data, F = new Uint8Array(LAKE.iw * LAKE.ih); for (let i = 0; i < F.length; i++) F[i] = d[i * 4]; G.field = F;
  let a = Float32Array.from(F, v => v / 255 * 1.28); for (let pass = 0; pass < 4; pass++) { const b = a.slice(), s = pass % 2 ? LAKE.iw : 1; for (let i = 2 * s; i < a.length - 2 * s; i++) b[i] = (a[i - 2 * s] + 4 * a[i - s] + 6 * a[i] + 4 * a[i + s] + a[i + 2 * s]) / 16; a = b; }
  if (!G.d3) { P1 = prog(VS, FS); P2 = prog(VS2, FS2); P3 = prog(VS, FS3); P4 = prog(VS, FS4); }
  tex(0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, LAKE.iw, LAKE.ih, 0, gl.RED, gl.FLOAT, a);
  tx.g = tex(1); gd = new Uint8Array(GW * GH); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, GW, GH, 0, gl.RED, gl.UNSIGNED_BYTE, gd);
  const rw = 480, rh = 352, rd = new Uint8Array(rw * rh * 4), near = (P, x, y) => { let m = 1e9, s = 0, S = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, l = Math.hypot(dx, dy), t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l / l)), q = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (q < m) { m = q; s = S + l * t; } S += l; } return [m, s]; };
  for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) { const x = (i + .5) / rw * W, y = (j + .5) / rh * H, k = (j * rw + i) * 4, A = near(RIV.ne, x, y), B = near(RIV.s, x, y); rd[k] = Math.min(255, A[0] / 200 * 255); rd[k + 1] = Math.min(255, B[0] / 200 * 255); rd[k + 2] = A[1] / 2000 * 255; rd[k + 3] = B[1] / 2000 * 255; }
  tex(2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, rd);
  { tex(6); tex(9); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); G.terrain(); tex(7); hb = new Float32Array(GW * GH * 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, GW, GH, 0, gl.RG, gl.FLOAT, hb); }
  if (G.d3) { try { await G.init3(gl, { FS, FS3, FS4, uni, water }); G.resize(); return; } catch (e) { console.error(e); try { sessionStorage.setItem('d2', 1); } catch {} const u = new URL(location.href); if (!u.searchParams.has('d2')) { u.searchParams.set('d2', 1); location.replace(u); return new Promise(() => {}); } throw e; } }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); up(3, b0); for (const u of [4, 5, 8]) { tex(u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  G.quad = gl.createVertexArray(); gl.bindVertexArray(G.quad); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(P1.A.a); gl.vertexAttribPointer(P1.A.a, 2, gl.FLOAT, false, 0, 0);
  G.spr = gl.createVertexArray(); gl.bindVertexArray(G.spr); buf = new ArrayBuffer(MAXQ * 4 * 24); f32 = new Float32Array(buf); u8 = new Uint8Array(buf); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  for (const [k, n, t, nn, o] of [['a', 2, gl.FLOAT, false, 0], ['u', 2, gl.FLOAT, false, 8], ['k', 4, gl.UNSIGNED_BYTE, true, 16], ['m', 4, gl.UNSIGNED_BYTE, true, 20]]) { gl.enableVertexAttribArray(P2.A[k]); gl.vertexAttribPointer(P2.A[k], n, t, nn, 24, o); }
  const ix = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  G.resize(); };
const up = (u, m) => { const t = tex(u, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); return t; };
// Бастапқы экран boot.webp-пен бірден ашылады, қалған кейіпкерлер артқы жақта жүктеледі
let fw; G.ready = 0;
G.full = () => fw || (fw = (async () => { const Z = [1486910, 1481448, 2307334, 2306504], M = [], T4 = []; Z.forEach((z, i) => Boot.on(`img/atlas${i}.webp`, 0, z)); const js = await Boot.json("img/atlas.json", 72835); for (let i = 0; i < 4; i++) M.push(await Boot.img(`img/atlas${i}.webp`, Z[i])); for (const m of M) { T4.push(up(10, m)); await new Promise(r => setTimeout(r, 40)); } [3, 4, 5, 8].forEach((u, i) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, T4[i]); }); at = js; G.at = js; G.imgs = M; G.ready = 1; })().catch(e => { fw = 0; throw e; }));
// карта ауысқанда биіктік пен спутник реңін жаңарту
G.terrain = im => { const zw = 480, zh = 352, zd = new Float32Array(zw * zh); for (let j = 0; j < zh; j++) for (let i = 0; i < zw; i++) zd[j * zw + i] = Tas.height((i + .5) / zw * W, (j + .5) / zh * H); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.activeTexture(gl.TEXTURE6); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, zw, zh, 0, gl.RED, gl.FLOAT, zd); G.tint = im ? .5 : 0; if (im) { const c = document.createElement('canvas'); c.width = 192; c.height = 141; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, 192, 141); im = c; gl.activeTexture(gl.TEXTURE9); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } };
G.resize = () => { const r = Math.min(devicePixelRatio || 1, G.q || 3), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * r); cv.height = Math.round(h * r); G.vw = w; G.vh = h; G.base = Math.max(Math.min(h / 800, w / 1050), Math.min(h, w) / 800, .62); };
G.scale = () => G.base * G.cam.z;
G.toScreen = (x, y) => { const s = G.scale(); return [(x - G.cam.x) * s + G.vw / 2, (y - G.cam.y) * s + G.vh / 2]; };
G.toWorld = (x, y) => { const s = G.scale(); return [(x - G.vw / 2) / s + G.cam.x, (y - G.vh / 2) / s + G.cam.y]; };
G.has = n => at.f[n];
// n — сурет аты; s — масштаб; o: {sx,sy,rot,a,c:[r,g,b],flash,flip,add,mid}
G.draw = (n, x, y, s = 1, o) => { const f = at.f[n]; if (!f || G.n >= MAXQ) return; o = o || NO; const k = s / at.k, sx = k * (o.sx || 1) * (o.flip ? -1 : 1), sy = k * (o.sy || 1), ax = o.mid ? f[2] / 2 : f[4], ay = o.mid ? f[3] / 2 : f[5], S = at.s[f[6]], b = G.n * 24, B = G.n * 96;
  const x0 = -ax * sx, x1 = (f[2] - ax) * sx, y0 = -ay * sy, y1 = (f[3] - ay) * sy, c = Math.cos(o.rot || 0), q = Math.sin(o.rot || 0), u0 = f[0] / S[0], u1 = (f[0] + f[2]) / S[0], v0 = f[1] / S[1], v1 = (f[1] + f[3]) / S[1], cl = o.c || WH, al = 255 * (o.a == null ? 1 : Math.max(0, Math.min(1, o.a)));
  const X = [x0, x1, x1, x0], Y = [y0, y0, y1, y1], U = [u0, u1, u1, u0], VV = [v0, v0, v1, v1]; for (let i = 0; i < 4; i++) { const j = b + i * 6, J = B + i * 24; f32[j] = x + X[i] * c - Y[i] * q; f32[j + 1] = y + X[i] * q + Y[i] * c; f32[j + 2] = U[i]; f32[j + 3] = VV[i]; u8[J + 16] = cl[0]; u8[J + 17] = cl[1]; u8[J + 18] = cl[2]; u8[J + 19] = al; u8[J + 20] = 255 * (o.flash || 0); u8[J + 21] = f[6] * 85; u8[J + 22] = o.add ? 255 : 0; u8[J + 23] = o.solid ? 255 : 200 * (o.gray || 0); } G.n++; };
const WH = [255, 255, 255], NO = {};
G.num = (t, x, y, s, o = {}) => { t = String(t); let w = 0; for (const c of t) w += (at.f['n_' + c] || [0, 0, 20])[2] - 9; let q = x - w * s / at.k / 2; for (const c of t) { const f = at.f['n_' + c]; if (!f) continue; const a = (f[2] - 9) * s / at.k; G.draw('n_' + c, q + a / 2, y, s, { ...o, mid: 1 }); q += a; } };
// жер шейдерінің деректері: тегіс те, 3D де осыны пайдаланады
function water(s) { const d = s.d, z = s.z, n = GW * GH; for (let k = 0; k < n; k++) { let hh = z[k] + d[k], w = 1; if (d[k] < .02) { hh = 0; w = 0; const i = k % GW; for (const m of [i ? k - 1 : -1, i < GW - 1 ? k + 1 : -1, k - GW, k + GW, i ? k - GW - 1 : -1, i < GW - 1 ? k - GW + 1 : -1, i ? k + GW - 1 : -1, i < GW - 1 ? k + GW + 1 : -1]) if (m >= 0 && m < n && d[m] >= .02) { hh += z[m] + d[m]; w++; } hh = w ? hh / w : Tas.Z0[k] - .2; } hb[k * 2] = hh; hb[k * 2 + 1] = d[k]; } return hb; }
function uni(u, s, t, hero, night, K) { gl.activeTexture(gl.TEXTURE1); for (let i = 0; i < gd.length; i++) gd[i] = s.g[i] * 255; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RED, gl.UNSIGNED_BYTE, gd); gl.uniform1f(u.t, t); gl.uniform1i(u.G, 1); gl.uniform4fv(u.hero, hero); gl.uniform1f(u.night, night || 0);
  if (K === 'mars') { const k = KB; k.fill(0); (s.kk || []).slice(0, 6).forEach((c, i) => { k[i * 4] = c.x; k[i * 4 + 1] = c.y; k[i * 4 + 2] = c.s * Math.max(.001, c.B); k[i * 4 + 3] = c.R; }); gl.uniform4fv(u['k[0]'], k); gl.uniform2f(u.au, Math.min(1, s.flash[0] + s.aur[0] / Qyz.FULL * .35), Math.min(1, s.flash[1] + s.aur[1] / Qyz.FULL * .35)); gl.uniform1f(u.V, s.V); gl.uniform1f(u.lk, s.lk()); return; }
  if (K === 'f') { gl.activeTexture(gl.TEXTURE7); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RG, gl.FLOAT, hb); gl.uniform1i(u.Hh, 7); gl.uniform1i(u.Zz, 6); gl.uniform1i(u.Im, 9); gl.uniform1f(u.tint, G.tint || 0); gl.uniform1f(u.mud, G.mud || 0); const r = Tas.M.RES; gl.uniform4f(u.rs, r.x, r.y, r.a, r.b); gl.uniform1f(u.melt, G.melt || 0); return; }
  gl.uniform1i(u.L, 0); gl.uniform1i(u.R, 2); gl.uniform1f(u.V, G.showV == null ? s.V : G.showV); gl.uniform2f(u.F, s.flow.ne / 1.5, s.flow.s * s.cut / 1.5); gl.uniform4f(u.K, LAKE.x, LAKE.y, LAKE.w, LAKE.h); }
G.ground = (s, t, hero, night) => { const S = G.scale(), c = [G.cam.x, G.cam.y, G.vw / 2 / S, G.vh / 2 / S], k = s.K === 'esil' ? 'f' : s.K, Pp = k === 'f' ? P3 : k === 'mars' ? P4 : P1; G.c = c; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(Pp.p); gl.bindVertexArray(G.quad); if (k === 'f') water(s); uni(Pp.u, s, t, hero, night, k); gl.uniform4fv(Pp.u.c, c); gl.drawArrays(gl.TRIANGLES, 0, 3); };
G.flush = () => { if (!G.n) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P2.p); gl.bindVertexArray(G.spr); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, u8, 0, G.n * 96); gl.uniform4fv(P2.u.c, G.c); gl.uniform1i(P2.u.A, 3); gl.uniform1i(P2.u.B, 4); gl.uniform1i(P2.u.C, 5); gl.uniform1i(P2.u.D, 8); gl.drawElements(gl.TRIANGLES, G.n * 6, gl.UNSIGNED_SHORT, 0); G.n = 0; };
})();
