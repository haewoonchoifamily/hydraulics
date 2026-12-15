(()=>{var Vi=.002,_c=3e3,lr=1e-5,As=n=>(t,e)=>{let i=t-e;return n*i/Math.sqrt(Math.abs(i)+.05)},Fn=n=>(t,e)=>{let i=t>=e?1:-1,s=Math.max(t,e)+1,r=Math.max(Math.min(t,e)+1,.02),o=s-r;return r<s/2?i*n*s/2:i*n*o*Math.sqrt(r)/Math.sqrt(o+.005)},hr=(n,t)=>n==="air"?Fn(t):As(t),cr=class{constructor(){this.m=new Map}find(t){this.m.has(t)||this.m.set(t,t);let e=t;for(;this.m.get(e)!==e;)e=this.m.get(e);for(;this.m.get(t)!==e;){let i=this.m.get(t);this.m.set(t,e),t=i}return e}join(t,e){this.m.set(this.find(t),this.find(e))}},nn=class{constructor(t){this.c=t,this.t=0,this.st={},this.on=!0,this.pNode=[],this.nodeOf=new Map,this.kind=[],this.pf=new Map,this.v={},this.volt=new Map,this.short=!1,this.rebuild()}rebuild(){let t=this.c,e=this.nodeOf,i=this.pNode;this.byId=new Map(t.parts.map(h=>[h.id,h]));for(let h of Object.keys(this.st))this.byId.has(h)||(delete this.st[h],delete this.v[h]);for(let h of t.parts)this.st[h.id]||(this.st[h.id]=Et[h.type].init(h));let s=new cr,r=[];for(let h of t.wires)s.join(h.a,h.b),r.push({a:h.a,b:h.b,id:h.id});for(let h of t.parts)for(let[d,f]of Et[h.type].joins||[])s.join(h.id+"."+d,h.id+"."+f),r.push({a:h.id+"."+d,b:h.id+"."+f});this.nodeOf=new Map,this.kind=[];let o=new Map,a=[];this.vol0=[];for(let h of t.parts){let d=Et[h.type];for(let[f,p]of Object.entries(d.ports)){if(p.kind==="elec")continue;let g=h.id+"."+f,_=s.find(g),m=o.get(_);m===void 0&&(m=this.kind.length,o.set(_,m),this.kind.push(p.kind),a.push([0,0]),this.vol0.push(0)),this.nodeOf.set(g,m),this.vol0[m]+=p.kind==="air"?.004:.04,e.has(g)&&(a[m][0]+=i[e.get(g)],a[m][1]++)}}this.pNode=a.map(([h,d])=>d?h/d:0),this.edges=r;let l=new Map;r.forEach((h,d)=>{for(let[f,p]of[[h.a,h.b],[h.b,h.a]])l.has(f)||l.set(f,[]),l.get(f).push([p,d])}),this.tree=[];let c=new Set;for(let h of l.keys()){if(c.has(h))continue;c.add(h);let d=[h];for(let f=0;f<d.length;f++)for(let[p,g]of l.get(d[f]))c.has(p)||(c.add(p),d.push(p),this.tree.push({parent:d[f],child:p,e:g}))}this.wireFlow={}}p(t,e){let i=this.nodeOf.get(t+"."+e);return i===void 0?0:this.pNode[i]}q(t,e){return this.pf.get(t+"."+e)||0}live(t,e){return this.volt.get(t+"."+e)||0}cylinder(t){let e=this.c.parts.filter(i=>Et[i.type].isCyl);return e.find(i=>i.label===t)||e[0]}sensed(t){let e=this.cylinder(t.params.cyl);if(!e)return!1;let i=this.st[e.id].x/(e.params.stroke/1e3);return t.params.at==="in"?i<.02:i>.98}electric(){let t=new cr,e=this.c,i=[],s=[];for(let l of e.wires)t.join(l.a,l.b);for(let l of e.parts){let c=Et[l.type];if(c.contacts)for(let[h,d]of c.contacts(l,this.st[l.id],this))t.join(l.id+"."+h,l.id+"."+d);l.type==="power24"&&(i.push(l.id+".+"),s.push(l.id+".-"))}let r=new Set(i.map(l=>t.find(l))),o=new Set(s.map(l=>t.find(l)));this.short=[...r].some(l=>o.has(l));let a=this.on&&!this.short;this.volt=new Map;for(let l of e.parts){let c=Et[l.type];for(let[h,d]of Object.entries(c.ports))if(d.kind==="elec"){let f=t.find(l.id+"."+h);this.volt.set(l.id+"."+h,a&&r.has(f)?1:o.has(f)?-1:0)}for(let[h,d,f]of c.loads||[]){let p=this.volt.get(l.id+"."+d),g=this.volt.get(l.id+"."+f);this.st[l.id][h]=a&&p*g===-1}}}step(t=Vi){let e=this.c;this.electric();for(let i of e.parts){let s=Et[i.type];s.update&&s.update(i,this.st[i.id],this,t)}this.fluid(t),this.t+=t}fluid(t){let e=this.kind.length;if(!e)return;let i=[],s=[];for(let p of this.c.parts){let g=Et[p.type];if(!g.fluid)continue;let _=p.id,m=u=>u===null?-1:this.nodeOf.get(_+"."+u);g.fluid(p,this.st[_],{sim:this,on:this.on,wired:u=>this.wired(_+"."+u),p:u=>this.p(_,u),flow:(u,w,b)=>i.push({a:m(u),b:m(w),fn:b,ka:u&&_+"."+u,kb:w&&_+"."+w}),mech:u=>s.push({...u,id:_,na:m(u.pa),nb:u.pb?m(u.pb):-1,v0:this.v[_]||0})})}let r=s.length,o=e+r,a=this.pNode,l=new Float64Array(o);for(let p=0;p<e;p++)l[p]=a[p];s.forEach((p,g)=>{l[e+g]=p.v0});let c=this.vol0.slice();for(let p of s)c[p.na]+=p.volA,p.nb>=0&&(c[p.nb]+=p.volB);let h=60/t,d=[];for(let p=0;p<o;p++)d.push(new Float64Array(o+1));for(let p=0;p<25;p++){for(let u of d)u.fill(0);let g=c.slice();s.forEach((u,w)=>{g[u.na]+=u.kA*l[e+w]/h,u.nb>=0&&(g[u.nb]-=u.kB*l[e+w]/h)});for(let u=0;u<e;u++){let w=d[u];this.kind[u]==="air"?(w[o]+=((l[u]+1)*g[u]-(a[u]+1)*c[u])*h,w[u]+=g[u]*h):(w[o]+=c[u]/_c*(l[u]-a[u])*h,w[u]+=c[u]/_c*h,l[u]<-.6&&(w[o]+=60*(l[u]+.6),w[u]+=60))}for(let u of i){let w=u.a<0?0:l[u.a],b=u.b<0?0:l[u.b],y=u.fn(w,b),I=(u.fn(w+lr,b)-y)/lr,T=(u.fn(w,b+lr)-y)/lr;u.a>=0&&(d[u.a][o]+=y,d[u.a][u.a]+=I,u.b>=0&&(d[u.a][u.b]+=T)),u.b>=0&&(d[u.b][o]-=y,d[u.b][u.b]-=T,u.a>=0&&(d[u.b][u.a]-=I))}s.forEach((u,w)=>{let b=e+w,y=l[b],I=d[b],T=F=>this.kind[F]==="air"?l[F]+1:1;this.kind[u.na]==="oil"&&(d[u.na][o]+=u.kA*y),d[u.na][b]+=u.kA*T(u.na),u.nb>=0&&(this.kind[u.nb]==="oil"&&(d[u.nb][o]-=u.kB*y),d[u.nb][b]-=u.kB*T(u.nb));let A=u.nb>=0?l[u.nb]:0,C=Math.sqrt(y*y+u.vs*u.vs),M=u.mass*(y-u.v0)/t-u.fA*l[u.na]+u.fB*A+u.load+u.fric*y/C+u.visc*y,x=u.mass/t+u.fric*u.vs*u.vs/(C*C*C)+u.visc,R=u.x+y*t;u.spring&&(M+=u.spring[0]+u.spring[1]*R,x+=u.spring[1]*t),u.max!==void 0&&(R<0?(M+=2e8*R,x+=2e8*t):R>u.max&&(M+=2e8*(R-u.max),x+=2e8*t)),I[o]+=M,I[b]+=x,I[u.na]-=u.fA,u.nb>=0&&(I[u.nb]+=u.fB)}),Gu(d,o);let _=p<8?1:p<16?.5:.25,m=0;for(let u=0;u<o;u++){let w=d[u][o];m=Math.max(m,u<e?Math.abs(w):Math.abs(w)*10),l[u]-=w*_,u<e&&l[u]<-.98&&(l[u]=-.98)}if(m<1e-4)break}for(let p=0;p<e;p++)this.pNode[p]=Number.isFinite(l[p])?l[p]:0;this.pf=new Map;let f=(p,g)=>{p&&this.pf.set(p,(this.pf.get(p)||0)+g)};for(let p of i){let g=p.fn(p.a<0?0:l[p.a],p.b<0?0:l[p.b]);f(p.ka,g),f(p.kb,-g)}s.forEach((p,g)=>{let _=l[e+g],m=this.st[p.id];m.x=p.x+_*t,this.v[p.id]=_,m.v=_;let u=w=>this.kind[w]==="air"?l[w]+1:1;f(p.id+"."+p.pa,p.kA*_*u(p.na)),p.pb&&f(p.id+"."+p.pb,-p.kB*_*u(p.nb))})}wired(t){return this._wc!==this.edges&&(this._wc=this.edges,this._w=new Set(this.c.wires.flatMap(e=>[e.a,e.b]))),this._w.has(t)}flowsByWire(){let t=new Map,e={};for(let i=this.tree.length-1;i>=0;i--){let{parent:s,child:r,e:o}=this.tree[i],a=(t.get(r)||0)+(this.pf.get(r)||0);t.set(s,(t.get(s)||0)+a);let l=this.edges[o];l.id&&(e[l.id]=l.a===s?a:-a)}return e}run(t,e){let i=Math.round(t/Vi);for(let s=0;s<i;s++)if(this.step(),e&&e(this)===!1)return!1;return!0}warnings(){let t=[];this.short&&t.push({level:"bad",text:"\uC804\uAE30 \uD569\uC120: +24 V\uC640 0 V\uAC00 \uBD80\uD558 \uC5C6\uC774 \uBC14\uB85C \uC774\uC5B4\uC84C\uC2B5\uB2C8\uB2E4. \uC804\uC6D0\uC774 \uCC28\uB2E8\uB418\uC5C8\uC2B5\uB2C8\uB2E4."});for(let e of this.c.parts)e.type==="pump"&&this.p(e.id,"P")>100&&t.push({level:"bad",text:`\uC555\uB825 \uACFC\uB2E4: ${e.label} \uD1A0\uCD9C \uC555\uB825 ${this.p(e.id,"P").toFixed(0)} bar. \uB9B4\uB9AC\uD504 \uBC38\uBE0C\uAC00 P\uC640 T \uC0AC\uC774\uC5D0 \uC788\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.`});return t}};function Gu(n,t){for(let e=0;e<t;e++){let i=e;for(let o=e+1;o<t;o++)Math.abs(n[o][e])>Math.abs(n[i][e])&&(i=o);if(i!==e){let o=n[e];n[e]=n[i],n[i]=o}let s=n[e],r=s[e]||1e-12;for(let o=e+1;o<t;o++){let a=n[o][e]/r;if(!a)continue;let l=n[o];for(let c=e;c<=t;c++)l[c]-=a*s[c]}}for(let e=t-1;e>=0;e--){let i=n[e][t];for(let s=e+1;s<t;s++)i-=n[e][s]*n[s][t];n[e][t]=i/(n[e][e]||1e-12)}}function Do(n){let t=[],e=new Set(n.wires.flatMap(s=>[s.a,s.b]));for(let s of n.parts){let r=Et[s.type],o=Object.entries(r.ports).filter(([a,l])=>!l.vent&&!l.optional&&!e.has(s.id+"."+a)).map(([a])=>a);o.length===Object.keys(r.ports).filter(a=>!r.ports[a].vent&&!r.ports[a].optional).length&&o.length?t.push({id:s.id,text:`${s.label} ${r.name}: \uC544\uBB34\uAC83\uB3C4 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.`}):o.length&&t.push({id:s.id,text:`${s.label} ${r.name}: ${o.join(", ")} \uD3EC\uD2B8\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.`})}let i=s=>n.parts.some(r=>r.type===s);return i("pump")&&!i("relief")&&t.unshift({text:"\uC720\uC555 \uD38C\uD504\uAC00 \uC788\uB294\uB370 \uB9B4\uB9AC\uD504 \uBC38\uBE0C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uC555\uB825\uC774 \uC704\uD5D8\uD558\uAC8C \uC62C\uB77C\uAC08 \uC218 \uC788\uC2B5\uB2C8\uB2E4."}),t}var Et={},Oo={air:"\uACF5\uC555",oil:"\uC720\uC555",elec:"\uC804\uAE30 \uC81C\uC5B4"},Ps={air:70,oil:4},yc=(n,t,e)=>n<t?Math.min(t,n+e):Math.max(t,n-e),ot=(n,t,e,i,s="")=>`<line x1="${n}" y1="${t}" x2="${e}" y2="${i}" class="${s}"/>`,Ut=(n,t,e,i="")=>`<text x="${n}" y="${t}" class="${i}">${e}</text>`,ze=(n,t,e,i,s="")=>`<rect x="${n}" y="${t}" width="${e}" height="${i}" class="${s}"/>`,oe=(n,t="")=>`<path d="${n}" class="${t}"/>`,Cs=(n,t,e,i,s,r)=>`<rect x="${n}" y="${t}" width="${e}" height="${i}" class="hit" data-op="${s}"${r===void 0?"":` data-val="${r}"`}/>`,xt=(n,t,e,i,s,r)=>({x:n,y:t,dir:e,kind:i,desc:s,...r}),Ae=(n,t)=>{Et[n]={type:n,init:()=>({}),params:{},ops:[],tag:"X",...t}};function gi(n,t,e,i){let s=Math.atan2(i-t,e-n),r=9,o=a=>`${(e-r*Math.cos(s+a)).toFixed(1)} ${(i-r*Math.sin(s+a)).toFixed(1)}`;return ot(n,t,e,i)+oe(`M${e} ${i}L${o(.35)}L${o(-.35)}Z`,"fill")}var Is=(n,t,e,i,s=5)=>{let r=`M${n} ${t}`;for(let o=1;o<=s;o++)r+=`L${(n+e*o/s).toFixed(1)} ${o%2?t-i:t+i}`;return oe(r)},Rs=20,Uo=60,ur=60;function xc(n,t,e,i,s){let o=t+e*40,a=Math.min(t,o);return n==="spring"?Is(t,50,e*36,10,6):n==="push"?ot(t,42,t+e*28,42)+ot(t,58,t+e*28,58)+oe(`M${t+e*28} 32Q${t+e*44} 50 ${t+e*28} 68Z`,i?"act":"body"):n==="lever"?ot(t,50,t+e*22,50)+ze(t+e*22-6,42,12,16,"body")+ot(t+e*22,42,t+e*(i?10:36),14,"thick")+`<circle cx="${t+e*(i?10:36)}" cy="12" r="5" class="${i?"act":"fill"}"/>`:n==="roller"?ot(t,44,t+e*22,44)+ot(t,56,t+e*22,56)+`<circle cx="${t+e*31}" cy="50" r="9" class="${i?"act":"body"}"/><circle cx="${t+e*31}" cy="50" r="2" class="fill"/>`:n==="sol"?ze(a+(e<0?8:0),34,32,32,i?"act":"body")+ot(a+(e<0?8:0),66,a+(e<0?40:32),34)+Ut(a+(e<0?15:8),30,s,"tiny"):n==="pilot"?oe(`M${t+e*16} 42L${t} 50L${t+e*16} 58Z`,i?"act":"fill")+ot(t+e*16,50,o,50,"dash"):""}function Cn(n,t){let e=t.pos.length===3,i=1,s=100,r=e||t.right==="pilot"||t.right==="sol"?260:200,o={};t.top.forEach(([f,p,g])=>{o[f]=xt(s+p,0,"u",t.kind,g)}),t.bottom.forEach(([f,p,g,_])=>{o[f]=xt(s+p,100,"d",t.kind,g,_)});let a={};t.top.forEach(([f,p])=>{a[f]=[p,Rs]}),t.bottom.forEach(([f,p])=>{a[f]=[p,Rs+Uo]});let l=[];t.left==="sol"&&(o["a+"]=xt(10,100,"d","elec","\uC67C\uCABD \uC194\uB808\uB178\uC774\uB4DC +"),o["a-"]=xt(30,100,"d","elec","\uC67C\uCABD \uC194\uB808\uB178\uC774\uB4DC \u2212"),l.push(["solL","a+","a-"])),t.right==="sol"&&(o["b+"]=xt(r-30,100,"d","elec","\uC624\uB978\uCABD \uC194\uB808\uB178\uC774\uB4DC +"),o["b-"]=xt(r-10,100,"d","elec","\uC624\uB978\uCABD \uC194\uB808\uB178\uC774\uB4DC \u2212"),l.push(["solR","b+","b-"])),t.left==="pilot"&&(o[14]=xt(0,50,"l","air","\uC67C\uCABD \uD30C\uC77C\uB7FF(\uB204\uB974\uBA74 1\u21924)",{})),t.right==="pilot"&&(o[12]=xt(r,50,"r","air","\uC624\uB978\uCABD \uD30C\uC77C\uB7FF(\uB204\uB974\uBA74 1\u21922)",{}));let c=[];t.left==="push"&&c.push({key:"man",type:"hold",label:"\uB204\uB984 \uBC84\uD2BC"}),t.left==="lever"&&c.push(e?{key:"man",type:"select",label:"\uB808\uBC84",values:[[-1,"\uC67C\uCABD"],[0,"\uC911\uB9BD"],[1,"\uC624\uB978\uCABD"]]}:{key:"man",type:"toggle",label:"\uB808\uBC84"});let h={...t.params||{}};t.left==="roller"&&Object.assign(h,vc);let d=(f,p)=>{let g=t.pos[p];return g!=="center"?g:Wu[f.params.center||"closed"]};Ae(n,{name:t.name,cat:t.kind,w:r,h:100,ports:o,params:h,ops:c,loads:l,tag:"V",shape:"valve",desc:t.desc,tip:t.tip,valve:{...t,posOf:d,at:a,X0:s},init:()=>({pos:i,vis:i,tm:0,man:0}),update(f,p,g,_){let m=t.left==="push"||t.left==="lever"&&!e?!!p.man:t.left==="lever"?p.man<0:t.left==="roller"?g.sensed(f):t.left==="sol"?p.solL:g.p(f.id,"14")>(p.pos===0?1.2:1.8),u=t.left==="lever"&&e?p.man>0:t.right==="sol"?p.solR:t.right==="pilot"?g.p(f.id,"12")>(p.pos!==0?1.2:1.8):!1;p.La=m,p.Ra=u;let w=p.pos;e?w=m&&!u?0:u&&!m?2:1:t.right==="spring"||t.left==="lever"?w=m?0:1:m&&!u?w=0:u&&!m&&(w=1),p.tm=w===p.pos?0:p.tm+_,p.tm>.015&&(p.pos=w,p.tm=0),p.vis=yc(p.vis,p.pos,_*14)},fluid(f,p,g){for(let[_,m]of d(f,p.pos).c)g.flow(_,m,hr(t.kind,Ps[t.kind]));if(t.kind==="air")for(let[_,m]of Object.entries(o))m.vent&&!g.wired(_)&&g.flow(_,null,Fn(Ps.air));else for(let[_,m]of[["P","A"],["P","B"],["A","T"],["B","T"]])g.flow(_,m,(u,w)=>.0025*(u-w))},sym(f,p){let g=s-p.vis*ur,_="";t.pos.forEach((w,b)=>{let y=g+b*ur,I=d(f,b);if(_+=ze(y.toFixed(1),Rs,ur,Uo,b===p.pos?"body on":"body")+`<g transform="translate(${y.toFixed(1)} 0)">`,I.svg)_+=I.svg;else for(let[T,A]of I.c)_+=gi(...a[T],...a[A]);for(let T of I.b){let[A,C]=a[T],M=C>50?-1:1;_+=ot(A,C,A,C+12*M)+ot(A-6,C+12*M,A+6,C+12*M)}_+="</g>"});let m=g,u=g+t.pos.length*ur;_+=xc(t.left,m,-1,e&&t.left==="lever"?p.man!==0:p.La,"a"),e&&(_+=Is(u,28,30,6,6)+Is(m,28,-30,6,6)),(t.right!=="spring"||!e)&&(_+=xc(t.right,u,1,p.Ra,"b"));for(let[w,b]of Object.entries(o)){if(b.kind==="elec"){let y=w[0]==="a"?m-16:u+16;_+=oe(`M${b.x} ${b.y}V86H${y.toFixed(1)}V66`,"thin");continue}if(w==="14"){_+=ot(0,50,m-40,50,"dash");continue}if(w==="12"){_+=ot(r,50,u+40,50,"dash");continue}_+=ot(b.x,b.y,b.x,b.y?Rs+Uo:Rs),b.vent&&(_+=oe(`M${b.x-6} 90L${b.x+6} 90L${b.x} 99Z`,"body")),_+=Ut(b.x+(b.vent?8:4),b.y?97:12,w,"tiny")}return t.left==="roller"&&(_+=Ut(s+70,98,Mc(f),"tiny")),c.length&&(_+=e?Cs(s-100,10,100,80,"man",-1)+Cs(s+60,10,100,80,"man",1)+Cs(s,10,60,80,"man",0):Cs(s-110,10,170,80,"man")),_}})}var Wu={closed:{c:[],b:["P","T","A","B"]},tandem:{c:[["P","T"]],b:["A","B"],svg:oe("M10 80V58H50V80")},float:{c:[["A","T"],["B","T"]],b:["P"],svg:oe("M10 20V40H50M50 20V80")},open:{c:[["P","T"],["A","T"],["B","T"],["P","A"],["P","B"]],b:[],svg:oe("M10 20V80M50 20V80M10 50H50")}},vc={cyl:{label:"\uAC10\uC9C0\uD560 \uC2E4\uB9B0\uB354",type:"cyl",def:"A"},at:{label:"\uAC10\uC9C0 \uC704\uCE58",def:"out",options:[["in","\uD6C4\uC9C4 \uB05D"],["out","\uC804\uC9C4 \uB05D"]]}},Mc=n=>`${n.params.cyl} ${n.params.at==="in"?"\uD6C4\uC9C4 \uB05D":"\uC804\uC9C4 \uB05D"}`,Fo={pos:[{c:[["1","2"]],b:["3"]},{c:[["2","3"]],b:["1"]}],top:[["2",10,"\uC791\uC5C5 \uD3EC\uD2B8"]],bottom:[["1",10,"\uACF5\uAE09 \uD3EC\uD2B8"],["3",50,"\uBC30\uAE30 \uD3EC\uD2B8",{vent:1}]],kind:"air"},Ls={pos:[{c:[["1","4"],["2","3"]],b:["5"]},{c:[["1","2"],["4","5"]],b:["3"]}],top:[["4",10,"\uC791\uC5C5 \uD3EC\uD2B8 4"],["2",50,"\uC791\uC5C5 \uD3EC\uD2B8 2"]],bottom:[["5",10,"\uBC30\uAE30 \uD3EC\uD2B8",{vent:1}],["1",30,"\uACF5\uAE09 \uD3EC\uD2B8"],["3",50,"\uBC30\uAE30 \uD3EC\uD2B8",{vent:1}]],kind:"air"},bc={pos:[{c:[["P","A"],["B","T"]],b:[]},"center",{c:[["P","B"],["A","T"]],b:[]}],top:[["A",10,"\uC791\uC5C5 \uD3EC\uD2B8 A"],["B",50,"\uC791\uC5C5 \uD3EC\uD2B8 B"]],bottom:[["P",10,"\uD38C\uD504 \uD3EC\uD2B8"],["T",50,"\uD0F1\uD06C \uD3EC\uD2B8"]],kind:"oil",params:{center:{label:"\uC911\uB9BD \uC704\uCE58",def:"closed",options:[["closed","\uC62C\uD3EC\uD2B8 \uBE14\uB85D"],["tandem","P\u2013T \uC5F0\uACB0(\uD0E0\uB364)"],["float","A\xB7B\u2013T \uC5F0\uACB0"],["open","\uC62C\uD3EC\uD2B8 \uC624\uD508"]]}}};Ae("airsrc",{name:"\uC555\uCD95\uACF5\uAE30\uC6D0",cat:"air",w:60,h:80,tag:"P",shape:"supply",desc:"\uCEF4\uD504\uB808\uC11C\uC640 \uACF5\uAE30\uD0F1\uD06C\uB97C \uB098\uD0C0\uB0C5\uB2C8\uB2E4. \uC124\uC815\uD55C \uC555\uB825\uC758 \uACF5\uAE30\uB97C \uACC4\uC18D \uBCF4\uB0B4 \uC90D\uB2C8\uB2E4.",ports:{1:xt(30,0,"u","air","\uACF5\uAE30 \uCD9C\uAD6C")},params:{p:{label:"\uACF5\uAE09 \uC555\uB825",unit:"bar",min:3,max:10,step:.5,def:8}},fluid(n,t,e){e.on&&e.flow("1",null,i=>-Fn(200)(n.params.p,i))},sym:n=>ot(30,0,30,28)+'<circle cx="30" cy="48" r="20" class="body"/>'+oe("M30 30L38 44H22Z","body")+Ut(52,22,n.params.p+" bar","tiny")});Ae("frl",{name:"\uC11C\uBE44\uC2A4 \uC720\uB2DB",cat:"air",w:100,h:80,tag:"Z",shape:"frl",desc:"\uD544\uD130\uB85C \uBB3C\uACFC \uBA3C\uC9C0\uB97C \uAC70\uB974\uACE0, \uAC10\uC555 \uBC38\uBE0C\uB85C \uC555\uB825\uC744 \uC77C\uC815\uD558\uAC8C \uB9DE\uCDA5\uB2C8\uB2E4.",ports:{in:xt(0,40,"l","air","\uACF5\uAE30 \uC785\uAD6C"),out:xt(100,40,"r","air","\uC870\uC808\uB41C \uCD9C\uAD6C")},params:{set:{label:"\uC124\uC815 \uC555\uB825",unit:"bar",min:0,max:8,step:.5,def:6}},fluid(n,t,e){let i=Fn(120),s=n.params.set;e.flow("in","out",(r,o)=>r>o?o>=s?0:Math.min(i(r,o),400*(s-o)):i(r,o)),e.flow("out",null,r=>r>s+.05?60*(r-s-.05):0)},sym(n,t,e){let i=e?e.p(n.id,"out"):0;return ot(0,40,10,40)+ot(90,40,100,40)+ze(10,18,80,44,"body")+oe("M14 40L28 26L42 40L28 54Z","body")+ot(28,28,28,52,"dash")+'<circle cx="66" cy="40" r="14" class="body"/>'+gi(66,40,66+11*Math.cos(2.4+i/10*4.6),40+11*Math.sin(2.4+i/10*4.6))+Ut(14,76,"\uC124\uC815 "+n.params.set+" bar","tiny")}});Ae("manifold",{name:"\uBD84\uBC30\uAE30",cat:"air",w:140,h:60,tag:"D",shape:"manifold",desc:"\uD55C \uC904\uAE30 \uACF5\uAE30\uB97C \uC5EC\uB7EC \uACF3\uC73C\uB85C \uB098\uB215\uB2C8\uB2E4. \uC548\uC5D0\uC11C \uBAA8\uB450 \uC774\uC5B4\uC838 \uC788\uC5B4 \uC555\uB825\uC774 \uAC19\uC2B5\uB2C8\uB2E4.",ports:{P:xt(0,30,"l","air","\uC785\uAD6C"),1:xt(20,0,"u","air","\uCD9C\uAD6C 1",{optional:1}),2:xt(50,0,"u","air","\uCD9C\uAD6C 2",{optional:1}),3:xt(80,0,"u","air","\uCD9C\uAD6C 3",{optional:1}),4:xt(110,0,"u","air","\uCD9C\uAD6C 4",{optional:1})},joins:[["P","1"],["P","2"],["P","3"],["P","4"]],sym:()=>ze(10,20,120,20,"body")+ot(0,30,120,30)+[20,50,80,110].map(n=>ot(n,0,n,30)+`<circle cx="${n}" cy="30" r="3" class="fill"/>`).join("")});Cn("v32push",{...Fo,name:"3/2 \uB204\uB984 \uBC84\uD2BC \uBC38\uBE0C",left:"push",right:"spring",desc:"\uB204\uB974\uB294 \uB3D9\uC548\uB9CC \uACF5\uAE30\uAC00 1\uC5D0\uC11C 2\uB85C \uD750\uB985\uB2C8\uB2E4. \uB193\uC73C\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uB3CC\uC544\uC624\uACE0 2\uC758 \uACF5\uAE30\uB294 3\uC73C\uB85C \uBE60\uC9D1\uB2C8\uB2E4."});Cn("v32roller",{...Fo,name:"3/2 \uB864\uB7EC \uBC38\uBE0C",left:"roller",right:"spring",desc:"\uC2E4\uB9B0\uB354 \uB85C\uB4DC\uAC00 \uB864\uB7EC\uB97C \uB204\uB974\uBA74 \uC5F4\uB9BD\uB2C8\uB2E4. \uC2E4\uB9B0\uB354\uAC00 \uB05D\uAE4C\uC9C0 \uC654\uB294\uC9C0 \uACF5\uAE30 \uC2E0\uD638\uB85C \uC54C\uB824 \uC90D\uB2C8\uB2E4."});Cn("v32sol",{...Fo,name:"3/2 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C",left:"sol",right:"spring",desc:"\uCF54\uC77C\uC5D0 24 V\uAC00 \uAC78\uB9AC\uBA74 1\uC5D0\uC11C 2\uB85C \uC5F4\uB9AC\uACE0, \uC804\uAE30\uAC00 \uB04A\uAE30\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4."});Cn("v52lever",{...Ls,name:"5/2 \uB808\uBC84 \uBC38\uBE0C",left:"lever",right:"spring",desc:"\uB808\uBC84\uB97C \uC6C0\uC9C1\uC774\uBA74 \uADF8 \uC790\uB9AC\uC5D0 \uBA48\uCDB0 \uC788\uC2B5\uB2C8\uB2E4. \uBCF5\uB3D9 \uC2E4\uB9B0\uB354\uC758 \uC804\uC9C4\uACFC \uD6C4\uC9C4\uC744 \uBC14\uAFC9\uB2C8\uB2E4."});Cn("v52pilot",{...Ls,name:"5/2 \uC2F1\uAE00 \uD30C\uC77C\uB7FF \uBC38\uBE0C",left:"pilot",right:"spring",desc:"14\uBC88\uC5D0 \uACF5\uAE30 \uC2E0\uD638\uAC00 \uC788\uB294 \uB3D9\uC548\uB9CC \uC804\uD658\uB429\uB2C8\uB2E4. \uC2E0\uD638\uAC00 \uC0AC\uB77C\uC9C0\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4."});Cn("v52pilot2",{...Ls,name:"5/2 \uB354\uBE14 \uD30C\uC77C\uB7FF \uBC38\uBE0C",left:"pilot",right:"pilot",desc:"\uC9E7\uC740 \uC2E0\uD638\uB9CC \uC918\uB3C4 \uC804\uD658\uB418\uACE0, \uBC18\uB300\uCABD \uC2E0\uD638\uAC00 \uC62C \uB54C\uAE4C\uC9C0 \uC704\uCE58\uB97C \uAE30\uC5B5\uD569\uB2C8\uB2E4."});Cn("v52sol",{...Ls,name:"5/2 \uC2F1\uAE00 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C",left:"sol",right:"spring",desc:"\uCF54\uC77C\uC5D0 \uC804\uAE30\uAC00 \uC788\uB294 \uB3D9\uC548 \uC804\uD658\uB429\uB2C8\uB2E4. \uC815\uC804\uB418\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uC6D0\uB798 \uC704\uCE58\uAC00 \uB429\uB2C8\uB2E4."});Cn("v52sol2",{...Ls,name:"5/2 \uB354\uBE14 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C",left:"sol",right:"sol",desc:"\uC591\uCABD \uCF54\uC77C\uB85C \uC804\uD658\uD558\uBA70, \uC804\uAE30\uAC00 \uB04A\uACA8\uB3C4 \uB9C8\uC9C0\uB9C9 \uC704\uCE58\uB97C \uC720\uC9C0\uD569\uB2C8\uB2E4."});function Sc(n,t,e){Ae(n,{name:"\uD55C\uBC29\uD5A5 \uC720\uB7C9\uC870\uC808\uBC38\uBE0C",cat:t,w:60,h:100,tag:"F",shape:"throttle",desc:"2\uC5D0\uC11C 1\uB85C \uAC08 \uB54C\uB9CC \uC870\uB9AC\uAC1C\uB85C \uC720\uB7C9\uC744 \uC904\uC774\uACE0, 1\uC5D0\uC11C 2\uB85C\uB294 \uCCB4\uD06C \uBC38\uBE0C\uAC00 \uC5F4\uB824 \uC790\uC720\uB86D\uAC8C \uD750\uB985\uB2C8\uB2E4.",ports:{2:xt(30,0,"u",t,"\uC870\uC808\uB418\uB294 \uCABD \uC785\uAD6C(\uC2E4\uB9B0\uB354 \uCABD)"),1:xt(30,100,"d",t,"\uC790\uC720 \uD750\uB984 \uC785\uAD6C(\uBC38\uBE0C \uCABD)")},params:{open:{label:"\uC870\uB9AC\uAC1C \uC5F4\uB9BC",unit:"%",min:0,max:100,step:5,def:30}},fluid(i,s,r){let o=e*(i.params.open/100)**2,a=hr(t,o),l=hr(t,Ps[t]);o>0&&r.flow("2","1",a),r.flow("1","2",(c,h)=>c>h+.05?l(c-.05,h):0)},sym:i=>ot(30,0,30,100)+oe("M22 34Q30 50 22 66M38 34Q30 50 38 66")+gi(14,68,46,32)+oe("M30 12H54V42M54 58V88H30")+'<circle cx="54" cy="50" r="4" class="body"/>'+oe("M47 57L54 45L61 57")+Ut(34,10,"2","tiny")+Ut(34,98,"1","tiny")+Ut(-6,54,i.params.open+"%","tiny")})}Sc("thrair","air",160);var wc=(n,t,e,i)=>Ae(n,{name:t,cat:"air",w:100,h:60,tag:"L",shape:"logic",desc:e,and:n==="and",ports:{X:xt(0,30,"l","air","\uC785\uB825 X"),Y:xt(100,30,"r","air","\uC785\uB825 Y"),A:xt(50,0,"u","air","\uCD9C\uB825 A")},init:()=>({side:"X",vis:0}),update(s,r,o,a){let l=o.p(s.id,"X"),c=o.p(s.id,"Y");Math.abs(l-c)>.1&&(r.side=i(l,c)),r.vis=yc(r.vis,r.side==="X"?1:-1,a*20)},fluid(s,r,o){o.flow(r.side,"A",Fn(Ps.air))},sym:(s,r)=>ze(15,14,70,32,"body")+ot(0,30,15,30)+ot(85,30,100,30)+ot(50,0,50,14)+(n==="or"?`<circle cx="${50+r.vis*20}" cy="30" r="9" class="fill"/>`+oe("M15 20L24 30L15 40M85 20L76 30L85 40"):`<g transform="translate(${-r.vis*8} 0)">${ot(32,30,68,30,"thick")+ot(32,20,32,40,"thick")+ot(68,20,68,40,"thick")}</g>`)+Ut(54,10,"A","tiny")+Ut(2,26,"X","tiny")+Ut(90,26,"Y","tiny")});wc("or","\uC154\uD2C0 \uBC38\uBE0C (OR)","X\uB098 Y \uC911 \uD558\uB098\uB9CC \uB4E4\uC5B4\uC640\uB3C4 A\uB85C \uACF5\uAE30\uAC00 \uB098\uAC11\uB2C8\uB2E4. \uB450 \uACF3\uC5D0\uC11C \uC870\uC791\uD560 \uB54C \uC501\uB2C8\uB2E4.",(n,t)=>n>t?"X":"Y");wc("and","\uC774\uC555 \uBC38\uBE0C (AND)","X\uC640 Y\uAC00 \uBAA8\uB450 \uB4E4\uC5B4\uC640\uC57C A\uB85C \uACF5\uAE30\uAC00 \uB098\uAC11\uB2C8\uB2E4. \uC591\uC190 \uC548\uC804 \uC870\uC791\uC5D0 \uC501\uB2C8\uB2E4.",(n,t)=>n>t?"Y":"X");Ae("qexh",{name:"\uAE09\uC18D \uBC30\uAE30 \uBC38\uBE0C",cat:"air",w:100,h:80,tag:"Q",shape:"logic",desc:"\uC2E4\uB9B0\uB354 \uACF5\uAE30\uB97C \uAE34 \uD638\uC2A4\uB85C \uB3CC\uB824\uBCF4\uB0B4\uC9C0 \uC54A\uACE0 \uBC14\uB85C \uBC16\uC73C\uB85C \uBE7C\uC11C \uC18D\uB3C4\uB97C \uB192\uC785\uB2C8\uB2E4.",ports:{P:xt(0,40,"l","air","\uACF5\uAE09"),A:xt(50,0,"u","air","\uC2E4\uB9B0\uB354 \uCABD"),R:xt(50,80,"d","air","\uBC30\uAE30",{vent:1})},init:()=>({ex:!1}),update(n,t,e){let i=e.p(n.id,"A")-e.p(n.id,"P");i>.3?t.ex=!0:i<.05&&(t.ex=!1)},fluid(n,t,e){t.ex?e.flow("A","R",Fn(160)):e.flow("P","A",Fn(Ps.air)),e.wired("R")||e.flow("R",null,Fn(200))},sym:(n,t)=>ze(15,18,70,44,"body")+ot(0,40,15,40)+ot(50,0,50,18)+ot(50,62,50,72)+oe("M44 72H56L50 80Z","body")+`<circle cx="${t.ex?26:50}" cy="${t.ex?40:52}" r="8" class="fill"/>`+Ut(54,12,"A","tiny")+Ut(2,34,"P","tiny")+Ut(60,78,"R","tiny")});var Ec=(n,t,e)=>Ae(n,{name:"\uC555\uB825\uACC4",cat:t,w:60,h:80,tag:"G",shape:"gauge",max:e,desc:"\uC5F0\uACB0\uB41C \uACF3\uC758 \uC555\uB825\uC744 \uBCF4\uC5EC \uC90D\uB2C8\uB2E4. \uD750\uB984\uC744 \uB9C9\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",ports:{1:xt(30,80,"d",t,"\uCE21\uC815 \uD3EC\uD2B8")},sym(i,s,r){let o=r?r.p(i.id,"1"):0,a=2.36+Math.max(0,Math.min(1.05,o/e))*4.71;return ot(30,80,30,56)+'<circle cx="30" cy="32" r="24" class="body"/>'+gi(30,32,30+19*Math.cos(a),32+19*Math.sin(a))+Ut(58,52,(Math.abs(o)<.05?0:o).toFixed(1)+" bar","val")}});Ec("gaugeair","air",10);function Bo(n,t,e){let i=!!e.single;Ae(n,{name:e.name,cat:t,w:260,h:100,tag:"CYL",isCyl:!0,single:i,shape:"cylinder",desc:e.desc,ports:{A:xt(20,100,"d",t,"\uD53C\uC2A4\uD1A4 \uCABD(\uB4E4\uC5B4\uAC00\uBA74 \uC804\uC9C4)"),...i?{}:{B:xt(120,100,"d",t,"\uB85C\uB4DC \uCABD(\uB4E4\uC5B4\uAC00\uBA74 \uD6C4\uC9C4)")}},params:{bore:{label:"\uC548\uC9C0\uB984",unit:"mm",min:20,max:80,step:1,def:e.bore},rod:{label:"\uB85C\uB4DC \uC9C0\uB984",unit:"mm",min:8,max:45,step:1,def:e.rod},stroke:{label:"\uD589\uC815",unit:"mm",min:50,max:500,step:10,def:200},load:{label:"\uBD80\uD558(\uC804\uC9C4\uC744 \uB9C9\uB294 \uD798)",unit:"N",min:0,max:e.maxLoad,step:e.maxLoad/100,def:e.load}},init:()=>({x:0,v:0}),fluid(s,r,o){let a=s.params,l=Math.PI*(a.bore/20)**2,c=Math.min(a.rod,a.bore-4),h=l-Math.PI*(c/20)**2,d=a.stroke/1e3;r.A1=l,r.A2=h,o.mech({pa:"A",pb:i?null:"B",kA:6*l,kB:6*h,fA:10*l,fB:10*h,x:r.x,max:d,volA:Math.max(0,.1*l*r.x)+.003,volB:Math.max(0,.1*h*(d-r.x))+.003,mass:t==="air"?3:30,load:a.load,fric:t==="air"?10*l*.15:10*l*1.2,vs:5e-4,visc:t==="air"?120:600,spring:i?[10*l*.6,10*l*.7/d]:null})},sym(s,r){let o=r.x/(s.params.stroke/1e3),a=14+o*104,l=ze(0,22,140,56,"body")+ze(a.toFixed(1),22,10,56,"piston")+ze((a+10).toFixed(1),45,124,10,"body")+ot(20,78,20,100)+Ut(24,96,"A","tiny");return i?l+=Is(a+12,64,138-a-12,8,8)+oe("M128 78V86M122 86H134L128 94Z","body"):l+=ot(120,78,120,100)+Ut(124,96,"B","tiny"),s.params.load>0&&(l+=ze((a+132).toFixed(1),30,12,40,"fill")),l}})}Bo("cylsair","air",{single:!0,name:"\uACF5\uC555 \uB2E8\uB3D9 \uC2E4\uB9B0\uB354",bore:32,rod:12,load:0,maxLoad:500,desc:"\uACF5\uAE30\uB85C \uC804\uC9C4\uD558\uACE0 \uC548\uC5D0 \uB4E0 \uC2A4\uD504\uB9C1\uC73C\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4. \uD3EC\uD2B8\uAC00 \uD558\uB098\uBFD0\uC785\uB2C8\uB2E4."});Bo("cyldair","air",{name:"\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354",bore:32,rod:12,load:50,maxLoad:500,desc:"A\uC5D0 \uACF5\uAE30\uB97C \uB123\uC73C\uBA74 \uC804\uC9C4, B\uC5D0 \uB123\uC73C\uBA74 \uD6C4\uC9C4\uD569\uB2C8\uB2E4. \uBC18\uB300\uCABD \uACF5\uAE30\uB294 \uBE60\uC838\uB098\uAC00\uC57C \uC6C0\uC9C1\uC785\uB2C8\uB2E4."});Ae("pump",{name:"\uC720\uC555 \uD30C\uC6CC \uC720\uB2DB",cat:"oil",w:160,h:110,tag:"PU",shape:"pump",desc:"\uC804\uB3D9\uAE30\uAC00 \uD38C\uD504\uB97C \uB3CC\uB824 \uD0F1\uD06C\uC758 \uAE30\uB984\uC744 \uC77C\uC815\uD55C \uC720\uB7C9\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uB9C9\uD788\uBA74 \uC555\uB825\uC774 \uACC4\uC18D \uC624\uB974\uBBC0\uB85C \uB9B4\uB9AC\uD504 \uBC38\uBE0C\uAC00 \uAF2D \uD544\uC694\uD569\uB2C8\uB2E4.",ports:{P:xt(40,0,"u","oil","\uD38C\uD504 \uD1A0\uCD9C"),T:xt(120,0,"u","oil","\uD0F1\uD06C\uB85C \uB3CC\uC544\uC624\uB294 \uACF3")},params:{q:{label:"\uD1A0\uCD9C \uC720\uB7C9",unit:"L/min",min:2,max:20,step:1,def:8}},init:()=>({ang:0}),update(n,t,e,i){e.on&&(t.ang+=i*12)},fluid(n,t,e){e.flow("P",null,i=>(e.on?-n.params.q:0)+.004*Math.max(i,0)+(i>160?5*(i-160):0)),e.flow("T",null,i=>40*i)},sym:n=>ot(40,0,40,30)+'<circle cx="40" cy="50" r="20" class="body"/>'+oe("M40 30L48 44H32Z","fill")+ot(40,70,40,92)+ot(60,46,78,46)+ot(60,54,78,54)+'<circle cx="94" cy="50" r="16" class="body"/>'+Ut(88,55,"M","")+oe("M120 0V92")+oe("M16 80V102H140V80")+Ut(80,84,n.params.q+" L/min","tiny")+Ut(44,12,"P","tiny")+Ut(124,12,"T","tiny")});Ae("relief",{name:"\uB9B4\uB9AC\uD504 \uBC38\uBE0C",cat:"oil",w:80,h:100,tag:"R",shape:"block",desc:"\uC555\uB825\uC774 \uC124\uC815\uAC12\uC744 \uB118\uC73C\uBA74 \uC5F4\uB824\uC11C \uB0A8\uB294 \uAE30\uB984\uC744 \uD0F1\uD06C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uD68C\uB85C\uC758 \uCD5C\uACE0 \uC555\uB825\uC744 \uC815\uD569\uB2C8\uB2E4.",ports:{P:xt(0,50,"l","oil","\uC555\uB825 \uCABD"),T:xt(80,50,"r","oil","\uD0F1\uD06C \uCABD")},params:{set:{label:"\uC124\uC815 \uC555\uB825",unit:"bar",min:5,max:90,step:1,def:50}},update(n,t,e){t.q=Math.max(0,e.q(n.id,"P"))},fluid(n,t,e){let i=n.params.set;e.flow("P","T",(s,r)=>s-r>i?4*(s-r-i):0)},sym:(n,t)=>ot(0,50,18,50)+ot(62,50,80,50)+ze(18,28,44,44,(t.q||0)>.2?"body on":"body")+((t.q||0)>.2?gi(18,50,62,50):gi(20,40,60,40))+`<g transform="translate(40 28) rotate(-90)">${Is(0,0,22,8,6)}</g>`+gi(26,22,54,10)+oe("M10 50V82H40V72","dash")+Ut(44,96,n.params.set+" bar","tiny")+Ut(2,44,"P","tiny")+Ut(68,44,"T","tiny")});Cn("v43lever",{...bc,name:"4/3 \uB808\uBC84 \uBC38\uBE0C",left:"lever",right:"spring",desc:"\uB808\uBC84\uB97C \uC67C\uCABD\xB7\uC624\uB978\uCABD\uC73C\uB85C \uBC00\uBA74 \uC804\uC9C4\xB7\uD6C4\uC9C4, \uB193\uC73C\uBA74 \uC911\uB9BD\uC785\uB2C8\uB2E4. \uC911\uB9BD \uC704\uCE58\uC758 \uD615\uD0DC\uB294 \uC124\uC815\uC5D0\uC11C \uBC14\uAFC0 \uC218 \uC788\uC2B5\uB2C8\uB2E4."});Cn("v43sol",{...bc,name:"4/3 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C",left:"sol",right:"sol",desc:"\uC591\uCABD \uCF54\uC77C\uB85C \uC804\uC9C4\xB7\uD6C4\uC9C4\uC744 \uBC14\uAFB8\uACE0, \uB458 \uB2E4 \uAEBC\uC9C0\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uC911\uB9BD\uC5D0 \uC635\uB2C8\uB2E4."});Sc("throil","oil",4);Ae("check",{name:"\uCCB4\uD06C \uBC38\uBE0C",cat:"oil",w:60,h:80,tag:"C",shape:"check",desc:"1\uC5D0\uC11C 2\uB85C\uB9CC \uD750\uB985\uB2C8\uB2E4. \uAC70\uAFB8\uB85C \uD750\uB974\uB824 \uD558\uBA74 \uBCFC\uC774 \uC790\uB9AC\uB97C \uB9C9\uC2B5\uB2C8\uB2E4.",ports:{2:xt(30,0,"u","oil","\uCD9C\uAD6C"),1:xt(30,80,"d","oil","\uC785\uAD6C")},fluid(n,t,e){let i=As(5);e.flow("1","2",(s,r)=>s>r+.3?i(s-.3,r):0)},sym:()=>ot(30,0,30,30)+ot(30,52,30,80)+'<circle cx="30" cy="38" r="8" class="body"/>'+oe("M18 56L30 42L42 56")+Ut(36,10,"2","tiny")+Ut(36,78,"1","tiny")});Ae("pocheck",{name:"\uD30C\uC77C\uB7FF \uCCB4\uD06C \uBC38\uBE0C",cat:"oil",w:80,h:100,tag:"C",shape:"check",desc:"\uD3C9\uC18C\uC5D0\uB294 \uCCB4\uD06C \uBC38\uBE0C\uCC98\uB7FC \uBD80\uD558\uB97C \uBD99\uC7A1\uACE0, X\uC5D0 \uC555\uB825\uC774 \uAC78\uB9AC\uBA74 \uBC18\uB300 \uBC29\uD5A5\uB3C4 \uC5F4\uB9BD\uB2C8\uB2E4.",ports:{B:xt(20,0,"u","oil","\uC2E4\uB9B0\uB354 \uCABD"),A:xt(20,100,"d","oil","\uBC38\uBE0C \uCABD"),X:xt(60,100,"d","oil","\uD30C\uC77C\uB7FF(\uC5EC\uB294 \uC2E0\uD638)")},init:()=>({open:!1}),update(n,t,e){let i=e.p(n.id,"B"),s=e.p(n.id,"X"),r=e.p(n.id,"A");t.open=s-r>Math.max(t.open?1:2,(i-r)/(t.open?6:3))},fluid(n,t,e){let i=As(5),s=As(1.5);e.flow("A","B",(r,o)=>r>o+.3?i(r-.3,o):0),t.open&&e.flow("B","A",(r,o)=>r>o?s(r,o):0)},sym:(n,t)=>ze(4,22,44,56,t.open?"body on":"body")+ot(20,0,20,34)+ot(20,60,20,100)+`<circle cx="20" cy="${t.open?38:44}" r="8" class="body"/>`+oe("M8 62L20 48L32 62")+oe("M60 100V70H48","dash")+Ut(26,12,"B","tiny")+Ut(26,96,"A","tiny")+Ut(64,96,"X","tiny")});Bo("cyldoil","oil",{name:"\uC720\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354",bore:40,rod:22,load:2e3,maxLoad:1e4,desc:"\uC555\uB825\uACFC \uBA74\uC801\uC744 \uACF1\uD55C \uB9CC\uD07C \uD070 \uD798\uC744 \uB0C5\uB2C8\uB2E4. \uB85C\uB4DC\uAC00 \uC788\uB294 \uCABD\uC740 \uBA74\uC801\uC774 \uC791\uC544 \uD6C4\uC9C4\uC774 \uB354 \uBE60\uB985\uB2C8\uB2E4."});Ae("motoroil",{name:"\uC720\uC555 \uBAA8\uD130",cat:"oil",w:100,h:100,tag:"M",shape:"motor",desc:"\uAE30\uB984\uC758 \uD750\uB984\uC744 \uD68C\uC804\uC73C\uB85C \uBC14\uAFC9\uB2C8\uB2E4. \uC720\uB7C9\uC774 \uD68C\uC804\uC218\uB97C, \uC555\uB825\uC774 \uD1A0\uD06C\uB97C \uC815\uD569\uB2C8\uB2E4.",ports:{A:xt(30,100,"d","oil","\uD3EC\uD2B8 A"),B:xt(70,100,"d","oil","\uD3EC\uD2B8 B")},params:{disp:{label:"1\uD68C\uC804 \uBC30\uC81C \uC6A9\uC801",unit:"cc",min:5,max:50,step:1,def:16},load:{label:"\uBD80\uD558 \uD1A0\uD06C",unit:"Nm",min:0,max:30,step:1,def:5}},init:()=>({x:0,v:0}),fluid(n,t,e){let i=n.params.disp,s=.06*i,r=i/62.83;e.mech({pa:"A",pb:"B",kA:s,kB:s,fA:r,fB:r,x:t.x,volA:.02,volB:.02,mass:.12,load:0,fric:n.params.load+.5,vs:.02,visc:.05})},sym:(n,t)=>'<circle cx="50" cy="42" r="30" class="body"/>'+oe("M28 63V100M72 63V100").replace(/28/g,"30").replace(/72/g,"70")+oe("M30 64L28 50L40 56ZM70 64L72 50L60 56Z","fill")+`<g transform="rotate(${(t.x*360%360).toFixed(0)} 50 42)">${ot(50,42,50,20,"thick")}</g>`+Ut(34,98,"A","tiny")+Ut(74,98,"B","tiny")+Ut(84,40,Math.round(t.v*60)+" rpm","val")});Ec("gaugeoil","oil",100);Ae("flowoil",{name:"\uC720\uB7C9\uACC4",cat:"oil",w:60,h:100,tag:"FM",shape:"flow",desc:"\uC9C0\uB098\uAC00\uB294 \uAE30\uB984\uC758 \uC591\uC744 L/min\uC73C\uB85C \uBCF4\uC5EC \uC90D\uB2C8\uB2E4.",ports:{2:xt(30,0,"u","oil","\uCD9C\uAD6C"),1:xt(30,100,"d","oil","\uC785\uAD6C")},init:()=>({q:0}),update(n,t,e,i){t.q+=(e.q(n.id,"1")-t.q)*Math.min(1,i*20)},fluid(n,t,e){e.flow("1","2",(i,s)=>30*(i-s))},sym:(n,t)=>ot(30,0,30,100)+'<circle cx="30" cy="50" r="20" class="body"/>'+oe("M24 34Q32 50 24 66M36 34Q28 50 36 66")+Ut(54,54,(Math.abs(t.q)<.05?0:t.q).toFixed(1),"val")+Ut(54,66,"L/min","tiny")});Ae("power24",{name:"24 V \uC804\uC6D0",cat:"elec",w:80,h:80,tag:"E",shape:"power",desc:"\uC81C\uC5B4 \uD68C\uB85C\uC5D0 24 V \uC9C1\uB958\uB97C \uBCF4\uB0C5\uB2C8\uB2E4. \uC804\uB958\uB294 +\uC5D0\uC11C \uB098\uC640 \uBD80\uD558\uB97C \uAC70\uCCD0 0 V\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4.",ports:{"+":xt(80,20,"r","elec","+24 V"),"-":xt(80,60,"r","elec","0 V")},sym:()=>ze(6,6,60,68,"body")+ot(66,20,80,20)+ot(66,60,80,60)+Ut(12,26,"+24 V","tiny")+Ut(12,66,"0 V","tiny")+oe("M30 38H48M34 46H44")});var hn=(n,t,e)=>Ut(n+4,t?t-2:10,e,"tiny"),Xu=(n,t,e,i)=>ot(n,t,n,t+(e-t)*.33)+ot(n,e,n,t+(e-t)*.67)+ot(n,t+(e-t)*.67,i?n:n-13,t+(e-t)*(i?.33:.36),i?"thick live":"thick"),qu=(n,t,e,i)=>ot(n,t,n,t+(e-t)*.33)+ot(n,t+(e-t)*.33,n+12,t+(e-t)*.33)+ot(n,e,n,t+(e-t)*.67)+ot(n,t+(e-t)*.67,n+(i?20:10),t+(e-t)*.3,i?"thick":"thick live"),dr=(n,t,e,i,s,r)=>{let[o,a]=i?["1","2"]:["3","4"];Ae(n,{name:t,cat:"elec",w:60,h:80,tag:"S",shape:"button",nc:i,desc:e,estop:n==="estop",latch:s==="toggle",ports:{[o]:xt(40,0,"u","elec","\uC785\uB825"),[a]:xt(40,80,"d","elec","\uCD9C\uB825")},ops:[{key:"man",type:s,label:t}],init:()=>({man:0}),contacts:(l,c)=>!!c.man!==i?[[o,a]]:[],sym:(l,c)=>(i?qu(40,0,80,!!c.man):Xu(40,0,80,!!c.man))+ot(8,42,i?46:c.man?40:33,42,"dash")+oe(r,c.man?"act":"body")+hn(40,0,o)+hn(40,80,a)+Cs(0,14,60,52,"man")})};dr("btnno","\uB204\uB984 \uBC84\uD2BC (a\uC811\uC810)","\uB204\uB974\uB294 \uB3D9\uC548\uB9CC \uC774\uC5B4\uC9D1\uB2C8\uB2E4. \uC2DC\uC791 \uBC84\uD2BC\uC73C\uB85C \uC501\uB2C8\uB2E4.",!1,"hold","M8 32V52H2V32Z");dr("btnnc","\uB204\uB984 \uBC84\uD2BC (b\uC811\uC810)","\uD3C9\uC18C\uC5D0 \uC774\uC5B4\uC838 \uC788\uACE0 \uB204\uB974\uBA74 \uB04A\uC5B4\uC9D1\uB2C8\uB2E4. \uC815\uC9C0 \uBC84\uD2BC\uC73C\uB85C \uC501\uB2C8\uB2E4.",!0,"hold","M8 32V52H2V32Z");dr("switch","\uC720\uC9C0\uD615 \uC2A4\uC704\uCE58","\uD55C \uBC88 \uB204\uB974\uBA74 \uCF1C\uC9C4 \uCC44\uB85C \uC788\uACE0 \uB2E4\uC2DC \uB204\uB974\uBA74 \uAEBC\uC9D1\uB2C8\uB2E4.",!1,"toggle","M8 34L14 42L8 50L2 42Z");dr("estop","\uBE44\uC0C1 \uC815\uC9C0 \uC2A4\uC704\uCE58","\uB204\uB974\uBA74 \uC7A0\uAE30\uBA70 \uD68C\uB85C\uB97C \uB04A\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uB20C\uB7EC \uD480\uC5B4\uC57C \uC774\uC5B4\uC9D1\uB2C8\uB2E4.",!0,"toggle","M8 30Q-4 42 8 54Z");Ae("limit",{name:"\uB9AC\uBC0B \uC2A4\uC704\uCE58",cat:"elec",w:60,h:80,tag:"B",shape:"limit",desc:"\uC2E4\uB9B0\uB354\uAC00 \uC815\uD55C \uC704\uCE58\uC5D0 \uC624\uBA74 \uC811\uC810\uC774 \uBC14\uB01D\uB2C8\uB2E4. 1\u20134\uB294 \uD3C9\uC18C \uC5F4\uB9BC, 1\u20132\uB294 \uD3C9\uC18C \uB2EB\uD798\uC785\uB2C8\uB2E4.",ports:{1:xt(30,0,"u","elec","\uACF5\uD1B5"),4:xt(20,80,"d","elec","\uD3C9\uC18C \uC5F4\uB9BC(a)",{optional:1}),2:xt(50,80,"d","elec","\uD3C9\uC18C \uB2EB\uD798(b)",{optional:1})},params:vc,update(n,t,e){t.on=e.sensed(n)},contacts:(n,t)=>[["1",t.on?"4":"2"]],sym:(n,t)=>ot(30,0,30,26)+ot(20,80,20,56)+ot(50,80,50,56)+ot(30,26,t.on?20:50,56,"thick live")+`<circle cx="8" cy="38" r="6" class="${t.on?"act":"body"}"/>`+ot(14,38,t.on?26:36,38,"dash")+hn(30,0,"1")+Ut(8,78,"4","tiny")+Ut(54,78,"2","tiny")+Ut(58,40,Mc(n),"tiny")});var No=(n,t)=>ot(n,0,n,30)+ot(n-10,100,n-10,66)+ot(n+20,100,n+20,66)+ot(n,30,t?n-10:n+20,66,"thick live");Ae("relay",{name:"\uB9B4\uB808\uC774",cat:"elec",w:180,h:100,tag:"K",shape:"relay",desc:"\uCF54\uC77C\uC5D0 \uC804\uAE30\uAC00 \uD750\uB974\uBA74 \uC811\uC810 \uB450 \uC30D\uC774 \uD568\uAED8 \uBC14\uB01D\uB2C8\uB2E4. \uC2E0\uD638 \uAE30\uC5B5(\uC790\uAE30 \uC720\uC9C0)\uC5D0 \uC501\uB2C8\uB2E4.",ports:{A1:xt(20,0,"u","elec","\uCF54\uC77C +"),A2:xt(20,100,"d","elec","\uCF54\uC77C \u2212"),11:xt(80,0,"u","elec","\uC811\uC8101 \uACF5\uD1B5",{optional:1}),14:xt(70,100,"d","elec","\uC811\uC8101 \uD3C9\uC18C \uC5F4\uB9BC",{optional:1}),12:xt(100,100,"d","elec","\uC811\uC8101 \uD3C9\uC18C \uB2EB\uD798",{optional:1}),21:xt(140,0,"u","elec","\uC811\uC8102 \uACF5\uD1B5",{optional:1}),24:xt(130,100,"d","elec","\uC811\uC8102 \uD3C9\uC18C \uC5F4\uB9BC",{optional:1}),22:xt(160,100,"d","elec","\uC811\uC8102 \uD3C9\uC18C \uB2EB\uD798",{optional:1})},loads:[["coil","A1","A2"]],init:()=>({on:!1,tm:0}),update(n,t,e,i){t.tm=t.coil===t.on?0:t.tm+i,t.tm>.01&&(t.on=t.coil,t.tm=0)},contacts:(n,t)=>[["11",t.on?"14":"12"],["21",t.on?"24":"22"]],sym:(n,t)=>ot(20,0,20,36)+ot(20,64,20,100)+ze(4,36,32,28,t.coil?"act":"body")+ot(36,50,t.on?135:150,50,"dash")+No(80,t.on)+No(140,t.on)+hn(20,0,"A1")+hn(20,100,"A2")+hn(80,0,"11")+hn(140,0,"21")+Ut(54,98,"14","tiny")+Ut(104,98,"12","tiny")+Ut(114,98,"24","tiny")+Ut(164,98,"22","tiny")});Ae("timer",{name:"\uD0C0\uC774\uBA38 \uB9B4\uB808\uC774",cat:"elec",w:120,h:100,tag:"KT",shape:"relay",desc:"\uCF54\uC77C\uC5D0 \uC804\uAE30\uAC00 \uB4E4\uC5B4\uC628 \uB4A4 \uC815\uD55C \uC2DC\uAC04\uC774 \uC9C0\uB098\uC57C \uC811\uC810\uC774 \uBC14\uB01D\uB2C8\uB2E4(\uD55C\uC2DC \uB3D9\uC791).",ports:{A1:xt(20,0,"u","elec","\uCF54\uC77C +"),A2:xt(20,100,"d","elec","\uCF54\uC77C \u2212"),15:xt(80,0,"u","elec","\uACF5\uD1B5",{optional:1}),18:xt(70,100,"d","elec","\uD3C9\uC18C \uC5F4\uB9BC",{optional:1}),16:xt(100,100,"d","elec","\uD3C9\uC18C \uB2EB\uD798",{optional:1})},params:{sec:{label:"\uC9C0\uC5F0 \uC2DC\uAC04",unit:"\uCD08",min:.5,max:10,step:.5,def:2}},loads:[["coil","A1","A2"]],init:()=>({on:!1,tm:0}),update(n,t,e,i){t.coil?(t.tm+=i,t.on=t.tm>=n.params.sec):(t.tm=0,t.on=!1)},contacts:(n,t)=>[["15",t.on?"18":"16"]],sym:(n,t)=>ot(20,0,20,36)+ot(20,64,20,100)+ze(4,36,32,28,t.coil?"act":"body")+oe("M4 36L14 64M14 36L4 64","thin")+ot(36,50,t.on?75:90,50,"dash")+No(80,t.on)+hn(20,0,"A1")+hn(20,100,"A2")+hn(80,0,"15")+Ut(54,98,"18","tiny")+Ut(104,98,"16","tiny")+Ut(26,80,`${Math.min(t.tm,n.params.sec).toFixed(1)}/${n.params.sec}\uCD08`,"tiny")});Ae("lamp",{name:"\uD45C\uC2DC\uB4F1",cat:"elec",w:60,h:80,tag:"H",shape:"lamp",desc:"\uC804\uAE30\uAC00 \uD750\uB974\uBA74 \uCF1C\uC9D1\uB2C8\uB2E4. \uD68C\uB85C \uC0C1\uD0DC\uB97C \uB208\uC73C\uB85C \uD655\uC778\uD560 \uB54C \uC501\uB2C8\uB2E4.",ports:{X1:xt(30,0,"u","elec","+"),X2:xt(30,80,"d","elec","\u2212")},loads:[["lit","X1","X2"]],sym:(n,t)=>ot(30,0,30,24)+ot(30,56,30,80)+`<circle cx="30" cy="40" r="16" class="${t.lit?"lit":"body"}"/>`+oe("M19 29L41 51M41 29L19 51")+hn(30,0,"X1")+hn(30,80,"X2")});function Hi(n,t,e,i={},s,r=[]){let o=Et[n],a={};for(let[d,f]of Object.entries(o.params))a[d]=i[d]??f.def;let l=1,c,h=d=>o.isCyl?String.fromCharCode(64+d):o.tag+d;do c=h(l++);while(r.some(d=>d.label===c));if(!s){let d=1;for(;r.some(f=>f.id==="p"+d);)d++;s="p"+d}return{id:s,type:n,x:t,y:e,label:c,params:a}}function qt(n,t){let e={parts:[],wires:[]};for(let[i,s,r,o,a]of n){if(!Et[s])throw new Error("\uBD80\uD488 \uC5C6\uC74C: "+s);e.parts.push(Hi(s,r,o,a,i,e.parts))}return t.forEach((i,s)=>{let r=/^(\w+)\.([^.]+)>(\w+)\.([^.]+)$/.exec(i);if(!r)throw new Error("\uBC30\uC120 \uD45C\uAE30 \uC624\uB958: "+i);for(let[o,a]of[[r[1],r[2]],[r[3],r[4]]]){let l=e.parts.find(c=>c.id===o);if(!l||!Et[l.type].ports[a])throw new Error("\uD3EC\uD2B8 \uC5C6\uC74C: "+o+"."+a+" ("+i+")")}e.wires.push({id:"w"+(s+1),a:r[1]+"."+r[2],b:r[3]+"."+r[4]})}),e}var Ye=(n,t)=>{let e=t.indexOf("."),i=n.parts.find(s=>s.id===t.slice(0,e));return i&&{part:i,name:t.slice(e+1),...Et[i.type].ports[t.slice(e+1)]}};function _i(n){let t={parts:[],wires:[]};if(!n||!Array.isArray(n.parts)||!Array.isArray(n.wires))throw new Error("\uD68C\uB85C \uD30C\uC77C\uC774 \uC544\uB2D9\uB2C8\uB2E4.");for(let e of n.parts){let i=Object.hasOwn(Et,e.type)&&Et[e.type];if(!i||!/^\w{1,20}$/.test(e.id)||t.parts.some(r=>r.id===e.id))continue;let s=Hi(e.type,+e.x||0,+e.y||0,{},e.id,t.parts);typeof e.label=="string"&&/^[\w가-힣-]{1,12}$/.test(e.label)&&(s.label=e.label);for(let[r,o]of Object.entries(i.params)){let a=e.params&&e.params[r];o.options?o.options.some(l=>l[0]===a)&&(s.params[r]=a):o.type==="cyl"?typeof a=="string"&&/^[\w가-힣-]{1,12}$/.test(a)&&(s.params[r]=a):Number.isFinite(a)&&(s.params[r]=Math.min(o.max,Math.max(o.min,a)))}t.parts.push(s)}for(let e of n.wires){let i=typeof e.a=="string"&&Ye(t,e.a),s=typeof e.b=="string"&&Ye(t,e.b);i&&s&&i.kind&&i.kind===s.kind&&e.a!==e.b&&t.wires.push({id:"w"+(t.wires.length+1),a:e.a,b:e.b})}return t}var un={w:1600,h:960},Tc={air:"\uACF5\uC555",oil:"\uC720\uC555",elec:"\uC804\uAE30"},Ds=class{constructor({locked:t=!1,onChange:e=()=>{},toast:i=()=>{}}={}){Object.assign(this,{locked:t,onChange:e,toast:i,running:!1,speed:1,sel:null,pending:null,rev:0,undoStack:[],redoStack:[],acc:0,history:[]}),this.c={parts:[],wires:[]},this.sim=new nn(this.c)}load(t,e){e||(this.undoStack=[],this.redoStack=[]),this.c=t,this.sel=this.pending=null,this.running=!1,this.sim=new nn(t),this.history=[],this.touch()}touch(t="circuit"){this.rev++,this.onChange(t)}snap(){this.locked||(this.undoStack.push(JSON.stringify(this.c)),this.undoStack.length>80&&this.undoStack.shift(),this.redoStack=[])}travel(t,e){t.length&&(e.push(JSON.stringify(this.c)),this.c=_i(JSON.parse(t.pop())),this.sel=this.pending=null,this.sim.c=this.c,this.sim.rebuild(),this.touch())}undo(){this.travel(this.undoStack,this.redoStack)}redo(){this.travel(this.redoStack,this.undoStack)}topo(){this.sim.rebuild(),this.touch()}part(t){return this.c.parts.find(e=>e.id===t)}clamp(t){let e=Et[t.type];t.x=Math.round(Math.min(un.w-e.w,Math.max(0,t.x))/10)*10,t.y=Math.round(Math.min(un.h-e.h,Math.max(0,t.y))/10)*10}addPart(t,e,i){if(this.locked)return null;this.snap();let s=Et[t];e===void 0&&([e,i]=this.free(s));let r=Hi(t,e,i,{},void 0,this.c.parts),o=this.c.parts.find(a=>Et[a.type].isCyl);return r.params.cyl&&o&&(r.params.cyl=o.label),this.clamp(r),this.c.parts.push(r),this.sel={part:r.id},this.topo(),r}free(t){for(let e=60;e<un.h-t.h;e+=40)for(let i=60;i<un.w-t.w;i+=40)if(!this.c.parts.some(r=>{let o=Et[r.type];return i<r.x+o.w+40&&i+t.w+40>r.x&&e<r.y+o.h+40&&e+t.h+40>r.y}))return[i,e];return[60,60]}select(t){this.sel=t,this.onChange("sel")}remove(){if(!(this.locked||!this.sel)){if(this.snap(),this.sel.wire)this.c.wires=this.c.wires.filter(t=>t.id!==this.sel.wire);else{let t=this.sel.part+".";this.c.parts=this.c.parts.filter(e=>e.id!==this.sel.part),this.c.wires=this.c.wires.filter(e=>!e.a.startsWith(t)&&!e.b.startsWith(t))}this.sel=this.pending=null,this.topo()}}clickPort(t){if(this.locked)return;if(!this.pending){this.pending=t,this.onChange("sel");return}let e=this.pending;this.pending=null,e!==t&&this.connect(e,t),this.onChange("sel")}connect(t,e){let i=Ye(this.c,t),s=Ye(this.c,e);if(!i||!s)return!1;if(i.kind!==s.kind)return this.toast(`${Tc[i.kind]} \uD3EC\uD2B8\uC640 ${Tc[s.kind]} \uD3EC\uD2B8\uB294 \uC5F0\uACB0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.`),!1;if(this.c.wires.some(o=>o.a===t&&o.b===e||o.a===e&&o.b===t))return this.toast("\uC774\uBBF8 \uC5F0\uACB0\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4."),!1;this.snap();let r=1;for(;this.c.wires.some(o=>o.id==="w"+r);)r++;return this.c.wires.push({id:"w"+r,a:t,b:e}),this.topo(),!0}setParam(t,e,i){t.params[e]=i,this.touch("param")}start(){this.sim=new nn(this.c),this.history=[],this.running=!0,this.acc=0,this.onChange("run")}stop(){this.running=!1,this.sim=new nn(this.c),this.onChange("run")}op(t,e,i){let s=this.sim.st[t];this.running&&s&&(s[e]=i,this.onChange("op"))}press(t,e,i){let s=this.part(t),r=s&&Et[s.type].ops.find(a=>a.key===e);if(!r||!this.running)return null;let o=this.sim.st[t];return r.type==="hold"?o.lock?(o.lock=!1,this.op(t,e,0),null):(this.op(t,e,1),()=>{o.lock||this.op(t,e,0)}):(r.type==="toggle"?this.op(t,e,o[e]?0:1):this.op(t,e,o[e]===i||i===void 0&&o[e]?0:i??-1),null)}signals(){let t=[];for(let e of this.c.parts){let i=e.type,s=()=>this.sim.st[e.id]||{};Et[i].isCyl?t.push({id:e.id,name:`\uC2E4\uB9B0\uB354 ${e.label} \uC704\uCE58`,unit:"%",min:0,max:100,get:()=>(s().x||0)/(e.params.stroke/1e3)*100}):i==="gaugeair"?t.push({id:e.id,name:`${e.label} \uC555\uB825`,unit:"bar",min:0,max:8,get:()=>this.sim.p(e.id,"1")}):i==="gaugeoil"?t.push({id:e.id,name:`${e.label} \uC555\uB825`,unit:"bar",min:0,max:80,get:()=>this.sim.p(e.id,"1")}):i==="flowoil"?t.push({id:e.id,name:`${e.label} \uC720\uB7C9`,unit:"L/min",min:0,max:20,get:()=>s().q||0}):i==="motoroil"&&t.push({id:e.id,name:`${e.label} \uD68C\uC804\uC218`,unit:"rpm",min:-1e3,max:1e3,get:()=>(s().v||0)*60})}return t.slice(0,5)}tick(t){if(this.running)for(this.acc+=Math.min(t,.05)*this.speed;this.acc>=Vi;)this.sim.step(),this.acc-=Vi,Math.round(this.sim.t/Vi)%10===0&&(this.history.push({t:this.sim.t,v:Object.fromEntries(this.signals().map(e=>[e.id,e.get()]))}),this.history.length>600&&this.history.shift())}};var Yu=(n,t,e)=>n.map((i,s)=>Math.round(i+(t[s]-i)*e)),$u=[150,162,170],Zu=[0,112,214],Ju=[214,58,12];function fr(n,t){let e=t.a.indexOf("."),i=t.a.slice(0,e),s=t.a.slice(e+1),r=n.part(i),o=r?Et[r.type].ports[s].kind:"air",a=n.sim;if(o==="elec"){let h=n.running?a.live(i,s):0;return{kind:o,p:h,rgb:h>0?[208,32,70]:h<0?[40,62,120]:[128,120,140]}}let l=n.running?a.p(i,s):0,c=Math.min(1,Math.max(0,l/(o==="air"?5:35)));return{kind:o,p:l,rgb:Yu($u,o==="air"?Zu:Ju,Math.sqrt(c))}}var Ac=n=>`rgb(${n.join(",")})`;var Ku="http://www.w3.org/2000/svg",we=(n,t={},e)=>{let i=document.createElementNS(Ku,n);for(let s in t)i.setAttribute(s,t[s]);return e&&e.appendChild(i),i},Rc={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},ju=new Set(["lr","rl","ud","du"]);function Qu(n){let t=n.parts.map(o=>{let a=Et[o.type];return[o.x+4,o.y+4,o.x+a.w-4,o.y+a.h-4]}),e=[],i={},s=new Map,r=o=>{for(;s.has(o);)o=s.get(o);return o};for(let o of n.wires){let a=r(o.a),l=r(o.b);a!==l&&s.set(a,l)}for(let o of n.wires){let a=Ye(n,o.a),l=Ye(n,o.b);if(!a||!l)continue;let c=[a.part.x+a.x,a.part.y+a.y],h=[l.part.x+l.x,l.part.y+l.y],d=Rc[a.dir],f=Rc[l.dir],p=16,g=[c[0]+d[0]*p,c[1]+d[1]*p],_=[h[0]+f[0]*p,h[1]+f[1]*p],m=[],u=new Set([(g[0]+_[0])/2]),w=new Set([(g[1]+_[1])/2]);for(let M=0;M<=5;M++){for(let x of[g[0],_[0]])u.add(x+M*12),u.add(x-M*12);for(let x of[g[1],_[1]])w.add(x+M*12),w.add(x-M*12)}for(let M of t)u.add(M[0]-16),u.add(M[2]+16),w.add(M[1]-18),w.add(M[3]+18);for(let M of u)m.push([[M,g[1]],[M,_[1]]]);for(let M of w)m.push([[g[0],M],[_[0],M]]);let b=r(o.a),y=null,I=1/0,T=M=>{let x=0,R=null;for(let F=1;F<M.length;F++){let[O,H]=M[F-1],[Z,X]=M[F],K=Math.abs(Z-O)+Math.abs(X-H);if(K<.5)continue;let G=Math.abs(Z-O)>.5?Z>O?"r":"l":X>H?"d":"u",nt=G==="l"||G==="r";if(R&&R!==G&&(x+=ju.has(R+G)?400:22),R=G,x+=K,x>I)return x;let dt=Math.min(O,Z),St=Math.max(O,Z),kt=Math.min(H,X),re=Math.max(H,X);for(let V of t)St>V[0]&&dt<V[2]&&re>V[1]&&kt<V[3]&&(x+=260);(dt<0||kt<0)&&(x+=200);for(let V of e)V.net!==b&&(V.hor===nt?(nt?Math.abs(V.y1-H)<7&&Math.min(V.x2,St)-Math.max(V.x1,dt)>2:Math.abs(V.x1-O)<7&&Math.min(V.y2,re)-Math.max(V.y1,kt)>2)&&(x+=160):(nt?V.x1>dt&&V.x1<St&&V.y1<H&&V.y2>H:V.y1>kt&&V.y1<re&&V.x1<O&&V.x2>O)&&(x+=14))}return x},A=M=>{let x=[c,g,...M,_,h],R=T(x);R<I&&(I=R,y=x)};if((c[0]===h[0]||c[1]===h[1])&&(y=[c,h],I=T(y)),m.forEach(A),I>260)for(let M of u)for(let x of w)A([[M,g[1]],[M,x],[_[0],x]]),A([[g[0],x],[M,x],[M,_[1]]]);let C=[];for(let M of y){let x=C.length,R=C[x-1],F=C[x-2];R&&R[0]===M[0]&&R[1]===M[1]||(F&&(F[0]===R[0]&&R[0]===M[0]||F[1]===R[1]&&R[1]===M[1])?C[x-1]=M:C.push(M))}for(let M=1;M<C.length;M++){let[x,R]=C[M-1],[F,O]=C[M];e.push({net:b,hor:Math.abs(F-x)>Math.abs(O-R),x1:Math.min(x,F),x2:Math.max(x,F),y1:Math.min(R,O),y2:Math.max(R,O)})}i[o.id]=C}return i}function Bn(n,t){let e=s=>n&&n(s),i=s=>{removeEventListener("pointermove",e),removeEventListener("pointerup",i),removeEventListener("pointercancel",i),t&&t(s)};addEventListener("pointermove",e),addEventListener("pointerup",i),addEventListener("pointercancel",i)}var Us=class{constructor(t,e,{fixed:i=!1}={}){if(Object.assign(this,{s:e,host:t,fixed:i,rev:-1,off:{},vb:[0,0,1e3,600]}),this.svg=we("svg",{class:"v2d",tabindex:0,role:"application","aria-label":"2D \uD68C\uB85C\uB3C4"},t),!i){let s=we("pattern",{id:"grid",width:20,height:20,patternUnits:"userSpaceOnUse"},we("defs",{},this.svg));we("circle",{cx:1,cy:1,r:1,class:"dot"},s),we("rect",{width:un.w,height:un.h,class:"sheet"},this.svg),we("rect",{width:un.w,height:un.h,fill:"url(#grid)"},this.svg)}this.gW=we("g",{},this.svg),this.gP=we("g",{},this.svg),this.rubber=we("path",{class:"rubber"},this.svg),this.events()}fit(){let t=[1e9,1e9,-1e9,-1e9];for(let e of this.s.c.parts){let i=Et[e.type];t[0]=Math.min(t[0],e.x),t[1]=Math.min(t[1],e.y),t[2]=Math.max(t[2],e.x+i.w+(i.shape==="valve"?60:10)),t[3]=Math.max(t[3],e.y+i.h)}if(t[0]>t[2])this.vb=[0,0,1e3,600];else{let e=this.fixed?34:60,i=Math.max(t[2]-t[0]+2*e,this.fixed?300:700),s=this.fixed?0:50,r=Math.max(t[3]-t[1]+2*e+s,this.fixed?200:420);this.vb=[(t[0]+t[2]-i)/2,(t[1]+t[3]-r-s)/2,i,r]}this.applyBox()}applyBox(){this.svg.setAttribute("viewBox",this.vb.map(t=>t.toFixed(1)).join(" "))}zoom(t,e,i){let[s,r,o,a]=this.vb,l=Math.min(2600,Math.max(260,o*t)),c=l/o;e??(e=s+o/2),i??(i=r+a/2),this.vb=[e-(e-s)*c,i-(i-r)*c,l,a*c],this.applyBox()}toBoard(t,e){let i=this.svg.getScreenCTM();if(!i)return null;let s=new DOMPoint(t,e).matrixTransform(i.inverse());return[s.x,s.y]}events(){let t=this.s,e=this.svg;e.addEventListener("pointerdown",i=>{if(i.button>1)return;e.focus({preventScroll:!0});let s=i.target,r=s.closest("[data-port]")?.dataset.port,o=s.closest("[data-part]"),a=s.closest("[data-wire]"),l=s.closest("[data-op]"),c=this.toBoard(i.clientX,i.clientY),h=d=>Math.hypot(d.clientX-i.clientX,d.clientY-i.clientY)>6;if(r&&!t.locked){i.preventDefault();let d=!t.pending;t.clickPort(r),this.cursor=c,d&&Bn(f=>{this.cursor=this.toBoard(f.clientX,f.clientY)},f=>{if(!h(f))return;let p=document.elementFromPoint(f.clientX,f.clientY)?.closest?.("[data-port]")?.dataset.port;p&&p!==r?t.clickPort(p):(t.pending=null,t.onChange("sel"))})}else if(l&&t.running){i.preventDefault();let d=o.dataset.part,f=t.press(d,l.dataset.op,l.dataset.val===void 0?void 0:+l.dataset.val);t.select({part:d}),f&&Bn(null,f)}else if(o){if(t.pending=null,t.select({part:o.dataset.part}),t.locked)return;let d=t.part(o.dataset.part),f=d.x,p=d.y,g=!1;Bn(_=>{if(!g&&!h(_))return;g||(t.snap(),g=!0);let m=this.toBoard(_.clientX,_.clientY);d.x=f+m[0]-c[0],d.y=p+m[1]-c[1],t.clamp(d),t.rev++},()=>g&&t.touch("move"))}else if(a)t.pending=null,t.select({wire:a.dataset.wire});else{if(t.pending=null,t.select(null),this.fixed)return;let d=this.vb.slice(),f=e.getScreenCTM().a;e.classList.add("pan"),Bn(p=>{this.vb=[d[0]-(p.clientX-i.clientX)/f,d[1]-(p.clientY-i.clientY)/f,d[2],d[3]],this.applyBox()},()=>e.classList.remove("pan"))}}),e.addEventListener("pointermove",i=>{t.pending&&(this.cursor=this.toBoard(i.clientX,i.clientY))}),this.fixed||e.addEventListener("wheel",i=>{i.preventDefault(),this.zoom(i.deltaY>0?1.12:1/1.12,...this.toBoard(i.clientX,i.clientY))},{passive:!1})}rebuild(){let t=this.s.c,e=Qu(t),i={};this.rev=this.s.rev,this.gW.replaceChildren(),this.gP.replaceChildren(),this.wires={},this.parts={};for(let s of t.wires){if(!e[s.id])continue;let r="M"+e[s.id].map(a=>a.map(l=>+l.toFixed(1)).join(" ")).join("L"),o=we("g",{"data-wire":s.id},this.gW);we("path",{d:r,class:"wirehit"},o),this.wires[s.id]={g:o,line:we("path",{d:r,class:"wire"},o),flow:we("path",{d:r,class:"flow"},o)};for(let a of[s.a,s.b])i[a]=(i[a]||0)+1}for(let s of t.parts){let r=Et[s.type],o=we("g",{"data-part":s.id,transform:`translate(${s.x} ${s.y})`,class:"part"},this.gP);we("title",{},o).textContent=`${s.label} ${r.name}`,we("rect",{x:-6,y:-6,width:r.w+12,height:r.h+12,rx:4,class:"frame"},o);let a=we("g",{class:"sym"},o);we("text",{x:0,y:-10,class:"label"},o).textContent=s.label;for(let[l,c]of Object.entries(r.ports)){let h=s.id+"."+l,d=we("g",{"data-port":h,class:"port "+c.kind,transform:`translate(${c.x} ${c.y})`},o);we("circle",{r:10,class:"porthit"},d),we("circle",{r:i[h]>1?4.6:3.8,class:"pdot"+(i[h]?" used":"")},d),we("title",{},d).textContent=`${s.label}.${l} ${c.desc}`}this.parts[s.id]={g:o,sym:a,html:""}}}frame(t){let e=this.s;this.rev!==e.rev&&this.rebuild();let i=e.running?e.sim.flowsByWire():{};for(let o of e.c.parts){let a=this.parts[o.id],l=Et[o.type].sym(o,e.sim.st[o.id],e.sim);l!==a.html&&(a.sym.innerHTML=l,a.html=l),a.g.classList.toggle("sel",e.sel?.part===o.id)}let s=e.pending&&Ye(e.c,e.pending)?.kind;for(let o of["air","oil","elec"])this.svg.classList.toggle("want-"+o,s===o);this.svg.classList.toggle("live",e.running);for(let o of e.c.wires){let a=this.wires[o.id];if(!a)continue;let l=fr(e,o),c=Ac(l.rgb);a.col!==c&&(a.col=c,a.line.style.stroke=c),a.line.classList.toggle("elec",l.kind==="elec"),a.g.classList.toggle("sel",e.sel?.wire===o.id);let h=i[o.id]||0,d=l.kind!=="elec"&&Math.abs(h)>(l.kind==="air"?1.5:.1);if(d!==a.on&&(a.on=d,a.flow.style.display=d?"inline":"none"),d){let f=Math.sign(h)*Math.min(160,30+Math.abs(h)*(l.kind==="air"?.5:9))*e.speed;this.off[o.id]=((this.off[o.id]||0)-f*t)%22,a.flow.style.strokeDashoffset=this.off[o.id]}}let r=e.pending&&this.cursor&&Ye(e.c,e.pending);r&&this.rubber.setAttribute("d",`M${r.part.x+r.x} ${r.part.y+r.y}L${this.cursor.join(" ")}`),this.rubber.style.display=r?"inline":"none"}};var Oi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Fi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},td=0,Cc=1,ed=2;var Bh=1,Vl=2,Wn=3,hi=0,Xe=1,Xn=2,li=0,rs=1,Pc=2,Ic=3,Lc=4,nd=5,Ei=100,id=101,sd=102,rd=103,od=104,ad=200,ld=201,cd=202,hd=203,ya=204,va=205,ud=206,dd=207,fd=208,pd=209,md=210,gd=211,_d=212,xd=213,yd=214,Ma=0,ba=1,Sa=2,cs=3,wa=4,Ea=5,Ta=6,Aa=7,kh=0,vd=1,Md=2,ci=0,bd=1,Sd=2,wd=3,Ed=4,Td=5,Ad=6,Hl=7;var zh=300,hs=301,us=302,Ra=303,Ca=304,_o=306,Pa=1e3,Ri=1001,Ia=1002,Sn=1003,Rd=1004;var pr=1005;var In=1006,ko=1007;var Ci=1008;var Zn=1009,Vh=1010,Hh=1011,$s=1012,Gl=1013,Pi=1014,qn=1015,er=1016,Wl=1017,Xl=1018,ds=1020,Gh=35902,Wh=1021,Xh=1022,bn=1023,qh=1024,Yh=1025,os=1026,fs=1027,$h=1028,ql=1029,Zh=1030,Yl=1031;var $l=1033,kr=33776,zr=33777,Vr=33778,Hr=33779,La=35840,Da=35841,Ua=35842,Na=35843,Oa=36196,Fa=37492,Ba=37496,ka=37808,za=37809,Va=37810,Ha=37811,Ga=37812,Wa=37813,Xa=37814,qa=37815,Ya=37816,$a=37817,Za=37818,Ja=37819,Ka=37820,ja=37821,Gr=36492,Qa=36494,tl=36495,Jh=36283,el=36284,nl=36285,il=36286;var Wr=2300,sl=2301,zo=2302,Dc=2400,Uc=2401,Nc=2402;var Cd=3200,Pd=3201;var Kh=0,Id=1,ai="",Ge="srgb",vs="srgb-linear",xo="linear",de="srgb";var Gi=7680;var Oc=519,Ld=512,Dd=513,Ud=514,jh=515,Nd=516,Od=517,Fd=518,Bd=519,Fc=35044;var Bc="300 es",Yn=2e3,Xr=2001,Jn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ve=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],kc=1234567,Gs=Math.PI/180,Zs=180/Math.PI;function Ms(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ve[n&255]+Ve[n>>8&255]+Ve[n>>16&255]+Ve[n>>24&255]+"-"+Ve[t&255]+Ve[t>>8&255]+"-"+Ve[t>>16&15|64]+Ve[t>>24&255]+"-"+Ve[e&63|128]+Ve[e>>8&255]+"-"+Ve[e>>16&255]+Ve[e>>24&255]+Ve[i&255]+Ve[i>>8&255]+Ve[i>>16&255]+Ve[i>>24&255]).toLowerCase()}function Ne(n,t,e){return Math.max(t,Math.min(e,n))}function Zl(n,t){return(n%t+t)%t}function kd(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function zd(n,t,e){return n!==t?(e-n)/(t-n):0}function Ws(n,t,e){return(1-e)*n+e*t}function Vd(n,t,e,i){return Ws(n,t,1-Math.exp(-e*i))}function Hd(n,t=1){return t-Math.abs(Zl(n,t*2)-t)}function Gd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Wd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Xd(n,t){return n+Math.floor(Math.random()*(t-n+1))}function qd(n,t){return n+Math.random()*(t-n)}function Yd(n){return n*(.5-Math.random())}function $d(n){n!==void 0&&(kc=n);let t=kc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Zd(n){return n*Gs}function Jd(n){return n*Zs}function Kd(n){return(n&n-1)===0&&n!==0}function jd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Qd(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function tf(n,t,e,i,s){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+i)/2),h=o((t+i)/2),d=r((t-i)/2),f=o((t-i)/2),p=r((i-t)/2),g=o((i-t)/2);switch(s){case"XYX":n.set(a*h,l*d,l*f,a*c);break;case"YZY":n.set(l*f,a*h,l*d,a*c);break;case"ZXZ":n.set(l*d,l*f,a*h,a*c);break;case"XZX":n.set(a*h,l*g,l*p,a*c);break;case"YXY":n.set(l*p,a*h,l*g,a*c);break;case"ZYZ":n.set(l*g,l*p,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function is(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function $e(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Qh={DEG2RAD:Gs,RAD2DEG:Zs,generateUUID:Ms,clamp:Ne,euclideanModulo:Zl,mapLinear:kd,inverseLerp:zd,lerp:Ws,damp:Vd,pingpong:Hd,smoothstep:Gd,smootherstep:Wd,randInt:Xd,randFloat:qd,randFloatSpread:Yd,seededRandom:$d,degToRad:Zd,radToDeg:Jd,isPowerOfTwo:Kd,ceilPowerOfTwo:jd,floorPowerOfTwo:Qd,setQuaternionFromProperEuler:tf,normalize:$e,denormalize:is},mt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wt=class n{constructor(t,e,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],f=i[2],p=i[5],g=i[8],_=s[0],m=s[3],u=s[6],w=s[1],b=s[4],y=s[7],I=s[2],T=s[5],A=s[8];return r[0]=o*_+a*w+l*I,r[3]=o*m+a*b+l*T,r[6]=o*u+a*y+l*A,r[1]=c*_+h*w+d*I,r[4]=c*m+h*b+d*T,r[7]=c*u+h*y+d*A,r[2]=f*_+p*w+g*I,r[5]=f*m+p*b+g*T,r[8]=f*u+p*y+g*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,f=a*l-h*r,p=c*r-o*l,g=e*d+i*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/g;return t[0]=d*_,t[1]=(s*c-h*i)*_,t[2]=(a*i-s*o)*_,t[3]=f*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-a*e)*_,t[6]=p*_,t[7]=(i*l-c*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Vo.makeScale(t,e)),this}rotate(t){return this.premultiply(Vo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Vo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Vo=new Wt;function tu(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function qr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function ef(){let n=qr("canvas");return n.style.display="block",n}var zc={};function Vs(n){n in zc||(zc[n]=!0,console.warn(n))}function nf(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function sf(n){let t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function rf(n){let t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ne={enabled:!0,workingColorSpace:vs,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===de&&(n.r=$n(n.r),n.g=$n(n.g),n.b=$n(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===de&&(n.r=as(n.r),n.g=as(n.g),n.b=as(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===ai?xo:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function $n(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function as(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Vc=[.64,.33,.3,.6,.15,.06],Hc=[.2126,.7152,.0722],Gc=[.3127,.329],Wc=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Xc=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ne.define({[vs]:{primaries:Vc,whitePoint:Gc,transfer:xo,toXYZ:Wc,fromXYZ:Xc,luminanceCoefficients:Hc,workingColorSpaceConfig:{unpackColorSpace:Ge},outputColorSpaceConfig:{drawingBufferColorSpace:Ge}},[Ge]:{primaries:Vc,whitePoint:Gc,transfer:de,toXYZ:Wc,fromXYZ:Xc,luminanceCoefficients:Hc,outputColorSpaceConfig:{drawingBufferColorSpace:Ge}}});var Wi,rl=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Wi===void 0&&(Wi=qr("canvas")),Wi.width=t.width,Wi.height=t.height;let i=Wi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Wi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=$n(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor($n(e[i]/255)*255):e[i]=$n(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},of=0,Yr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=Ms(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ho(s[o].image)):r.push(Ho(s[o]))}else r=Ho(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Ho(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?rl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var af=0,an=class n extends Jn{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Ri,s=Ri,r=In,o=Ci,a=bn,l=Zn,c=n.DEFAULT_ANISOTROPY,h=ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=Ms(),this.name="",this.source=new Yr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pa:t.x=t.x-Math.floor(t.x);break;case Ri:t.x=t.x<0?0:1;break;case Ia:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pa:t.y=t.y-Math.floor(t.y);break;case Ri:t.y=t.y<0?0:1;break;case Ia:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};an.DEFAULT_IMAGE=null;an.DEFAULT_MAPPING=zh;an.DEFAULT_ANISOTROPY=1;var fe=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],p=l[5],g=l[9],_=l[2],m=l[6],u=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,y=(p+1)/2,I=(u+1)/2,T=(h+f)/4,A=(d+_)/4,C=(g+m)/4;return b>y&&b>I?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=T/i,r=A/i):y>I?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=T/s,r=C/s):I<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),i=A/r,s=C/r),this.set(i,s,r,e),this}let w=Math.sqrt((m-g)*(m-g)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(w)<.001&&(w=1),this.x=(m-g)/w,this.y=(d-_)/w,this.z=(f-h)/w,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ol=class extends Jn{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new fe(0,0,t,e),this.scissorTest=!1,this.viewport=new fe(0,0,t,e);let s={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:In,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new an(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Yr(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kn=class extends ol{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},$r=class extends an{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Sn,this.minFilter=Sn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var al=class extends an{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Sn,this.minFilter=Sn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var wn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],f=r[o+0],p=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=g,t[e+3]=_;return}if(d!==_||l!==f||c!==p||h!==g){let m=1-a,u=l*f+c*p+h*g+d*_,w=u>=0?1:-1,b=1-u*u;if(b>Number.EPSILON){let I=Math.sqrt(b),T=Math.atan2(I,u*w);m=Math.sin(m*T)/I,a=Math.sin(a*T)/I}let y=a*w;if(l=l*m+f*y,c=c*m+p*y,h=h*m+g*y,d=d*m+_*y,m===1-a){let I=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=I,c*=I,h*=I,d*=I}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],f=r[o+1],p=r[o+2],g=r[o+3];return t[e]=a*g+h*d+l*p-c*f,t[e+1]=l*g+h*f+c*d-a*p,t[e+2]=c*g+h*p+a*f-l*d,t[e+3]=h*g-a*d-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),f=l(i/2),p=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"YXZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"ZXY":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"ZYX":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"YZX":this._x=f*h*d+c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d-f*p*g;break;case"XZY":this._x=f*h*d-c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=i+a+d;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(i>a&&i>d){let p=2*Math.sqrt(1+i-a-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>d){let p=2*Math.sqrt(1+a-i-d);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-i-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ne(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*i+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*d+this._w*f,this._x=i*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(qc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(qc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),h=2*(a*e-r*s),d=2*(r*i-o*e);return this.x=e+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Go.copy(this).projectOnVector(t),this.sub(Go)}reflect(t){return this.sub(Go.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Go=new P,qc=new wn,Ii=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,yn):yn.fromBufferAttribute(r,o),yn.applyMatrix4(t.matrixWorld),this.expandByPoint(yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),mr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),mr.copy(i.boundingBox)),mr.applyMatrix4(t.matrixWorld),this.union(mr)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,yn),yn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ns),gr.subVectors(this.max,Ns),Xi.subVectors(t.a,Ns),qi.subVectors(t.b,Ns),Yi.subVectors(t.c,Ns),ei.subVectors(qi,Xi),ni.subVectors(Yi,qi),xi.subVectors(Xi,Yi);let e=[0,-ei.z,ei.y,0,-ni.z,ni.y,0,-xi.z,xi.y,ei.z,0,-ei.x,ni.z,0,-ni.x,xi.z,0,-xi.x,-ei.y,ei.x,0,-ni.y,ni.x,0,-xi.y,xi.x,0];return!Wo(e,Xi,qi,Yi,gr)||(e=[1,0,0,0,1,0,0,0,1],!Wo(e,Xi,qi,Yi,gr))?!1:(_r.crossVectors(ei,ni),e=[_r.x,_r.y,_r.z],Wo(e,Xi,qi,Yi,gr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},kn=[new P,new P,new P,new P,new P,new P,new P,new P],yn=new P,mr=new Ii,Xi=new P,qi=new P,Yi=new P,ei=new P,ni=new P,xi=new P,Ns=new P,gr=new P,_r=new P,yi=new P;function Wo(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){yi.fromArray(n,r);let a=s.x*Math.abs(yi.x)+s.y*Math.abs(yi.y)+s.z*Math.abs(yi.z),l=t.dot(yi),c=e.dot(yi),h=i.dot(yi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var lf=new Ii,Os=new P,Xo=new P,ps=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):lf.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Os.subVectors(t,this.center);let e=Os.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Os,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Xo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Os.copy(t.center).add(Xo)),this.expandByPoint(Os.copy(t.center).sub(Xo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},zn=new P,qo=new P,xr=new P,ii=new P,Yo=new P,yr=new P,$o=new P,Li=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(zn.copy(this.origin).addScaledVector(this.direction,e),zn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){qo.copy(t).add(e).multiplyScalar(.5),xr.copy(e).sub(t).normalize(),ii.copy(this.origin).sub(qo);let r=t.distanceTo(e)*.5,o=-this.direction.dot(xr),a=ii.dot(this.direction),l=-ii.dot(xr),c=ii.lengthSq(),h=Math.abs(1-o*o),d,f,p,g;if(h>0)if(d=o*l-a,f=o*a-l,g=r*h,d>=0)if(f>=-g)if(f<=g){let _=1/h;d*=_,f*=_,p=d*(d+o*f+2*a)+f*(o*d+f+2*l)+c}else f=r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*l)+c;else f<=-g?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c):f<=g?(d=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(qo).addScaledVector(xr,f),p}intersectSphere(t,e){zn.subVectors(t.center,this.origin);let i=zn.dot(this.direction),s=zn.dot(zn)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,zn)!==null}intersectTriangle(t,e,i,s,r){Yo.subVectors(e,t),yr.subVectors(i,t),$o.crossVectors(Yo,yr);let o=this.direction.dot($o),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ii.subVectors(this.origin,t);let l=a*this.direction.dot(yr.crossVectors(ii,yr));if(l<0)return null;let c=a*this.direction.dot(Yo.cross(ii));if(c<0||l+c>o)return null;let h=-a*ii.dot($o);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ve=class n{constructor(t,e,i,s,r,o,a,l,c,h,d,f,p,g,_,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,h,d,f,p,g,_,m)}set(t,e,i,s,r,o,a,l,c,h,d,f,p,g,_,m){let u=this.elements;return u[0]=t,u[4]=e,u[8]=i,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=l,u[2]=c,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=g,u[11]=_,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/$i.setFromMatrixColumn(t,0).length(),r=1/$i.setFromMatrixColumn(t,1).length(),o=1/$i.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let f=o*h,p=o*d,g=a*h,_=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=p+g*c,e[5]=f-_*c,e[9]=-a*l,e[2]=_-f*c,e[6]=g+p*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,p=l*d,g=c*h,_=c*d;e[0]=f+_*a,e[4]=g*a-p,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=p*a-g,e[6]=_+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,p=l*d,g=c*h,_=c*d;e[0]=f-_*a,e[4]=-o*d,e[8]=g+p*a,e[1]=p+g*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,p=o*d,g=a*h,_=a*d;e[0]=l*h,e[4]=g*c-p,e[8]=f*c+_,e[1]=l*d,e[5]=_*c+f,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,p=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=_-f*d,e[8]=g*d+p,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=p*d+g,e[10]=f-_*d}else if(t.order==="XZY"){let f=o*l,p=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+_,e[5]=o*h,e[9]=p*d-g,e[2]=g*d-p,e[6]=a*h,e[10]=_*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(cf,t,hf)}lookAt(t,e,i){let s=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),si.crossVectors(i,sn),si.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),si.crossVectors(i,sn)),si.normalize(),vr.crossVectors(sn,si),s[0]=si.x,s[4]=vr.x,s[8]=sn.x,s[1]=si.y,s[5]=vr.y,s[9]=sn.y,s[2]=si.z,s[6]=vr.z,s[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],f=i[9],p=i[13],g=i[2],_=i[6],m=i[10],u=i[14],w=i[3],b=i[7],y=i[11],I=i[15],T=s[0],A=s[4],C=s[8],M=s[12],x=s[1],R=s[5],F=s[9],O=s[13],H=s[2],Z=s[6],X=s[10],K=s[14],G=s[3],nt=s[7],dt=s[11],St=s[15];return r[0]=o*T+a*x+l*H+c*G,r[4]=o*A+a*R+l*Z+c*nt,r[8]=o*C+a*F+l*X+c*dt,r[12]=o*M+a*O+l*K+c*St,r[1]=h*T+d*x+f*H+p*G,r[5]=h*A+d*R+f*Z+p*nt,r[9]=h*C+d*F+f*X+p*dt,r[13]=h*M+d*O+f*K+p*St,r[2]=g*T+_*x+m*H+u*G,r[6]=g*A+_*R+m*Z+u*nt,r[10]=g*C+_*F+m*X+u*dt,r[14]=g*M+_*O+m*K+u*St,r[3]=w*T+b*x+y*H+I*G,r[7]=w*A+b*R+y*Z+I*nt,r[11]=w*C+b*F+y*X+I*dt,r[15]=w*M+b*O+y*K+I*St,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],p=t[14],g=t[3],_=t[7],m=t[11],u=t[15];return g*(+r*l*d-s*c*d-r*a*f+i*c*f+s*a*p-i*l*p)+_*(+e*l*p-e*c*f+r*o*f-s*o*p+s*c*h-r*l*h)+m*(+e*c*d-e*a*p-r*o*d+i*o*p+r*a*h-i*c*h)+u*(-s*a*h-e*l*d+e*a*f+s*o*d-i*o*f+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],p=t[11],g=t[12],_=t[13],m=t[14],u=t[15],w=d*m*c-_*f*c+_*l*p-a*m*p-d*l*u+a*f*u,b=g*f*c-h*m*c-g*l*p+o*m*p+h*l*u-o*f*u,y=h*_*c-g*d*c+g*a*p-o*_*p-h*a*u+o*d*u,I=g*d*l-h*_*l-g*a*f+o*_*f+h*a*m-o*d*m,T=e*w+i*b+s*y+r*I;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/T;return t[0]=w*A,t[1]=(_*f*r-d*m*r-_*s*p+i*m*p+d*s*u-i*f*u)*A,t[2]=(a*m*r-_*l*r+_*s*c-i*m*c-a*s*u+i*l*u)*A,t[3]=(d*l*r-a*f*r-d*s*c+i*f*c+a*s*p-i*l*p)*A,t[4]=b*A,t[5]=(h*m*r-g*f*r+g*s*p-e*m*p-h*s*u+e*f*u)*A,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*u-e*l*u)*A,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*p+e*l*p)*A,t[8]=y*A,t[9]=(g*d*r-h*_*r-g*i*p+e*_*p+h*i*u-e*d*u)*A,t[10]=(o*_*r-g*a*r+g*i*c-e*_*c-o*i*u+e*a*u)*A,t[11]=(h*a*r-o*d*r-h*i*c+e*d*c+o*i*p-e*a*p)*A,t[12]=I*A,t[13]=(h*_*s-g*d*s+g*i*f-e*_*f-h*i*m+e*d*m)*A,t[14]=(g*a*s-o*_*s-g*i*l+e*_*l+o*i*m-e*a*m)*A,t[15]=(o*d*s-h*a*s+h*i*l-e*d*l-o*i*f+e*a*f)*A,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,f=r*c,p=r*h,g=r*d,_=o*h,m=o*d,u=a*d,w=l*c,b=l*h,y=l*d,I=i.x,T=i.y,A=i.z;return s[0]=(1-(_+u))*I,s[1]=(p+y)*I,s[2]=(g-b)*I,s[3]=0,s[4]=(p-y)*T,s[5]=(1-(f+u))*T,s[6]=(m+w)*T,s[7]=0,s[8]=(g+b)*A,s[9]=(m-w)*A,s[10]=(1-(f+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=$i.set(s[0],s[1],s[2]).length(),o=$i.set(s[4],s[5],s[6]).length(),a=$i.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],vn.copy(this);let c=1/r,h=1/o,d=1/a;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=h,vn.elements[5]*=h,vn.elements[6]*=h,vn.elements[8]*=d,vn.elements[9]*=d,vn.elements[10]*=d,e.setFromRotationMatrix(vn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Yn){let l=this.elements,c=2*r/(e-t),h=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s),p,g;if(a===Yn)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Xr)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Yn){let l=this.elements,c=1/(e-t),h=1/(i-s),d=1/(o-r),f=(e+t)*c,p=(i+s)*h,g,_;if(a===Yn)g=(o+r)*d,_=-2*d;else if(a===Xr)g=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},$i=new P,vn=new ve,cf=new P(0,0,0),hf=new P(1,1,1),si=new P,vr=new P,sn=new P,Yc=new ve,$c=new wn,Ln=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ne(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ne(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ne(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Yc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Yc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $c.setFromEuler(this),this.setFromQuaternion($c,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ln.DEFAULT_ORDER="XYZ";var Js=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},uf=0,Zc=new P,Zi=new wn,Vn=new ve,Mr=new P,Fs=new P,df=new P,ff=new wn,Jc=new P(1,0,0),Kc=new P(0,1,0),jc=new P(0,0,1),Qc={type:"added"},pf={type:"removed"},Ji={type:"childadded",child:null},Zo={type:"childremoved",child:null},Je=class n extends Jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:uf++}),this.uuid=Ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new P,e=new Ln,i=new wn,s=new P(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ve},normalMatrix:{value:new Wt}}),this.matrix=new ve,this.matrixWorld=new ve,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Zi.setFromAxisAngle(t,e),this.quaternion.multiply(Zi),this}rotateOnWorldAxis(t,e){return Zi.setFromAxisAngle(t,e),this.quaternion.premultiply(Zi),this}rotateX(t){return this.rotateOnAxis(Jc,t)}rotateY(t){return this.rotateOnAxis(Kc,t)}rotateZ(t){return this.rotateOnAxis(jc,t)}translateOnAxis(t,e){return Zc.copy(t).applyQuaternion(this.quaternion),this.position.add(Zc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Jc,t)}translateY(t){return this.translateOnAxis(Kc,t)}translateZ(t){return this.translateOnAxis(jc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Mr.copy(t):Mr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Fs,Mr,this.up):Vn.lookAt(Mr,Fs,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),Zi.setFromRotationMatrix(Vn),this.quaternion.premultiply(Zi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qc),Ji.child=t,this.dispatchEvent(Ji),Ji.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(pf),Zo.child=t,this.dispatchEvent(Zo),Zo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qc),Ji.child=t,this.dispatchEvent(Ji),Ji.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,t,df),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,ff,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),p=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Je.DEFAULT_UP=new P(0,1,0);Je.DEFAULT_MATRIX_AUTO_UPDATE=!0;Je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mn=new P,Hn=new P,Jo=new P,Gn=new P,Ki=new P,ji=new P,th=new P,Ko=new P,jo=new P,Qo=new P,ta=new fe,ea=new fe,na=new fe,Ti=class n{constructor(t=new P,e=new P,i=new P){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Mn.subVectors(t,e),s.cross(Mn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Mn.subVectors(s,e),Hn.subVectors(i,e),Jo.subVectors(t,e);let o=Mn.dot(Mn),a=Mn.dot(Hn),l=Mn.dot(Jo),c=Hn.dot(Hn),h=Hn.dot(Jo),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let f=1/d,p=(c*l-a*h)*f,g=(o*h-a*l)*f;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,i,s,r,o,a,l){return this.getBarycoord(t,e,i,s,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gn.x),l.addScaledVector(o,Gn.y),l.addScaledVector(a,Gn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,o){return ta.setScalar(0),ea.setScalar(0),na.setScalar(0),ta.fromBufferAttribute(t,e),ea.fromBufferAttribute(t,i),na.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ta,r.x),o.addScaledVector(ea,r.y),o.addScaledVector(na,r.z),o}static isFrontFacing(t,e,i,s){return Mn.subVectors(i,e),Hn.subVectors(t,e),Mn.cross(Hn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mn.subVectors(this.c,this.b),Hn.subVectors(this.a,this.b),Mn.cross(Hn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;Ki.subVectors(s,i),ji.subVectors(r,i),Ko.subVectors(t,i);let l=Ki.dot(Ko),c=ji.dot(Ko);if(l<=0&&c<=0)return e.copy(i);jo.subVectors(t,s);let h=Ki.dot(jo),d=ji.dot(jo);if(h>=0&&d<=h)return e.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(Ki,o);Qo.subVectors(t,r);let p=Ki.dot(Qo),g=ji.dot(Qo);if(g>=0&&p<=g)return e.copy(r);let _=p*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(ji,a);let m=h*g-p*d;if(m<=0&&d-h>=0&&p-g>=0)return th.subVectors(r,s),a=(d-h)/(d-h+(p-g)),e.copy(s).addScaledVector(th,a);let u=1/(m+_+f);return o=_*u,a=f*u,e.copy(i).addScaledVector(Ki,o).addScaledVector(ji,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},eu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ri={h:0,s:0,l:0},br={h:0,s:0,l:0};function ia(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var Jt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ge){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=ne.workingColorSpace){return this.r=t,this.g=e,this.b=i,ne.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=ne.workingColorSpace){if(t=Zl(t,1),e=Ne(e,0,1),i=Ne(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=ia(o,r,t+1/3),this.g=ia(o,r,t),this.b=ia(o,r,t-1/3)}return ne.toWorkingColorSpace(this,s),this}setStyle(t,e=Ge){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ge){let i=eu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=$n(t.r),this.g=$n(t.g),this.b=$n(t.b),this}copyLinearToSRGB(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ge){return ne.fromWorkingColorSpace(He.copy(this),t),Math.round(Ne(He.r*255,0,255))*65536+Math.round(Ne(He.g*255,0,255))*256+Math.round(Ne(He.b*255,0,255))}getHexString(t=Ge){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(He.copy(this),e);let i=He.r,s=He.g,r=He.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=Ge){ne.fromWorkingColorSpace(He.copy(this),t);let e=He.r,i=He.g,s=He.b;return t!==Ge?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(ri),this.setHSL(ri.h+t,ri.s+e,ri.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ri),t.getHSL(br);let i=Ws(ri.h,br.h,e),s=Ws(ri.s,br.s,e),r=Ws(ri.l,br.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},He=new Jt;Jt.NAMES=eu;var mf=0,ui=class extends Jn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=Ms(),this.name="",this.blending=rs,this.side=hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ya,this.blendDst=va,this.blendEquation=Ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Jt(0,0,0),this.blendAlpha=0,this.depthFunc=cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Oc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Gi,this.stencilZFail=Gi,this.stencilZPass=Gi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==rs&&(i.blending=this.blending),this.side!==hi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ya&&(i.blendSrc=this.blendSrc),this.blendDst!==va&&(i.blendDst=this.blendDst),this.blendEquation!==Ei&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==cs&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Oc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Gi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Gi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Gi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},pn=class extends ui{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ln,this.combine=kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Pe=new P,Sr=new mt,fn=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Fc,this.updateRanges=[],this.gpuType=qn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Sr.fromBufferAttribute(this,e),Sr.applyMatrix3(t),this.setXY(e,Sr.x,Sr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix3(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix4(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyNormalMatrix(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.transformDirection(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=is(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=$e(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=is(e,this.array)),e}setX(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=is(e,this.array)),e}setY(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=is(e,this.array)),e}setZ(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=is(e,this.array)),e}setW(t,e){return this.normalized&&(e=$e(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),i=$e(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),i=$e(i,this.array),s=$e(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=$e(e,this.array),i=$e(i,this.array),s=$e(s,this.array),r=$e(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Fc&&(t.usage=this.usage),t}};var Zr=class extends fn{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Jr=class extends fn{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ee=class extends fn{constructor(t,e,i){super(new Float32Array(t),e,i)}},gf=0,dn=new ve,sa=new Je,Qi=new P,rn=new Ii,Bs=new Ii,Ue=new P,je=class n extends Jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gf++}),this.uuid=Ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tu(t)?Jr:Zr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Wt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,i){return dn.makeTranslation(t,e,i),this.applyMatrix4(dn),this}scale(t,e,i){return dn.makeScale(t,e,i),this.applyMatrix4(dn),this}lookAt(t){return sa.lookAt(t),sa.updateMatrix(),this.applyMatrix4(sa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qi).negate(),this.translate(Qi.x,Qi.y,Qi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ee(i,3))}else{for(let i=0,s=e.count;i<s;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ii);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ue.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Ue),Ue.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Ue)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ps);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let i=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Bs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ue.addVectors(rn.min,Bs.min),rn.expandByPoint(Ue),Ue.addVectors(rn.max,Bs.max),rn.expandByPoint(Ue)):(rn.expandByPoint(Bs.min),rn.expandByPoint(Bs.max))}rn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Ue.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ue));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ue.fromBufferAttribute(a,c),l&&(Qi.fromBufferAttribute(t,c),Ue.add(Qi)),s=Math.max(s,i.distanceToSquared(Ue))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new fn(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let C=0;C<i.count;C++)a[C]=new P,l[C]=new P;let c=new P,h=new P,d=new P,f=new mt,p=new mt,g=new mt,_=new P,m=new P;function u(C,M,x){c.fromBufferAttribute(i,C),h.fromBufferAttribute(i,M),d.fromBufferAttribute(i,x),f.fromBufferAttribute(r,C),p.fromBufferAttribute(r,M),g.fromBufferAttribute(r,x),h.sub(c),d.sub(c),p.sub(f),g.sub(f);let R=1/(p.x*g.y-g.x*p.y);isFinite(R)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(R),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(R),a[C].add(_),a[M].add(_),a[x].add(_),l[C].add(m),l[M].add(m),l[x].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let C=0,M=w.length;C<M;++C){let x=w[C],R=x.start,F=x.count;for(let O=R,H=R+F;O<H;O+=3)u(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let b=new P,y=new P,I=new P,T=new P;function A(C){I.fromBufferAttribute(s,C),T.copy(I);let M=a[C];b.copy(M),b.sub(I.multiplyScalar(I.dot(M))).normalize(),y.crossVectors(T,M);let R=y.dot(l[C])<0?-1:1;o.setXYZW(C,b.x,b.y,b.z,R)}for(let C=0,M=w.length;C<M;++C){let x=w[C],R=x.start,F=x.count;for(let O=R,H=R+F;O<H;O+=3)A(t.getX(O+0)),A(t.getX(O+1)),A(t.getX(O+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new fn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,h=new P,d=new P;if(t)for(let f=0,p=t.count;f<p;f+=3){let g=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ue.fromBufferAttribute(t,e),Ue.normalize(),t.setXYZ(e,Ue.x,Ue.y,Ue.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,d=a.normalized,f=new c.constructor(l.length*h),p=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?p=l[_]*a.data.stride+a.offset:p=l[_]*h;for(let u=0;u<h;u++)f[g++]=c[p++]}return new fn(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let f=c[h],p=t(f,i);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let p=c[d];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},eh=new ve,vi=new Li,wr=new ps,nh=new P,Er=new P,Tr=new P,Ar=new P,ra=new P,Rr=new P,ih=new P,Cr=new P,Ot=class extends Je{constructor(t=new je,e=new pn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Rr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(ra.fromBufferAttribute(d,t),o?Rr.addScaledVector(ra,h):Rr.addScaledVector(ra.sub(e),h))}e.add(Rr)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),wr.copy(i.boundingSphere),wr.applyMatrix4(r),vi.copy(t.ray).recast(t.near),!(wr.containsPoint(vi.origin)===!1&&(vi.intersectSphere(wr,nh)===null||vi.origin.distanceToSquared(nh)>(t.far-t.near)**2))&&(eh.copy(r).invert(),vi.copy(t.ray).applyMatrix4(eh),!(i.boundingBox!==null&&vi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,vi)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let m=f[g],u=o[m.materialIndex],w=Math.max(m.start,p.start),b=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let y=w,I=b;y<I;y+=3){let T=a.getX(y),A=a.getX(y+1),C=a.getX(y+2);s=Pr(this,u,t,i,c,h,d,T,A,C),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let m=g,u=_;m<u;m+=3){let w=a.getX(m),b=a.getX(m+1),y=a.getX(m+2);s=Pr(this,o,t,i,c,h,d,w,b,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){let m=f[g],u=o[m.materialIndex],w=Math.max(m.start,p.start),b=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let y=w,I=b;y<I;y+=3){let T=y,A=y+1,C=y+2;s=Pr(this,u,t,i,c,h,d,T,A,C),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let m=g,u=_;m<u;m+=3){let w=m,b=m+1,y=m+2;s=Pr(this,o,t,i,c,h,d,w,b,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function _f(n,t,e,i,s,r,o,a){let l;if(t.side===Xe?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,t.side===hi,a),l===null)return null;Cr.copy(a),Cr.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Cr);return c<e.near||c>e.far?null:{distance:c,point:Cr.clone(),object:n}}function Pr(n,t,e,i,s,r,o,a,l,c){n.getVertexPosition(a,Er),n.getVertexPosition(l,Tr),n.getVertexPosition(c,Ar);let h=_f(n,t,e,i,Er,Tr,Ar,ih);if(h){let d=new P;Ti.getBarycoord(ih,Er,Tr,Ar,d),s&&(h.uv=Ti.getInterpolatedAttribute(s,a,l,c,d,new mt)),r&&(h.uv1=Ti.getInterpolatedAttribute(r,a,l,c,d,new mt)),o&&(h.normal=Ti.getInterpolatedAttribute(o,a,l,c,d,new P),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new P,materialIndex:0};Ti.getNormal(Er,Tr,Ar,f.normal),h.face=f,h.barycoord=d}return h}var Be=class n extends je{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],f=0,p=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ee(c,3)),this.setAttribute("normal",new Ee(h,3)),this.setAttribute("uv",new Ee(d,2));function g(_,m,u,w,b,y,I,T,A,C,M){let x=y/A,R=I/C,F=y/2,O=I/2,H=T/2,Z=A+1,X=C+1,K=0,G=0,nt=new P;for(let dt=0;dt<X;dt++){let St=dt*R-O;for(let kt=0;kt<Z;kt++){let re=kt*x-F;nt[_]=re*w,nt[m]=St*b,nt[u]=H,c.push(nt.x,nt.y,nt.z),nt[_]=0,nt[m]=0,nt[u]=T>0?1:-1,h.push(nt.x,nt.y,nt.z),d.push(kt/A),d.push(1-dt/C),K+=1}}for(let dt=0;dt<C;dt++)for(let St=0;St<A;St++){let kt=f+St+Z*dt,re=f+St+Z*(dt+1),V=f+(St+1)+Z*(dt+1),et=f+(St+1)+Z*dt;l.push(kt,re,et),l.push(re,V,et),G+=6}a.addGroup(p,G,M),p+=G,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ms(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Ze(n){let t={};for(let e=0;e<n.length;e++){let i=ms(n[e]);for(let s in i)t[s]=i[s]}return t}function xf(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function nu(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var yf={clone:ms,merge:Ze},vf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Dn=class extends ui{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vf,this.fragmentShader=Mf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ms(t.uniforms),this.uniformsGroups=xf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Kr=class extends Je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ve,this.projectionMatrix=new ve,this.projectionMatrixInverse=new ve,this.coordinateSystem=Yn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},oi=new P,sh=new mt,rh=new mt,We=class extends Kr{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Zs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Gs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Zs*2*Math.atan(Math.tan(Gs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(oi.x,oi.y).multiplyScalar(-t/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(oi.x,oi.y).multiplyScalar(-t/oi.z)}getViewSize(t,e){return this.getViewBounds(t,sh,rh),e.subVectors(rh,sh)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Gs*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ts=-90,es=1,ll=class extends Je{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new We(ts,es,t,e);s.layers=this.layers,this.add(s);let r=new We(ts,es,t,e);r.layers=this.layers,this.add(r);let o=new We(ts,es,t,e);o.layers=this.layers,this.add(o);let a=new We(ts,es,t,e);a.layers=this.layers,this.add(a);let l=new We(ts,es,t,e);l.layers=this.layers,this.add(l);let c=new We(ts,es,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Yn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Xr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(d,f,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},jr=class extends an{constructor(t,e,i,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:hs,super(t,e,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},cl=class extends Kn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new jr(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:In}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Be(5,5,5),r=new Dn({name:"CubemapFromEquirect",uniforms:ms(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Xe,blending:li});r.uniforms.tEquirect.value=e;let o=new Ot(s,r),a=e.minFilter;return e.minFilter===Ci&&(e.minFilter=In),new ll(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},oa=new P,bf=new P,Sf=new Wt,on=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=oa.subVectors(i,e).cross(bf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(oa),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Sf.getNormalMatrix(t),s=this.coplanarPoint(oa).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Mi=new ps,Ir=new P,Ks=class{constructor(t=new on,e=new on,i=new on,s=new on,r=new on,o=new on){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Yn){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],p=s[8],g=s[9],_=s[10],m=s[11],u=s[12],w=s[13],b=s[14],y=s[15];if(i[0].setComponents(l-r,f-c,m-p,y-u).normalize(),i[1].setComponents(l+r,f+c,m+p,y+u).normalize(),i[2].setComponents(l+o,f+h,m+g,y+w).normalize(),i[3].setComponents(l-o,f-h,m-g,y-w).normalize(),i[4].setComponents(l-a,f-d,m-_,y-b).normalize(),e===Yn)i[5].setComponents(l+a,f+d,m+_,y+b).normalize();else if(e===Xr)i[5].setComponents(a,d,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(t){return Mi.center.set(0,0,0),Mi.radius=.7071067811865476,Mi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Ir.x=s.normal.x>0?t.max.x:t.min.x,Ir.y=s.normal.y>0?t.max.y:t.min.y,Ir.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ir)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function iu(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function wf(n){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,d=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),a.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let h=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,h);else{d.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<d.length;p++){let g=d[f],_=d[p];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++f,d[f]=_)}d.length=f+1;for(let p=0,g=d.length;p<g;p++){let _=d[p];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(n.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var jn=class n extends je{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,d=t/a,f=e/l,p=[],g=[],_=[],m=[];for(let u=0;u<h;u++){let w=u*f-o;for(let b=0;b<c;b++){let y=b*d-r;g.push(y,-w,0),_.push(0,0,1),m.push(b/a),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let w=0;w<a;w++){let b=w+c*u,y=w+c*(u+1),I=w+1+c*(u+1),T=w+1+c*u;p.push(b,y,T),p.push(y,I,T)}this.setIndex(p),this.setAttribute("position",new Ee(g,3)),this.setAttribute("normal",new Ee(_,3)),this.setAttribute("uv",new Ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}},Ef=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Af=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Rf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Pf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,If=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Df=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Uf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Of=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ff=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Bf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,kf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$f=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Kf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ep="gl_FragColor = linearToOutputTexel( gl_FragColor );",np=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ip=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,sp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,rp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,op=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ap=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,lp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,up=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,fp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,_p=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,xp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Sp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,wp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ep=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Tp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ap=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Rp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ip=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Lp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Dp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Up=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Np=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Op=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Bp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Gp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Wp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$p=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Kp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,tm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,em=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,im=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,rm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,om=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,am=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,cm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,um=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,pm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_m=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ym=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Sm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Em=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Am=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Im=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Dm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Nm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Om=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Gm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ym=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$m=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Km=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Qm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,t0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,e0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,n0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,i0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:Ef,alphahash_pars_fragment:Tf,alphamap_fragment:Af,alphamap_pars_fragment:Rf,alphatest_fragment:Cf,alphatest_pars_fragment:Pf,aomap_fragment:If,aomap_pars_fragment:Lf,batching_pars_vertex:Df,batching_vertex:Uf,begin_vertex:Nf,beginnormal_vertex:Of,bsdfs:Ff,iridescence_fragment:Bf,bumpmap_pars_fragment:kf,clipping_planes_fragment:zf,clipping_planes_pars_fragment:Vf,clipping_planes_pars_vertex:Hf,clipping_planes_vertex:Gf,color_fragment:Wf,color_pars_fragment:Xf,color_pars_vertex:qf,color_vertex:Yf,common:$f,cube_uv_reflection_fragment:Zf,defaultnormal_vertex:Jf,displacementmap_pars_vertex:Kf,displacementmap_vertex:jf,emissivemap_fragment:Qf,emissivemap_pars_fragment:tp,colorspace_fragment:ep,colorspace_pars_fragment:np,envmap_fragment:ip,envmap_common_pars_fragment:sp,envmap_pars_fragment:rp,envmap_pars_vertex:op,envmap_physical_pars_fragment:_p,envmap_vertex:ap,fog_vertex:lp,fog_pars_vertex:cp,fog_fragment:hp,fog_pars_fragment:up,gradientmap_pars_fragment:dp,lightmap_pars_fragment:fp,lights_lambert_fragment:pp,lights_lambert_pars_fragment:mp,lights_pars_begin:gp,lights_toon_fragment:xp,lights_toon_pars_fragment:yp,lights_phong_fragment:vp,lights_phong_pars_fragment:Mp,lights_physical_fragment:bp,lights_physical_pars_fragment:Sp,lights_fragment_begin:wp,lights_fragment_maps:Ep,lights_fragment_end:Tp,logdepthbuf_fragment:Ap,logdepthbuf_pars_fragment:Rp,logdepthbuf_pars_vertex:Cp,logdepthbuf_vertex:Pp,map_fragment:Ip,map_pars_fragment:Lp,map_particle_fragment:Dp,map_particle_pars_fragment:Up,metalnessmap_fragment:Np,metalnessmap_pars_fragment:Op,morphinstance_vertex:Fp,morphcolor_vertex:Bp,morphnormal_vertex:kp,morphtarget_pars_vertex:zp,morphtarget_vertex:Vp,normal_fragment_begin:Hp,normal_fragment_maps:Gp,normal_pars_fragment:Wp,normal_pars_vertex:Xp,normal_vertex:qp,normalmap_pars_fragment:Yp,clearcoat_normal_fragment_begin:$p,clearcoat_normal_fragment_maps:Zp,clearcoat_pars_fragment:Jp,iridescence_pars_fragment:Kp,opaque_fragment:jp,packing:Qp,premultiplied_alpha_fragment:tm,project_vertex:em,dithering_fragment:nm,dithering_pars_fragment:im,roughnessmap_fragment:sm,roughnessmap_pars_fragment:rm,shadowmap_pars_fragment:om,shadowmap_pars_vertex:am,shadowmap_vertex:lm,shadowmask_pars_fragment:cm,skinbase_vertex:hm,skinning_pars_vertex:um,skinning_vertex:dm,skinnormal_vertex:fm,specularmap_fragment:pm,specularmap_pars_fragment:mm,tonemapping_fragment:gm,tonemapping_pars_fragment:_m,transmission_fragment:xm,transmission_pars_fragment:ym,uv_pars_fragment:vm,uv_pars_vertex:Mm,uv_vertex:bm,worldpos_vertex:Sm,background_vert:wm,background_frag:Em,backgroundCube_vert:Tm,backgroundCube_frag:Am,cube_vert:Rm,cube_frag:Cm,depth_vert:Pm,depth_frag:Im,distanceRGBA_vert:Lm,distanceRGBA_frag:Dm,equirect_vert:Um,equirect_frag:Nm,linedashed_vert:Om,linedashed_frag:Fm,meshbasic_vert:Bm,meshbasic_frag:km,meshlambert_vert:zm,meshlambert_frag:Vm,meshmatcap_vert:Hm,meshmatcap_frag:Gm,meshnormal_vert:Wm,meshnormal_frag:Xm,meshphong_vert:qm,meshphong_frag:Ym,meshphysical_vert:$m,meshphysical_frag:Zm,meshtoon_vert:Jm,meshtoon_frag:Km,points_vert:jm,points_frag:Qm,shadow_vert:t0,shadow_frag:e0,sprite_vert:n0,sprite_frag:i0},it={common:{diffuse:{value:new Jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Jt(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},Pn={basic:{uniforms:Ze([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:Ze([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Jt(0)}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:Ze([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Jt(0)},specular:{value:new Jt(1118481)},shininess:{value:30}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:Ze([it.common,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.roughnessmap,it.metalnessmap,it.fog,it.lights,{emissive:{value:new Jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:Ze([it.common,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.gradientmap,it.fog,it.lights,{emissive:{value:new Jt(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:Ze([it.common,it.bumpmap,it.normalmap,it.displacementmap,it.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:Ze([it.points,it.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:Ze([it.common,it.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:Ze([it.common,it.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:Ze([it.common,it.bumpmap,it.normalmap,it.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:Ze([it.sprite,it.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distanceRGBA:{uniforms:Ze([it.common,it.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distanceRGBA_vert,fragmentShader:Yt.distanceRGBA_frag},shadow:{uniforms:Ze([it.lights,it.fog,{color:{value:new Jt(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};Pn.physical={uniforms:Ze([Pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Jt(0)},specularColor:{value:new Jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var Lr={r:0,b:0,g:0},bi=new Ln,s0=new ve;function r0(n,t,e,i,s,r,o){let a=new Jt(0),l=r===!0?0:1,c,h,d=null,f=0,p=null;function g(w){let b=w.isScene===!0?w.background:null;return b&&b.isTexture&&(b=(w.backgroundBlurriness>0?e:t).get(b)),b}function _(w){let b=!1,y=g(w);y===null?u(a,l):y&&y.isColor&&(u(y,1),b=!0);let I=n.xr.getEnvironmentBlendMode();I==="additive"?i.buffers.color.setClear(0,0,0,1,o):I==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(w,b){let y=g(b);y&&(y.isCubeTexture||y.mapping===_o)?(h===void 0&&(h=new Ot(new Be(1,1,1),new Dn({name:"BackgroundCubeMaterial",uniforms:ms(Pn.backgroundCube.uniforms),vertexShader:Pn.backgroundCube.vertexShader,fragmentShader:Pn.backgroundCube.fragmentShader,side:Xe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(I,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),bi.copy(b.backgroundRotation),bi.x*=-1,bi.y*=-1,bi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(bi.y*=-1,bi.z*=-1),h.material.uniforms.envMap.value=y,h.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(s0.makeRotationFromEuler(bi)),h.material.toneMapped=ne.getTransfer(y.colorSpace)!==de,(d!==y||f!==y.version||p!==n.toneMapping)&&(h.material.needsUpdate=!0,d=y,f=y.version,p=n.toneMapping),h.layers.enableAll(),w.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new Ot(new jn(2,2),new Dn({name:"BackgroundMaterial",uniforms:ms(Pn.background.uniforms),vertexShader:Pn.background.vertexShader,fragmentShader:Pn.background.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=ne.getTransfer(y.colorSpace)!==de,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(d!==y||f!==y.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,d=y,f=y.version,p=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function u(w,b){w.getRGB(Lr,nu(n)),i.buffers.color.setClear(Lr.r,Lr.g,Lr.b,b,o)}return{getClearColor:function(){return a},setClearColor:function(w,b=1){a.set(w),l=b,u(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(w){l=w,u(a,l)},render:_,addToRenderList:m}}function o0(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(x,R,F,O,H){let Z=!1,X=d(O,F,R);r!==X&&(r=X,c(r.object)),Z=p(x,O,F,H),Z&&g(x,O,F,H),H!==null&&t.update(H,n.ELEMENT_ARRAY_BUFFER),(Z||o)&&(o=!1,y(x,R,F,O),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return n.createVertexArray()}function c(x){return n.bindVertexArray(x)}function h(x){return n.deleteVertexArray(x)}function d(x,R,F){let O=F.wireframe===!0,H=i[x.id];H===void 0&&(H={},i[x.id]=H);let Z=H[R.id];Z===void 0&&(Z={},H[R.id]=Z);let X=Z[O];return X===void 0&&(X=f(l()),Z[O]=X),X}function f(x){let R=[],F=[],O=[];for(let H=0;H<e;H++)R[H]=0,F[H]=0,O[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:F,attributeDivisors:O,object:x,attributes:{},index:null}}function p(x,R,F,O){let H=r.attributes,Z=R.attributes,X=0,K=F.getAttributes();for(let G in K)if(K[G].location>=0){let dt=H[G],St=Z[G];if(St===void 0&&(G==="instanceMatrix"&&x.instanceMatrix&&(St=x.instanceMatrix),G==="instanceColor"&&x.instanceColor&&(St=x.instanceColor)),dt===void 0||dt.attribute!==St||St&&dt.data!==St.data)return!0;X++}return r.attributesNum!==X||r.index!==O}function g(x,R,F,O){let H={},Z=R.attributes,X=0,K=F.getAttributes();for(let G in K)if(K[G].location>=0){let dt=Z[G];dt===void 0&&(G==="instanceMatrix"&&x.instanceMatrix&&(dt=x.instanceMatrix),G==="instanceColor"&&x.instanceColor&&(dt=x.instanceColor));let St={};St.attribute=dt,dt&&dt.data&&(St.data=dt.data),H[G]=St,X++}r.attributes=H,r.attributesNum=X,r.index=O}function _(){let x=r.newAttributes;for(let R=0,F=x.length;R<F;R++)x[R]=0}function m(x){u(x,0)}function u(x,R){let F=r.newAttributes,O=r.enabledAttributes,H=r.attributeDivisors;F[x]=1,O[x]===0&&(n.enableVertexAttribArray(x),O[x]=1),H[x]!==R&&(n.vertexAttribDivisor(x,R),H[x]=R)}function w(){let x=r.newAttributes,R=r.enabledAttributes;for(let F=0,O=R.length;F<O;F++)R[F]!==x[F]&&(n.disableVertexAttribArray(F),R[F]=0)}function b(x,R,F,O,H,Z,X){X===!0?n.vertexAttribIPointer(x,R,F,H,Z):n.vertexAttribPointer(x,R,F,O,H,Z)}function y(x,R,F,O){_();let H=O.attributes,Z=F.getAttributes(),X=R.defaultAttributeValues;for(let K in Z){let G=Z[K];if(G.location>=0){let nt=H[K];if(nt===void 0&&(K==="instanceMatrix"&&x.instanceMatrix&&(nt=x.instanceMatrix),K==="instanceColor"&&x.instanceColor&&(nt=x.instanceColor)),nt!==void 0){let dt=nt.normalized,St=nt.itemSize,kt=t.get(nt);if(kt===void 0)continue;let re=kt.buffer,V=kt.type,et=kt.bytesPerElement,wt=V===n.INT||V===n.UNSIGNED_INT||nt.gpuType===Gl;if(nt.isInterleavedBufferAttribute){let at=nt.data,Dt=at.stride,zt=nt.offset;if(at.isInstancedInterleavedBuffer){for(let Zt=0;Zt<G.locationSize;Zt++)u(G.location+Zt,at.meshPerAttribute);x.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Zt=0;Zt<G.locationSize;Zt++)m(G.location+Zt);n.bindBuffer(n.ARRAY_BUFFER,re);for(let Zt=0;Zt<G.locationSize;Zt++)b(G.location+Zt,St/G.locationSize,V,dt,Dt*et,(zt+St/G.locationSize*Zt)*et,wt)}else{if(nt.isInstancedBufferAttribute){for(let at=0;at<G.locationSize;at++)u(G.location+at,nt.meshPerAttribute);x.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let at=0;at<G.locationSize;at++)m(G.location+at);n.bindBuffer(n.ARRAY_BUFFER,re);for(let at=0;at<G.locationSize;at++)b(G.location+at,St/G.locationSize,V,dt,St*et,St/G.locationSize*at*et,wt)}}else if(X!==void 0){let dt=X[K];if(dt!==void 0)switch(dt.length){case 2:n.vertexAttrib2fv(G.location,dt);break;case 3:n.vertexAttrib3fv(G.location,dt);break;case 4:n.vertexAttrib4fv(G.location,dt);break;default:n.vertexAttrib1fv(G.location,dt)}}}}w()}function I(){C();for(let x in i){let R=i[x];for(let F in R){let O=R[F];for(let H in O)h(O[H].object),delete O[H];delete R[F]}delete i[x]}}function T(x){if(i[x.id]===void 0)return;let R=i[x.id];for(let F in R){let O=R[F];for(let H in O)h(O[H].object),delete O[H];delete R[F]}delete i[x.id]}function A(x){for(let R in i){let F=i[R];if(F[x.id]===void 0)continue;let O=F[x.id];for(let H in O)h(O[H].object),delete O[H];delete F[x.id]}}function C(){M(),o=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:M,dispose:I,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:m,disableUnusedAttributes:w}}function a0(n,t,e){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,d){d!==0&&(n.drawArraysInstanced(i,c,h,d),e.update(h,i,d))}function a(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];e.update(p,i,1)}function l(c,h,d,f){if(d===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)o(c[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,d);let g=0;for(let _=0;_<d;_++)g+=h[_]*f[_];e.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function l0(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==bn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let C=A===er&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Zn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==qn&&!C)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),w=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),I=g>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:w,maxVaryings:b,maxFragmentUniforms:y,vertexTextures:I,maxSamples:T}}function c0(n){let t=this,e=null,i=0,s=!1,r=!1,o=new on,a=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let p=d.length!==0||f||i!==0||s;return s=f,i=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,p){let g=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,u=n.get(d);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let w=r?0:i,b=w*4,y=u.clippingState||null;l.value=y,y=h(g,f,b,p);for(let I=0;I!==b;++I)y[I]=e[I];u.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,f,p,g){let _=d!==null?d.length:0,m=null;if(_!==0){if(m=l.value,g!==!0||m===null){let u=p+_*4,w=f.matrixWorldInverse;a.getNormalMatrix(w),(m===null||m.length<u)&&(m=new Float32Array(u));for(let b=0,y=p;b!==_;++b,y+=4)o.copy(d[b]).applyMatrix4(w,a),o.normal.toArray(m,y),m[y+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function h0(n){let t=new WeakMap;function e(o,a){return a===Ra?o.mapping=hs:a===Ca&&(o.mapping=us),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ra||a===Ca)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new cl(l.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Qr=class extends Kr{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ss=4,oh=[.125,.215,.35,.446,.526,.582],Ai=20,aa=new Qr,ah=new Jt,la=null,ca=0,ha=0,ua=!1,wi=(1+Math.sqrt(5))/2,ns=1/wi,lh=[new P(-wi,ns,0),new P(wi,ns,0),new P(-ns,0,wi),new P(ns,0,wi),new P(0,wi,-ns),new P(0,wi,ns),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)],gs=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){la=this._renderer.getRenderTarget(),ca=this._renderer.getActiveCubeFace(),ha=this._renderer.getActiveMipmapLevel(),ua=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=uh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(la,ca,ha),this._renderer.xr.enabled=ua,t.scissorTest=!1,Dr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===hs||t.mapping===us?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),la=this._renderer.getRenderTarget(),ca=this._renderer.getActiveCubeFace(),ha=this._renderer.getActiveMipmapLevel(),ua=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:In,minFilter:In,generateMipmaps:!1,type:er,format:bn,colorSpace:vs,depthBuffer:!1},s=ch(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ch(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=u0(r)),this._blurMaterial=d0(r,t,e)}return s}_compileMaterial(t){let e=new Ot(this._lodPlanes[0],t);this._renderer.compile(e,aa)}_sceneToCubeUV(t,e,i,s){let a=new We(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(ah),h.toneMapping=ci,h.autoClear=!1;let p=new pn({name:"PMREM.Background",side:Xe,depthWrite:!1,depthTest:!1}),g=new Ot(new Be,p),_=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,_=!0):(p.color.copy(ah),_=!0);for(let u=0;u<6;u++){let w=u%3;w===0?(a.up.set(0,l[u],0),a.lookAt(c[u],0,0)):w===1?(a.up.set(0,0,l[u]),a.lookAt(0,c[u],0)):(a.up.set(0,l[u],0),a.lookAt(0,0,c[u]));let b=this._cubeSize;Dr(s,w*b,u>2?b:0,b,b),h.setRenderTarget(s),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===hs||t.mapping===us;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=uh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hh());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ot(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;Dr(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,aa)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=lh[(s-r-1)%lh.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new Ot(this._lodPlanes[s],c),f=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Ai-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):Ai;m>Ai&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ai}`);let u=[],w=0;for(let A=0;A<Ai;++A){let C=A/_,M=Math.exp(-C*C/2);u.push(M),A===0?w+=M:A<m&&(w+=2*M)}for(let A=0;A<u.length;A++)u[A]=u[A]/w;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=u,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:b}=this;f.dTheta.value=g,f.mipInt.value=b-i;let y=this._sizeLods[s],I=3*y*(s>b-ss?s-b+ss:0),T=4*(this._cubeSize-y);Dr(e,I,T,3*y,2*y),l.setRenderTarget(e),l.render(d,aa)}};function u0(n){let t=[],e=[],i=[],s=n,r=n-ss+1+oh.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-ss?l=oh[o-n+ss-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,_=3,m=2,u=1,w=new Float32Array(_*g*p),b=new Float32Array(m*g*p),y=new Float32Array(u*g*p);for(let T=0;T<p;T++){let A=T%3*2/3-1,C=T>2?0:-1,M=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];w.set(M,_*g*T),b.set(f,m*g*T);let x=[T,T,T,T,T,T];y.set(x,u*g*T)}let I=new je;I.setAttribute("position",new fn(w,_)),I.setAttribute("uv",new fn(b,m)),I.setAttribute("faceIndex",new fn(y,u)),t.push(I),s>ss&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function ch(n,t,e){let i=new Kn(n,t,e);return i.texture.mapping=_o,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Dr(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function d0(n,t,e){let i=new Float32Array(Ai),s=new P(0,1,0);return new Dn({name:"SphericalGaussianBlur",defines:{n:Ai,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Jl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:li,depthTest:!1,depthWrite:!1})}function hh(){return new Dn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:li,depthTest:!1,depthWrite:!1})}function uh(){return new Dn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:li,depthTest:!1,depthWrite:!1})}function Jl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function f0(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ra||l===Ca,h=l===hs||l===us;if(c||h){let d=t.get(a),f=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new gs(n)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{let p=a.image;return c&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new gs(n)),d=c?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function p0(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Vs("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function m0(n,t,e,i){let s={},r=new WeakMap;function o(d){let f=d.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);for(let g in f.morphAttributes){let _=f.morphAttributes[g];for(let m=0,u=_.length;m<u;m++)t.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];let p=r.get(f);p&&(t.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(d){let f=d.attributes;for(let g in f)t.update(f[g],n.ARRAY_BUFFER);let p=d.morphAttributes;for(let g in p){let _=p[g];for(let m=0,u=_.length;m<u;m++)t.update(_[m],n.ARRAY_BUFFER)}}function c(d){let f=[],p=d.index,g=d.attributes.position,_=0;if(p!==null){let w=p.array;_=p.version;for(let b=0,y=w.length;b<y;b+=3){let I=w[b+0],T=w[b+1],A=w[b+2];f.push(I,T,T,A,A,I)}}else if(g!==void 0){let w=g.array;_=g.version;for(let b=0,y=w.length/3-1;b<y;b+=3){let I=b+0,T=b+1,A=b+2;f.push(I,T,T,A,A,I)}}else return;let m=new(tu(f)?Jr:Zr)(f,1);m.version=_;let u=r.get(d);u&&t.remove(u),r.set(d,m)}function h(d){let f=r.get(d);if(f){let p=d.index;p!==null&&f.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function g0(n,t,e){let i;function s(f){i=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,p){n.drawElements(i,p,r,f*o),e.update(p,i,1)}function c(f,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,f*o,g),e.update(p,i,g))}function h(f,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,g);let m=0;for(let u=0;u<g;u++)m+=p[u];e.update(m,i,1)}function d(f,p,g,_){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<f.length;u++)c(f[u]/o,p[u],_[u]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,_,0,g);let u=0;for(let w=0;w<g;w++)u+=p[w]*_[w];e.update(u,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function _0(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function x0(n,t,e){let i=new WeakMap,s=new fe;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==d){let M=function(){A.dispose(),i.delete(a),a.removeEventListener("dispose",M)};f!==void 0&&f.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],u=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],b=0;p===!0&&(b=1),g===!0&&(b=2),_===!0&&(b=3);let y=a.attributes.position.count*b,I=1;y>t.maxTextureSize&&(I=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let T=new Float32Array(y*I*4*d),A=new $r(T,y,I,d);A.type=qn,A.needsUpdate=!0;let C=b*4;for(let x=0;x<d;x++){let R=m[x],F=u[x],O=w[x],H=y*I*4*x;for(let Z=0;Z<R.count;Z++){let X=Z*C;p===!0&&(s.fromBufferAttribute(R,Z),T[H+X+0]=s.x,T[H+X+1]=s.y,T[H+X+2]=s.z,T[H+X+3]=0),g===!0&&(s.fromBufferAttribute(F,Z),T[H+X+4]=s.x,T[H+X+5]=s.y,T[H+X+6]=s.z,T[H+X+7]=0),_===!0&&(s.fromBufferAttribute(O,Z),T[H+X+8]=s.x,T[H+X+9]=s.y,T[H+X+10]=s.z,T[H+X+11]=O.itemSize===4?s.w:1)}}f={count:d,texture:A,size:new mt(y,I)},i.set(a,f),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let p=0;for(let _=0;_<c.length;_++)p+=c[_];let g=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function y0(n,t,e,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var to=class extends an{constructor(t,e,i,s,r,o,a,l,c,h=os){if(h!==os&&h!==fs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===os&&(i=Pi),i===void 0&&h===fs&&(i=ds),super(null,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Sn,this.minFilter=l!==void 0?l:Sn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},su=new an,dh=new to(1,1),ru=new $r,ou=new al,au=new jr,fh=[],ph=[],mh=new Float32Array(16),gh=new Float32Array(9),_h=new Float32Array(4);function bs(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=fh[s];if(r===void 0&&(r=new Float32Array(s),fh[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Ie(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Le(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function yo(n,t){let e=ph[t];e===void 0&&(e=new Int32Array(t),ph[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function v0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function M0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;n.uniform2fv(this.addr,t),Le(e,t)}}function b0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ie(e,t))return;n.uniform3fv(this.addr,t),Le(e,t)}}function S0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;n.uniform4fv(this.addr,t),Le(e,t)}}function w0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ie(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,i))return;_h.set(i),n.uniformMatrix2fv(this.addr,!1,_h),Le(e,i)}}function E0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ie(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,i))return;gh.set(i),n.uniformMatrix3fv(this.addr,!1,gh),Le(e,i)}}function T0(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ie(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,i))return;mh.set(i),n.uniformMatrix4fv(this.addr,!1,mh),Le(e,i)}}function A0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function R0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;n.uniform2iv(this.addr,t),Le(e,t)}}function C0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;n.uniform3iv(this.addr,t),Le(e,t)}}function P0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;n.uniform4iv(this.addr,t),Le(e,t)}}function I0(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function L0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;n.uniform2uiv(this.addr,t),Le(e,t)}}function D0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;n.uniform3uiv(this.addr,t),Le(e,t)}}function U0(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;n.uniform4uiv(this.addr,t),Le(e,t)}}function N0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(dh.compareFunction=jh,r=dh):r=su,e.setTexture2D(t||r,s)}function O0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||ou,s)}function F0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||au,s)}function B0(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||ru,s)}function k0(n){switch(n){case 5126:return v0;case 35664:return M0;case 35665:return b0;case 35666:return S0;case 35674:return w0;case 35675:return E0;case 35676:return T0;case 5124:case 35670:return A0;case 35667:case 35671:return R0;case 35668:case 35672:return C0;case 35669:case 35673:return P0;case 5125:return I0;case 36294:return L0;case 36295:return D0;case 36296:return U0;case 35678:case 36198:case 36298:case 36306:case 35682:return N0;case 35679:case 36299:case 36307:return O0;case 35680:case 36300:case 36308:case 36293:return F0;case 36289:case 36303:case 36311:case 36292:return B0}}function z0(n,t){n.uniform1fv(this.addr,t)}function V0(n,t){let e=bs(t,this.size,2);n.uniform2fv(this.addr,e)}function H0(n,t){let e=bs(t,this.size,3);n.uniform3fv(this.addr,e)}function G0(n,t){let e=bs(t,this.size,4);n.uniform4fv(this.addr,e)}function W0(n,t){let e=bs(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function X0(n,t){let e=bs(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function q0(n,t){let e=bs(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Y0(n,t){n.uniform1iv(this.addr,t)}function $0(n,t){n.uniform2iv(this.addr,t)}function Z0(n,t){n.uniform3iv(this.addr,t)}function J0(n,t){n.uniform4iv(this.addr,t)}function K0(n,t){n.uniform1uiv(this.addr,t)}function j0(n,t){n.uniform2uiv(this.addr,t)}function Q0(n,t){n.uniform3uiv(this.addr,t)}function tg(n,t){n.uniform4uiv(this.addr,t)}function eg(n,t,e){let i=this.cache,s=t.length,r=yo(e,s);Ie(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||su,r[o])}function ng(n,t,e){let i=this.cache,s=t.length,r=yo(e,s);Ie(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ou,r[o])}function ig(n,t,e){let i=this.cache,s=t.length,r=yo(e,s);Ie(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||au,r[o])}function sg(n,t,e){let i=this.cache,s=t.length,r=yo(e,s);Ie(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||ru,r[o])}function rg(n){switch(n){case 5126:return z0;case 35664:return V0;case 35665:return H0;case 35666:return G0;case 35674:return W0;case 35675:return X0;case 35676:return q0;case 5124:case 35670:return Y0;case 35667:case 35671:return $0;case 35668:case 35672:return Z0;case 35669:case 35673:return J0;case 5125:return K0;case 36294:return j0;case 36295:return Q0;case 36296:return tg;case 35678:case 36198:case 36298:case 36306:case 35682:return eg;case 35679:case 36299:case 36307:return ng;case 35680:case 36300:case 36308:case 36293:return ig;case 36289:case 36303:case 36311:case 36292:return sg}}var hl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=k0(e.type)}},ul=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=rg(e.type)}},dl=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},da=/(\w+)(\])?(\[|\.)?/g;function xh(n,t){n.seq.push(t),n.map[t.id]=t}function og(n,t,e){let i=n.name,s=i.length;for(da.lastIndex=0;;){let r=da.exec(i),o=da.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){xh(e,c===void 0?new hl(a,n,t):new ul(a,n,t));break}else{let d=e.map[a];d===void 0&&(d=new dl(a),xh(e,d)),e=d}}}var ls=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);og(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function yh(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var ag=37297,lg=0;function cg(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var vh=new Wt;function hg(n){ne._getMatrix(vh,ne.workingColorSpace,n);let t=`mat3( ${vh.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(n)){case xo:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Mh(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+cg(n.getShaderSource(t),o)}else return s}function ug(n,t){let e=hg(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function dg(n,t){let e;switch(t){case bd:e="Linear";break;case Sd:e="Reinhard";break;case wd:e="Cineon";break;case Ed:e="ACESFilmic";break;case Ad:e="AgX";break;case Hl:e="Neutral";break;case Td:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ur=new P;function fg(){ne.getLuminanceCoefficients(Ur);let n=Ur.x.toFixed(4),t=Ur.y.toFixed(4),e=Ur.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function pg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Hs).join(`
`)}function mg(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function gg(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Hs(n){return n!==""}function bh(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Sh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var _g=/^[ \t]*#include +<([\w\d./]+)>/gm;function fl(n){return n.replace(_g,yg)}var xg=new Map;function yg(n,t){let e=Yt[t];if(e===void 0){let i=xg.get(t);if(i!==void 0)e=Yt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return fl(e)}var vg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wh(n){return n.replace(vg,Mg)}function Mg(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Eh(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function bg(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Bh?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Vl?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Wn&&(t="SHADOWMAP_TYPE_VSM"),t}function Sg(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case hs:case us:t="ENVMAP_TYPE_CUBE";break;case _o:t="ENVMAP_TYPE_CUBE_UV";break}return t}function wg(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case us:t="ENVMAP_MODE_REFRACTION";break}return t}function Eg(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case kh:t="ENVMAP_BLENDING_MULTIPLY";break;case vd:t="ENVMAP_BLENDING_MIX";break;case Md:t="ENVMAP_BLENDING_ADD";break}return t}function Tg(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Ag(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=bg(e),c=Sg(e),h=wg(e),d=Eg(e),f=Tg(e),p=pg(e),g=mg(r),_=s.createProgram(),m,u,w=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Hs).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Hs).join(`
`),u.length>0&&(u+=`
`)):(m=[Eh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Hs).join(`
`),u=[Eh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ci?"#define TONE_MAPPING":"",e.toneMapping!==ci?Yt.tonemapping_pars_fragment:"",e.toneMapping!==ci?dg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,ug("linearToOutputTexel",e.outputColorSpace),fg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Hs).join(`
`)),o=fl(o),o=bh(o,e),o=Sh(o,e),a=fl(a),a=bh(a,e),a=Sh(a,e),o=wh(o),a=wh(a),e.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",e.glslVersion===Bc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Bc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let b=w+m+o,y=w+u+a,I=yh(s,s.VERTEX_SHADER,b),T=yh(s,s.FRAGMENT_SHADER,y);s.attachShader(_,I),s.attachShader(_,T),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(R){if(n.debug.checkShaderErrors){let F=s.getProgramInfoLog(_).trim(),O=s.getShaderInfoLog(I).trim(),H=s.getShaderInfoLog(T).trim(),Z=!0,X=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(Z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,_,I,T);else{let K=Mh(s,I,"vertex"),G=Mh(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+F+`
`+K+`
`+G)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(O===""||H==="")&&(X=!1);X&&(R.diagnostics={runnable:Z,programLog:F,vertexShader:{log:O,prefix:m},fragmentShader:{log:H,prefix:u}})}s.deleteShader(I),s.deleteShader(T),C=new ls(s,_),M=gg(s,_)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(_,ag)),x},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=lg++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=I,this.fragmentShader=T,this}var Rg=0,pl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new ml(t),e.set(t,i)),i}},ml=class{constructor(t){this.id=Rg++,this.code=t,this.usedTimes=0}};function Cg(n,t,e,i,s,r,o){let a=new Js,l=new pl,c=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,x,R,F,O){let H=F.fog,Z=O.geometry,X=M.isMeshStandardMaterial?F.environment:null,K=(M.isMeshStandardMaterial?e:t).get(M.envMap||X),G=K&&K.mapping===_o?K.image.height:null,nt=g[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));let dt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,St=dt!==void 0?dt.length:0,kt=0;Z.morphAttributes.position!==void 0&&(kt=1),Z.morphAttributes.normal!==void 0&&(kt=2),Z.morphAttributes.color!==void 0&&(kt=3);let re,V,et,wt;if(nt){let ue=Pn[nt];re=ue.vertexShader,V=ue.fragmentShader}else re=M.vertexShader,V=M.fragmentShader,l.update(M),et=l.getVertexShaderID(M),wt=l.getFragmentShaderID(M);let at=n.getRenderTarget(),Dt=n.state.buffers.depth.getReversed(),zt=O.isInstancedMesh===!0,Zt=O.isBatchedMesh===!0,be=!!M.map,te=!!M.matcap,Te=!!K,N=!!M.aoMap,ln=!!M.lightMap,Kt=!!M.bumpMap,jt=!!M.normalMap,Pt=!!M.displacementMap,_e=!!M.emissiveMap,Ct=!!M.metalnessMap,E=!!M.roughnessMap,v=M.anisotropy>0,B=M.clearcoat>0,Y=M.dispersion>0,J=M.iridescence>0,q=M.sheen>0,Tt=M.transmission>0,lt=v&&!!M.anisotropyMap,pt=B&&!!M.clearcoatMap,ee=B&&!!M.clearcoatNormalMap,j=B&&!!M.clearcoatRoughnessMap,gt=J&&!!M.iridescenceMap,It=J&&!!M.iridescenceThicknessMap,Ft=q&&!!M.sheenColorMap,_t=q&&!!M.sheenRoughnessMap,Qt=!!M.specularMap,Xt=!!M.specularColorMap,me=!!M.specularIntensityMap,L=Tt&&!!M.transmissionMap,rt=Tt&&!!M.thicknessMap,W=!!M.gradientMap,$=!!M.alphaMap,ft=M.alphaTest>0,ct=!!M.alphaHash,Ht=!!M.extensions,Se=ci;M.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Se=n.toneMapping);let ke={shaderID:nt,shaderType:M.type,shaderName:M.name,vertexShader:re,fragmentShader:V,defines:M.defines,customVertexShaderID:et,customFragmentShaderID:wt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:Zt,batchingColor:Zt&&O._colorsTexture!==null,instancing:zt,instancingColor:zt&&O.instanceColor!==null,instancingMorph:zt&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:at===null?n.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:vs,alphaToCoverage:!!M.alphaToCoverage,map:be,matcap:te,envMap:Te,envMapMode:Te&&K.mapping,envMapCubeUVHeight:G,aoMap:N,lightMap:ln,bumpMap:Kt,normalMap:jt,displacementMap:f&&Pt,emissiveMap:_e,normalMapObjectSpace:jt&&M.normalMapType===Id,normalMapTangentSpace:jt&&M.normalMapType===Kh,metalnessMap:Ct,roughnessMap:E,anisotropy:v,anisotropyMap:lt,clearcoat:B,clearcoatMap:pt,clearcoatNormalMap:ee,clearcoatRoughnessMap:j,dispersion:Y,iridescence:J,iridescenceMap:gt,iridescenceThicknessMap:It,sheen:q,sheenColorMap:Ft,sheenRoughnessMap:_t,specularMap:Qt,specularColorMap:Xt,specularIntensityMap:me,transmission:Tt,transmissionMap:L,thicknessMap:rt,gradientMap:W,opaque:M.transparent===!1&&M.blending===rs&&M.alphaToCoverage===!1,alphaMap:$,alphaTest:ft,alphaHash:ct,combine:M.combine,mapUv:be&&_(M.map.channel),aoMapUv:N&&_(M.aoMap.channel),lightMapUv:ln&&_(M.lightMap.channel),bumpMapUv:Kt&&_(M.bumpMap.channel),normalMapUv:jt&&_(M.normalMap.channel),displacementMapUv:Pt&&_(M.displacementMap.channel),emissiveMapUv:_e&&_(M.emissiveMap.channel),metalnessMapUv:Ct&&_(M.metalnessMap.channel),roughnessMapUv:E&&_(M.roughnessMap.channel),anisotropyMapUv:lt&&_(M.anisotropyMap.channel),clearcoatMapUv:pt&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:ee&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:gt&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:It&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:_t&&_(M.sheenRoughnessMap.channel),specularMapUv:Qt&&_(M.specularMap.channel),specularColorMapUv:Xt&&_(M.specularColorMap.channel),specularIntensityMapUv:me&&_(M.specularIntensityMap.channel),transmissionMapUv:L&&_(M.transmissionMap.channel),thicknessMapUv:rt&&_(M.thicknessMap.channel),alphaMapUv:$&&_(M.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(jt||v),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Z.attributes.uv&&(be||$),fog:!!H,useFog:M.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Dt,skinning:O.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:kt,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:Se,decodeVideoTexture:be&&M.map.isVideoTexture===!0&&ne.getTransfer(M.map.colorSpace)===de,decodeVideoTextureEmissive:_e&&M.emissiveMap.isVideoTexture===!0&&ne.getTransfer(M.emissiveMap.colorSpace)===de,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Xn,flipSided:M.side===Xe,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ht&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&M.extensions.multiDraw===!0||Zt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return ke.vertexUv1s=c.has(1),ke.vertexUv2s=c.has(2),ke.vertexUv3s=c.has(3),c.clear(),ke}function u(M){let x=[];if(M.shaderID?x.push(M.shaderID):(x.push(M.customVertexShaderID),x.push(M.customFragmentShaderID)),M.defines!==void 0)for(let R in M.defines)x.push(R),x.push(M.defines[R]);return M.isRawShaderMaterial===!1&&(w(x,M),b(x,M),x.push(n.outputColorSpace)),x.push(M.customProgramCacheKey),x.join()}function w(M,x){M.push(x.precision),M.push(x.outputColorSpace),M.push(x.envMapMode),M.push(x.envMapCubeUVHeight),M.push(x.mapUv),M.push(x.alphaMapUv),M.push(x.lightMapUv),M.push(x.aoMapUv),M.push(x.bumpMapUv),M.push(x.normalMapUv),M.push(x.displacementMapUv),M.push(x.emissiveMapUv),M.push(x.metalnessMapUv),M.push(x.roughnessMapUv),M.push(x.anisotropyMapUv),M.push(x.clearcoatMapUv),M.push(x.clearcoatNormalMapUv),M.push(x.clearcoatRoughnessMapUv),M.push(x.iridescenceMapUv),M.push(x.iridescenceThicknessMapUv),M.push(x.sheenColorMapUv),M.push(x.sheenRoughnessMapUv),M.push(x.specularMapUv),M.push(x.specularColorMapUv),M.push(x.specularIntensityMapUv),M.push(x.transmissionMapUv),M.push(x.thicknessMapUv),M.push(x.combine),M.push(x.fogExp2),M.push(x.sizeAttenuation),M.push(x.morphTargetsCount),M.push(x.morphAttributeCount),M.push(x.numDirLights),M.push(x.numPointLights),M.push(x.numSpotLights),M.push(x.numSpotLightMaps),M.push(x.numHemiLights),M.push(x.numRectAreaLights),M.push(x.numDirLightShadows),M.push(x.numPointLightShadows),M.push(x.numSpotLightShadows),M.push(x.numSpotLightShadowsWithMaps),M.push(x.numLightProbes),M.push(x.shadowMapType),M.push(x.toneMapping),M.push(x.numClippingPlanes),M.push(x.numClipIntersection),M.push(x.depthPacking)}function b(M,x){a.disableAll(),x.supportsVertexTextures&&a.enable(0),x.instancing&&a.enable(1),x.instancingColor&&a.enable(2),x.instancingMorph&&a.enable(3),x.matcap&&a.enable(4),x.envMap&&a.enable(5),x.normalMapObjectSpace&&a.enable(6),x.normalMapTangentSpace&&a.enable(7),x.clearcoat&&a.enable(8),x.iridescence&&a.enable(9),x.alphaTest&&a.enable(10),x.vertexColors&&a.enable(11),x.vertexAlphas&&a.enable(12),x.vertexUv1s&&a.enable(13),x.vertexUv2s&&a.enable(14),x.vertexUv3s&&a.enable(15),x.vertexTangents&&a.enable(16),x.anisotropy&&a.enable(17),x.alphaHash&&a.enable(18),x.batching&&a.enable(19),x.dispersion&&a.enable(20),x.batchingColor&&a.enable(21),M.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reverseDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),M.push(a.mask)}function y(M){let x=g[M.type],R;if(x){let F=Pn[x];R=yf.clone(F.uniforms)}else R=M.uniforms;return R}function I(M,x){let R;for(let F=0,O=h.length;F<O;F++){let H=h[F];if(H.cacheKey===x){R=H,++R.usedTimes;break}}return R===void 0&&(R=new Ag(n,x,M,r),h.push(R)),R}function T(M){if(--M.usedTimes===0){let x=h.indexOf(M);h[x]=h[h.length-1],h.pop(),M.destroy()}}function A(M){l.remove(M)}function C(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:y,acquireProgram:I,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:C}}function Pg(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Ig(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Th(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Ah(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(d,f,p,g,_,m){let u=n[t];return u===void 0?(u={id:d.id,object:d,geometry:f,material:p,groupOrder:g,renderOrder:d.renderOrder,z:_,group:m},n[t]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=p,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=_,u.group=m),t++,u}function a(d,f,p,g,_,m){let u=o(d,f,p,g,_,m);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):e.push(u)}function l(d,f,p,g,_,m){let u=o(d,f,p,g,_,m);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):e.unshift(u)}function c(d,f){e.length>1&&e.sort(d||Ig),i.length>1&&i.sort(f||Th),s.length>1&&s.sort(f||Th)}function h(){for(let d=t,f=n.length;d<f;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Lg(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new Ah,n.set(i,[o])):s>=r.length?(o=new Ah,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Dg(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new Jt};break;case"SpotLight":e={position:new P,direction:new P,color:new Jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new Jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new Jt,groundColor:new Jt};break;case"RectAreaLight":e={color:new Jt,position:new P,halfWidth:new P,halfHeight:new P};break}return n[t.id]=e,e}}}function Ug(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Ng=0;function Og(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Fg(n){let t=new Dg,e=Ug(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new P);let s=new P,r=new ve,o=new ve;function a(c){let h=0,d=0,f=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let p=0,g=0,_=0,m=0,u=0,w=0,b=0,y=0,I=0,T=0,A=0;c.sort(Og);for(let M=0,x=c.length;M<x;M++){let R=c[M],F=R.color,O=R.intensity,H=R.distance,Z=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=F.r*O,d+=F.g*O,f+=F.b*O;else if(R.isLightProbe){for(let X=0;X<9;X++)i.probe[X].addScaledVector(R.sh.coefficients[X],O);A++}else if(R.isDirectionalLight){let X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let K=R.shadow,G=e.get(R);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,i.directionalShadow[p]=G,i.directionalShadowMap[p]=Z,i.directionalShadowMatrix[p]=R.shadow.matrix,w++}i.directional[p]=X,p++}else if(R.isSpotLight){let X=t.get(R);X.position.setFromMatrixPosition(R.matrixWorld),X.color.copy(F).multiplyScalar(O),X.distance=H,X.coneCos=Math.cos(R.angle),X.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),X.decay=R.decay,i.spot[_]=X;let K=R.shadow;if(R.map&&(i.spotLightMap[I]=R.map,I++,K.updateMatrices(R),R.castShadow&&T++),i.spotLightMatrix[_]=K.matrix,R.castShadow){let G=e.get(R);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,i.spotShadow[_]=G,i.spotShadowMap[_]=Z,y++}_++}else if(R.isRectAreaLight){let X=t.get(R);X.color.copy(F).multiplyScalar(O),X.halfWidth.set(R.width*.5,0,0),X.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=X,m++}else if(R.isPointLight){let X=t.get(R);if(X.color.copy(R.color).multiplyScalar(R.intensity),X.distance=R.distance,X.decay=R.decay,R.castShadow){let K=R.shadow,G=e.get(R);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,G.shadowCameraNear=K.camera.near,G.shadowCameraFar=K.camera.far,i.pointShadow[g]=G,i.pointShadowMap[g]=Z,i.pointShadowMatrix[g]=R.shadow.matrix,b++}i.point[g]=X,g++}else if(R.isHemisphereLight){let X=t.get(R);X.skyColor.copy(R.color).multiplyScalar(O),X.groundColor.copy(R.groundColor).multiplyScalar(O),i.hemi[u]=X,u++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=it.LTC_FLOAT_1,i.rectAreaLTC2=it.LTC_FLOAT_2):(i.rectAreaLTC1=it.LTC_HALF_1,i.rectAreaLTC2=it.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=f;let C=i.hash;(C.directionalLength!==p||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==m||C.hemiLength!==u||C.numDirectionalShadows!==w||C.numPointShadows!==b||C.numSpotShadows!==y||C.numSpotMaps!==I||C.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=_,i.rectArea.length=m,i.point.length=g,i.hemi.length=u,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=y,i.spotShadowMap.length=y,i.directionalShadowMatrix.length=w,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=y+I-T,i.spotLightMap.length=I,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=A,C.directionalLength=p,C.pointLength=g,C.spotLength=_,C.rectAreaLength=m,C.hemiLength=u,C.numDirectionalShadows=w,C.numPointShadows=b,C.numSpotShadows=y,C.numSpotMaps=I,C.numLightProbes=A,i.version=Ng++)}function l(c,h){let d=0,f=0,p=0,g=0,_=0,m=h.matrixWorldInverse;for(let u=0,w=c.length;u<w;u++){let b=c[u];if(b.isDirectionalLight){let y=i.directional[d];y.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),d++}else if(b.isSpotLight){let y=i.spot[p];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),p++}else if(b.isRectAreaLight){let y=i.rectArea[g];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(m),o.identity(),r.copy(b.matrixWorld),r.premultiply(m),o.extractRotation(r),y.halfWidth.set(b.width*.5,0,0),y.halfHeight.set(0,b.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){let y=i.point[f];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(m),f++}else if(b.isHemisphereLight){let y=i.hemi[_];y.direction.setFromMatrixPosition(b.matrixWorld),y.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:i}}function Rh(n){let t=new Fg(n),e=[],i=[];function s(h){c.camera=h,e.length=0,i.length=0}function r(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Bg(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Rh(n),t.set(s,[a])):r>=o.length?(a=new Rh(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var gl=class extends ui{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Cd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},_l=class extends ui{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},kg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Vg(n,t,e){let i=new Ks,s=new mt,r=new mt,o=new fe,a=new gl({depthPacking:Pd}),l=new _l,c={},h=e.maxTextureSize,d={[hi]:Xe,[Xe]:hi,[Xn]:Xn},f=new Dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:kg,fragmentShader:zg}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new je;g.setAttribute("position",new fn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ot(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Bh;let u=this.type;this.render=function(T,A,C){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;let M=n.getRenderTarget(),x=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),F=n.state;F.setBlending(li),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let O=u!==Wn&&this.type===Wn,H=u===Wn&&this.type!==Wn;for(let Z=0,X=T.length;Z<X;Z++){let K=T[Z],G=K.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let nt=G.getFrameExtents();if(s.multiply(nt),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/nt.x),s.x=r.x*nt.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/nt.y),s.y=r.y*nt.y,G.mapSize.y=r.y)),G.map===null||O===!0||H===!0){let St=this.type!==Wn?{minFilter:Sn,magFilter:Sn}:{};G.map!==null&&G.map.dispose(),G.map=new Kn(s.x,s.y,St),G.map.texture.name=K.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();let dt=G.getViewportCount();for(let St=0;St<dt;St++){let kt=G.getViewport(St);o.set(r.x*kt.x,r.y*kt.y,r.x*kt.z,r.y*kt.w),F.viewport(o),G.updateMatrices(K,St),i=G.getFrustum(),y(A,C,G.camera,K,this.type)}G.isPointLightShadow!==!0&&this.type===Wn&&w(G,C),G.needsUpdate=!1}u=this.type,m.needsUpdate=!1,n.setRenderTarget(M,x,R)};function w(T,A){let C=t.update(_);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Kn(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(A,null,C,f,_,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(A,null,C,p,_,null)}function b(T,A,C,M){let x=null,R=C.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(R!==void 0)x=R;else if(x=C.isPointLight===!0?l:a,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let F=x.uuid,O=A.uuid,H=c[F];H===void 0&&(H={},c[F]=H);let Z=H[O];Z===void 0&&(Z=x.clone(),H[O]=Z,A.addEventListener("dispose",I)),x=Z}if(x.visible=A.visible,x.wireframe=A.wireframe,M===Wn?x.side=A.shadowSide!==null?A.shadowSide:A.side:x.side=A.shadowSide!==null?A.shadowSide:d[A.side],x.alphaMap=A.alphaMap,x.alphaTest=A.alphaTest,x.map=A.map,x.clipShadows=A.clipShadows,x.clippingPlanes=A.clippingPlanes,x.clipIntersection=A.clipIntersection,x.displacementMap=A.displacementMap,x.displacementScale=A.displacementScale,x.displacementBias=A.displacementBias,x.wireframeLinewidth=A.wireframeLinewidth,x.linewidth=A.linewidth,C.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let F=n.properties.get(x);F.light=C}return x}function y(T,A,C,M,x){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&x===Wn)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,T.matrixWorld);let O=t.update(T),H=T.material;if(Array.isArray(H)){let Z=O.groups;for(let X=0,K=Z.length;X<K;X++){let G=Z[X],nt=H[G.materialIndex];if(nt&&nt.visible){let dt=b(T,nt,M,x);T.onBeforeShadow(n,T,A,C,O,dt,G),n.renderBufferDirect(C,null,O,dt,T,G),T.onAfterShadow(n,T,A,C,O,dt,G)}}}else if(H.visible){let Z=b(T,H,M,x);T.onBeforeShadow(n,T,A,C,O,Z,null),n.renderBufferDirect(C,null,O,Z,T,null),T.onAfterShadow(n,T,A,C,O,Z,null)}}let F=T.children;for(let O=0,H=F.length;O<H;O++)y(F[O],A,C,M,x)}function I(T){T.target.removeEventListener("dispose",I);for(let C in c){let M=c[C],x=T.target.uuid;x in M&&(M[x].dispose(),delete M[x])}}}var Hg={[Ma]:ba,[Sa]:Ta,[wa]:Aa,[cs]:Ea,[ba]:Ma,[Ta]:Sa,[Aa]:wa,[Ea]:cs};function Gg(n,t){function e(){let L=!1,rt=new fe,W=null,$=new fe(0,0,0,0);return{setMask:function(ft){W!==ft&&!L&&(n.colorMask(ft,ft,ft,ft),W=ft)},setLocked:function(ft){L=ft},setClear:function(ft,ct,Ht,Se,ke){ke===!0&&(ft*=Se,ct*=Se,Ht*=Se),rt.set(ft,ct,Ht,Se),$.equals(rt)===!1&&(n.clearColor(ft,ct,Ht,Se),$.copy(rt))},reset:function(){L=!1,W=null,$.set(-1,0,0,0)}}}function i(){let L=!1,rt=!1,W=null,$=null,ft=null;return{setReversed:function(ct){if(rt!==ct){let Ht=t.get("EXT_clip_control");rt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT);let Se=ft;ft=null,this.setClear(Se)}rt=ct},getReversed:function(){return rt},setTest:function(ct){ct?at(n.DEPTH_TEST):Dt(n.DEPTH_TEST)},setMask:function(ct){W!==ct&&!L&&(n.depthMask(ct),W=ct)},setFunc:function(ct){if(rt&&(ct=Hg[ct]),$!==ct){switch(ct){case Ma:n.depthFunc(n.NEVER);break;case ba:n.depthFunc(n.ALWAYS);break;case Sa:n.depthFunc(n.LESS);break;case cs:n.depthFunc(n.LEQUAL);break;case wa:n.depthFunc(n.EQUAL);break;case Ea:n.depthFunc(n.GEQUAL);break;case Ta:n.depthFunc(n.GREATER);break;case Aa:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}$=ct}},setLocked:function(ct){L=ct},setClear:function(ct){ft!==ct&&(rt&&(ct=1-ct),n.clearDepth(ct),ft=ct)},reset:function(){L=!1,W=null,$=null,ft=null,rt=!1}}}function s(){let L=!1,rt=null,W=null,$=null,ft=null,ct=null,Ht=null,Se=null,ke=null;return{setTest:function(ue){L||(ue?at(n.STENCIL_TEST):Dt(n.STENCIL_TEST))},setMask:function(ue){rt!==ue&&!L&&(n.stencilMask(ue),rt=ue)},setFunc:function(ue,_n,Nn){(W!==ue||$!==_n||ft!==Nn)&&(n.stencilFunc(ue,_n,Nn),W=ue,$=_n,ft=Nn)},setOp:function(ue,_n,Nn){(ct!==ue||Ht!==_n||Se!==Nn)&&(n.stencilOp(ue,_n,Nn),ct=ue,Ht=_n,Se=Nn)},setLocked:function(ue){L=ue},setClear:function(ue){ke!==ue&&(n.clearStencil(ue),ke=ue)},reset:function(){L=!1,rt=null,W=null,$=null,ft=null,ct=null,Ht=null,Se=null,ke=null}}}let r=new e,o=new i,a=new s,l=new WeakMap,c=new WeakMap,h={},d={},f=new WeakMap,p=[],g=null,_=!1,m=null,u=null,w=null,b=null,y=null,I=null,T=null,A=new Jt(0,0,0),C=0,M=!1,x=null,R=null,F=null,O=null,H=null,Z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,K=0,G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(G)[1]),X=K>=1):G.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),X=K>=2);let nt=null,dt={},St=n.getParameter(n.SCISSOR_BOX),kt=n.getParameter(n.VIEWPORT),re=new fe().fromArray(St),V=new fe().fromArray(kt);function et(L,rt,W,$){let ft=new Uint8Array(4),ct=n.createTexture();n.bindTexture(L,ct),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ht=0;Ht<W;Ht++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(rt,0,n.RGBA,1,1,$,0,n.RGBA,n.UNSIGNED_BYTE,ft):n.texImage2D(rt+Ht,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ft);return ct}let wt={};wt[n.TEXTURE_2D]=et(n.TEXTURE_2D,n.TEXTURE_2D,1),wt[n.TEXTURE_CUBE_MAP]=et(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),wt[n.TEXTURE_2D_ARRAY]=et(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),wt[n.TEXTURE_3D]=et(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),at(n.DEPTH_TEST),o.setFunc(cs),Kt(!1),jt(Cc),at(n.CULL_FACE),N(li);function at(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function Dt(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function zt(L,rt){return d[L]!==rt?(n.bindFramebuffer(L,rt),d[L]=rt,L===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=rt),L===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=rt),!0):!1}function Zt(L,rt){let W=p,$=!1;if(L){W=f.get(rt),W===void 0&&(W=[],f.set(rt,W));let ft=L.textures;if(W.length!==ft.length||W[0]!==n.COLOR_ATTACHMENT0){for(let ct=0,Ht=ft.length;ct<Ht;ct++)W[ct]=n.COLOR_ATTACHMENT0+ct;W.length=ft.length,$=!0}}else W[0]!==n.BACK&&(W[0]=n.BACK,$=!0);$&&n.drawBuffers(W)}function be(L){return g!==L?(n.useProgram(L),g=L,!0):!1}let te={[Ei]:n.FUNC_ADD,[id]:n.FUNC_SUBTRACT,[sd]:n.FUNC_REVERSE_SUBTRACT};te[rd]=n.MIN,te[od]=n.MAX;let Te={[ad]:n.ZERO,[ld]:n.ONE,[cd]:n.SRC_COLOR,[ya]:n.SRC_ALPHA,[md]:n.SRC_ALPHA_SATURATE,[fd]:n.DST_COLOR,[ud]:n.DST_ALPHA,[hd]:n.ONE_MINUS_SRC_COLOR,[va]:n.ONE_MINUS_SRC_ALPHA,[pd]:n.ONE_MINUS_DST_COLOR,[dd]:n.ONE_MINUS_DST_ALPHA,[gd]:n.CONSTANT_COLOR,[_d]:n.ONE_MINUS_CONSTANT_COLOR,[xd]:n.CONSTANT_ALPHA,[yd]:n.ONE_MINUS_CONSTANT_ALPHA};function N(L,rt,W,$,ft,ct,Ht,Se,ke,ue){if(L===li){_===!0&&(Dt(n.BLEND),_=!1);return}if(_===!1&&(at(n.BLEND),_=!0),L!==nd){if(L!==m||ue!==M){if((u!==Ei||y!==Ei)&&(n.blendEquation(n.FUNC_ADD),u=Ei,y=Ei),ue)switch(L){case rs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Pc:n.blendFunc(n.ONE,n.ONE);break;case Ic:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Lc:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case rs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Pc:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ic:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Lc:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}w=null,b=null,I=null,T=null,A.set(0,0,0),C=0,m=L,M=ue}return}ft=ft||rt,ct=ct||W,Ht=Ht||$,(rt!==u||ft!==y)&&(n.blendEquationSeparate(te[rt],te[ft]),u=rt,y=ft),(W!==w||$!==b||ct!==I||Ht!==T)&&(n.blendFuncSeparate(Te[W],Te[$],Te[ct],Te[Ht]),w=W,b=$,I=ct,T=Ht),(Se.equals(A)===!1||ke!==C)&&(n.blendColor(Se.r,Se.g,Se.b,ke),A.copy(Se),C=ke),m=L,M=!1}function ln(L,rt){L.side===Xn?Dt(n.CULL_FACE):at(n.CULL_FACE);let W=L.side===Xe;rt&&(W=!W),Kt(W),L.blending===rs&&L.transparent===!1?N(li):N(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let $=L.stencilWrite;a.setTest($),$&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),_e(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?at(n.SAMPLE_ALPHA_TO_COVERAGE):Dt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Kt(L){x!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),x=L)}function jt(L){L!==td?(at(n.CULL_FACE),L!==R&&(L===Cc?n.cullFace(n.BACK):L===ed?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Dt(n.CULL_FACE),R=L}function Pt(L){L!==F&&(X&&n.lineWidth(L),F=L)}function _e(L,rt,W){L?(at(n.POLYGON_OFFSET_FILL),(O!==rt||H!==W)&&(n.polygonOffset(rt,W),O=rt,H=W)):Dt(n.POLYGON_OFFSET_FILL)}function Ct(L){L?at(n.SCISSOR_TEST):Dt(n.SCISSOR_TEST)}function E(L){L===void 0&&(L=n.TEXTURE0+Z-1),nt!==L&&(n.activeTexture(L),nt=L)}function v(L,rt,W){W===void 0&&(nt===null?W=n.TEXTURE0+Z-1:W=nt);let $=dt[W];$===void 0&&($={type:void 0,texture:void 0},dt[W]=$),($.type!==L||$.texture!==rt)&&(nt!==W&&(n.activeTexture(W),nt=W),n.bindTexture(L,rt||wt[L]),$.type=L,$.texture=rt)}function B(){let L=dt[nt];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Y(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function J(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function q(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function lt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ee(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function j(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function gt(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function It(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ft(L){re.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),re.copy(L))}function _t(L){V.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),V.copy(L))}function Qt(L,rt){let W=c.get(rt);W===void 0&&(W=new WeakMap,c.set(rt,W));let $=W.get(L);$===void 0&&($=n.getUniformBlockIndex(rt,L.name),W.set(L,$))}function Xt(L,rt){let $=c.get(rt).get(L);l.get(rt)!==$&&(n.uniformBlockBinding(rt,$,L.__bindingPointIndex),l.set(rt,$))}function me(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},nt=null,dt={},d={},f=new WeakMap,p=[],g=null,_=!1,m=null,u=null,w=null,b=null,y=null,I=null,T=null,A=new Jt(0,0,0),C=0,M=!1,x=null,R=null,F=null,O=null,H=null,re.set(0,0,n.canvas.width,n.canvas.height),V.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:at,disable:Dt,bindFramebuffer:zt,drawBuffers:Zt,useProgram:be,setBlending:N,setMaterial:ln,setFlipSided:Kt,setCullFace:jt,setLineWidth:Pt,setPolygonOffset:_e,setScissorTest:Ct,activeTexture:E,bindTexture:v,unbindTexture:B,compressedTexImage2D:Y,compressedTexImage3D:J,texImage2D:gt,texImage3D:It,updateUBOMapping:Qt,uniformBlockBinding:Xt,texStorage2D:ee,texStorage3D:j,texSubImage2D:q,texSubImage3D:Tt,compressedTexSubImage2D:lt,compressedTexSubImage3D:pt,scissor:Ft,viewport:_t,reset:me}}function Ch(n,t,e,i){let s=Wg(i);switch(e){case Wh:return n*t;case qh:return n*t;case Yh:return n*t*2;case $h:return n*t/s.components*s.byteLength;case ql:return n*t/s.components*s.byteLength;case Zh:return n*t*2/s.components*s.byteLength;case Yl:return n*t*2/s.components*s.byteLength;case Xh:return n*t*3/s.components*s.byteLength;case bn:return n*t*4/s.components*s.byteLength;case $l:return n*t*4/s.components*s.byteLength;case kr:case zr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Vr:case Hr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Da:case Na:return Math.max(n,16)*Math.max(t,8)/4;case La:case Ua:return Math.max(n,8)*Math.max(t,8)/2;case Oa:case Fa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ba:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ka:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case za:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Va:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Ha:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ga:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Wa:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Xa:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case qa:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Ya:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case $a:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Za:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Ja:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Ka:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ja:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Gr:case Qa:case tl:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Jh:case el:return Math.ceil(n/4)*Math.ceil(t/4)*8;case nl:case il:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wg(n){switch(n){case Zn:case Vh:return{byteLength:1,components:1};case $s:case Hh:case er:return{byteLength:2,components:1};case Wl:case Xl:return{byteLength:2,components:4};case Pi:case Gl:case qn:return{byteLength:4,components:1};case Gh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Xg(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new mt,h=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,v){return p?new OffscreenCanvas(E,v):qr("canvas")}function _(E,v,B){let Y=1,J=Ct(E);if((J.width>B||J.height>B)&&(Y=B/Math.max(J.width,J.height)),Y<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let q=Math.floor(Y*J.width),Tt=Math.floor(Y*J.height);d===void 0&&(d=g(q,Tt));let lt=v?g(q,Tt):d;return lt.width=q,lt.height=Tt,lt.getContext("2d").drawImage(E,0,0,q,Tt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+q+"x"+Tt+")."),lt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),E;return E}function m(E){return E.generateMipmaps}function u(E){n.generateMipmap(E)}function w(E){return E.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?n.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(E,v,B,Y,J=!1){if(E!==null){if(n[E]!==void 0)return n[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let q=v;if(v===n.RED&&(B===n.FLOAT&&(q=n.R32F),B===n.HALF_FLOAT&&(q=n.R16F),B===n.UNSIGNED_BYTE&&(q=n.R8)),v===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(q=n.R8UI),B===n.UNSIGNED_SHORT&&(q=n.R16UI),B===n.UNSIGNED_INT&&(q=n.R32UI),B===n.BYTE&&(q=n.R8I),B===n.SHORT&&(q=n.R16I),B===n.INT&&(q=n.R32I)),v===n.RG&&(B===n.FLOAT&&(q=n.RG32F),B===n.HALF_FLOAT&&(q=n.RG16F),B===n.UNSIGNED_BYTE&&(q=n.RG8)),v===n.RG_INTEGER&&(B===n.UNSIGNED_BYTE&&(q=n.RG8UI),B===n.UNSIGNED_SHORT&&(q=n.RG16UI),B===n.UNSIGNED_INT&&(q=n.RG32UI),B===n.BYTE&&(q=n.RG8I),B===n.SHORT&&(q=n.RG16I),B===n.INT&&(q=n.RG32I)),v===n.RGB_INTEGER&&(B===n.UNSIGNED_BYTE&&(q=n.RGB8UI),B===n.UNSIGNED_SHORT&&(q=n.RGB16UI),B===n.UNSIGNED_INT&&(q=n.RGB32UI),B===n.BYTE&&(q=n.RGB8I),B===n.SHORT&&(q=n.RGB16I),B===n.INT&&(q=n.RGB32I)),v===n.RGBA_INTEGER&&(B===n.UNSIGNED_BYTE&&(q=n.RGBA8UI),B===n.UNSIGNED_SHORT&&(q=n.RGBA16UI),B===n.UNSIGNED_INT&&(q=n.RGBA32UI),B===n.BYTE&&(q=n.RGBA8I),B===n.SHORT&&(q=n.RGBA16I),B===n.INT&&(q=n.RGBA32I)),v===n.RGB&&B===n.UNSIGNED_INT_5_9_9_9_REV&&(q=n.RGB9_E5),v===n.RGBA){let Tt=J?xo:ne.getTransfer(Y);B===n.FLOAT&&(q=n.RGBA32F),B===n.HALF_FLOAT&&(q=n.RGBA16F),B===n.UNSIGNED_BYTE&&(q=Tt===de?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT_4_4_4_4&&(q=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(q=n.RGB5_A1)}return(q===n.R16F||q===n.R32F||q===n.RG16F||q===n.RG32F||q===n.RGBA16F||q===n.RGBA32F)&&t.get("EXT_color_buffer_float"),q}function y(E,v){let B;return E?v===null||v===Pi||v===ds?B=n.DEPTH24_STENCIL8:v===qn?B=n.DEPTH32F_STENCIL8:v===$s&&(B=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Pi||v===ds?B=n.DEPTH_COMPONENT24:v===qn?B=n.DEPTH_COMPONENT32F:v===$s&&(B=n.DEPTH_COMPONENT16),B}function I(E,v){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==Sn&&E.minFilter!==In?Math.log2(Math.max(v.width,v.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?v.mipmaps.length:1}function T(E){let v=E.target;v.removeEventListener("dispose",T),C(v),v.isVideoTexture&&h.delete(v)}function A(E){let v=E.target;v.removeEventListener("dispose",A),x(v)}function C(E){let v=i.get(E);if(v.__webglInit===void 0)return;let B=E.source,Y=f.get(B);if(Y){let J=Y[v.__cacheKey];J.usedTimes--,J.usedTimes===0&&M(E),Object.keys(Y).length===0&&f.delete(B)}i.remove(E)}function M(E){let v=i.get(E);n.deleteTexture(v.__webglTexture);let B=E.source,Y=f.get(B);delete Y[v.__cacheKey],o.memory.textures--}function x(E){let v=i.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),i.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(v.__webglFramebuffer[Y]))for(let J=0;J<v.__webglFramebuffer[Y].length;J++)n.deleteFramebuffer(v.__webglFramebuffer[Y][J]);else n.deleteFramebuffer(v.__webglFramebuffer[Y]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[Y])}else{if(Array.isArray(v.__webglFramebuffer))for(let Y=0;Y<v.__webglFramebuffer.length;Y++)n.deleteFramebuffer(v.__webglFramebuffer[Y]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Y=0;Y<v.__webglColorRenderbuffer.length;Y++)v.__webglColorRenderbuffer[Y]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[Y]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let B=E.textures;for(let Y=0,J=B.length;Y<J;Y++){let q=i.get(B[Y]);q.__webglTexture&&(n.deleteTexture(q.__webglTexture),o.memory.textures--),i.remove(B[Y])}i.remove(E)}let R=0;function F(){R=0}function O(){let E=R;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),R+=1,E}function H(E){let v=[];return v.push(E.wrapS),v.push(E.wrapT),v.push(E.wrapR||0),v.push(E.magFilter),v.push(E.minFilter),v.push(E.anisotropy),v.push(E.internalFormat),v.push(E.format),v.push(E.type),v.push(E.generateMipmaps),v.push(E.premultiplyAlpha),v.push(E.flipY),v.push(E.unpackAlignment),v.push(E.colorSpace),v.join()}function Z(E,v){let B=i.get(E);if(E.isVideoTexture&&Pt(E),E.isRenderTargetTexture===!1&&E.version>0&&B.__version!==E.version){let Y=E.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{V(B,E,v);return}}e.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+v)}function X(E,v){let B=i.get(E);if(E.version>0&&B.__version!==E.version){V(B,E,v);return}e.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+v)}function K(E,v){let B=i.get(E);if(E.version>0&&B.__version!==E.version){V(B,E,v);return}e.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+v)}function G(E,v){let B=i.get(E);if(E.version>0&&B.__version!==E.version){et(B,E,v);return}e.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+v)}let nt={[Pa]:n.REPEAT,[Ri]:n.CLAMP_TO_EDGE,[Ia]:n.MIRRORED_REPEAT},dt={[Sn]:n.NEAREST,[Rd]:n.NEAREST_MIPMAP_NEAREST,[pr]:n.NEAREST_MIPMAP_LINEAR,[In]:n.LINEAR,[ko]:n.LINEAR_MIPMAP_NEAREST,[Ci]:n.LINEAR_MIPMAP_LINEAR},St={[Ld]:n.NEVER,[Bd]:n.ALWAYS,[Dd]:n.LESS,[jh]:n.LEQUAL,[Ud]:n.EQUAL,[Fd]:n.GEQUAL,[Nd]:n.GREATER,[Od]:n.NOTEQUAL};function kt(E,v){if(v.type===qn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===In||v.magFilter===ko||v.magFilter===pr||v.magFilter===Ci||v.minFilter===In||v.minFilter===ko||v.minFilter===pr||v.minFilter===Ci)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(E,n.TEXTURE_WRAP_S,nt[v.wrapS]),n.texParameteri(E,n.TEXTURE_WRAP_T,nt[v.wrapT]),(E===n.TEXTURE_3D||E===n.TEXTURE_2D_ARRAY)&&n.texParameteri(E,n.TEXTURE_WRAP_R,nt[v.wrapR]),n.texParameteri(E,n.TEXTURE_MAG_FILTER,dt[v.magFilter]),n.texParameteri(E,n.TEXTURE_MIN_FILTER,dt[v.minFilter]),v.compareFunction&&(n.texParameteri(E,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(E,n.TEXTURE_COMPARE_FUNC,St[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Sn||v.minFilter!==pr&&v.minFilter!==Ci||v.type===qn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");n.texParameterf(E,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function re(E,v){let B=!1;E.__webglInit===void 0&&(E.__webglInit=!0,v.addEventListener("dispose",T));let Y=v.source,J=f.get(Y);J===void 0&&(J={},f.set(Y,J));let q=H(v);if(q!==E.__cacheKey){J[q]===void 0&&(J[q]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,B=!0),J[q].usedTimes++;let Tt=J[E.__cacheKey];Tt!==void 0&&(J[E.__cacheKey].usedTimes--,Tt.usedTimes===0&&M(v)),E.__cacheKey=q,E.__webglTexture=J[q].texture}return B}function V(E,v,B){let Y=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(Y=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(Y=n.TEXTURE_3D);let J=re(E,v),q=v.source;e.bindTexture(Y,E.__webglTexture,n.TEXTURE0+B);let Tt=i.get(q);if(q.version!==Tt.__version||J===!0){e.activeTexture(n.TEXTURE0+B);let lt=ne.getPrimaries(ne.workingColorSpace),pt=v.colorSpace===ai?null:ne.getPrimaries(v.colorSpace),ee=v.colorSpace===ai||lt===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let j=_(v.image,!1,s.maxTextureSize);j=_e(v,j);let gt=r.convert(v.format,v.colorSpace),It=r.convert(v.type),Ft=b(v.internalFormat,gt,It,v.colorSpace,v.isVideoTexture);kt(Y,v);let _t,Qt=v.mipmaps,Xt=v.isVideoTexture!==!0,me=Tt.__version===void 0||J===!0,L=q.dataReady,rt=I(v,j);if(v.isDepthTexture)Ft=y(v.format===fs,v.type),me&&(Xt?e.texStorage2D(n.TEXTURE_2D,1,Ft,j.width,j.height):e.texImage2D(n.TEXTURE_2D,0,Ft,j.width,j.height,0,gt,It,null));else if(v.isDataTexture)if(Qt.length>0){Xt&&me&&e.texStorage2D(n.TEXTURE_2D,rt,Ft,Qt[0].width,Qt[0].height);for(let W=0,$=Qt.length;W<$;W++)_t=Qt[W],Xt?L&&e.texSubImage2D(n.TEXTURE_2D,W,0,0,_t.width,_t.height,gt,It,_t.data):e.texImage2D(n.TEXTURE_2D,W,Ft,_t.width,_t.height,0,gt,It,_t.data);v.generateMipmaps=!1}else Xt?(me&&e.texStorage2D(n.TEXTURE_2D,rt,Ft,j.width,j.height),L&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,j.width,j.height,gt,It,j.data)):e.texImage2D(n.TEXTURE_2D,0,Ft,j.width,j.height,0,gt,It,j.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Xt&&me&&e.texStorage3D(n.TEXTURE_2D_ARRAY,rt,Ft,Qt[0].width,Qt[0].height,j.depth);for(let W=0,$=Qt.length;W<$;W++)if(_t=Qt[W],v.format!==bn)if(gt!==null)if(Xt){if(L)if(v.layerUpdates.size>0){let ft=Ch(_t.width,_t.height,v.format,v.type);for(let ct of v.layerUpdates){let Ht=_t.data.subarray(ct*ft/_t.data.BYTES_PER_ELEMENT,(ct+1)*ft/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,ct,_t.width,_t.height,1,gt,Ht)}v.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,0,_t.width,_t.height,j.depth,gt,_t.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,W,Ft,_t.width,_t.height,j.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?L&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,0,_t.width,_t.height,j.depth,gt,It,_t.data):e.texImage3D(n.TEXTURE_2D_ARRAY,W,Ft,_t.width,_t.height,j.depth,0,gt,It,_t.data)}else{Xt&&me&&e.texStorage2D(n.TEXTURE_2D,rt,Ft,Qt[0].width,Qt[0].height);for(let W=0,$=Qt.length;W<$;W++)_t=Qt[W],v.format!==bn?gt!==null?Xt?L&&e.compressedTexSubImage2D(n.TEXTURE_2D,W,0,0,_t.width,_t.height,gt,_t.data):e.compressedTexImage2D(n.TEXTURE_2D,W,Ft,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?L&&e.texSubImage2D(n.TEXTURE_2D,W,0,0,_t.width,_t.height,gt,It,_t.data):e.texImage2D(n.TEXTURE_2D,W,Ft,_t.width,_t.height,0,gt,It,_t.data)}else if(v.isDataArrayTexture)if(Xt){if(me&&e.texStorage3D(n.TEXTURE_2D_ARRAY,rt,Ft,j.width,j.height,j.depth),L)if(v.layerUpdates.size>0){let W=Ch(j.width,j.height,v.format,v.type);for(let $ of v.layerUpdates){let ft=j.data.subarray($*W/j.data.BYTES_PER_ELEMENT,($+1)*W/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,$,j.width,j.height,1,gt,It,ft)}v.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,gt,It,j.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ft,j.width,j.height,j.depth,0,gt,It,j.data);else if(v.isData3DTexture)Xt?(me&&e.texStorage3D(n.TEXTURE_3D,rt,Ft,j.width,j.height,j.depth),L&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,gt,It,j.data)):e.texImage3D(n.TEXTURE_3D,0,Ft,j.width,j.height,j.depth,0,gt,It,j.data);else if(v.isFramebufferTexture){if(me)if(Xt)e.texStorage2D(n.TEXTURE_2D,rt,Ft,j.width,j.height);else{let W=j.width,$=j.height;for(let ft=0;ft<rt;ft++)e.texImage2D(n.TEXTURE_2D,ft,Ft,W,$,0,gt,It,null),W>>=1,$>>=1}}else if(Qt.length>0){if(Xt&&me){let W=Ct(Qt[0]);e.texStorage2D(n.TEXTURE_2D,rt,Ft,W.width,W.height)}for(let W=0,$=Qt.length;W<$;W++)_t=Qt[W],Xt?L&&e.texSubImage2D(n.TEXTURE_2D,W,0,0,gt,It,_t):e.texImage2D(n.TEXTURE_2D,W,Ft,gt,It,_t);v.generateMipmaps=!1}else if(Xt){if(me){let W=Ct(j);e.texStorage2D(n.TEXTURE_2D,rt,Ft,W.width,W.height)}L&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,gt,It,j)}else e.texImage2D(n.TEXTURE_2D,0,Ft,gt,It,j);m(v)&&u(Y),Tt.__version=q.version,v.onUpdate&&v.onUpdate(v)}E.__version=v.version}function et(E,v,B){if(v.image.length!==6)return;let Y=re(E,v),J=v.source;e.bindTexture(n.TEXTURE_CUBE_MAP,E.__webglTexture,n.TEXTURE0+B);let q=i.get(J);if(J.version!==q.__version||Y===!0){e.activeTexture(n.TEXTURE0+B);let Tt=ne.getPrimaries(ne.workingColorSpace),lt=v.colorSpace===ai?null:ne.getPrimaries(v.colorSpace),pt=v.colorSpace===ai||Tt===lt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);let ee=v.isCompressedTexture||v.image[0].isCompressedTexture,j=v.image[0]&&v.image[0].isDataTexture,gt=[];for(let $=0;$<6;$++)!ee&&!j?gt[$]=_(v.image[$],!0,s.maxCubemapSize):gt[$]=j?v.image[$].image:v.image[$],gt[$]=_e(v,gt[$]);let It=gt[0],Ft=r.convert(v.format,v.colorSpace),_t=r.convert(v.type),Qt=b(v.internalFormat,Ft,_t,v.colorSpace),Xt=v.isVideoTexture!==!0,me=q.__version===void 0||Y===!0,L=J.dataReady,rt=I(v,It);kt(n.TEXTURE_CUBE_MAP,v);let W;if(ee){Xt&&me&&e.texStorage2D(n.TEXTURE_CUBE_MAP,rt,Qt,It.width,It.height);for(let $=0;$<6;$++){W=gt[$].mipmaps;for(let ft=0;ft<W.length;ft++){let ct=W[ft];v.format!==bn?Ft!==null?Xt?L&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft,0,0,ct.width,ct.height,Ft,ct.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft,Qt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?L&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft,0,0,ct.width,ct.height,Ft,_t,ct.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft,Qt,ct.width,ct.height,0,Ft,_t,ct.data)}}}else{if(W=v.mipmaps,Xt&&me){W.length>0&&rt++;let $=Ct(gt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,rt,Qt,$.width,$.height)}for(let $=0;$<6;$++)if(j){Xt?L&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,gt[$].width,gt[$].height,Ft,_t,gt[$].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,Qt,gt[$].width,gt[$].height,0,Ft,_t,gt[$].data);for(let ft=0;ft<W.length;ft++){let Ht=W[ft].image[$].image;Xt?L&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft+1,0,0,Ht.width,Ht.height,Ft,_t,Ht.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft+1,Qt,Ht.width,Ht.height,0,Ft,_t,Ht.data)}}else{Xt?L&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,Ft,_t,gt[$]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,Qt,Ft,_t,gt[$]);for(let ft=0;ft<W.length;ft++){let ct=W[ft];Xt?L&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft+1,0,0,Ft,_t,ct.image[$]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+$,ft+1,Qt,Ft,_t,ct.image[$])}}}m(v)&&u(n.TEXTURE_CUBE_MAP),q.__version=J.version,v.onUpdate&&v.onUpdate(v)}E.__version=v.version}function wt(E,v,B,Y,J,q){let Tt=r.convert(B.format,B.colorSpace),lt=r.convert(B.type),pt=b(B.internalFormat,Tt,lt,B.colorSpace),ee=i.get(v),j=i.get(B);if(j.__renderTarget=v,!ee.__hasExternalTextures){let gt=Math.max(1,v.width>>q),It=Math.max(1,v.height>>q);J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY?e.texImage3D(J,q,pt,gt,It,v.depth,0,Tt,lt,null):e.texImage2D(J,q,pt,gt,It,0,Tt,lt,null)}e.bindFramebuffer(n.FRAMEBUFFER,E),jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Y,J,j.__webglTexture,0,Kt(v)):(J===n.TEXTURE_2D||J>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Y,J,j.__webglTexture,q),e.bindFramebuffer(n.FRAMEBUFFER,null)}function at(E,v,B){if(n.bindRenderbuffer(n.RENDERBUFFER,E),v.depthBuffer){let Y=v.depthTexture,J=Y&&Y.isDepthTexture?Y.type:null,q=y(v.stencilBuffer,J),Tt=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=Kt(v);jt(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,lt,q,v.width,v.height):B?n.renderbufferStorageMultisample(n.RENDERBUFFER,lt,q,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,q,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Tt,n.RENDERBUFFER,E)}else{let Y=v.textures;for(let J=0;J<Y.length;J++){let q=Y[J],Tt=r.convert(q.format,q.colorSpace),lt=r.convert(q.type),pt=b(q.internalFormat,Tt,lt,q.colorSpace),ee=Kt(v);B&&jt(v)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ee,pt,v.width,v.height):jt(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ee,pt,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,pt,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Dt(E,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,E),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=i.get(v.depthTexture);Y.__renderTarget=v,(!Y.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),Z(v.depthTexture,0);let J=Y.__webglTexture,q=Kt(v);if(v.depthTexture.format===os)jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,J,0,q):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,J,0);else if(v.depthTexture.format===fs)jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,J,0,q):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,J,0);else throw new Error("Unknown depthTexture format")}function zt(E){let v=i.get(E),B=E.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==E.depthTexture){let Y=E.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),Y){let J=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,Y.removeEventListener("dispose",J)};Y.addEventListener("dispose",J),v.__depthDisposeCallback=J}v.__boundDepthTexture=Y}if(E.depthTexture&&!v.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Dt(v.__webglFramebuffer,E)}else if(B){v.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[Y]),v.__webglDepthbuffer[Y]===void 0)v.__webglDepthbuffer[Y]=n.createRenderbuffer(),at(v.__webglDepthbuffer[Y],E,!1);else{let J=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,q=v.__webglDepthbuffer[Y];n.bindRenderbuffer(n.RENDERBUFFER,q),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,q)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),at(v.__webglDepthbuffer,E,!1);else{let Y=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,J=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,J),n.framebufferRenderbuffer(n.FRAMEBUFFER,Y,n.RENDERBUFFER,J)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Zt(E,v,B){let Y=i.get(E);v!==void 0&&wt(Y.__webglFramebuffer,E,E.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&zt(E)}function be(E){let v=E.texture,B=i.get(E),Y=i.get(v);E.addEventListener("dispose",A);let J=E.textures,q=E.isWebGLCubeRenderTarget===!0,Tt=J.length>1;if(Tt||(Y.__webglTexture===void 0&&(Y.__webglTexture=n.createTexture()),Y.__version=v.version,o.memory.textures++),q){B.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(v.mipmaps&&v.mipmaps.length>0){B.__webglFramebuffer[lt]=[];for(let pt=0;pt<v.mipmaps.length;pt++)B.__webglFramebuffer[lt][pt]=n.createFramebuffer()}else B.__webglFramebuffer[lt]=n.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){B.__webglFramebuffer=[];for(let lt=0;lt<v.mipmaps.length;lt++)B.__webglFramebuffer[lt]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(Tt)for(let lt=0,pt=J.length;lt<pt;lt++){let ee=i.get(J[lt]);ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture(),o.memory.textures++)}if(E.samples>0&&jt(E)===!1){B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let lt=0;lt<J.length;lt++){let pt=J[lt];B.__webglColorRenderbuffer[lt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[lt]);let ee=r.convert(pt.format,pt.colorSpace),j=r.convert(pt.type),gt=b(pt.internalFormat,ee,j,pt.colorSpace,E.isXRRenderTarget===!0),It=Kt(E);n.renderbufferStorageMultisample(n.RENDERBUFFER,It,gt,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,B.__webglColorRenderbuffer[lt])}n.bindRenderbuffer(n.RENDERBUFFER,null),E.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),at(B.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(q){e.bindTexture(n.TEXTURE_CUBE_MAP,Y.__webglTexture),kt(n.TEXTURE_CUBE_MAP,v);for(let lt=0;lt<6;lt++)if(v.mipmaps&&v.mipmaps.length>0)for(let pt=0;pt<v.mipmaps.length;pt++)wt(B.__webglFramebuffer[lt][pt],E,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,pt);else wt(B.__webglFramebuffer[lt],E,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);m(v)&&u(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Tt){for(let lt=0,pt=J.length;lt<pt;lt++){let ee=J[lt],j=i.get(ee);e.bindTexture(n.TEXTURE_2D,j.__webglTexture),kt(n.TEXTURE_2D,ee),wt(B.__webglFramebuffer,E,ee,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,0),m(ee)&&u(n.TEXTURE_2D)}e.unbindTexture()}else{let lt=n.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(lt=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(lt,Y.__webglTexture),kt(lt,v),v.mipmaps&&v.mipmaps.length>0)for(let pt=0;pt<v.mipmaps.length;pt++)wt(B.__webglFramebuffer[pt],E,v,n.COLOR_ATTACHMENT0,lt,pt);else wt(B.__webglFramebuffer,E,v,n.COLOR_ATTACHMENT0,lt,0);m(v)&&u(lt),e.unbindTexture()}E.depthBuffer&&zt(E)}function te(E){let v=E.textures;for(let B=0,Y=v.length;B<Y;B++){let J=v[B];if(m(J)){let q=w(E),Tt=i.get(J).__webglTexture;e.bindTexture(q,Tt),u(q),e.unbindTexture()}}}let Te=[],N=[];function ln(E){if(E.samples>0){if(jt(E)===!1){let v=E.textures,B=E.width,Y=E.height,J=n.COLOR_BUFFER_BIT,q=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Tt=i.get(E),lt=v.length>1;if(lt)for(let pt=0;pt<v.length;pt++)e.bindFramebuffer(n.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Tt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let pt=0;pt<v.length;pt++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(J|=n.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(J|=n.STENCIL_BUFFER_BIT)),lt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Tt.__webglColorRenderbuffer[pt]);let ee=i.get(v[pt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ee,0)}n.blitFramebuffer(0,0,B,Y,0,0,B,Y,J,n.NEAREST),l===!0&&(Te.length=0,N.length=0,Te.push(n.COLOR_ATTACHMENT0+pt),E.depthBuffer&&E.resolveDepthBuffer===!1&&(Te.push(q),N.push(q),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,N)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Te))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),lt)for(let pt=0;pt<v.length;pt++){e.bindFramebuffer(n.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,Tt.__webglColorRenderbuffer[pt]);let ee=i.get(v[pt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Tt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.TEXTURE_2D,ee,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){let v=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function Kt(E){return Math.min(s.maxSamples,E.samples)}function jt(E){let v=i.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Pt(E){let v=o.render.frame;h.get(E)!==v&&(h.set(E,v),E.update())}function _e(E,v){let B=E.colorSpace,Y=E.format,J=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||B!==vs&&B!==ai&&(ne.getTransfer(B)===de?(Y!==bn||J!==Zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),v}function Ct(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=F,this.setTexture2D=Z,this.setTexture2DArray=X,this.setTexture3D=K,this.setTextureCube=G,this.rebindTextures=Zt,this.setupRenderTarget=be,this.updateRenderTargetMipmap=te,this.updateMultisampleRenderTarget=ln,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=wt,this.useMultisampledRTT=jt}function qg(n,t){function e(i,s=ai){let r,o=ne.getTransfer(s);if(i===Zn)return n.UNSIGNED_BYTE;if(i===Wl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Xl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Gh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Vh)return n.BYTE;if(i===Hh)return n.SHORT;if(i===$s)return n.UNSIGNED_SHORT;if(i===Gl)return n.INT;if(i===Pi)return n.UNSIGNED_INT;if(i===qn)return n.FLOAT;if(i===er)return n.HALF_FLOAT;if(i===Wh)return n.ALPHA;if(i===Xh)return n.RGB;if(i===bn)return n.RGBA;if(i===qh)return n.LUMINANCE;if(i===Yh)return n.LUMINANCE_ALPHA;if(i===os)return n.DEPTH_COMPONENT;if(i===fs)return n.DEPTH_STENCIL;if(i===$h)return n.RED;if(i===ql)return n.RED_INTEGER;if(i===Zh)return n.RG;if(i===Yl)return n.RG_INTEGER;if(i===$l)return n.RGBA_INTEGER;if(i===kr||i===zr||i===Vr||i===Hr)if(o===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===kr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===kr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===zr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Vr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===La||i===Da||i===Ua||i===Na)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===La)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Da)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ua)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Na)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Oa||i===Fa||i===Ba)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Oa||i===Fa)return o===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ba)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===ka||i===za||i===Va||i===Ha||i===Ga||i===Wa||i===Xa||i===qa||i===Ya||i===$a||i===Za||i===Ja||i===Ka||i===ja)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ka)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===za)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Va)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ha)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ga)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Wa)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Xa)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===qa)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ya)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===$a)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Za)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ja)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ka)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ja)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Gr||i===Qa||i===tl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Gr)return o===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Qa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Jh||i===el||i===nl||i===il)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Gr)return r.COMPRESSED_RED_RGTC1_EXT;if(i===el)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===nl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===il)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ds?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var xl=class extends We{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Re=class extends Je{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yg={type:"move"},Xs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Re,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Re,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Re,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let _ of t.hand.values()){let m=e.getJointPose(_,i),u=this._getHandJoint(c,_);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&f>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Yg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Re;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},$g=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,yl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let s=new an,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Dn({vertexShader:$g,fragmentShader:Zg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ot(new jn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vl=class extends Jn{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,f=null,p=null,g=null,_=new yl,m=e.getContextAttributes(),u=null,w=null,b=[],y=[],I=new mt,T=null,A=new We;A.viewport=new fe;let C=new We;C.viewport=new fe;let M=[A,C],x=new xl,R=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let et=b[V];return et===void 0&&(et=new Xs,b[V]=et),et.getTargetRaySpace()},this.getControllerGrip=function(V){let et=b[V];return et===void 0&&(et=new Xs,b[V]=et),et.getGripSpace()},this.getHand=function(V){let et=b[V];return et===void 0&&(et=new Xs,b[V]=et),et.getHandSpace()};function O(V){let et=y.indexOf(V.inputSource);if(et===-1)return;let wt=b[et];wt!==void 0&&(wt.update(V.inputSource,V.frame,c||o),wt.dispatchEvent({type:V.type,data:V.inputSource}))}function H(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",Z);for(let V=0;V<b.length;V++){let et=y[V];et!==null&&(y[V]=null,b[V].disconnect(et))}R=null,F=null,_.reset(),t.setRenderTarget(u),p=null,f=null,d=null,s=null,w=null,re.stop(),i.isPresenting=!1,t.setPixelRatio(T),t.setSize(I.width,I.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){r=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){a=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(V){c=V},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(V){if(s=V,s!==null){if(u=t.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",H),s.addEventListener("inputsourceschange",Z),m.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(I),s.renderState.layers===void 0){let et={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,et),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Kn(p.framebufferWidth,p.framebufferHeight,{format:bn,type:Zn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let et=null,wt=null,at=null;m.depth&&(at=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,et=m.stencil?fs:os,wt=m.stencil?ds:Pi);let Dt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(Dt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),w=new Kn(f.textureWidth,f.textureHeight,{format:bn,type:Zn,depthTexture:new to(f.textureWidth,f.textureHeight,wt,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),re.setContext(s),re.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Z(V){for(let et=0;et<V.removed.length;et++){let wt=V.removed[et],at=y.indexOf(wt);at>=0&&(y[at]=null,b[at].disconnect(wt))}for(let et=0;et<V.added.length;et++){let wt=V.added[et],at=y.indexOf(wt);if(at===-1){for(let zt=0;zt<b.length;zt++)if(zt>=y.length){y.push(wt),at=zt;break}else if(y[zt]===null){y[zt]=wt,at=zt;break}if(at===-1)break}let Dt=b[at];Dt&&Dt.connect(wt)}}let X=new P,K=new P;function G(V,et,wt){X.setFromMatrixPosition(et.matrixWorld),K.setFromMatrixPosition(wt.matrixWorld);let at=X.distanceTo(K),Dt=et.projectionMatrix.elements,zt=wt.projectionMatrix.elements,Zt=Dt[14]/(Dt[10]-1),be=Dt[14]/(Dt[10]+1),te=(Dt[9]+1)/Dt[5],Te=(Dt[9]-1)/Dt[5],N=(Dt[8]-1)/Dt[0],ln=(zt[8]+1)/zt[0],Kt=Zt*N,jt=Zt*ln,Pt=at/(-N+ln),_e=Pt*-N;if(et.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(_e),V.translateZ(Pt),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert(),Dt[10]===-1)V.projectionMatrix.copy(et.projectionMatrix),V.projectionMatrixInverse.copy(et.projectionMatrixInverse);else{let Ct=Zt+Pt,E=be+Pt,v=Kt-_e,B=jt+(at-_e),Y=te*be/E*Ct,J=Te*be/E*Ct;V.projectionMatrix.makePerspective(v,B,Y,J,Ct,E),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}}function nt(V,et){et===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(et.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(s===null)return;let et=V.near,wt=V.far;_.texture!==null&&(_.depthNear>0&&(et=_.depthNear),_.depthFar>0&&(wt=_.depthFar)),x.near=C.near=A.near=et,x.far=C.far=A.far=wt,(R!==x.near||F!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),R=x.near,F=x.far),A.layers.mask=V.layers.mask|2,C.layers.mask=V.layers.mask|4,x.layers.mask=A.layers.mask|C.layers.mask;let at=V.parent,Dt=x.cameras;nt(x,at);for(let zt=0;zt<Dt.length;zt++)nt(Dt[zt],at);Dt.length===2?G(x,A,C):x.projectionMatrix.copy(A.projectionMatrix),dt(V,x,at)};function dt(V,et,wt){wt===null?V.matrix.copy(et.matrixWorld):(V.matrix.copy(wt.matrixWorld),V.matrix.invert(),V.matrix.multiply(et.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(et.projectionMatrix),V.projectionMatrixInverse.copy(et.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=Zs*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(V){l=V,f!==null&&(f.fixedFoveation=V),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=V)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(x)};let St=null;function kt(V,et){if(h=et.getViewerPose(c||o),g=et,h!==null){let wt=h.views;p!==null&&(t.setRenderTargetFramebuffer(w,p.framebuffer),t.setRenderTarget(w));let at=!1;wt.length!==x.cameras.length&&(x.cameras.length=0,at=!0);for(let zt=0;zt<wt.length;zt++){let Zt=wt[zt],be=null;if(p!==null)be=p.getViewport(Zt);else{let Te=d.getViewSubImage(f,Zt);be=Te.viewport,zt===0&&(t.setRenderTargetTextures(w,Te.colorTexture,f.ignoreDepthValues?void 0:Te.depthStencilTexture),t.setRenderTarget(w))}let te=M[zt];te===void 0&&(te=new We,te.layers.enable(zt),te.viewport=new fe,M[zt]=te),te.matrix.fromArray(Zt.transform.matrix),te.matrix.decompose(te.position,te.quaternion,te.scale),te.projectionMatrix.fromArray(Zt.projectionMatrix),te.projectionMatrixInverse.copy(te.projectionMatrix).invert(),te.viewport.set(be.x,be.y,be.width,be.height),zt===0&&(x.matrix.copy(te.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),at===!0&&x.cameras.push(te)}let Dt=s.enabledFeatures;if(Dt&&Dt.includes("depth-sensing")){let zt=d.getDepthInformation(wt[0]);zt&&zt.isValid&&zt.texture&&_.init(t,zt,s.renderState)}}for(let wt=0;wt<b.length;wt++){let at=y[wt],Dt=b[wt];at!==null&&Dt!==void 0&&Dt.update(at,et,c||o)}St&&St(V,et),et.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:et}),g=null}let re=new iu;re.setAnimationLoop(kt),this.setAnimationLoop=function(V){St=V},this.dispose=function(){}}},Si=new Ln,Jg=new ve;function Kg(n,t){function e(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function i(m,u){u.color.getRGB(m.fogColor.value,nu(n)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,w,b,y){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),d(m,u)):u.isMeshPhongMaterial?(r(m,u),h(m,u)):u.isMeshStandardMaterial?(r(m,u),f(m,u),u.isMeshPhysicalMaterial&&p(m,u,y)):u.isMeshMatcapMaterial?(r(m,u),g(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),_(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(o(m,u),u.isLineDashedMaterial&&a(m,u)):u.isPointsMaterial?l(m,u,w,b):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,e(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Xe&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,e(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Xe&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,e(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,e(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);let w=t.get(u),b=w.envMap,y=w.envMapRotation;b&&(m.envMap.value=b,Si.copy(y),Si.x*=-1,Si.y*=-1,Si.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Si.y*=-1,Si.z*=-1),m.envMapRotation.value.setFromMatrix4(Jg.makeRotationFromEuler(Si)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,m.aoMapTransform))}function o(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform))}function a(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,w,b){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*w,m.scale.value=b*.5,u.map&&(m.map.value=u.map,e(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function f(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,w){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Xe&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,u){u.matcap&&(m.matcap.value=u.matcap)}function _(m,u){let w=t.get(u).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function jg(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(w,b){let y=b.program;i.uniformBlockBinding(w,y)}function c(w,b){let y=s[w.id];y===void 0&&(g(w),y=h(w),s[w.id]=y,w.addEventListener("dispose",m));let I=b.program;i.updateUBOMapping(w,I);let T=t.render.frame;r[w.id]!==T&&(f(w),r[w.id]=T)}function h(w){let b=d();w.__bindingPointIndex=b;let y=n.createBuffer(),I=w.__size,T=w.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,I,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,y),y}function d(){for(let w=0;w<a;w++)if(o.indexOf(w)===-1)return o.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(w){let b=s[w.id],y=w.uniforms,I=w.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let T=0,A=y.length;T<A;T++){let C=Array.isArray(y[T])?y[T]:[y[T]];for(let M=0,x=C.length;M<x;M++){let R=C[M];if(p(R,T,M,I)===!0){let F=R.__offset,O=Array.isArray(R.value)?R.value:[R.value],H=0;for(let Z=0;Z<O.length;Z++){let X=O[Z],K=_(X);typeof X=="number"||typeof X=="boolean"?(R.__data[0]=X,n.bufferSubData(n.UNIFORM_BUFFER,F+H,R.__data)):X.isMatrix3?(R.__data[0]=X.elements[0],R.__data[1]=X.elements[1],R.__data[2]=X.elements[2],R.__data[3]=0,R.__data[4]=X.elements[3],R.__data[5]=X.elements[4],R.__data[6]=X.elements[5],R.__data[7]=0,R.__data[8]=X.elements[6],R.__data[9]=X.elements[7],R.__data[10]=X.elements[8],R.__data[11]=0):(X.toArray(R.__data,H),H+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,F,R.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(w,b,y,I){let T=w.value,A=b+"_"+y;if(I[A]===void 0)return typeof T=="number"||typeof T=="boolean"?I[A]=T:I[A]=T.clone(),!0;{let C=I[A];if(typeof T=="number"||typeof T=="boolean"){if(C!==T)return I[A]=T,!0}else if(C.equals(T)===!1)return C.copy(T),!0}return!1}function g(w){let b=w.uniforms,y=0,I=16;for(let A=0,C=b.length;A<C;A++){let M=Array.isArray(b[A])?b[A]:[b[A]];for(let x=0,R=M.length;x<R;x++){let F=M[x],O=Array.isArray(F.value)?F.value:[F.value];for(let H=0,Z=O.length;H<Z;H++){let X=O[H],K=_(X),G=y%I,nt=G%K.boundary,dt=G+nt;y+=nt,dt!==0&&I-dt<K.storage&&(y+=I-dt),F.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=y,y+=K.storage}}}let T=y%I;return T>0&&(y+=I-T),w.__size=y,w.__cache={},this}function _(w){let b={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(b.boundary=4,b.storage=4):w.isVector2?(b.boundary=8,b.storage=8):w.isVector3||w.isColor?(b.boundary=16,b.storage=12):w.isVector4?(b.boundary=16,b.storage=16):w.isMatrix3?(b.boundary=48,b.storage=48):w.isMatrix4?(b.boundary=64,b.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),b}function m(w){let b=w.target;b.removeEventListener("dispose",m);let y=o.indexOf(b.__bindingPointIndex);o.splice(y,1),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function u(){for(let w in s)n.deleteBuffer(s[w]);o=[],s={},r={}}return{bind:l,update:c,dispose:u}}var eo=class{constructor(t={}){let{canvas:e=ef(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),_=new Int32Array(4),m=null,u=null,w=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ge,this.toneMapping=ci,this.toneMappingExposure=1;let y=this,I=!1,T=0,A=0,C=null,M=-1,x=null,R=new fe,F=new fe,O=null,H=new Jt(0),Z=0,X=e.width,K=e.height,G=1,nt=null,dt=null,St=new fe(0,0,X,K),kt=new fe(0,0,X,K),re=!1,V=new Ks,et=!1,wt=!1,at=new ve,Dt=new ve,zt=new P,Zt=new fe,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},te=!1;function Te(){return C===null?G:1}let N=i;function ln(S,D){return e.getContext(S,D)}try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",$,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",ct,!1),N===null){let D="webgl2";if(N=ln(D,S),N===null)throw ln(D)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Kt,jt,Pt,_e,Ct,E,v,B,Y,J,q,Tt,lt,pt,ee,j,gt,It,Ft,_t,Qt,Xt,me,L;function rt(){Kt=new p0(N),Kt.init(),Xt=new qg(N,Kt),jt=new l0(N,Kt,t,Xt),Pt=new Gg(N,Kt),jt.reverseDepthBuffer&&f&&Pt.buffers.depth.setReversed(!0),_e=new _0(N),Ct=new Pg,E=new Xg(N,Kt,Pt,Ct,jt,Xt,_e),v=new h0(y),B=new f0(y),Y=new wf(N),me=new o0(N,Y),J=new m0(N,Y,_e,me),q=new y0(N,J,Y,_e),Ft=new x0(N,jt,E),j=new c0(Ct),Tt=new Cg(y,v,B,Kt,jt,me,j),lt=new Kg(y,Ct),pt=new Lg,ee=new Bg(Kt),It=new r0(y,v,B,Pt,q,p,l),gt=new Vg(y,q,jt),L=new jg(N,_e,jt,Pt),_t=new a0(N,Kt,_e),Qt=new g0(N,Kt,_e),_e.programs=Tt.programs,y.capabilities=jt,y.extensions=Kt,y.properties=Ct,y.renderLists=pt,y.shadowMap=gt,y.state=Pt,y.info=_e}rt();let W=new vl(y,N);this.xr=W,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let S=Kt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Kt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(S){S!==void 0&&(G=S,this.setSize(X,K,!1))},this.getSize=function(S){return S.set(X,K)},this.setSize=function(S,D,k=!0){if(W.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=S,K=D,e.width=Math.floor(S*G),e.height=Math.floor(D*G),k===!0&&(e.style.width=S+"px",e.style.height=D+"px"),this.setViewport(0,0,S,D)},this.getDrawingBufferSize=function(S){return S.set(X*G,K*G).floor()},this.setDrawingBufferSize=function(S,D,k){X=S,K=D,G=k,e.width=Math.floor(S*k),e.height=Math.floor(D*k),this.setViewport(0,0,S,D)},this.getCurrentViewport=function(S){return S.copy(R)},this.getViewport=function(S){return S.copy(St)},this.setViewport=function(S,D,k,z){S.isVector4?St.set(S.x,S.y,S.z,S.w):St.set(S,D,k,z),Pt.viewport(R.copy(St).multiplyScalar(G).round())},this.getScissor=function(S){return S.copy(kt)},this.setScissor=function(S,D,k,z){S.isVector4?kt.set(S.x,S.y,S.z,S.w):kt.set(S,D,k,z),Pt.scissor(F.copy(kt).multiplyScalar(G).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(S){Pt.setScissorTest(re=S)},this.setOpaqueSort=function(S){nt=S},this.setTransparentSort=function(S){dt=S},this.getClearColor=function(S){return S.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor.apply(It,arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha.apply(It,arguments)},this.clear=function(S=!0,D=!0,k=!0){let z=0;if(S){let U=!1;if(C!==null){let tt=C.texture.format;U=tt===$l||tt===Yl||tt===ql}if(U){let tt=C.texture.type,ht=tt===Zn||tt===Pi||tt===$s||tt===ds||tt===Wl||tt===Xl,vt=It.getClearColor(),Mt=It.getClearAlpha(),Bt=vt.r,Gt=vt.g,bt=vt.b;ht?(g[0]=Bt,g[1]=Gt,g[2]=bt,g[3]=Mt,N.clearBufferuiv(N.COLOR,0,g)):(_[0]=Bt,_[1]=Gt,_[2]=bt,_[3]=Mt,N.clearBufferiv(N.COLOR,0,_))}else z|=N.COLOR_BUFFER_BIT}D&&(z|=N.DEPTH_BUFFER_BIT),k&&(z|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",$,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),pt.dispose(),ee.dispose(),Ct.dispose(),v.dispose(),B.dispose(),q.dispose(),me.dispose(),L.dispose(),Tt.dispose(),W.dispose(),W.removeEventListener("sessionstart",cc),W.removeEventListener("sessionend",hc),mi.stop()};function $(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),I=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),I=!1;let S=_e.autoReset,D=gt.enabled,k=gt.autoUpdate,z=gt.needsUpdate,U=gt.type;rt(),_e.autoReset=S,gt.enabled=D,gt.autoUpdate=k,gt.needsUpdate=z,gt.type=U}function ct(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Ht(S){let D=S.target;D.removeEventListener("dispose",Ht),Se(D)}function Se(S){ke(S),Ct.remove(S)}function ke(S){let D=Ct.get(S).programs;D!==void 0&&(D.forEach(function(k){Tt.releaseProgram(k)}),S.isShaderMaterial&&Tt.releaseShaderCache(S))}this.renderBufferDirect=function(S,D,k,z,U,tt){D===null&&(D=be);let ht=U.isMesh&&U.matrixWorld.determinant()<0,vt=zu(S,D,k,z,U);Pt.setMaterial(z,ht);let Mt=k.index,Bt=1;if(z.wireframe===!0){if(Mt=J.getWireframeAttribute(k),Mt===void 0)return;Bt=2}let Gt=k.drawRange,bt=k.attributes.position,se=Gt.start*Bt,ge=(Gt.start+Gt.count)*Bt;tt!==null&&(se=Math.max(se,tt.start*Bt),ge=Math.min(ge,(tt.start+tt.count)*Bt)),Mt!==null?(se=Math.max(se,0),ge=Math.min(ge,Mt.count)):bt!=null&&(se=Math.max(se,0),ge=Math.min(ge,bt.count));let xe=ge-se;if(xe<0||xe===1/0)return;me.setup(U,z,vt,k,Mt);let Ke,le=_t;if(Mt!==null&&(Ke=Y.get(Mt),le=Qt,le.setIndex(Ke)),U.isMesh)z.wireframe===!0?(Pt.setLineWidth(z.wireframeLinewidth*Te()),le.setMode(N.LINES)):le.setMode(N.TRIANGLES);else if(U.isLine){let At=z.linewidth;At===void 0&&(At=1),Pt.setLineWidth(At*Te()),U.isLineSegments?le.setMode(N.LINES):U.isLineLoop?le.setMode(N.LINE_LOOP):le.setMode(N.LINE_STRIP)}else U.isPoints?le.setMode(N.POINTS):U.isSprite&&le.setMode(N.TRIANGLES);if(U.isBatchedMesh)if(U._multiDrawInstances!==null)le.renderMultiDrawInstances(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount,U._multiDrawInstances);else if(Kt.get("WEBGL_multi_draw"))le.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{let At=U._multiDrawStarts,On=U._multiDrawCounts,ce=U._multiDrawCount,xn=Mt?Y.get(Mt).bytesPerElement:1,zi=Ct.get(z).currentProgram.getUniforms();for(let en=0;en<ce;en++)zi.setValue(N,"_gl_DrawID",en),le.render(At[en]/xn,On[en])}else if(U.isInstancedMesh)le.renderInstances(se,xe,U.count);else if(k.isInstancedBufferGeometry){let At=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,On=Math.min(k.instanceCount,At);le.renderInstances(se,xe,On)}else le.render(se,xe)};function ue(S,D,k){S.transparent===!0&&S.side===Xn&&S.forceSinglePass===!1?(S.side=Xe,S.needsUpdate=!0,ar(S,D,k),S.side=hi,S.needsUpdate=!0,ar(S,D,k),S.side=Xn):ar(S,D,k)}this.compile=function(S,D,k=null){k===null&&(k=S),u=ee.get(k),u.init(D),b.push(u),k.traverseVisible(function(U){U.isLight&&U.layers.test(D.layers)&&(u.pushLight(U),U.castShadow&&u.pushShadow(U))}),S!==k&&S.traverseVisible(function(U){U.isLight&&U.layers.test(D.layers)&&(u.pushLight(U),U.castShadow&&u.pushShadow(U))}),u.setupLights();let z=new Set;return S.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;let tt=U.material;if(tt)if(Array.isArray(tt))for(let ht=0;ht<tt.length;ht++){let vt=tt[ht];ue(vt,k,U),z.add(vt)}else ue(tt,k,U),z.add(tt)}),b.pop(),u=null,z},this.compileAsync=function(S,D,k=null){let z=this.compile(S,D,k);return new Promise(U=>{function tt(){if(z.forEach(function(ht){Ct.get(ht).currentProgram.isReady()&&z.delete(ht)}),z.size===0){U(S);return}setTimeout(tt,10)}Kt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let _n=null;function Nn(S){_n&&_n(S)}function cc(){mi.stop()}function hc(){mi.start()}let mi=new iu;mi.setAnimationLoop(Nn),typeof self<"u"&&mi.setContext(self),this.setAnimationLoop=function(S){_n=S,W.setAnimationLoop(S),S===null?mi.stop():mi.start()},W.addEventListener("sessionstart",cc),W.addEventListener("sessionend",hc),this.render=function(S,D){if(D!==void 0&&D.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),W.enabled===!0&&W.isPresenting===!0&&(W.cameraAutoUpdate===!0&&W.updateCamera(D),D=W.getCamera()),S.isScene===!0&&S.onBeforeRender(y,S,D,C),u=ee.get(S,b.length),u.init(D),b.push(u),Dt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),V.setFromProjectionMatrix(Dt),wt=this.localClippingEnabled,et=j.init(this.clippingPlanes,wt),m=pt.get(S,w.length),m.init(),w.push(m),W.enabled===!0&&W.isPresenting===!0){let tt=y.xr.getDepthSensingMesh();tt!==null&&Lo(tt,D,-1/0,y.sortObjects)}Lo(S,D,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(nt,dt),te=W.enabled===!1||W.isPresenting===!1||W.hasDepthSensing()===!1,te&&It.addToRenderList(m,S),this.info.render.frame++,et===!0&&j.beginShadows();let k=u.state.shadowsArray;gt.render(k,S,D),et===!0&&j.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=m.opaque,U=m.transmissive;if(u.setupLights(),D.isArrayCamera){let tt=D.cameras;if(U.length>0)for(let ht=0,vt=tt.length;ht<vt;ht++){let Mt=tt[ht];dc(z,U,S,Mt)}te&&It.render(S);for(let ht=0,vt=tt.length;ht<vt;ht++){let Mt=tt[ht];uc(m,S,Mt,Mt.viewport)}}else U.length>0&&dc(z,U,S,D),te&&It.render(S),uc(m,S,D);C!==null&&(E.updateMultisampleRenderTarget(C),E.updateRenderTargetMipmap(C)),S.isScene===!0&&S.onAfterRender(y,S,D),me.resetDefaultState(),M=-1,x=null,b.pop(),b.length>0?(u=b[b.length-1],et===!0&&j.setGlobalState(y.clippingPlanes,u.state.camera)):u=null,w.pop(),w.length>0?m=w[w.length-1]:m=null};function Lo(S,D,k,z){if(S.visible===!1)return;if(S.layers.test(D.layers)){if(S.isGroup)k=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(D);else if(S.isLight)u.pushLight(S),S.castShadow&&u.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||V.intersectsSprite(S)){z&&Zt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Dt);let ht=q.update(S),vt=S.material;vt.visible&&m.push(S,ht,vt,k,Zt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||V.intersectsObject(S))){let ht=q.update(S),vt=S.material;if(z&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Zt.copy(S.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),Zt.copy(ht.boundingSphere.center)),Zt.applyMatrix4(S.matrixWorld).applyMatrix4(Dt)),Array.isArray(vt)){let Mt=ht.groups;for(let Bt=0,Gt=Mt.length;Bt<Gt;Bt++){let bt=Mt[Bt],se=vt[bt.materialIndex];se&&se.visible&&m.push(S,ht,se,k,Zt.z,bt)}}else vt.visible&&m.push(S,ht,vt,k,Zt.z,null)}}let tt=S.children;for(let ht=0,vt=tt.length;ht<vt;ht++)Lo(tt[ht],D,k,z)}function uc(S,D,k,z){let U=S.opaque,tt=S.transmissive,ht=S.transparent;u.setupLightsView(k),et===!0&&j.setGlobalState(y.clippingPlanes,k),z&&Pt.viewport(R.copy(z)),U.length>0&&or(U,D,k),tt.length>0&&or(tt,D,k),ht.length>0&&or(ht,D,k),Pt.buffers.depth.setTest(!0),Pt.buffers.depth.setMask(!0),Pt.buffers.color.setMask(!0),Pt.setPolygonOffset(!1)}function dc(S,D,k,z){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[z.id]===void 0&&(u.state.transmissionRenderTarget[z.id]=new Kn(1,1,{generateMipmaps:!0,type:Kt.has("EXT_color_buffer_half_float")||Kt.has("EXT_color_buffer_float")?er:Zn,minFilter:Ci,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let tt=u.state.transmissionRenderTarget[z.id],ht=z.viewport||R;tt.setSize(ht.z,ht.w);let vt=y.getRenderTarget();y.setRenderTarget(tt),y.getClearColor(H),Z=y.getClearAlpha(),Z<1&&y.setClearColor(16777215,.5),y.clear(),te&&It.render(k);let Mt=y.toneMapping;y.toneMapping=ci;let Bt=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),u.setupLightsView(z),et===!0&&j.setGlobalState(y.clippingPlanes,z),or(S,k,z),E.updateMultisampleRenderTarget(tt),E.updateRenderTargetMipmap(tt),Kt.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let bt=0,se=D.length;bt<se;bt++){let ge=D[bt],xe=ge.object,Ke=ge.geometry,le=ge.material,At=ge.group;if(le.side===Xn&&xe.layers.test(z.layers)){let On=le.side;le.side=Xe,le.needsUpdate=!0,fc(xe,k,z,Ke,le,At),le.side=On,le.needsUpdate=!0,Gt=!0}}Gt===!0&&(E.updateMultisampleRenderTarget(tt),E.updateRenderTargetMipmap(tt))}y.setRenderTarget(vt),y.setClearColor(H,Z),Bt!==void 0&&(z.viewport=Bt),y.toneMapping=Mt}function or(S,D,k){let z=D.isScene===!0?D.overrideMaterial:null;for(let U=0,tt=S.length;U<tt;U++){let ht=S[U],vt=ht.object,Mt=ht.geometry,Bt=z===null?ht.material:z,Gt=ht.group;vt.layers.test(k.layers)&&fc(vt,D,k,Mt,Bt,Gt)}}function fc(S,D,k,z,U,tt){S.onBeforeRender(y,D,k,z,U,tt),S.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),U.onBeforeRender(y,D,k,z,S,tt),U.transparent===!0&&U.side===Xn&&U.forceSinglePass===!1?(U.side=Xe,U.needsUpdate=!0,y.renderBufferDirect(k,D,z,U,S,tt),U.side=hi,U.needsUpdate=!0,y.renderBufferDirect(k,D,z,U,S,tt),U.side=Xn):y.renderBufferDirect(k,D,z,U,S,tt),S.onAfterRender(y,D,k,z,U,tt)}function ar(S,D,k){D.isScene!==!0&&(D=be);let z=Ct.get(S),U=u.state.lights,tt=u.state.shadowsArray,ht=U.state.version,vt=Tt.getParameters(S,U.state,tt,D,k),Mt=Tt.getProgramCacheKey(vt),Bt=z.programs;z.environment=S.isMeshStandardMaterial?D.environment:null,z.fog=D.fog,z.envMap=(S.isMeshStandardMaterial?B:v).get(S.envMap||z.environment),z.envMapRotation=z.environment!==null&&S.envMap===null?D.environmentRotation:S.envMapRotation,Bt===void 0&&(S.addEventListener("dispose",Ht),Bt=new Map,z.programs=Bt);let Gt=Bt.get(Mt);if(Gt!==void 0){if(z.currentProgram===Gt&&z.lightsStateVersion===ht)return mc(S,vt),Gt}else vt.uniforms=Tt.getUniforms(S),S.onBeforeCompile(vt,y),Gt=Tt.acquireProgram(vt,Mt),Bt.set(Mt,Gt),z.uniforms=vt.uniforms;let bt=z.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(bt.clippingPlanes=j.uniform),mc(S,vt),z.needsLights=Hu(S),z.lightsStateVersion=ht,z.needsLights&&(bt.ambientLightColor.value=U.state.ambient,bt.lightProbe.value=U.state.probe,bt.directionalLights.value=U.state.directional,bt.directionalLightShadows.value=U.state.directionalShadow,bt.spotLights.value=U.state.spot,bt.spotLightShadows.value=U.state.spotShadow,bt.rectAreaLights.value=U.state.rectArea,bt.ltc_1.value=U.state.rectAreaLTC1,bt.ltc_2.value=U.state.rectAreaLTC2,bt.pointLights.value=U.state.point,bt.pointLightShadows.value=U.state.pointShadow,bt.hemisphereLights.value=U.state.hemi,bt.directionalShadowMap.value=U.state.directionalShadowMap,bt.directionalShadowMatrix.value=U.state.directionalShadowMatrix,bt.spotShadowMap.value=U.state.spotShadowMap,bt.spotLightMatrix.value=U.state.spotLightMatrix,bt.spotLightMap.value=U.state.spotLightMap,bt.pointShadowMap.value=U.state.pointShadowMap,bt.pointShadowMatrix.value=U.state.pointShadowMatrix),z.currentProgram=Gt,z.uniformsList=null,Gt}function pc(S){if(S.uniformsList===null){let D=S.currentProgram.getUniforms();S.uniformsList=ls.seqWithValue(D.seq,S.uniforms)}return S.uniformsList}function mc(S,D){let k=Ct.get(S);k.outputColorSpace=D.outputColorSpace,k.batching=D.batching,k.batchingColor=D.batchingColor,k.instancing=D.instancing,k.instancingColor=D.instancingColor,k.instancingMorph=D.instancingMorph,k.skinning=D.skinning,k.morphTargets=D.morphTargets,k.morphNormals=D.morphNormals,k.morphColors=D.morphColors,k.morphTargetsCount=D.morphTargetsCount,k.numClippingPlanes=D.numClippingPlanes,k.numIntersection=D.numClipIntersection,k.vertexAlphas=D.vertexAlphas,k.vertexTangents=D.vertexTangents,k.toneMapping=D.toneMapping}function zu(S,D,k,z,U){D.isScene!==!0&&(D=be),E.resetTextureUnits();let tt=D.fog,ht=z.isMeshStandardMaterial?D.environment:null,vt=C===null?y.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:vs,Mt=(z.isMeshStandardMaterial?B:v).get(z.envMap||ht),Bt=z.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Gt=!!k.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),bt=!!k.morphAttributes.position,se=!!k.morphAttributes.normal,ge=!!k.morphAttributes.color,xe=ci;z.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(xe=y.toneMapping);let Ke=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,le=Ke!==void 0?Ke.length:0,At=Ct.get(z),On=u.state.lights;if(et===!0&&(wt===!0||S!==x)){let cn=S===x&&z.id===M;j.setState(z,S,cn)}let ce=!1;z.version===At.__version?(At.needsLights&&At.lightsStateVersion!==On.state.version||At.outputColorSpace!==vt||U.isBatchedMesh&&At.batching===!1||!U.isBatchedMesh&&At.batching===!0||U.isBatchedMesh&&At.batchingColor===!0&&U.colorTexture===null||U.isBatchedMesh&&At.batchingColor===!1&&U.colorTexture!==null||U.isInstancedMesh&&At.instancing===!1||!U.isInstancedMesh&&At.instancing===!0||U.isSkinnedMesh&&At.skinning===!1||!U.isSkinnedMesh&&At.skinning===!0||U.isInstancedMesh&&At.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&At.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&At.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&At.instancingMorph===!1&&U.morphTexture!==null||At.envMap!==Mt||z.fog===!0&&At.fog!==tt||At.numClippingPlanes!==void 0&&(At.numClippingPlanes!==j.numPlanes||At.numIntersection!==j.numIntersection)||At.vertexAlphas!==Bt||At.vertexTangents!==Gt||At.morphTargets!==bt||At.morphNormals!==se||At.morphColors!==ge||At.toneMapping!==xe||At.morphTargetsCount!==le)&&(ce=!0):(ce=!0,At.__version=z.version);let xn=At.currentProgram;ce===!0&&(xn=ar(z,D,U));let zi=!1,en=!1,Es=!1,ye=xn.getUniforms(),Rn=At.uniforms;if(Pt.useProgram(xn.program)&&(zi=!0,en=!0,Es=!0),z.id!==M&&(M=z.id,en=!0),zi||x!==S){Pt.buffers.depth.getReversed()?(at.copy(S.projectionMatrix),sf(at),rf(at),ye.setValue(N,"projectionMatrix",at)):ye.setValue(N,"projectionMatrix",S.projectionMatrix),ye.setValue(N,"viewMatrix",S.matrixWorldInverse);let Qn=ye.map.cameraPosition;Qn!==void 0&&Qn.setValue(N,zt.setFromMatrixPosition(S.matrixWorld)),jt.logarithmicDepthBuffer&&ye.setValue(N,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&ye.setValue(N,"isOrthographic",S.isOrthographicCamera===!0),x!==S&&(x=S,en=!0,Es=!0)}if(U.isSkinnedMesh){ye.setOptional(N,U,"bindMatrix"),ye.setOptional(N,U,"bindMatrixInverse");let cn=U.skeleton;cn&&(cn.boneTexture===null&&cn.computeBoneTexture(),ye.setValue(N,"boneTexture",cn.boneTexture,E))}U.isBatchedMesh&&(ye.setOptional(N,U,"batchingTexture"),ye.setValue(N,"batchingTexture",U._matricesTexture,E),ye.setOptional(N,U,"batchingIdTexture"),ye.setValue(N,"batchingIdTexture",U._indirectTexture,E),ye.setOptional(N,U,"batchingColorTexture"),U._colorsTexture!==null&&ye.setValue(N,"batchingColorTexture",U._colorsTexture,E));let Ts=k.morphAttributes;if((Ts.position!==void 0||Ts.normal!==void 0||Ts.color!==void 0)&&Ft.update(U,k,xn),(en||At.receiveShadow!==U.receiveShadow)&&(At.receiveShadow=U.receiveShadow,ye.setValue(N,"receiveShadow",U.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Rn.envMap.value=Mt,Rn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&D.environment!==null&&(Rn.envMapIntensity.value=D.environmentIntensity),en&&(ye.setValue(N,"toneMappingExposure",y.toneMappingExposure),At.needsLights&&Vu(Rn,Es),tt&&z.fog===!0&&lt.refreshFogUniforms(Rn,tt),lt.refreshMaterialUniforms(Rn,z,G,K,u.state.transmissionRenderTarget[S.id]),ls.upload(N,pc(At),Rn,E)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(ls.upload(N,pc(At),Rn,E),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&ye.setValue(N,"center",U.center),ye.setValue(N,"modelViewMatrix",U.modelViewMatrix),ye.setValue(N,"normalMatrix",U.normalMatrix),ye.setValue(N,"modelMatrix",U.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let cn=z.uniformsGroups;for(let Qn=0,ti=cn.length;Qn<ti;Qn++){let gc=cn[Qn];L.update(gc,xn),L.bind(gc,xn)}}return xn}function Vu(S,D){S.ambientLightColor.needsUpdate=D,S.lightProbe.needsUpdate=D,S.directionalLights.needsUpdate=D,S.directionalLightShadows.needsUpdate=D,S.pointLights.needsUpdate=D,S.pointLightShadows.needsUpdate=D,S.spotLights.needsUpdate=D,S.spotLightShadows.needsUpdate=D,S.rectAreaLights.needsUpdate=D,S.hemisphereLights.needsUpdate=D}function Hu(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(S,D,k){Ct.get(S.texture).__webglTexture=D,Ct.get(S.depthTexture).__webglTexture=k;let z=Ct.get(S);z.__hasExternalTextures=!0,z.__autoAllocateDepthBuffer=k===void 0,z.__autoAllocateDepthBuffer||Kt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(S,D){let k=Ct.get(S);k.__webglFramebuffer=D,k.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(S,D=0,k=0){C=S,T=D,A=k;let z=!0,U=null,tt=!1,ht=!1;if(S){let Mt=Ct.get(S);if(Mt.__useDefaultFramebuffer!==void 0)Pt.bindFramebuffer(N.FRAMEBUFFER,null),z=!1;else if(Mt.__webglFramebuffer===void 0)E.setupRenderTarget(S);else if(Mt.__hasExternalTextures)E.rebindTextures(S,Ct.get(S.texture).__webglTexture,Ct.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let bt=S.depthTexture;if(Mt.__boundDepthTexture!==bt){if(bt!==null&&Ct.has(bt)&&(S.width!==bt.image.width||S.height!==bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(S)}}let Bt=S.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(ht=!0);let Gt=Ct.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Gt[D])?U=Gt[D][k]:U=Gt[D],tt=!0):S.samples>0&&E.useMultisampledRTT(S)===!1?U=Ct.get(S).__webglMultisampledFramebuffer:Array.isArray(Gt)?U=Gt[k]:U=Gt,R.copy(S.viewport),F.copy(S.scissor),O=S.scissorTest}else R.copy(St).multiplyScalar(G).floor(),F.copy(kt).multiplyScalar(G).floor(),O=re;if(Pt.bindFramebuffer(N.FRAMEBUFFER,U)&&z&&Pt.drawBuffers(S,U),Pt.viewport(R),Pt.scissor(F),Pt.setScissorTest(O),tt){let Mt=Ct.get(S.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+D,Mt.__webglTexture,k)}else if(ht){let Mt=Ct.get(S.texture),Bt=D||0;N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,Mt.__webglTexture,k||0,Bt)}M=-1},this.readRenderTargetPixels=function(S,D,k,z,U,tt,ht){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Ct.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ht!==void 0&&(vt=vt[ht]),vt){Pt.bindFramebuffer(N.FRAMEBUFFER,vt);try{let Mt=S.texture,Bt=Mt.format,Gt=Mt.type;if(!jt.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!jt.textureTypeReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=S.width-z&&k>=0&&k<=S.height-U&&N.readPixels(D,k,z,U,Xt.convert(Bt),Xt.convert(Gt),tt)}finally{let Mt=C!==null?Ct.get(C).__webglFramebuffer:null;Pt.bindFramebuffer(N.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(S,D,k,z,U,tt,ht){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Ct.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&ht!==void 0&&(vt=vt[ht]),vt){let Mt=S.texture,Bt=Mt.format,Gt=Mt.type;if(!jt.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!jt.textureTypeReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(D>=0&&D<=S.width-z&&k>=0&&k<=S.height-U){Pt.bindFramebuffer(N.FRAMEBUFFER,vt);let bt=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,bt),N.bufferData(N.PIXEL_PACK_BUFFER,tt.byteLength,N.STREAM_READ),N.readPixels(D,k,z,U,Xt.convert(Bt),Xt.convert(Gt),0);let se=C!==null?Ct.get(C).__webglFramebuffer:null;Pt.bindFramebuffer(N.FRAMEBUFFER,se);let ge=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await nf(N,ge,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,bt),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,tt),N.deleteBuffer(bt),N.deleteSync(ge),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(S,D=null,k=0){S.isTexture!==!0&&(Vs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),D=arguments[0]||null,S=arguments[1]);let z=Math.pow(2,-k),U=Math.floor(S.image.width*z),tt=Math.floor(S.image.height*z),ht=D!==null?D.x:0,vt=D!==null?D.y:0;E.setTexture2D(S,0),N.copyTexSubImage2D(N.TEXTURE_2D,k,0,0,ht,vt,U,tt),Pt.unbindTexture()},this.copyTextureToTexture=function(S,D,k=null,z=null,U=0){S.isTexture!==!0&&(Vs("WebGLRenderer: copyTextureToTexture function signature has changed."),z=arguments[0]||null,S=arguments[1],D=arguments[2],U=arguments[3]||0,k=null);let tt,ht,vt,Mt,Bt,Gt,bt,se,ge,xe=S.isCompressedTexture?S.mipmaps[U]:S.image;k!==null?(tt=k.max.x-k.min.x,ht=k.max.y-k.min.y,vt=k.isBox3?k.max.z-k.min.z:1,Mt=k.min.x,Bt=k.min.y,Gt=k.isBox3?k.min.z:0):(tt=xe.width,ht=xe.height,vt=xe.depth||1,Mt=0,Bt=0,Gt=0),z!==null?(bt=z.x,se=z.y,ge=z.z):(bt=0,se=0,ge=0);let Ke=Xt.convert(D.format),le=Xt.convert(D.type),At;D.isData3DTexture?(E.setTexture3D(D,0),At=N.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(E.setTexture2DArray(D,0),At=N.TEXTURE_2D_ARRAY):(E.setTexture2D(D,0),At=N.TEXTURE_2D),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,D.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,D.unpackAlignment);let On=N.getParameter(N.UNPACK_ROW_LENGTH),ce=N.getParameter(N.UNPACK_IMAGE_HEIGHT),xn=N.getParameter(N.UNPACK_SKIP_PIXELS),zi=N.getParameter(N.UNPACK_SKIP_ROWS),en=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,xe.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,xe.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Mt),N.pixelStorei(N.UNPACK_SKIP_ROWS,Bt),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Gt);let Es=S.isDataArrayTexture||S.isData3DTexture,ye=D.isDataArrayTexture||D.isData3DTexture;if(S.isRenderTargetTexture||S.isDepthTexture){let Rn=Ct.get(S),Ts=Ct.get(D),cn=Ct.get(Rn.__renderTarget),Qn=Ct.get(Ts.__renderTarget);Pt.bindFramebuffer(N.READ_FRAMEBUFFER,cn.__webglFramebuffer),Pt.bindFramebuffer(N.DRAW_FRAMEBUFFER,Qn.__webglFramebuffer);for(let ti=0;ti<vt;ti++)Es&&N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ct.get(S).__webglTexture,U,Gt+ti),S.isDepthTexture?(ye&&N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ct.get(D).__webglTexture,U,ge+ti),N.blitFramebuffer(Mt,Bt,tt,ht,bt,se,tt,ht,N.DEPTH_BUFFER_BIT,N.NEAREST)):ye?N.copyTexSubImage3D(At,U,bt,se,ge+ti,Mt,Bt,tt,ht):N.copyTexSubImage2D(At,U,bt,se,ge+ti,Mt,Bt,tt,ht);Pt.bindFramebuffer(N.READ_FRAMEBUFFER,null),Pt.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else ye?S.isDataTexture||S.isData3DTexture?N.texSubImage3D(At,U,bt,se,ge,tt,ht,vt,Ke,le,xe.data):D.isCompressedArrayTexture?N.compressedTexSubImage3D(At,U,bt,se,ge,tt,ht,vt,Ke,xe.data):N.texSubImage3D(At,U,bt,se,ge,tt,ht,vt,Ke,le,xe):S.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,U,bt,se,tt,ht,Ke,le,xe.data):S.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,U,bt,se,xe.width,xe.height,Ke,xe.data):N.texSubImage2D(N.TEXTURE_2D,U,bt,se,tt,ht,Ke,le,xe);N.pixelStorei(N.UNPACK_ROW_LENGTH,On),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,ce),N.pixelStorei(N.UNPACK_SKIP_PIXELS,xn),N.pixelStorei(N.UNPACK_SKIP_ROWS,zi),N.pixelStorei(N.UNPACK_SKIP_IMAGES,en),U===0&&D.generateMipmaps&&N.generateMipmap(At),Pt.unbindTexture()},this.copyTextureToTexture3D=function(S,D,k=null,z=null,U=0){return S.isTexture!==!0&&(Vs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),k=arguments[0]||null,z=arguments[1]||null,S=arguments[2],D=arguments[3],U=arguments[4]||0),Vs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(S,D,k,z,U)},this.initRenderTarget=function(S){Ct.get(S).__webglFramebuffer===void 0&&E.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?E.setTextureCube(S,0):S.isData3DTexture?E.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?E.setTexture2DArray(S,0):E.setTexture2D(S,0),Pt.unbindTexture()},this.resetState=function(){T=0,A=0,C=null,Pt.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var _s=class extends Je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ln,this.environmentIntensity=1,this.environmentRotation=new Ln,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var js=class extends ui{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Jt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},no=new P,io=new P,Ph=new ve,ks=new Li,Nr=new ps,fa=new P,Ih=new P,so=class extends Je{constructor(t=new je,e=new js){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)no.fromBufferAttribute(e,s-1),io.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=no.distanceTo(io);t.setAttribute("lineDistance",new Ee(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Nr.copy(i.boundingSphere),Nr.applyMatrix4(s),Nr.radius+=r,t.ray.intersectsSphere(Nr)===!1)return;Ph.copy(s).invert(),ks.copy(t.ray).applyMatrix4(Ph);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let p=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let _=p,m=g-1;_<m;_+=c){let u=h.getX(_),w=h.getX(_+1),b=Or(this,t,ks,l,u,w);b&&e.push(b)}if(this.isLineLoop){let _=h.getX(g-1),m=h.getX(p),u=Or(this,t,ks,l,_,m);u&&e.push(u)}}else{let p=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let _=p,m=g-1;_<m;_+=c){let u=Or(this,t,ks,l,_,_+1);u&&e.push(u)}if(this.isLineLoop){let _=Or(this,t,ks,l,g-1,p);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Or(n,t,e,i,s,r){let o=n.geometry.attributes.position;if(no.fromBufferAttribute(o,s),io.fromBufferAttribute(o,r),e.distanceSqToSegment(no,io,fa,Ih)>i)return;fa.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(fa);if(!(l<t.near||l>t.far))return{distance:l,point:Ih.clone().applyMatrix4(n.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:n}}var ro=class extends an{constructor(t,e,i,s,r,o,a,l,c){super(t,e,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},En=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let i=this.getLengths(),s=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],f=i[s+1]-h,p=(o-h)/f;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new mt:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){let i=new P,s=[],r=[],o=[],a=new P,l=new ve;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),f<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Ne(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,g))}o[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(Ne(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},oo=class extends En{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new mt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*h-p*d+this.aX,c=f*d+p*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ml=class extends oo{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Kl(){let n=0,t=0,e=0,i=0;function s(r,o,a,l){n=r,t=a,e=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,d){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,p=(a-o)/h-(l-o)/(h+d)+(l-a)/d;f*=h,p*=h,s(o,a,f,p)},calc:function(r){let o=r*r,a=o*r;return n+t*r+e*o+i*a}}}var Fr=new P,pa=new Kl,ma=new Kl,ga=new Kl,Di=class extends En{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new P){let i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Fr.subVectors(s[0],s[1]).add(s[0]),c=Fr);let d=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Fr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Fr),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(d),p),_=Math.pow(d.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),pa.initNonuniformCatmullRom(c.x,d.x,f.x,h.x,g,_,m),ma.initNonuniformCatmullRom(c.y,d.y,f.y,h.y,g,_,m),ga.initNonuniformCatmullRom(c.z,d.z,f.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(pa.initCatmullRom(c.x,d.x,f.x,h.x,this.tension),ma.initCatmullRom(c.y,d.y,f.y,h.y,this.tension),ga.initCatmullRom(c.z,d.z,f.z,h.z,this.tension));return i.set(pa.calc(l),ma.calc(l),ga.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Lh(n,t,e,i,s){let r=(i-t)*.5,o=(s-e)*.5,a=n*n,l=n*a;return(2*e-2*i+r+o)*l+(-3*e+3*i-2*r-o)*a+r*n+e}function Qg(n,t){let e=1-n;return e*e*t}function t_(n,t){return 2*(1-n)*n*t}function e_(n,t){return n*n*t}function qs(n,t,e,i){return Qg(n,t)+t_(n,e)+e_(n,i)}function n_(n,t){let e=1-n;return e*e*e*t}function i_(n,t){let e=1-n;return 3*e*e*n*t}function s_(n,t){return 3*(1-n)*n*n*t}function r_(n,t){return n*n*n*t}function Ys(n,t,e,i,s){return n_(n,t)+i_(n,e)+s_(n,i)+r_(n,s)}var bl=class extends En{constructor(t=new mt,e=new mt,i=new mt,s=new mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new mt){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ys(t,s.x,r.x,o.x,a.x),Ys(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Sl=class extends En{constructor(t=new P,e=new P,i=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ys(t,s.x,r.x,o.x,a.x),Ys(t,s.y,r.y,o.y,a.y),Ys(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},wl=class extends En{constructor(t=new mt,e=new mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new mt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},El=class extends En{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Tl=class extends En{constructor(t=new mt,e=new mt,i=new mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new mt){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(qs(t,s.x,r.x,o.x),qs(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ao=class extends En{constructor(t=new P,e=new P,i=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new P){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(qs(t,s.x,r.x,o.x),qs(t,s.y,r.y,o.y),qs(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Al=class extends En{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new mt){let i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return i.set(Lh(a,l.x,c.x,h.x,d.x),Lh(a,l.y,c.y,h.y,d.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new mt().fromArray(s))}return this}},o_=Object.freeze({__proto__:null,ArcCurve:Ml,CatmullRomCurve3:Di,CubicBezierCurve:bl,CubicBezierCurve3:Sl,EllipseCurve:oo,LineCurve:wl,LineCurve3:El,QuadraticBezierCurve:Tl,QuadraticBezierCurve3:ao,SplineCurve:Al});var lo=class n extends je{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],p=[],g=0,_=[],m=i/2,u=0;w(),o===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new Ee(d,3)),this.setAttribute("normal",new Ee(f,3)),this.setAttribute("uv",new Ee(p,2));function w(){let y=new P,I=new P,T=0,A=(e-t)/i;for(let C=0;C<=r;C++){let M=[],x=C/r,R=x*(e-t)+t;for(let F=0;F<=s;F++){let O=F/s,H=O*l+a,Z=Math.sin(H),X=Math.cos(H);I.x=R*Z,I.y=-x*i+m,I.z=R*X,d.push(I.x,I.y,I.z),y.set(Z,A,X).normalize(),f.push(y.x,y.y,y.z),p.push(O,1-x),M.push(g++)}_.push(M)}for(let C=0;C<s;C++)for(let M=0;M<r;M++){let x=_[M][C],R=_[M+1][C],F=_[M+1][C+1],O=_[M][C+1];(t>0||M!==0)&&(h.push(x,R,O),T+=3),(e>0||M!==r-1)&&(h.push(R,F,O),T+=3)}c.addGroup(u,T,0),u+=T}function b(y){let I=g,T=new mt,A=new P,C=0,M=y===!0?t:e,x=y===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,m*x,0),f.push(0,x,0),p.push(.5,.5),g++;let R=g;for(let F=0;F<=s;F++){let H=F/s*l+a,Z=Math.cos(H),X=Math.sin(H);A.x=M*X,A.y=m*x,A.z=M*Z,d.push(A.x,A.y,A.z),f.push(0,x,0),T.x=Z*.5+.5,T.y=X*.5*x+.5,p.push(T.x,T.y),g++}for(let F=0;F<s;F++){let O=I+F,H=R+F;y===!0?h.push(H,H+1,O):h.push(H+1,H,O),C+=3}c.addGroup(u,C,y===!0?1:2),u+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var di=class n extends je{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new P,f=new P,p=[],g=[],_=[],m=[];for(let u=0;u<=i;u++){let w=[],b=u/i,y=0;u===0&&o===0?y=.5/e:u===i&&l===Math.PI&&(y=-.5/e);for(let I=0;I<=e;I++){let T=I/e;d.x=-t*Math.cos(s+T*r)*Math.sin(o+b*a),d.y=t*Math.cos(o+b*a),d.z=t*Math.sin(s+T*r)*Math.sin(o+b*a),g.push(d.x,d.y,d.z),f.copy(d).normalize(),_.push(f.x,f.y,f.z),m.push(T+y,1-b),w.push(c++)}h.push(w)}for(let u=0;u<i;u++)for(let w=0;w<e;w++){let b=h[u][w+1],y=h[u][w],I=h[u+1][w],T=h[u+1][w+1];(u!==0||o>0)&&p.push(b,y,T),(u!==i-1||l<Math.PI)&&p.push(y,I,T)}this.setIndex(p),this.setAttribute("position",new Ee(g,3)),this.setAttribute("normal",new Ee(_,3)),this.setAttribute("uv",new Ee(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var co=class n extends je{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new P,d=new P,f=new P;for(let p=0;p<=i;p++)for(let g=0;g<=s;g++){let _=g/s*r,m=p/i*Math.PI*2;d.x=(t+e*Math.cos(m))*Math.cos(_),d.y=(t+e*Math.cos(m))*Math.sin(_),d.z=e*Math.sin(m),a.push(d.x,d.y,d.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),f.subVectors(d,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){let _=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,u=(s+1)*(p-1)+g,w=(s+1)*p+g;o.push(_,m,w),o.push(m,u,w)}this.setIndex(o),this.setAttribute("position",new Ee(a,3)),this.setAttribute("normal",new Ee(l,3)),this.setAttribute("uv",new Ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var xs=class n extends je{constructor(t=new ao(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new P,l=new P,c=new mt,h=new P,d=[],f=[],p=[],g=[];_(),this.setIndex(g),this.setAttribute("position",new Ee(d,3)),this.setAttribute("normal",new Ee(f,3)),this.setAttribute("uv",new Ee(p,2));function _(){for(let b=0;b<e;b++)m(b);m(r===!1?e:0),w(),u()}function m(b){h=t.getPointAt(b/e,h);let y=o.normals[b],I=o.binormals[b];for(let T=0;T<=s;T++){let A=T/s*Math.PI*2,C=Math.sin(A),M=-Math.cos(A);l.x=M*y.x+C*I.x,l.y=M*y.y+C*I.y,l.z=M*y.z+C*I.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=h.x+i*l.x,a.y=h.y+i*l.y,a.z=h.z+i*l.z,d.push(a.x,a.y,a.z)}}function u(){for(let b=1;b<=e;b++)for(let y=1;y<=s;y++){let I=(s+1)*(b-1)+(y-1),T=(s+1)*b+(y-1),A=(s+1)*b+y,C=(s+1)*(b-1)+y;g.push(I,T,C),g.push(T,A,C)}}function w(){for(let b=0;b<=e;b++)for(let y=0;y<=s;y++)c.x=b/e,c.y=y/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new o_[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Un=class extends ui{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Jt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Kh,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ln,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Br(n,t,e){return!n||!e&&n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function a_(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var ys=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Rl=class extends ys{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Dc,endingEnd:Dc}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Uc:r=t,a=2*e-i;break;case Nc:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Uc:o=t,l=2*i-e;break;case Nc:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(i-e)/(s-e),_=g*g,m=_*g,u=-f*m+2*f*_-f*g,w=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*g+1,b=(-1-p)*m+(1.5+p)*_+.5*g,y=p*m-p*_;for(let I=0;I!==a;++I)r[I]=u*o[h+I]+w*o[c+I]+b*o[l+I]+y*o[d+I];return r}},Cl=class extends ys{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(s-e),d=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*d+o[l+f]*h;return r}},Pl=class extends ys{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Tn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Br(e,this.TimeBufferType),this.values=Br(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Br(t.times,Array),values:Br(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Pl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Cl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Rl(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Wr:e=this.InterpolantFactoryMethodDiscrete;break;case sl:e=this.InterpolantFactoryMethodLinear;break;case zo:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Wr;case this.InterpolantFactoryMethodLinear:return sl;case this.InterpolantFactoryMethodSmooth:return zo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&a_(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===zo,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let d=a*i,f=d-i,p=d+i;for(let g=0;g!==i;++g){let _=e[d+g];if(_!==e[f+g]||_!==e[p+g]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*i,f=o*i;for(let p=0;p!==i;++p)e[f+p]=e[d+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Tn.prototype.TimeBufferType=Float32Array;Tn.prototype.ValueBufferType=Float32Array;Tn.prototype.DefaultInterpolation=sl;var Ui=class extends Tn{constructor(t,e,i){super(t,e,i)}};Ui.prototype.ValueTypeName="bool";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=Wr;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Il=class extends Tn{};Il.prototype.ValueTypeName="color";var Ll=class extends Tn{};Ll.prototype.ValueTypeName="number";var Dl=class extends ys{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)wn.slerpFlat(r,0,o,c-a,o,c,l);return r}},ho=class extends Tn{InterpolantFactoryMethodLinear(t){return new Dl(this.times,this.values,this.getValueSize(),t)}};ho.prototype.ValueTypeName="quaternion";ho.prototype.InterpolantFactoryMethodSmooth=void 0;var Ni=class extends Tn{constructor(t,e,i){super(t,e,i)}};Ni.prototype.ValueTypeName="string";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Wr;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var Ul=class extends Tn{};Ul.prototype.ValueTypeName="vector";var Nl=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let p=c[d],g=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null}}},l_=new Nl,Ol=class{constructor(t){this.manager=t!==void 0?t:l_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Ol.DEFAULT_MATERIAL_NAME="__DEFAULT";var uo=class extends Je{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Jt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var _a=new ve,Dh=new P,Uh=new P,fo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mt(512,512),this.map=null,this.mapPass=null,this.matrix=new ve,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ks,this._frameExtents=new mt(1,1),this._viewportCount=1,this._viewports=[new fe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Dh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Dh),Uh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Uh),e.updateMatrixWorld(),_a.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_a),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(_a)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Nh=new ve,zs=new P,xa=new P,Fl=class extends fo{constructor(){super(new We(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new mt(4,2),this._viewportCount=6,this._viewports=[new fe(2,1,1,1),new fe(0,1,1,1),new fe(3,1,1,1),new fe(1,1,1,1),new fe(3,0,1,1),new fe(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(t,e=0){let i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),zs.setFromMatrixPosition(t.matrixWorld),i.position.copy(zs),xa.copy(i.position),xa.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(xa),i.updateMatrixWorld(),s.makeTranslation(-zs.x,-zs.y,-zs.z),Nh.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nh)}},po=class extends uo{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Fl}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Bl=class extends fo{constructor(){super(new Qr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Qs=class extends uo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Je.DEFAULT_UP),this.updateMatrix(),this.target=new Je,this.shadow=new Bl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var jl="\\[\\]\\.:\\/",c_=new RegExp("["+jl+"]","g"),Ql="[^"+jl+"]",h_="[^"+jl.replace("\\.","")+"]",u_=/((?:WC+[\/:])*)/.source.replace("WC",Ql),d_=/(WCOD+)?/.source.replace("WCOD",h_),f_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ql),p_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ql),m_=new RegExp("^"+u_+d_+f_+p_+"$"),g_=["material","materials","bones","map"],kl=class{constructor(t,e,i){let s=i||Me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Me=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(c_,"")}static parseTrackName(t){let e=m_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);g_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Me.Composite=kl;Me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Me.prototype.GetterByBindingType=[Me.prototype._getValue_direct,Me.prototype._getValue_array,Me.prototype._getValue_arrayElement,Me.prototype._getValue_toArray];Me.prototype.SetterByBindingTypeAndVersioning=[[Me.prototype._setValue_direct,Me.prototype._setValue_direct_setNeedsUpdate,Me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_array,Me.prototype._setValue_array_setNeedsUpdate,Me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_arrayElement,Me.prototype._setValue_arrayElement_setNeedsUpdate,Me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_fromArray,Me.prototype._setValue_fromArray_setNeedsUpdate,Me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var nx=new Float32Array(1);var Oh=new ve,mo=class{constructor(t,e,i=0,s=1/0){this.ray=new Li(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new Js,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Oh.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Oh),this}intersectObject(t,e=!0,i=[]){return zl(t,this,i,e),i.sort(Fh),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)zl(t[s],this,i,e);return i.sort(Fh),i}};function Fh(n,t){return n.distance-t.distance}function zl(n,t,e,i){let s=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)zl(r[o],t,e,!0)}}var tr=class{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Ne(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var go=class extends Jn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var cu={type:"change"},ec={type:"start"},uu={type:"end"},vo=new Li,hu=new on,__=Math.cos(70*Qh.DEG2RAD),De=new P,Qe=2*Math.PI,pe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},tc=1e-6,Mo=class extends go{constructor(t,e=null){super(t,e),this.state=pe.NONE,this.enabled=!0,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Oi.ROTATE,MIDDLE:Oi.DOLLY,RIGHT:Oi.PAN},this.touches={ONE:Fi.ROTATE,TWO:Fi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new wn,this._lastTargetPosition=new P,this._quat=new wn().setFromUnitVectors(t.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new tr,this._sphericalDelta=new tr,this._scale=1,this._panOffset=new P,this._rotateStart=new mt,this._rotateEnd=new mt,this._rotateDelta=new mt,this._panStart=new mt,this._panEnd=new mt,this._panDelta=new mt,this._dollyStart=new mt,this._dollyEnd=new mt,this._dollyDelta=new mt,this._dollyDirection=new P,this._mouse=new mt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=y_.bind(this),this._onPointerDown=x_.bind(this),this._onPointerUp=v_.bind(this),this._onContextMenu=A_.bind(this),this._onMouseWheel=S_.bind(this),this._onKeyDown=w_.bind(this),this._onTouchStart=E_.bind(this),this._onTouchMove=T_.bind(this),this._onMouseDown=M_.bind(this),this._onMouseMove=b_.bind(this),this._interceptControlDown=R_.bind(this),this._interceptControlUp=C_.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(cu),this.update(),this.state=pe.NONE}update(t=null){let e=this.object.position;De.copy(e).sub(this.target),De.applyQuaternion(this._quat),this._spherical.setFromVector3(De),this.autoRotate&&this.state===pe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=Qe:i>Math.PI&&(i-=Qe),s<-Math.PI?s+=Qe:s>Math.PI&&(s-=Qe),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(De.setFromSpherical(this._spherical),De.applyQuaternion(this._quatInverse),e.copy(this.target).add(De),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=De.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new P(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=De.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(vo.origin.copy(this.object.position),vo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(vo.direction))<__?this.object.lookAt(this.target):(hu.setFromNormalAndCoplanarPoint(this.object.up,this.target),vo.intersectPlane(hu,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>tc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>tc||this._lastTargetPosition.distanceToSquared(this.target)>tc?(this.dispatchEvent(cu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Qe/60*this.autoRotateSpeed*t:Qe/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){De.setFromMatrixColumn(e,0),De.multiplyScalar(-t),this._panOffset.add(De)}_panUp(t,e){this.screenSpacePanning===!0?De.setFromMatrixColumn(e,1):(De.setFromMatrixColumn(e,0),De.crossVectors(this.object.up,De)),De.multiplyScalar(t),this._panOffset.add(De)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;De.copy(s).sub(this.target);let r=De.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=t-i.left,r=e-i.top,o=i.width,a=i.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Qe*this._rotateDelta.x/e.clientHeight),this._rotateUp(Qe*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(Qe*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-Qe*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(Qe*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-Qe*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Qe*this._rotateDelta.x/e.clientHeight),this._rotateUp(Qe*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new mt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function x_(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n)))}function y_(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function v_(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(uu),this.state=pe.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function M_(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Oi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=pe.DOLLY;break;case Oi.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}break;case Oi.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(ec)}function b_(n){switch(this.state){case pe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case pe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case pe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function S_(n){this.enabled===!1||this.enableZoom===!1||this.state!==pe.NONE||(n.preventDefault(),this.dispatchEvent(ec),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(uu))}function w_(n){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(n)}function E_(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Fi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=pe.TOUCH_ROTATE;break;case Fi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=pe.TOUCH_PAN;break;default:this.state=pe.NONE}break;case 2:switch(this.touches.TWO){case Fi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=pe.TOUCH_DOLLY_PAN;break;case Fi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=pe.TOUCH_DOLLY_ROTATE;break;default:this.state=pe.NONE}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(ec)}function T_(n){switch(this._trackPointer(n),this.state){case pe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case pe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case pe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case pe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=pe.NONE}}function A_(n){this.enabled!==!1&&n.preventDefault()}function R_(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function C_(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var bo=class extends _s{constructor(){super();let t=new Be;t.deleteAttribute("uv");let e=new Un({side:Xe}),i=new Un,s=new po(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Ot(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Ot(t,i);o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),this.add(o);let a=new Ot(t,i);a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),this.add(a);let l=new Ot(t,i);l.position.set(6.167,.857,7.803),l.rotation.set(0,.561,0),l.scale.set(3.927,6.285,3.687),this.add(l);let c=new Ot(t,i);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let h=new Ot(t,i);h.position.set(2.291,-.756,-2.621),h.rotation.set(0,-.286,0),h.scale.set(1.546,1.552,1.496),this.add(h);let d=new Ot(t,i);d.position.set(-2.193,-.369,-5.547),d.rotation.set(0,.516,0),d.scale.set(3.875,3.487,2.986),this.add(d);let f=new Ot(t,Ss(50));f.position.set(-16.116,14.37,8.208),f.scale.set(.1,2.428,2.739),this.add(f);let p=new Ot(t,Ss(50));p.position.set(-16.109,18.021,-8.207),p.scale.set(.1,2.425,2.751),this.add(p);let g=new Ot(t,Ss(17));g.position.set(14.904,12.198,-1.832),g.scale.set(.15,4.265,6.331),this.add(g);let _=new Ot(t,Ss(43));_.position.set(-.462,8.89,14.52),_.scale.set(4.38,5.441,.088),this.add(_);let m=new Ot(t,Ss(20));m.position.set(3.235,11.486,-12.541),m.scale.set(2.5,2,.1),this.add(m);let u=new Ot(t,Ss(100));u.position.set(0,20,0),u.scale.set(1,.1,1),this.add(u)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function Ss(n){let t=new pn;return t.color.setScalar(n),t}var nr=new P;function mn(n,t,e,i,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;nr.copy(t),nr[i]=0,nr.normalize();let c=.5*o/(o+a),h=1-nr.angleTo(n)/l;return Math.sign(nr[e])===1?h*c:a/(o+a)+c+c*(1-h)}var So=class extends Be{constructor(t=1,e=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,i/2,r),super(1,1,1,s,s,s),s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new P,l=new P,c=new P(t,e,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=h.length/6,g=new P,_=.5/s;for(let m=0,u=0;m<h.length;m+=3,u+=2)switch(a.fromArray(h,m),l.copy(a),l.x-=Math.sign(l.x)*_,l.y-=Math.sign(l.y)*_,l.z-=Math.sign(l.z)*_,l.normalize(),h[m+0]=c.x*Math.sign(a.x)+l.x*r,h[m+1]=c.y*Math.sign(a.y)+l.y*r,h[m+2]=c.z*Math.sign(a.z)+l.z*r,d[m+0]=l.x,d[m+1]=l.y,d[m+2]=l.z,Math.floor(m/p)){case 0:g.set(1,0,0),f[u+0]=mn(g,l,"z","y",r,i),f[u+1]=1-mn(g,l,"y","z",r,e);break;case 1:g.set(-1,0,0),f[u+0]=1-mn(g,l,"z","y",r,i),f[u+1]=1-mn(g,l,"y","z",r,e);break;case 2:g.set(0,1,0),f[u+0]=1-mn(g,l,"x","z",r,t),f[u+1]=mn(g,l,"z","x",r,i);break;case 3:g.set(0,-1,0),f[u+0]=1-mn(g,l,"x","z",r,t),f[u+1]=1-mn(g,l,"z","x",r,i);break;case 4:g.set(0,0,1),f[u+0]=1-mn(g,l,"x","y",r,t),f[u+1]=1-mn(g,l,"y","x",r,e);break;case 5:g.set(0,0,-1),f[u+0]=mn(g,l,"x","y",r,t),f[u+1]=1-mn(g,l,"y","x",r,e);break}}};var Oe=n=>new Un(n),st={plate:Oe({color:2830904,roughness:.75}),alu:Oe({color:13225939,metalness:.75,roughness:.38}),dark:Oe({color:1843493,roughness:.55}),steel:Oe({color:14936042,metalness:.95,roughness:.18}),brass:Oe({color:12950077,metalness:.85,roughness:.32}),blue:Oe({color:1402541,roughness:.45}),oil:Oe({color:11814683,roughness:.45}),glass:Oe({color:13625074,transparent:!0,opacity:.28,roughness:.08,depthWrite:!1}),white:Oe({color:15987954,roughness:.5}),green:Oe({color:2071893,roughness:.4}),red:Oe({color:13380134,roughness:.4}),yellow:Oe({color:15773696,roughness:.5}),portAir:Oe({color:2850768,roughness:.35}),portOil:Oe({color:10134440,metalness:.9,roughness:.25}),portElec:Oe({color:5061240,roughness:.4}),portPlus:Oe({color:12591938,roughness:.4})},P_=new pn({color:15902976}),I_=new pn,ut=.1,To='"Malgun Gothic", "Apple SD Gothic Neo", sans-serif',ae=(n,t,e,i,s,r,o)=>{let a=new Ot(new So(n,t,e,2,Math.min(.03,n/2.1,t/2.1,e/2.1)),i);return a.position.set(s,r,o),a.castShadow=a.receiveShadow=!0,a},he=(n,t,e,i,s,r,o,a=n,l=28)=>{let c=new Ot(new lo(n,a,t,l),i);return e==="x"&&(c.rotation.z=-Math.PI/2),e==="z"&&(c.rotation.x=Math.PI/2),c.position.set(s,r,o),c.castShadow=!0,c};function Ao(n,t,e,i,s,r){let o=document.createElement("canvas");o.width=Math.round(n*200),o.height=Math.round(t*200);let a=o.getContext("2d");a.scale(2,2),a.textAlign="center",a.textBaseline="middle",r(a);let l=new ro(o);l.colorSpace=Ge,l.anisotropy=8;let c=new Ot(new jn(n,t),new pn({map:l,transparent:!0,depthWrite:!1}));return c.position.set(e,i,s),c.userData.own=!0,c}var wo=(n,t,e,i,s,r,o,a)=>Ao(n,t,e,i,s,l=>{l.fillStyle=o,l.font=`700 ${a}px ${To}`,l.fillText(r,n*50,t*52)});function Eo(n,t,e,i){let s=new Ot(new di(.045,12,10),Oe({color:3813424,emissive:n,emissiveIntensity:0}));return s.position.set(t,e,i),s.userData.own=!0,s.set=r=>{s.material.emissiveIntensity=r?2.4:0},s}var du=2.36,fu=4.71;function pu(n,t,e,i,s){let r=new Re;r.position.set(n,t,e),r.add(Ao(2*i,2*i,0,0,0,l=>{let c=i*100;l.translate(c,c),l.fillStyle="#fff",l.beginPath(),l.arc(0,0,c-.5,0,7),l.fill(),l.strokeStyle=l.fillStyle="#20282d",l.font=`${c*.27}px sans-serif`;for(let h=0;h<=10;h++){let d=du+h/10*fu;l.lineWidth=h%2?.7:1.4,l.beginPath(),l.moveTo(c*.9*Math.cos(d),c*.9*Math.sin(d)),l.lineTo(c*.76*Math.cos(d),c*.76*Math.sin(d)),l.stroke(),h%2===0&&l.fillText(s*h/10,c*.54*Math.cos(d),c*.54*Math.sin(d))}l.fillText("bar",0,c*.62)}));let o=new Re,a=new Ot(new Be(i*.85,.016,.01),st.red);return a.position.x=i*.3,o.add(a),o.position.z=.01,r.add(o),r.set=l=>{o.rotation.z=-(du+Math.max(0,Math.min(1.05,l/s))*fu)},r}var L_={valve(n){let{d:t,part:e,W:i,add:s,op:r,anim:o,body:a}=n,l=t.valve,c=l.pos.length===3,h=.46,d=i-.46,f=i/2;s(ae(d-h,.5,.42,a,f,-.5,ut+.21),ae(.06,.52,.44,st.dark,h,-.5,ut+.22),ae(.06,.52,.44,st.dark,d,-.5,ut+.22));let p=(_,m,u)=>{if(_==="sol"){let w=Eo(16724e3,m,-.38,ut+.41);s(ae(.34,.5,.4,st.dark,m,-.5,ut+.2),w),o.push(b=>w.set(u<0?b.solL:b.solR))}else if(_==="push"){s(ae(.34,.46,.2,st.dark,m,-.5,ut+.1));let w=s(r(he(.16,.16,"z",st.green,m,-.5,ut+.34),"man"));o.push(b=>{w.position.z=ut+(b.man?.24:.34)})}else if(_==="lever"){s(ae(.3,.4,.3,st.dark,m,-.5,ut+.15));let w=new Re,b=new Ot(new di(.1,20,16),st.red);if(b.position.z=.52,b.castShadow=!0,w.position.set(m,-.5,ut+.28),w.add(he(.035,.5,"z",st.steel,0,0,.25),b),s(r(w,"man")),o.push(y=>{let I=c?y.man*.5:y.man?.45:-.45;w.rotation.y+=(I-w.rotation.y)*.3}),c)for(let[y,I,T]of[[-.36,"\u25C0",-1],[.36,"\u25B6",1]]){let A=r(new Re,"man",T);A.add(ae(.28,.28,.06,st.yellow,f+y,-.44,ut+.45),wo(.28,.28,f+y,-.44,ut+.485,I,"#1c2125",15)),s(A)}}else if(_==="roller"){s(ae(.26,.34,.26,st.dark,m,-.5,ut+.13));let w=s(he(.11,.1,"y",st.white,m-.05,-.5,ut+.44));o.push(b=>{w.position.z=ut+(b.La?.32:.44)})}else s(ae(.24,.42,.36,_==="pilot"?st.blue:st.dark,m-u*.06,-.5,ut+.18))};p(l.left,.26,-1),p(l.right,i-.26,1),s(ae(.52,.12,.02,st.white,f,-.68,ut+.425));let g=s(ae(.13,.1,.02,st.yellow,f,-.68,ut+.437));o.push(_=>{g.position.x=f+(c?(1-_.vis)*.17:(.5-_.vis)*.34)}),s(wo(.6,.2,f,-.4,ut+.425,e.label,t.cat==="oil"?"#fff":"#1c2125",15))},cylinder({d:n,part:t,add:e,anim:i,body:s}){let r=ut+.34,o=-.5,a=n.cat==="oil",l=a?.27:.23;e(ae(.16,.6,.62,s,.08,o,r-.03),ae(.16,.6,.62,s,1.32,o,r-.03));let c=e(he(l,1.1,"x",st.glass,.7,o,r));c.castShadow=!1,c.renderOrder=2;for(let f of[1,-1])for(let p of[1,-1])e(he(.022,1.2,"x",st.steel,.7,o+f*.25,r+p*.25));let h=new Re,d=ae(.16,.5,.5,st.yellow,1.49,0,0);if(h.position.set(.16,o,r),h.add(he(l-.02,.1,"x",st.dark,.05,0,0),he(a?.1:.06,1.24,"x",st.steel,.72,0,0),he(.1,.1,"x",st.dark,1.36,0,0),d),e(h),i.push(f=>{h.position.x=.16+f.x/(t.params.stroke/1e3)*.98,d.visible=t.params.load>0}),n.single){let f=[];for(let g=0;g<=128;g++){let _=g/16*Math.PI*2;f.push(new P(g/128,Math.cos(_)*.15,Math.sin(_)*.15))}let p=e(new Ot(new xs(new Di(f),200,.014,6),st.steel));p.position.set(0,o,r),i.push(()=>{p.position.x=h.position.x+.1,p.scale.x=Math.max(.05,1.24-p.position.x)})}},gauge({d:n,part:t,add:e,anim:i}){let s=pu(.3,-.32,ut+.302,.27,n.max);e(he(.29,.2,"z",st.steel,.3,-.32,ut+.2),s),i.push((r,o)=>s.set(o.p(t.id,"1")))},supply({add:n}){let t=new Ot(new di(.25,28,12,0,7,0,Math.PI/2),st.blue);t.position.set(.3,-.26,ut+.26),t.scale.y=.35,t.castShadow=!0,n(he(.25,.42,"y",st.blue,.3,-.47,ut+.26),t,ae(.5,.06,.4,st.dark,.3,-.7,ut+.2))},frl({part:n,add:t,anim:e}){let i=pu(.64,-.42,ut+.39,.16,10),s=he(.12,.26,"y",st.glass,.34,-.63,ut+.2,.09);s.castShadow=!1,t(ae(.72,.22,.36,st.alu,.5,-.4,ut+.19),s,he(.11,.2,"y",st.dark,.64,-.2,ut+.2),i),e.push((r,o)=>i.set(o.p(n.id,"out")))},manifold({add:n}){n(ae(1.2,.2,.26,st.alu,.7,-.3,ut+.13))},pump({add:n,anim:t}){let e=ut+.36;n(ae(1.5,.48,.6,st.plate,.8,-.82,ut+.3),he(.2,.6,"x",st.oil,1,-.38,e),he(.14,.22,"x",st.steel,.56,-.38,e));for(let s=0;s<6;s++)n(he(.215,.025,"x",st.dark,.78+s*.09,-.38,e));let i=new Re;for(let s=0;s<4;s++){let r=new Ot(new Be(.02,.32,.06),st.yellow);r.rotation.x=s*Math.PI/4,i.add(r)}i.position.set(1.34,-.38,e),n(i,wo(1.2,.2,.8,-.82,ut+.605,"\uC720\uC555 \uD30C\uC6CC \uC720\uB2DB","#f0b000",13)),t.push(s=>{i.rotation.x=s.ang*1.5})},block({part:n,add:t,anim:e}){let i=he(.13,.1,"y",st.yellow,.4,-.08,ut+.2);t(ae(.46,.44,.4,st.oil,.4,-.5,ut+.2),he(.08,.2,"y",st.steel,.4,-.2,ut+.2),i),e.push(()=>{i.position.y=-.07-n.params.set/90*.07})},throttle({part:n,add:t,anim:e,body:i}){let s=new Re,r=new Ot(new Be(.03,.1,.01),st.dark);r.position.set(0,.06,.085),s.add(he(.12,.16,"z",st.yellow,0,0,0),r),t(ae(.36,.46,.34,i,.3,-.5,ut+.17),s),e.push(()=>{s.position.set(.3,-.5,ut+.4+n.params.open/2500),s.rotation.z=-n.params.open/100*5})},check({W:n,Hh:t,add:e}){e(ae(n*.6,t*.45,.34,st.oil,n/2,-t/2,ut+.17),he(.1,.06,"z",st.steel,n/2,-t/2,ut+.36))},logic({Hh:n,add:t}){t(ae(.56,n*.45,.3,st.alu,.5,-n/2,ut+.15))},flow({add:n,anim:t}){let e=new Re;for(let i=0;i<3;i++){let s=new Ot(new Be(.28,.04,.02),st.red);s.rotation.z=i*Math.PI/3,e.add(s)}e.position.set(.3,-.5,ut+.33),n(ae(.4,.44,.3,st.alu,.3,-.5,ut+.15),he(.17,.02,"z",st.white,.3,-.5,ut+.31),e),t.push((i,s,r)=>{e.rotation.z-=(i.q||0)*r*1.2})},motor({add:n,anim:t}){let e=new Re,i=new Ot(new Be(.06,.2,.03),st.yellow);i.position.set(0,.11,.035),e.add(he(.24,.06,"z",st.alu,0,0,0),i),e.position.set(.5,-.42,ut+.5),n(he(.3,.34,"z",st.oil,.5,-.42,ut+.17),he(.07,.2,"z",st.steel,.5,-.42,ut+.42),e),t.push(s=>{e.rotation.z=-s.x*Math.PI*2})},power({add:n,anim:t}){let e=Eo(3211120,.16,-.18,ut+.37);n(ae(.6,.7,.36,st.white,.36,-.4,ut+.18),e,wo(.6,.2,.36,-.45,ut+.365,"24 V DC","#20282d",12)),t.push((i,s,r,o)=>e.set(o&&!s.short))},button({d:n,add:t,op:e,anim:i}){let s=n.latch&&!n.estop,r=n.estop||n.nc?st.red:s?st.dark:st.green;t(ae(.46,.44,.16,n.estop?st.yellow:st.white,.25,-.4,ut+.08));let o=t(e(s?ae(.12,.28,.1,r,.25,-.4,ut+.22):he(n.estop?.19:.14,.14,"z",r,.25,-.4,ut+.24),"man"));i.push(a=>{s?o.rotation.z=a.man?-.8:.8:o.position.z=ut+(a.man?.17:.24)})},limit({add:n,anim:t}){let e=Eo(16760864,.3,-.28,ut+.27),i=he(.07,.06,"y",st.white,.1,-.4,ut+.36);n(ae(.36,.4,.26,st.dark,.3,-.4,ut+.13),e,i),t.push(s=>{e.set(s.on),i.position.z=ut+(s.on?.26:.36)})},relay({W:n,add:t,anim:e}){let i=n-.2,s=ae(i,.46,.4,st.glass,n/2,-.5,ut+.24),r=ae(i-.5,.06,.05,st.steel,n/2+.2,-.5,ut+.3),o=Eo(16724e3,n-.22,-.36,ut+.45);s.castShadow=!1,t(ae(i,.5,.08,st.white,n/2,-.5,ut+.04),he(.12,.32,"y",st.brass,.28,-.5,ut+.22),r,s,o),e.push(a=>{r.position.y=a.on?-.58:-.44,o.set(a.coil)})},lamp({add:n,anim:t}){let e=Oe({color:14262556,emissive:16757504,emissiveIntensity:0,roughness:.3}),i=new Ot(new di(.17,24,14,0,7,0,Math.PI/2),e);i.userData.own=!0,i.rotation.x=Math.PI/2,i.position.set(.3,-.4,ut+.12),n(he(.2,.12,"z",st.dark,.3,-.4,ut+.06),i),t.push(s=>{e.emissiveIntensity=s.lit?1.8:0})}};function nc(n){let t=Et[n.type],e=new Re,i=t.w/100,s=t.h/100,r=[],o={};e.userData.part=n.id;let a=(...c)=>(e.add(...c),c[0]),l=(c,h,d)=>(c.userData.op={key:h,val:d},c);if(a(ae(i+.1,s+.1,ut,st.plate,i/2,-s/2,ut/2)),a(Ao(i,s,i/2,-s/2,ut+.006,c=>{c.fillStyle="#e9edef",c.font=`600 11px ${To}`;for(let[h,d]of Object.entries(t.ports)){let f=d.dir==="l"?d.x+20:d.dir==="r"?d.x-20:d.x+(d.x>t.w-16?-15:14),p=d.dir==="u"?11:d.dir==="d"?t.h-9:d.y-15;c.fillText(h,Math.min(t.w-7,Math.max(7,f)),p)}t.shape==="cylinder"&&(c.font=`700 15px ${To}`,c.fillText(n.label,238,88))})),L_[t.shape]({d:t,part:n,W:i,Hh:s,add:a,op:l,anim:r,body:t.cat==="oil"?st.oil:st.alu}),t.shape!=="valve"&&t.shape!=="cylinder"){let c=n.label.length*.085+.1;a(Ao(c,.17,c/2-.05,.14,ut,h=>{h.fillStyle="#16242e",h.fillRect(0,0,200,40),h.fillStyle="#fff",h.font=`700 11px ${To}`,h.fillText(n.label,c*50,9)}))}for(let[c,h]of Object.entries(t.ports)){let d=new Re,f=h.kind==="oil";d.position.set(h.x/100,-h.y/100,ut),d.userData.port=n.id+"."+c,h.kind==="elec"?d.add(he(.065,.1,"z",/\+|A1/.test(c)?st.portPlus:st.portElec,0,0,.05,.065,18)):d.add(he(.085,.12,"z",f?st.portOil:st.brass,0,0,.06,.085,f?6:18),he(.07,.08,"z",f?st.dark:st.portAir,0,0,.15,.07,18));let p=new Ot(new co(.12,.022,8,28),P_),g=new Ot(new di(.12,8,6),I_);p.position.z=g.position.z=.1,p.visible=g.visible=!1,d.add(p,g),o[c]={group:d,ring:p},a(d)}return{group:e,ports:o,update:(c,h,d=.016,f=!0)=>{for(let p of r)p(c,h,d,f)},dispose:()=>e.traverse(c=>{c.geometry&&c.geometry.dispose(),c.userData.own&&(c.material.map?.dispose(),c.material.dispose())})}}var gn=(n,t,e)=>new P(n,t,e),mu=38,gu=Math.tan(mu/2*Math.PI/180);function _u(n,t){let e=new eo({antialias:!0});e.setPixelRatio(Math.min(2,devicePixelRatio)),e.shadowMap.enabled=!0,e.shadowMap.type=Vl,e.toneMapping=Hl,e.toneMappingExposure=.82,n.appendChild(e.domElement);let i=new _s;i.background=new Jt(t),i.environment=new gs(e).fromScene(new bo,.04).texture,i.environmentIntensity=.55;let s=new We(mu,1,.1,200),r=new Mo(s,e.domElement);r.enableDamping=!0,r.dampingFactor=.12;let o=()=>{let a=n.clientWidth,l=n.clientHeight;!a||!l||(e.setSize(a,l),s.aspect=a/l,s.updateProjectionMatrix())};return new ResizeObserver(o).observe(n),o(),{r:e,scene:i,cam:s,ctl:r}}var Ro=class{constructor(t,e){Object.assign(this,{s:e,host:t,models:{},hoses:{},rev:-1,ray:new mo},_u(t,14673384));let i=this.r.domElement;i.tabIndex=0,i.setAttribute("aria-label","3D \uC2E4\uC2B5\uB300");let s=un.w/100,r=un.h/100,o=new Qs(16777215,1.9);o.position.set(-6,12,14),o.castShadow=!0,o.shadow.mapSize.set(2048,2048),Object.assign(o.shadow.camera,{left:-11,right:11,top:9,bottom:-9,far:40}),o.shadow.bias=-5e-4,o.shadow.normalBias=.02,this.tilt=new Re,this.tilt.rotation.x=-.32,this.board=new Re,this.board.position.set(-s/2,r/2,0),this.tilt.add(this.board),this.scene.add(o,this.tilt);let a=(f,p,g)=>new Un({color:f,metalness:p,roughness:g}),l=a(3818571,0,.6),c=a(8160908,.4,.7),h=(f,p,g,_,m,u,w,b=this.board)=>{let y=new Ot(new Be(f,p,g),_);y.position.set(m,u,w),y.receiveShadow=!0,y.castShadow=g>.1,b.add(y)};h(s+.4,r+.4,.24,a(12173766,.55,.5),s/2,-r/2,-.125);for(let f=.3;f<r;f+=.5)h(s+.3,.06,.012,c,s/2,-f,0);for(let f of[-.35,s+.35])h(.3,r+.8,.4,l,f,-r/2,-.15);h(s+2,.3,4.4,a(9072461,0,.7),0,-r/2-.75,.9,this.scene);let d=new Ot(new jn(80,80),a(13489625,0,.95));d.rotation.x=-Math.PI/2,d.position.y=-r/2-1.4,d.receiveShadow=!0,this.scene.add(d),this.line=new so(new je,new js({color:13666048})),this.line.raycast=()=>{},this.line.frustumCulled=!1,this.line.visible=!1,this.board.add(this.line),Object.assign(this.ctl,{maxDistance:34,minDistance:2,maxPolarAngle:Math.PI*.62}),this.events()}fit(){let t=[4,2,12,7],e=this.s.c.parts;if(e.length){t=[1e9,1e9,-1e9,-1e9];for(let r of e){let o=Et[r.type];t=[Math.min(t[0],r.x/100),Math.min(t[1],r.y/100),Math.max(t[2],(r.x+o.w)/100),Math.max(t[3],(r.y+o.h)/100)]}}this.tilt.updateMatrixWorld(!0);let i=this.board.localToWorld(gn((t[0]+t[2])/2,-(t[1]+t[3])/2,0)),s=Math.max(t[3]-t[1]+1.4,(t[2]-t[0]+1.8)/this.cam.aspect,4);this.ctl.target.copy(i),this.cam.position.copy(i).add(gn(-.12,.3,1).normalize().multiplyScalar(s/2/gu*1.05)),this.ctl.update()}zoom(t){this.cam.position.sub(this.ctl.target).multiplyScalar(t).add(this.ctl.target)}cast(t,e){let i=this.r.domElement.getBoundingClientRect();this.ray.setFromCamera(new mt((t-i.left)/i.width*2-1,-(e-i.top)/i.height*2+1),this.cam)}toBoard(t,e,i=0){this.cast(t,e),this.tilt.updateMatrixWorld(!0);let s=gn(0,0,1).applyQuaternion(this.tilt.quaternion),r=this.ray.ray.intersectPlane(new on().setFromNormalAndCoplanarPoint(s,this.board.localToWorld(gn(0,0,i))),gn());if(!r)return null;let o=this.board.worldToLocal(r);return[o.x*100,-o.y*100]}pick(t){this.cast(t.clientX,t.clientY);let e=null;for(let i of this.ray.intersectObject(this.board,!0)){let s={d:i.distance};for(let r=i.object;r&&r!==this.board;r=r.parent){let o=r.userData;s.port||(s.port=o.port),s.op||(s.op=o.op),s.part||(s.part=o.part),s.wire||(s.wire=o.wire)}if(s.port&&(!e||s.d<e.d+.6))return s;!e&&i.object.visible&&(s.part||s.wire)&&(e=s)}return e||{}}events(){let t=this.s,e=this.r.domElement,i=(s,r)=>{this.ctl.enabled=!1,Bn(s,o=>{this.ctl.enabled=!0,r&&r(o)})};e.addEventListener("pointerdown",s=>{if(s.button)return;e.focus({preventScroll:!0});let r=this.pick(s),o=r.part&&t.part(r.part),a=l=>Math.hypot(l.clientX-s.clientX,l.clientY-s.clientY)>6;if(r.port){let l=!t.pending;t.clickPort(r.port),this.cursor=null,i(c=>{this.cursor=this.toBoard(c.clientX,c.clientY,.6)},c=>{if(!l||!a(c))return;let h=this.pick(c).port;h&&h!==r.port?t.clickPort(h):(t.pending=null,t.onChange("sel"))})}else if(r.op&&t.running){let l=t.press(r.part,r.op.key,r.op.val);t.select({part:r.part}),i(null,l)}else if(o){t.pending=null,t.select({part:o.id});let l=this.toBoard(s.clientX,s.clientY,.3),c=o.x,h=o.y,d=!1;i(f=>{let p=this.toBoard(f.clientX,f.clientY,.3);!p||!l||!d&&!a(f)||(d||(t.snap(),d=!0),o.x=c+p[0]-l[0],o.y=h+p[1]-l[1],t.clamp(o),t.rev++)},()=>d&&t.touch("move"))}else r.wire?(t.pending=null,t.select({wire:r.wire}),i()):(t.pending||t.sel)&&(t.pending=null,t.select(null))},!0),e.addEventListener("pointermove",s=>{if(s.buttons)return;let r=this.pick(s),o=r.port&&Ye(t.c,r.port);e.style.cursor=r.port?"crosshair":r.op&&t.running?"pointer":r.part?"grab":"default",e.title=o?`${o.part.label}.${o.name} ${o.desc}`:"",this.hover=r.port,t.pending&&(this.cursor=this.toBoard(s.clientX,s.clientY,.6))})}drop(t,e,i){let s=t[e];this.board.remove(s[i]),s.dispose?s.dispose():(s[i].geometry.dispose(),s[i].material.dispose()),delete t[e]}rebuild(){let t=this.s.c,e=new Set(t.parts),i=new Set(t.wires.map(s=>s.id));this.rev=this.s.rev;for(let s of Object.keys(this.models))e.has(this.models[s].part)||this.drop(this.models,s,"group");for(let s of t.parts){let r=this.models[s.id];if(!r){r=this.models[s.id]=nc(s),r.part=s;let o=Et[s.type];r.sel=new Ot(new jn(o.w/100+.26,o.h/100+.26),new pn({color:15902976})),r.sel.position.set(o.w/200,-o.h/200,.015),r.group.add(r.sel),this.board.add(r.group)}r.group.position.set(s.x/100,-s.y/100,0)}for(let s of Object.keys(this.hoses))i.has(s)||this.drop(this.hoses,s,"mesh");t.wires.forEach((s,r)=>{let o=Ye(t,s.a),a=Ye(t,s.b);if(!o||!a)return;let l=(o.part.x+o.x)/100,c=-(o.part.y+o.y)/100,h=(a.part.x+a.x)/100,d=-(a.part.y+a.y)/100,f=[l,c,h,d,o.kind].join();if(this.hoses[s.id]?.sig===f)return;this.hoses[s.id]&&this.drop(this.hoses,s.id,"mesh");let p=Math.hypot(l-h,c-d),g=o.kind==="elec",_=g?.18:.26,m=.62+r%5*.07+Math.min(.5,p*.06),u=Math.min(.5,p*.1),w=I=>gn(l+(h-l)*I,c+(d-c)*I-u*4*I*(1-I),m),b=new Di([gn(l,c,_),gn(l,c,_+.2),w(.2),w(.5),w(.8),gn(h,d,_+.2),gn(h,d,_)],!1,"catmullrom",.5),y=new Ot(new xs(b,56,g?.02:o.kind==="oil"?.06:.042,10),new Un({roughness:.45}));y.castShadow=!0,y.userData.wire=s.id,this.board.add(y),this.hoses[s.id]={mesh:y,sig:f}})}frame(t){let e=this.s;this.rev!==e.rev&&this.rebuild();let i=e.pending&&Ye(e.c,e.pending);for(let s of e.c.parts){let r=this.models[s.id];r.update(e.sim.st[s.id],e.sim,t,e.running),r.sel.visible=e.sel?.part===s.id;for(let[o,{ring:a}]of Object.entries(r.ports)){let l=s.id+"."+o,c=l===e.pending||l===this.hover;a.visible=c||!!i&&i.kind===Et[s.type].ports[o].kind,a.scale.setScalar(c?1.35:1)}}for(let s of e.c.wires){let r=this.hoses[s.id]?.mesh.material;if(!r)continue;let o=e.sel?.wire===s.id;r.color.setRGB(...fr(e,s).rgb.map(a=>a/255),Ge),r.emissive.setHex(o?15902976:0),r.emissiveIntensity=o?.7:0}this.line.visible=!!(i&&this.cursor),this.line.visible&&this.line.geometry.setFromPoints([gn((i.part.x+i.x)/100,-(i.part.y+i.y)/100,.35),gn(this.cursor[0]/100,-this.cursor[1]/100,.6)]),this.ctl.update(),this.r.render(this.scene,this.cam)}},Co=class{constructor(t){Object.assign(this,_u(t,15330799));let e=new Qs(16777215,2);e.position.set(-3,5,6),this.scene.add(e),Object.assign(this.ctl,{enablePan:!1,minDistance:1.5,maxDistance:12}),this.r.domElement.setAttribute("aria-label","3D \uBD80\uD488 \uBAA8\uD615"),new ResizeObserver(()=>this.fit&&t.clientWidth&&this.frameCam()).observe(t)}show(t){this.m&&(this.scene.remove(this.m.group),this.m.dispose());let e=Et[t.type],i=e.w/100+(e.isCyl?.8:0);this.part=t,this.m=nc(t),this.m.group.position.set(-i/2,e.h/200,-.2),this.scene.add(this.m.group),this.fit=[i,e.h/100],this.frameCam()}frameCam(){let t=Math.max(this.fit[1]+.7,(this.fit[0]+.5)/this.cam.aspect)/2/gu+.3;this.ctl.target.set(0,0,0),this.cam.position.set(-t*.3,-t*.38,t*.87),this.ctl.update()}frame(t,e){this.m&&(this.m.update(t.sim.st[this.part.id],t.sim,e,t.running),this.ctl.update(),this.r.render(this.scene,this.cam))}};var xu=[["s","airsrc",60,700],["z","frl",180,640]],ic=class{constructor(t){this.c=_i(JSON.parse(JSON.stringify(t))),this.sim=new nn(this.c),this.out=[],this.maxP=0}all(...t){return this.c.parts.filter(e=>t.includes(e.type))}one(...t){return this.all(...t)[0]}need(t){for(let[e,i,s]of t){let r=this.all(...i).length;if(r<e)return this.bad(`${s||Et[i[0]].name} ${e}\uAC1C\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4. \uC9C0\uAE08\uC740 ${r}\uAC1C\uC785\uB2C8\uB2E4.`)}return this.ok("\uD544\uC694\uD55C \uBD80\uD488\uC774 \uBAA8\uB450 \uC788\uC2B5\uB2C8\uB2E4.")}ok(t){return this.out.push({ok:!0,text:t}),!0}bad(t){return this.out.push({ok:!1,text:t}),!1}test(t,e,i){return t?this.ok(e):this.bad(i)}op(t,e){this.sim.st[t.id].man=e}pct(t){return this.sim.st[t.id].x/(t.params.stroke/1e3)*100}run(t,e){let i=this.one("pump");return this.sim.run(t,s=>(i&&(this.maxP=Math.max(this.maxP,s.p(i.id,"P"))),e?e(s):!0))}until(t,e){let i=this.sim.t;return!this.run(e,()=>!t())?this.sim.t-i:null}},sc=[{id:"e1",kind:"air",title:"\uB2E8\uB3D9 \uC2E4\uB9B0\uB354 \uC9C1\uC811 \uC870\uC791",goal:"\uBC84\uD2BC\uC744 \uB204\uB974\uBA74 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC624\uACE0, \uB193\uC73C\uBA74 \uC2A4\uD504\uB9C1 \uD798\uC73C\uB85C \uB3CC\uC544\uC624\uAC8C \uD558\uC138\uC694.",parts:["\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB","3/2 \uB204\uB984 \uBC84\uD2BC \uBC38\uBE0C","\uACF5\uC555 \uB2E8\uB3D9 \uC2E4\uB9B0\uB354"],steps:["\uC555\uCD95\uACF5\uAE30\uC6D0 1\uBC88\uC744 \uC11C\uBE44\uC2A4 \uC720\uB2DB in\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uC11C\uBE44\uC2A4 \uC720\uB2DB out\uC744 \uBC38\uBE0C 1\uBC88(\uACF5\uAE09)\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uBC38\uBE0C 2\uBC88(\uC791\uC5C5)\uC744 \uC2E4\uB9B0\uB354 A\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uC6B4\uC804\uC744 \uCF1C\uACE0 \uBC84\uD2BC\uC744 \uB20C\uB800\uB2E4 \uB193\uC544 \uBD05\uB2C8\uB2E4."],learn:"\uBC38\uBE0C 3\uBC88\uC740 \uBC30\uAE30 \uD3EC\uD2B8\uC785\uB2C8\uB2E4. \uBC84\uD2BC\uC744 \uB193\uC73C\uBA74 \uC2E4\uB9B0\uB354\uC758 \uACF5\uAE30\uAC00 \uC774\uACF3\uC73C\uB85C \uBE60\uC838\uB098\uAC00\uC57C \uB85C\uB4DC\uAC00 \uB3CC\uC544\uC62C \uC218 \uC788\uC2B5\uB2C8\uB2E4.",solution:()=>qt([...xu,["v","v32push",360,460],["a","cylsair",440,240]],["s.1>z.in","z.out>v.1","v.2>a.A"]),check(n){if(!n.need([[1,["airsrc"]],[1,["v32push"]],[1,["cylsair"]]]))return;let t=n.one("cylsair"),e=n.one("v32push");n.run(2),n.test(n.pct(t)<5,"\uBC84\uD2BC\uC744 \uB204\uB974\uAE30 \uC804\uC5D0\uB294 \uD6C4\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB204\uB974\uC9C0 \uC54A\uC558\uB294\uB370 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC640 \uC788\uC2B5\uB2C8\uB2E4. 1\uBC88\uACFC 2\uBC88 \uD3EC\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.")&&(n.op(e,1),n.run(3),n.test(n.pct(t)>95,"\uBC84\uD2BC\uC744 \uB204\uB974\uBA74 \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uD569\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB20C\uB7EC\uB3C4 \uC2E4\uB9B0\uB354\uAC00 \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uACF5\uAE30\uAC00 \uBC38\uBE0C 1\uBC88\uAE4C\uC9C0 \uC624\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.")&&(n.op(e,0),n.run(3),n.test(n.pct(t)<5,"\uBC84\uD2BC\uC744 \uB193\uC73C\uBA74 \uC2A4\uD504\uB9C1\uC73C\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB193\uC544\uB3C4 \uB3CC\uC544\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC2E4\uB9B0\uB354\uC758 \uACF5\uAE30\uAC00 3\uBC88\uC73C\uB85C \uBE60\uC838\uC57C \uD569\uB2C8\uB2E4.")))}},{id:"e2",kind:"air",title:"\uBCF5\uB3D9 \uC2E4\uB9B0\uB354 \uC18D\uB3C4 \uC870\uC808",goal:"\uB808\uBC84\uB85C \uC804\uC9C4\xB7\uD6C4\uC9C4\uC744 \uBC14\uAFB8\uACE0, \uBE60\uC838\uB098\uAC00\uB294 \uACF5\uAE30\uB97C \uC870\uC5EC(\uBBF8\uD130 \uC544\uC6C3) \uC804\uC9C4\uC5D0 1\uCD08 \uC774\uC0C1 \uAC78\uB9AC\uAC8C \uD558\uC138\uC694.",parts:["\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB","5/2 \uB808\uBC84 \uBC38\uBE0C","\uD55C\uBC29\uD5A5 \uC720\uB7C9\uC870\uC808\uBC38\uBE0C 2\uAC1C","\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354"],steps:["5/2 \uBC38\uBE0C 4\uBC88\uC740 \uC2E4\uB9B0\uB354 A \uCABD, 2\uBC88\uC740 \uC2E4\uB9B0\uB354 B \uCABD\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4.","\uADF8 \uC0AC\uC774\uC5D0 \uC720\uB7C9\uC870\uC808\uBC38\uBE0C\uB97C \uB123\uC2B5\uB2C8\uB2E4. 2\uBC88\uC774 \uC2E4\uB9B0\uB354 \uCABD, 1\uBC88\uC774 \uBC38\uBE0C \uCABD\uC785\uB2C8\uB2E4.","\uC870\uB9AC\uAC1C \uC5F4\uB9BC\uC744 \uC904\uC774\uBA70 \uC18D\uB3C4\uAC00 \uC5B4\uB5BB\uAC8C \uB2EC\uB77C\uC9C0\uB294\uC9C0 \uBD05\uB2C8\uB2E4."],learn:"\uACF5\uAE09 \uACF5\uAE30\uB97C \uC870\uC774\uBA74 \uC2E4\uB9B0\uB354\uAC00 \uB35C\uCEE5\uAC70\uB9AC\uAE30 \uC27D\uC2B5\uB2C8\uB2E4. \uBC30\uAE30\uB97C \uC870\uC774\uBA74 \uBC18\uB300\uCABD\uC5D0 \uB0A8\uC740 \uC555\uB825\uC774 \uBC1B\uCCD0 \uC8FC\uC5B4 \uBD80\uB4DC\uB7FD\uAC8C \uC6C0\uC9C1\uC785\uB2C8\uB2E4.",solution:()=>qt([...xu,["v","v52lever",360,560],["f1","thrair",440,380,{open:20}],["f2","thrair",540,380,{open:20}],["a","cyldair",450,220]],["s.1>z.in","z.out>v.1","v.4>f1.1","f1.2>a.A","v.2>f2.1","f2.2>a.B"]),check(n){if(!n.need([[1,["airsrc"]],[1,["v52lever"]],[1,["thrair"]],[1,["cyldair"]]]))return;let t=n.one("cyldair"),e=n.one("v52lever");if(n.run(4),!n.test(n.pct(t)<5,"\uB808\uBC84\uB97C \uC6C0\uC9C1\uC774\uAE30 \uC804\uC5D0\uB294 \uD6C4\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4.","\uCC98\uC74C\uBD80\uD130 \uC804\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4. 4\uBC88\uACFC 2\uBC88\uC758 \uD638\uC2A4\uAC00 \uC11C\uB85C \uBC14\uB00C\uC5C8\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694."))return;n.op(e,1);let i=0,s=n.until(()=>(n.pct(t)>30&&n.pct(t)<70&&(i=Math.max(i,n.sim.p(t.id,"B"))),n.pct(t)>98),20);n.test(s,`\uB808\uBC84\uB97C \uC6C0\uC9C1\uC774\uBA74 \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uD569\uB2C8\uB2E4(${(s||0).toFixed(1)}\uCD08).`,"\uB808\uBC84\uB97C \uC6C0\uC9C1\uC5EC\uB3C4 20\uCD08 \uC548\uC5D0 \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC5F0\uACB0\uACFC \uC870\uB9AC\uAC1C \uC5F4\uB9BC\uC744 \uD655\uC778\uD558\uC138\uC694.")&&n.test(s>=1,"\uC804\uC9C4 \uC2DC\uAC04\uC774 1\uCD08 \uC774\uC0C1\uC785\uB2C8\uB2E4.",`\uC804\uC9C4\uC774 ${s.toFixed(1)}\uCD08\uB85C \uB108\uBB34 \uBE60\uB985\uB2C8\uB2E4. \uC870\uB9AC\uAC1C\uB97C \uB354 \uC870\uC774\uC138\uC694.`)&&n.test(i>1,"\uBC30\uAE30 \uCABD \uC555\uB825\uC774 \uB0A8\uC544 \uC788\uC5B4 \uBBF8\uD130 \uC544\uC6C3 \uBC29\uC2DD\uC774 \uB9DE\uC2B5\uB2C8\uB2E4.","\uACF5\uAE09 \uCABD\uC744 \uC870\uC774\uACE0 \uC788\uC2B5\uB2C8\uB2E4. \uC720\uB7C9\uC870\uC808\uBC38\uBE0C 2\uBC88\uC774 \uC2E4\uB9B0\uB354 \uCABD\uC744 \uD5A5\uD558\uAC8C \uD558\uACE0, \uC2E4\uB9B0\uB354 B \uCABD \uBC30\uAE30\uB97C \uC870\uC774\uC138\uC694.")&&(n.op(e,0),n.test(n.until(()=>n.pct(t)<2,20),"\uB808\uBC84\uB97C \uB418\uB3CC\uB9AC\uBA74 \uD6C4\uC9C4\uD569\uB2C8\uB2E4.","\uB808\uBC84\uB97C \uB418\uB3CC\uB824\uB3C4 \uD6C4\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."))}},{id:"e3",kind:"air",title:"\uC591\uC190 \uC548\uC804 \uC870\uC791",goal:"\uBC84\uD2BC \uB450 \uAC1C\uB97C \uBAA8\uB450 \uB20C\uB7EC\uC57C\uB9CC \uD504\uB808\uC2A4 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC624\uAC8C \uD558\uC138\uC694. \uD558\uB098\uB77C\uB3C4 \uB193\uC73C\uBA74 \uBC14\uB85C \uB3CC\uC544\uC640\uC57C \uD569\uB2C8\uB2E4.",parts:["\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB","3/2 \uB204\uB984 \uBC84\uD2BC \uBC38\uBE0C 2\uAC1C","\uC774\uC555 \uBC38\uBE0C(AND)","5/2 \uC2F1\uAE00 \uD30C\uC77C\uB7FF \uBC38\uBE0C","\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354"],steps:["\uBC84\uD2BC \uBC38\uBE0C \uB450 \uAC1C\uC758 1\uBC88\uC5D0 \uACF5\uAE30\uB97C \uACF5\uAE09\uD569\uB2C8\uB2E4.","\uB450 \uBC38\uBE0C\uC758 2\uBC88\uC744 \uC774\uC555 \uBC38\uBE0C X, Y\uC5D0 \uAC01\uAC01 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uC774\uC555 \uBC38\uBE0C A\uB97C 5/2 \uBC38\uBE0C 14\uBC88(\uD30C\uC77C\uB7FF)\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","5/2 \uBC38\uBE0C 1\uBC88\uC5D0 \uACF5\uAE30\uB97C \uACF5\uAE09\uD558\uACE0 4\uBC88, 2\uBC88\uC744 \uC2E4\uB9B0\uB354 A, B\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.",'\uBC84\uD2BC\uC744 \uB3D9\uC2DC\uC5D0 \uB204\uB974\uB824\uBA74 \uC870\uC791 \uD0ED\uC758 "\uB204\uB978 \uCC44 \uACE0\uC815"\uC744 \uC501\uB2C8\uB2E4.'],learn:"\uC774\uC555 \uBC38\uBE0C\uB294 \uB450 \uC2E0\uD638\uAC00 \uBAA8\uB450 \uC788\uC744 \uB54C\uB9CC \uD1B5\uACFC\uC2DC\uD0B5\uB2C8\uB2E4. \uC791\uC740 \uC2E0\uD638 \uACF5\uAE30\uB85C \uD070 \uBC38\uBE0C\uB97C \uC6C0\uC9C1\uC774\uB294 \uAC83\uC774 \uD30C\uC77C\uB7FF \uC870\uC791\uC785\uB2C8\uB2E4.",solution:()=>qt([["s","airsrc",60,780],["z","frl",180,720],["b1","v32push",340,620],["b2","v32push",640,620],["l","and",490,480],["v","v52pilot",620,320],["a","cyldair",700,120]],["s.1>z.in","z.out>b1.1","z.out>b2.1","b1.2>l.X","b2.2>l.Y","l.A>v.14","z.out>v.1","v.4>a.A","v.2>a.B"]),check(n){if(!n.need([[1,["airsrc"]],[2,["v32push"]],[1,["cyldair","cylsair"],"\uACF5\uC555 \uC2E4\uB9B0\uB354"]]))return;let t=n.one("cyldair","cylsair"),[e,i]=n.all("v32push");if(n.run(2),!!n.test(n.pct(t)<5,"\uCC98\uC74C\uC5D0\uB294 \uD6C4\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB204\uB974\uAE30 \uC804\uC5D0 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC640 \uC788\uC2B5\uB2C8\uB2E4.")){for(let[s,r]of[[e,e.label],[i,i.label]]){if(n.op(s,1),n.run(2.5),!n.test(n.pct(t)<5,`${r} \uD558\uB098\uB9CC \uB204\uB974\uBA74 \uC6C0\uC9C1\uC774\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.`,`${r} \uD558\uB098\uB9CC \uB20C\uB800\uB294\uB370 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC635\uB2C8\uB2E4. \uC704\uD5D8\uD569\uB2C8\uB2E4! \uC774\uC555 \uBC38\uBE0C\uB97C \uD655\uC778\uD558\uC138\uC694.`))return;n.op(s,0),n.run(1)}n.op(e,1),n.op(i,1),n.run(3),n.test(n.pct(t)>95,"\uB458 \uB2E4 \uB204\uB974\uBA74 \uC804\uC9C4\uD569\uB2C8\uB2E4.","\uB458 \uB2E4 \uB20C\uB7EC\uB3C4 \uC804\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC774\uC555 \uBC38\uBE0C A\uC5D0\uC11C \uB098\uC628 \uC2E0\uD638\uAC00 14\uBC88\uC5D0 \uC624\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.")&&(n.op(i,0),n.run(3),n.test(n.pct(t)<5,"\uD558\uB098\uB97C \uB193\uC73C\uBA74 \uB3CC\uC544\uC635\uB2C8\uB2E4.","\uD558\uB098\uB97C \uB193\uC544\uB3C4 \uB3CC\uC544\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."))}}},{id:"e4",kind:"air",title:"\uACF5\uC555 \uC790\uB3D9 \uBCF5\uADC0",goal:"\uC2DC\uC791 \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB204\uB974\uBA74 \uC2E4\uB9B0\uB354\uAC00 \uB05D\uAE4C\uC9C0 \uB098\uAC14\uB2E4\uAC00 \uC2A4\uC2A4\uB85C \uB3CC\uC544\uC624\uAC8C \uD558\uC138\uC694.",parts:["\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB","3/2 \uB204\uB984 \uBC84\uD2BC \uBC38\uBE0C","3/2 \uB864\uB7EC \uBC38\uBE0C(\uC804\uC9C4 \uB05D)","5/2 \uB354\uBE14 \uD30C\uC77C\uB7FF \uBC38\uBE0C","\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354"],steps:["\uB204\uB984 \uBC84\uD2BC \uBC38\uBE0C 2\uBC88\uC744 5/2 \uBC38\uBE0C 14\uBC88\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uB864\uB7EC \uBC38\uBE0C 2\uBC88\uC744 5/2 \uBC38\uBE0C 12\uBC88\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.",'\uB864\uB7EC \uBC38\uBE0C \uC124\uC815\uC5D0\uC11C \uAC10\uC9C0 \uC704\uCE58\uB97C "\uC804\uC9C4 \uB05D"\uC73C\uB85C \uB461\uB2C8\uB2E4.',"\uC138 \uBC38\uBE0C\uC758 1\uBC88\uC5D0 \uBAA8\uB450 \uACF5\uAE30\uB97C \uACF5\uAE09\uD569\uB2C8\uB2E4."],learn:"\uB354\uBE14 \uD30C\uC77C\uB7FF \uBC38\uBE0C\uB294 \uB9C8\uC9C0\uB9C9 \uC2E0\uD638\uB97C \uAE30\uC5B5\uD569\uB2C8\uB2E4. \uADF8\uB798\uC11C \uBC84\uD2BC\uC744 \uBC14\uB85C \uB193\uC544\uB3C4 \uC2E4\uB9B0\uB354\uB294 \uB05D\uAE4C\uC9C0 \uAC11\uB2C8\uB2E4.",solution:()=>qt([["s","airsrc",60,780],["z","frl",180,720],["b","v32push",340,600],["r","v32roller",760,600,{cyl:"A",at:"out"}],["v","v52pilot2",560,380],["a","cyldair",650,160]],["s.1>z.in","z.out>b.1","z.out>r.1","z.out>v.1","b.2>v.14","r.2>v.12","v.4>a.A","v.2>a.B"]),check(n){if(!n.need([[1,["airsrc"]],[1,["v32push"]],[1,["v32roller"]],[1,["v52pilot2"]],[1,["cyldair"]]]))return;let t=n.one("cyldair"),e=n.one("v32push");if(n.run(2),!!n.test(n.pct(t)<5,"\uCC98\uC74C\uC5D0\uB294 \uD6C4\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4.","\uC2DC\uC791 \uC804\uC5D0 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC640 \uC788\uC2B5\uB2C8\uB2E4.")){for(let i of["\uCCAB \uBC88\uC9F8","\uB450 \uBC88\uC9F8"]){if(n.op(e,1),n.run(.2),n.op(e,0),!n.test(n.until(()=>n.pct(t)>97,5),`${i}: \uC9E7\uAC8C \uB20C\uB7EC\uB3C4 \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uD569\uB2C8\uB2E4.`,"\uC9E7\uAC8C \uB204\uB974\uBA74 \uB05D\uAE4C\uC9C0 \uAC00\uC9C0 \uBABB\uD569\uB2C8\uB2E4. \uBC84\uD2BC \uC2E0\uD638\uAC00 14\uBC88\uC73C\uB85C \uAC00\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.")||!n.test(n.until(()=>n.pct(t)<3,5),`${i}: \uC804\uC9C4 \uB05D\uC5D0\uC11C \uC2A4\uC2A4\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4.`,"\uC804\uC9C4 \uB05D\uC5D0\uC11C \uB3CC\uC544\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uB864\uB7EC \uBC38\uBE0C \uC2E0\uD638\uAC00 12\uBC88\uC73C\uB85C \uAC00\uB294\uC9C0, \uAC10\uC9C0 \uC704\uCE58\uAC00 \uC804\uC9C4 \uB05D\uC778\uC9C0 \uD655\uC778\uD558\uC138\uC694."))return;n.run(1)}n.test(n.pct(t)<5,"\uD55C \uBC88 \uC655\uBCF5\uD55C \uB4A4 \uBA48\uCDA5\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB204\uB974\uC9C0 \uC54A\uC544\uB3C4 \uACC4\uC18D \uC6C0\uC9C1\uC785\uB2C8\uB2E4. \uD55C \uBC88\uB9CC \uC655\uBCF5\uD574\uC57C \uD569\uB2C8\uB2E4.")}}},{id:"e5",kind:"oil",title:"\uC720\uC555 \uAE30\uBCF8 \uD68C\uB85C",goal:"\uB808\uBC84\uB85C \uC720\uC555 \uC2E4\uB9B0\uB354\uB97C \uC804\uC9C4\xB7\uC815\uC9C0\xB7\uD6C4\uC9C4\uC2DC\uD0A4\uACE0, \uB9B4\uB9AC\uD504 \uBC38\uBE0C\uB85C \uCD5C\uACE0 \uC555\uB825\uC744 60 bar \uC544\uB798\uB85C \uB9C9\uC73C\uC138\uC694.",parts:["\uC720\uC555 \uD30C\uC6CC \uC720\uB2DB","\uB9B4\uB9AC\uD504 \uBC38\uBE0C","4/3 \uB808\uBC84 \uBC38\uBE0C","\uC720\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354","\uC555\uB825\uACC4"],steps:["\uD38C\uD504 P\uB97C 4/3 \uBC38\uBE0C P\uC5D0, \uBC38\uBE0C T\uB97C \uD0F1\uD06C T\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uB9B4\uB9AC\uD504 \uBC38\uBE0C\uB97C \uD38C\uD504 P\uC640 \uD0F1\uD06C T \uC0AC\uC774\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4. \uAC00\uC7A5 \uBA3C\uC800 \uD574\uC57C \uD560 \uC548\uC804 \uC7A5\uCE58\uC785\uB2C8\uB2E4.","\uBC38\uBE0C A, B\uB97C \uC2E4\uB9B0\uB354 A, B\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uC555\uB825\uACC4\uB97C \uD38C\uD504 P \uCABD\uC5D0 \uC5F0\uACB0\uD558\uACE0, \uC2E4\uB9B0\uB354\uAC00 \uB05D\uC5D0 \uB2FF\uC558\uC744 \uB54C \uC555\uB825\uC744 \uBD05\uB2C8\uB2E4."],learn:"\uD38C\uD504\uB294 \uC555\uB825\uC774 \uC544\uB2C8\uB77C \uC720\uB7C9\uC744 \uB9CC\uB4ED\uB2C8\uB2E4. \uC555\uB825\uC740 \uB9C9\uD788\uAC70\uB098 \uBD80\uD558\uAC00 \uAC78\uB9B4 \uB54C \uC0DD\uAE41\uB2C8\uB2E4. \uADF8\uB798\uC11C \uB9B4\uB9AC\uD504 \uBC38\uBE0C \uC5C6\uC774 \uB9C9\uD788\uBA74 \uC704\uD5D8\uD569\uB2C8\uB2E4.",solution:()=>qt([["u","pump",340,720],["r","relief",380,540,{set:50}],["g","gaugeoil",240,480],["v","v43lever",330,340],["a","cyldoil",420,120]],["u.P>v.P","v.T>u.T","r.P>u.P","r.T>u.T","g.1>u.P","v.A>a.A","v.B>a.B"]),check(n){if(!n.need([[1,["pump"]],[1,["relief"]],[1,["v43lever"]],[1,["cyldoil"]]]))return;let t=n.one("cyldoil"),e=n.one("v43lever");n.run(1);let i=()=>n.test(n.maxP<62,`\uCD5C\uACE0 \uC555\uB825\uC774 ${n.maxP.toFixed(0)} bar\uB85C \uC548\uC804\uD569\uB2C8\uB2E4.`,`\uD38C\uD504 \uC555\uB825\uC774 ${n.maxP.toFixed(0)} bar\uAE4C\uC9C0 \uC62C\uB77C\uAC11\uB2C8\uB2E4. \uB9B4\uB9AC\uD504 \uBC38\uBE0C \uC5F0\uACB0\uACFC \uC124\uC815 \uC555\uB825\uC744 \uD655\uC778\uD558\uC138\uC694.`);if(n.maxP>62){i();return}if(n.op(e,-1),!n.test(n.until(()=>n.pct(t)>45,8),"\uB808\uBC84\uB97C \uC67C\uCABD\uC73C\uB85C \uBC00\uBA74 \uC804\uC9C4\uD569\uB2C8\uB2E4.","\uB808\uBC84\uB97C \uC67C\uCABD\uC73C\uB85C \uBC00\uC5B4\uB3C4 \uC804\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uBC38\uBE0C A\uAC00 \uC2E4\uB9B0\uB354 A\uC5D0 \uC5F0\uACB0\uB418\uC5C8\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694."))return;n.op(e,0),n.run(.3);let s=n.pct(t);n.run(2),n.test(Math.abs(n.pct(t)-s)<3&&s<90,"\uC911\uB9BD\uC5D0 \uB450\uBA74 \uADF8 \uC790\uB9AC\uC5D0 \uBA48\uCDA5\uB2C8\uB2E4.",'\uC911\uB9BD\uC5D0 \uB450\uC5B4\uB3C4 \uBA48\uCD94\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC911\uB9BD \uC704\uCE58\uB97C "\uC62C\uD3EC\uD2B8 \uBE14\uB85D"\uC73C\uB85C \uD574 \uBCF4\uC138\uC694.')&&(n.op(e,-1),n.run(6),n.op(e,1),n.test(n.until(()=>n.pct(t)<2,10),"\uB808\uBC84\uB97C \uC624\uB978\uCABD\uC73C\uB85C \uBC00\uBA74 \uD6C4\uC9C4\uD569\uB2C8\uB2E4.","\uB808\uBC84\uB97C \uC624\uB978\uCABD\uC73C\uB85C \uBC00\uC5B4\uB3C4 \uD6C4\uC9C4\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. B\uC640 T\uC758 \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.")&&(n.run(1),i()))}},{id:"e6",kind:"oil",title:"\uBD80\uD558 \uBD99\uC7A1\uAE30",goal:"3000 N \uC774\uC0C1\uC758 \uC9D0\uC744 \uB4E0 \uCC44 \uC911\uB9BD\uC5D0 \uB450\uC5B4\uB3C4 5\uCD08 \uB3D9\uC548 \uCC98\uC9C0\uC9C0 \uC54A\uAC8C \uD558\uC138\uC694.",parts:["\uC720\uC555 \uD30C\uC6CC \uC720\uB2DB","\uB9B4\uB9AC\uD504 \uBC38\uBE0C","4/3 \uB808\uBC84 \uBC38\uBE0C(\uC911\uB9BD A\xB7B\u2013T \uC5F0\uACB0)","\uD30C\uC77C\uB7FF \uCCB4\uD06C \uBC38\uBE0C","\uC720\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354"],steps:["\uACFC\uC81C 5\uC758 \uD68C\uB85C\uC5D0\uC11C \uBC38\uBE0C A\uC640 \uC2E4\uB9B0\uB354 A \uC0AC\uC774\uC5D0 \uD30C\uC77C\uB7FF \uCCB4\uD06C \uBC38\uBE0C\uB97C \uB123\uC2B5\uB2C8\uB2E4(A\uAC00 \uBC38\uBE0C \uCABD, B\uAC00 \uC2E4\uB9B0\uB354 \uCABD).","\uD30C\uC77C\uB7FF X\uB97C \uBC38\uBE0C B \uCABD \uD638\uC2A4\uC5D0 \uC5F0\uACB0\uD569\uB2C8\uB2E4.","\uC2E4\uB9B0\uB354 \uBD80\uD558\uB97C 3000 N \uC774\uC0C1\uC73C\uB85C \uB461\uB2C8\uB2E4.",'4/3 \uBC38\uBE0C\uC758 \uC911\uB9BD \uC704\uCE58\uB97C "A\xB7B\u2013T \uC5F0\uACB0"\uB85C \uBC14\uAFD4 \uD30C\uC77C\uB7FF \uC555\uB825\uC774 \uBE60\uC9C0\uAC8C \uD569\uB2C8\uB2E4.'],learn:"\uC2A4\uD480 \uBC38\uBE0C\uB294 \uD2C8\uC0C8\uB85C \uAE30\uB984\uC774 \uC870\uAE08\uC529 \uC0D9\uB2C8\uB2E4. \uC9D0\uC744 \uC624\uB798 \uBD99\uC7A1\uC73C\uB824\uBA74 \uBCFC\uC774 \uC790\uB9AC\uB97C \uC644\uC804\uD788 \uB9C9\uB294 \uCCB4\uD06C \uBC38\uBE0C\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4.",solution:()=>qt([["u","pump",340,770],["r","relief",380,620,{set:60}],["v","v43lever",330,440,{center:"float"}],["c","pocheck",420,270],["a","cyldoil",420,100,{load:4e3}]],["u.P>v.P","v.T>u.T","r.P>u.P","r.T>u.T","v.A>c.A","c.B>a.A","v.B>a.B","c.X>v.B"]),check(n){if(!n.need([[1,["pump"]],[1,["relief"]],[1,["v43lever"]],[1,["pocheck"]],[1,["cyldoil"]]]))return;let t=n.one("cyldoil"),e=n.one("v43lever");if(!n.test(t.params.load>=3e3,`\uBD80\uD558\uAC00 ${t.params.load} N\uC785\uB2C8\uB2E4.`,`\uC2E4\uB9B0\uB354 \uBD80\uD558\uAC00 ${t.params.load} N\uC785\uB2C8\uB2E4. 3000 N \uC774\uC0C1\uC73C\uB85C \uC62C\uB9AC\uC138\uC694.`)||(n.run(.5),n.op(e,-1),!n.test(n.until(()=>n.pct(t)>60,10),"\uC9D0\uC744 \uB4E4\uACE0 \uC804\uC9C4\uD569\uB2C8\uB2E4.","\uC9D0\uC744 \uB4E4\uACE0 60% \uC704\uCE58\uAE4C\uC9C0 \uC62C\uB77C\uAC00\uC9C0 \uBABB\uD569\uB2C8\uB2E4. \uB9B4\uB9AC\uD504 \uC124\uC815 \uC555\uB825\uACFC \uBC30\uC120\uC744 \uD655\uC778\uD558\uC138\uC694.")))return;n.op(e,0),n.run(.5);let i=n.pct(t);n.run(5);let s=i-n.pct(t);n.test(Math.abs(s)<.5&&i<98,"5\uCD08 \uB3D9\uC548 \uCC98\uC9C0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",`5\uCD08 \uB3D9\uC548 ${Math.abs(s).toFixed(1)}% \uC6C0\uC9C1\uC600\uC2B5\uB2C8\uB2E4. \uD30C\uC77C\uB7FF \uCCB4\uD06C \uBC38\uBE0C \uBC29\uD5A5\uACFC, \uC911\uB9BD\uC5D0\uC11C X\uC758 \uC555\uB825\uC774 \uBE60\uC9C0\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.`)&&(n.op(e,1),n.test(n.until(()=>n.pct(t)<3,15),"\uB0B4\uB9B4 \uB54C\uB294 \uD30C\uC77C\uB7FF \uC2E0\uD638\uB85C \uC5F4\uB824 \uB0B4\uB824\uC635\uB2C8\uB2E4.","\uB0B4\uB824\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uD30C\uC77C\uB7FF X\uB97C \uBC38\uBE0C B \uCABD\uC5D0 \uC5F0\uACB0\uD558\uC138\uC694.")&&n.test(n.maxP<100,"\uC555\uB825\uC774 \uC548\uC804\uD55C \uBC94\uC704\uC785\uB2C8\uB2E4.",`\uD38C\uD504 \uC555\uB825\uC774 ${n.maxP.toFixed(0)} bar\uAE4C\uC9C0 \uC62C\uB77C\uAC11\uB2C8\uB2E4. \uB9B4\uB9AC\uD504 \uBC38\uBE0C\uB97C \uD655\uC778\uD558\uC138\uC694.`))}},{id:"e7",kind:"elec",title:"\uC804\uAE30 \uC790\uAE30 \uC720\uC9C0 \uD68C\uB85C",goal:"\uC2DC\uC791 \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB204\uB974\uBA74 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC628 \uCC44 \uC720\uC9C0\uB418\uACE0, \uC815\uC9C0 \uBC84\uD2BC\uC744 \uB204\uB974\uBA74 \uB3CC\uC544\uC624\uAC8C \uD558\uC138\uC694.",parts:["24 V \uC804\uC6D0","\uB204\uB984 \uBC84\uD2BC a\uC811\uC810(\uC2DC\uC791)","\uB204\uB984 \uBC84\uD2BC b\uC811\uC810(\uC815\uC9C0)","\uB9B4\uB808\uC774","5/2 \uC2F1\uAE00 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C","\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354","\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB"],steps:["+24 V \u2192 \uC815\uC9C0(1\u20132) \u2192 \uC2DC\uC791(3\u20134) \u2192 \uB9B4\uB808\uC774 A1, \uB9B4\uB808\uC774 A2 \u2192 0 V \uC21C\uC11C\uB85C \uC787\uC2B5\uB2C8\uB2E4.","\uB9B4\uB808\uC774 11\uC744 \uC815\uC9C0 \uBC84\uD2BC 2\uBC88\uC5D0, 14\uB97C A1\uC5D0 \uC774\uC5B4 \uC2DC\uC791 \uBC84\uD2BC\uACFC \uB098\uB780\uD788 \uB9CC\uB4ED\uB2C8\uB2E4. \uC774\uAC83\uC774 \uC790\uAE30 \uC720\uC9C0\uC785\uB2C8\uB2E4.","+24 V \u2192 \uB9B4\uB808\uC774 21\u201324 \u2192 \uC194\uB808\uB178\uC774\uB4DC a+, a\u2212 \u2192 0 V\uB85C \uC787\uC2B5\uB2C8\uB2E4.","\uACF5\uC555 \uCABD\uC740 5/2 \uBC38\uBE0C\uB85C \uC2E4\uB9B0\uB354\uB97C \uC5F0\uACB0\uD569\uB2C8\uB2E4."],learn:"\uB9B4\uB808\uC774\uAC00 \uC790\uAE30 \uC811\uC810\uC73C\uB85C \uC2A4\uC2A4\uB85C \uC804\uAE30\uB97C \uC774\uC5B4 \uBC1B\uC544, \uBC84\uD2BC\uC744 \uB193\uC544\uB3C4 \uCF1C\uC838 \uC788\uC2B5\uB2C8\uB2E4. \uC815\uC804\uB418\uBA74 \uAEBC\uC9C0\uBBC0\uB85C \uB2E4\uC2DC \uCF1C\uC838\uB3C4 \uAC11\uC790\uAE30 \uC6C0\uC9C1\uC774\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",solution:()=>qt([["e","power24",60,80],["x","btnnc",260,120],["b","btnno",260,260],["k","relay",400,400],["s","airsrc",800,780],["z","frl",920,700],["v","v52sol",1060,480],["a","cyldair",1150,240]],["e.+>x.1","x.2>b.3","b.4>k.A1","k.A2>e.-","k.11>x.2","k.14>k.A1","e.+>k.21","k.24>v.a+","v.a->e.-","s.1>z.in","z.out>v.1","v.4>a.A","v.2>a.B"]),check(n){if(!n.need([[1,["power24"]],[1,["btnno"]],[1,["btnnc"]],[1,["relay"]],[1,["v52sol","v32sol"],"\uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C"],[1,["cyldair","cylsair"],"\uACF5\uC555 \uC2E4\uB9B0\uB354"],[1,["airsrc"]]]))return;let t=n.one("cyldair","cylsair"),e=n.one("btnno"),i=n.one("btnnc");n.run(2),n.test(!n.sim.short,"\uD569\uC120\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.","+24 V\uC640 0 V\uAC00 \uD569\uC120\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC804\uAE30\uB294 \uBC18\uB4DC\uC2DC \uCF54\uC77C\uC774\uB098 \uD45C\uC2DC\uB4F1\uC744 \uAC70\uCCD0\uC57C \uD569\uB2C8\uB2E4.")&&n.test(n.pct(t)<5,"\uC2DC\uC791 \uC804\uC5D0\uB294 \uD6C4\uC9C4\uD574 \uC788\uC2B5\uB2C8\uB2E4.","\uC2DC\uC791 \uBC84\uD2BC\uC744 \uB204\uB974\uAE30 \uC804\uC5D0 \uC2E4\uB9B0\uB354\uAC00 \uB098\uC640 \uC788\uC2B5\uB2C8\uB2E4.")&&(n.op(e,1),n.run(.3),n.test(!n.sim.short,"\uC2DC\uC791 \uBC84\uD2BC\uC744 \uB20C\uB7EC\uB3C4 \uD569\uC120\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.","\uC2DC\uC791 \uBC84\uD2BC\uC744 \uB204\uB974\uBA74 \uD569\uC120\uB429\uB2C8\uB2E4.")&&(n.op(e,0),n.run(3),n.test(n.pct(t)>95,"\uBC84\uD2BC\uC744 \uB193\uC544\uB3C4 \uC804\uC9C4 \uC0C1\uD0DC\uB97C \uC720\uC9C0\uD569\uB2C8\uB2E4.","\uBC84\uD2BC\uC744 \uB193\uC73C\uBA74 \uC720\uC9C0\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uB9B4\uB808\uC774 11\u201314 \uC811\uC810\uC744 \uC2DC\uC791 \uBC84\uD2BC\uACFC \uB098\uB780\uD788 \uC5F0\uACB0\uD558\uC138\uC694.")&&(n.op(i,1),n.run(.3),n.op(i,0),n.run(3),n.test(n.pct(t)<5,"\uC815\uC9C0 \uBC84\uD2BC\uC744 \uB204\uB974\uBA74 \uB3CC\uC544\uC640 \uBA48\uCDB0 \uC788\uC2B5\uB2C8\uB2E4.","\uC815\uC9C0 \uBC84\uD2BC\uC744 \uB20C\uB7EC\uB3C4 \uB3CC\uC544\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC815\uC9C0 \uBC84\uD2BC\uC774 \uC720\uC9C0 \uD68C\uB85C\uAE4C\uC9C0 \uB04A\uC5B4\uC57C \uD569\uB2C8\uB2E4."))))}},{id:"e8",kind:"elec",title:"\uC804\uAE30 \uC5F0\uC18D \uC655\uBCF5",goal:"\uC2A4\uC704\uCE58\uB97C \uCF1C\uBA74 \uC2E4\uB9B0\uB354\uAC00 \uACC4\uC18D \uC655\uBCF5\uD558\uACE0, \uB044\uBA74 \uD6C4\uC9C4\uD574\uC11C \uBA48\uCD94\uAC8C \uD558\uC138\uC694.",parts:["24 V \uC804\uC6D0","\uC720\uC9C0\uD615 \uC2A4\uC704\uCE58","\uB9AC\uBC0B \uC2A4\uC704\uCE58 2\uAC1C(\uD6C4\uC9C4 \uB05D\xB7\uC804\uC9C4 \uB05D)","5/2 \uB354\uBE14 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C","\uACF5\uC555 \uBCF5\uB3D9 \uC2E4\uB9B0\uB354","\uD55C\uBC29\uD5A5 \uC720\uB7C9\uC870\uC808\uBC38\uBE0C(\uC120\uD0DD)","\uC555\uCD95\uACF5\uAE30\uC6D0","\uC11C\uBE44\uC2A4 \uC720\uB2DB"],steps:["+24 V \u2192 \uC2A4\uC704\uCE58 \u2192 \uD6C4\uC9C4 \uB05D \uB9AC\uBC0B 1\u20134 \u2192 \uC194\uB808\uB178\uC774\uB4DC a+ \uB85C \uC787\uC2B5\uB2C8\uB2E4.","+24 V \u2192 \uC804\uC9C4 \uB05D \uB9AC\uBC0B 1\u20134 \u2192 \uC194\uB808\uB178\uC774\uB4DC b+ \uB85C \uC787\uC2B5\uB2C8\uB2E4.","a\u2212\uC640 b\u2212\uB294 0 V\uC5D0 \uC787\uC2B5\uB2C8\uB2E4.","\uC2A4\uC704\uCE58\uB97C \uCF1C \uC655\uBCF5\uC744 \uD655\uC778\uD558\uACE0, \uC720\uB7C9\uC870\uC808\uBC38\uBE0C\uB85C \uC18D\uB3C4\uB97C \uB9DE\uCDA5\uB2C8\uB2E4."],learn:"\uB05D\uC5D0 \uB3C4\uCC29\uD588\uB2E4\uB294 \uC2E0\uD638\uAC00 \uB2E4\uC74C \uB3D9\uC791\uC744 \uC2DC\uC791\uC2DC\uD0B5\uB2C8\uB2E4. \uC774\uAC83\uC774 \uC2DC\uD000\uC2A4 \uC81C\uC5B4\uC758 \uAE30\uBCF8\uC785\uB2C8\uB2E4. \uC2DC\uAC04\uC774 \uC544\uB2C8\uB77C \uC704\uCE58\uB85C \uC774\uC5B4\uC9C0\uBBC0\uB85C \uBD80\uD558\uAC00 \uBC14\uB00C\uC5B4\uB3C4 \uC21C\uC11C\uAC00 \uC5B4\uAE0B\uB098\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",solution:()=>qt([["e","power24",60,80],["w","switch",240,140],["l1","limit",250,300,{cyl:"A",at:"in"}],["l2","limit",420,300,{cyl:"A",at:"out"}],["s","airsrc",620,800],["z","frl",740,740],["v","v52sol2",820,560],["f1","thrair",900,390,{open:40}],["f2","thrair",1010,390,{open:40}],["a","cyldair",920,200]],["e.+>w.3","w.4>l1.1","l1.4>v.a+","e.+>l2.1","l2.4>v.b+","v.a->e.-","v.b->e.-","s.1>z.in","z.out>v.1","v.4>f1.1","f1.2>a.A","v.2>f2.1","f2.2>a.B"]),check(n){if(!n.need([[1,["power24"]],[1,["switch"]],[2,["limit"]],[1,["v52sol2","v52sol"],"5/2 \uC194\uB808\uB178\uC774\uB4DC \uBC38\uBE0C"],[1,["cyldair"]],[1,["airsrc"]]]))return;let t=n.one("cyldair"),e=n.one("switch");if(n.run(3),!n.test(!n.sim.short,"\uD569\uC120\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.","+24 V\uC640 0 V\uAC00 \uD569\uC120\uB418\uC5C8\uC2B5\uB2C8\uB2E4.")||!n.test(n.pct(t)<5,"\uC2A4\uC704\uCE58\uB97C \uCF1C\uAE30 \uC804\uC5D0\uB294 \uBA48\uCDB0 \uC788\uC2B5\uB2C8\uB2E4.","\uC2A4\uC704\uCE58\uB97C \uCF1C\uAE30 \uC804\uC5D0 \uC2E4\uB9B0\uB354\uAC00 \uC6C0\uC9C1\uC785\uB2C8\uB2E4."))return;n.op(e,1);for(let s=1;s<=3;s++)if(!n.test(n.until(()=>n.pct(t)>97,10),`${s}\uBC88\uC9F8 \uC804\uC9C4.`,`${s}\uBC88\uC9F8 \uC804\uC9C4\uC744 \uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uD6C4\uC9C4 \uB05D \uB9AC\uBC0B\uACFC a \uC194\uB808\uB178\uC774\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.`)||!n.test(n.until(()=>n.pct(t)<3,10),`${s}\uBC88\uC9F8 \uD6C4\uC9C4.`,`${s}\uBC88\uC9F8 \uD6C4\uC9C4\uC744 \uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC804\uC9C4 \uB05D \uB9AC\uBC0B\uACFC b \uC194\uB808\uB178\uC774\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.`))return;n.op(e,0),n.run(10);let i=n.pct(t);n.run(3),n.test(i<5&&n.pct(t)<5,"\uC2A4\uC704\uCE58\uB97C \uB044\uBA74 \uD6C4\uC9C4\uD574\uC11C \uBA48\uCDA5\uB2C8\uB2E4.","\uC2A4\uC704\uCE58\uB97C \uAEBC\uB3C4 \uD6C4\uC9C4 \uC704\uCE58\uC5D0\uC11C \uBA48\uCD94\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.")}}];function yu(n,t){let e=new ic(t);return n.check(e),{pass:e.out.length>1&&e.out.every(i=>i.ok),items:e.out}}var $t=(n,t="a")=>{let e=n.byId.get(t);return n.st[t].x/(e.params.stroke/1e3)*100},ie=(n,t="g")=>n.p(t,"1"),tn=(n,t,e)=>Math.abs(n-t)<=e,D_=(n,t,e)=>{let i=n.t;return n.run(e,()=>!t())?null:n.t-i},U_=(n,t)=>()=>qt([["s","airsrc",0,200,{p:6}],["t",n,60,60,t],["g","gaugeair",250,-60]],["s.1>t.1","t.2>g.1"]),N_=n=>()=>qt([["s","airsrc",20,340,{p:6}],["t",n,60,180],["a","cyldair",130,0,{load:0}]],["s.1>t.1","t.4>a.A","t.2>a.B"]),vu=n=>()=>qt([["s","airsrc",190,360,{p:6}],["x","v32push",0,210],["y","v32push",290,210],["t",n,180,80],["g","gaugeair",330,0]],["s.1>x.1","s.1>y.1","x.2>t.X","y.2>t.Y","t.A>g.1"]),ir=(n,t,e={})=>qt([["u","pump",0,380],["r","relief",40,250,{set:50}],["v","v43lever",-60,120,{center:e.center||"closed"}],...n],["u.P>v.P","v.T>u.T","r.P>u.P","r.T>u.T",...t]),Po=(n,t,e)=>()=>qt([["e","power24",0,60],["t",n,130,30],["h","lamp",140,150]],[`e.+>t.${t}`,`t.${e}>h.X1`,"h.X2>e.-"]),Fe=n=>!!n.st.h.lit,fi={airsrc:{rig:()=>qt([["t","airsrc",40,130],["g","gaugeair",180,20]],["t.1>g.1"]),tasks:[["\uACF5\uAE09 \uC555\uB825\uC744 4 bar\uB85C \uB0AE\uCD94\uAE30",n=>tn(ie(n),4,.1)],["\uB2E4\uC2DC 8 bar\uAE4C\uC9C0 \uC62C\uB9AC\uAE30",n=>ie(n)>7.9]]},frl:{rig:()=>qt([["s","airsrc",0,130,{p:8}],["t","frl",100,70],["g","gaugeair",250,0],["g2","gaugeair",0,0]],["s.1>t.in","t.out>g.1","g2.1>s.1"]),knobs:[["s","p"]],tasks:[["\uC124\uC815 \uC555\uB825\uC744 4 bar\uB85C \uB9DE\uCD94\uAE30",n=>tn(ie(n),4,.15)],["\uACF5\uAE09 \uC555\uB825\uC744 10 bar\uB85C \uC62C\uB824\uB3C4 \uCD9C\uAD6C\uAC00 4 bar\uC778\uC9C0 \uBCF4\uAE30",n=>n.p("s","1")>9.8&&tn(ie(n),4,.15)],["\uACF5\uAE09\uC744 3 bar\uB85C \uB0AE\uCDB0, \uACF5\uAE09\uBCF4\uB2E4 \uB192\uAC8C\uB294 \uBABB \uB9CC\uB4DC\uB294 \uAC83 \uBCF4\uAE30",n=>n.p("s","1")<3.1&&ie(n)<3.1]],curve:{x:["s","p"],xs:[3,4,5,6,7,8,9,10],xl:"\uACF5\uAE09 \uC555\uB825 (bar)",yl:"\uCD9C\uAD6C \uC555\uB825 (bar)",run:n=>(n.run(2),ie(n))}},manifold:{rig:()=>qt([["s","airsrc",0,130,{p:6}],["t","manifold",110,130],["g","gaugeair",100,0],["g2","gaugeair",190,0]],["s.1>t.P","t.1>g.1","t.4>g2.1"]),knobs:[["s","p"]],tasks:[["\uB450 \uC555\uB825\uACC4\uAC00 \uAC19\uC740 \uAC12\uC778\uC9C0 \uBCF4\uAE30",n=>ie(n)>5&&tn(ie(n),ie(n,"g2"),.01)],["\uACF5\uAE09 \uC555\uB825\uC744 \uBC14\uAFD4 \uB458\uC774 \uD568\uAED8 \uBCC0\uD558\uB294\uC9C0 \uBCF4\uAE30",n=>Math.abs(ie(n)-6)>.9&&tn(ie(n),ie(n,"g2"),.01)]]},v32push:{rig:U_("v32push"),tasks:[["\uBC84\uD2BC\uC744 \uB20C\uB7EC 2\uBC88 \uD3EC\uD2B8\uC5D0 \uC555\uB825 \uBCF4\uB0B4\uAE30",n=>ie(n)>5],["\uBC84\uD2BC\uC744 \uB193\uC544 3\uBC88\uC73C\uB85C \uBC30\uAE30\uC2DC\uD0A4\uAE30",n=>ie(n)<.2]]},v32roller:{rig:()=>qt([["s","airsrc",0,360,{p:6}],["v","v52lever",60,180],["a","cyldair",130,0,{load:0}],["t","v32roller",330,180,{cyl:"A",at:"out"}],["g","gaugeair",520,60]],["s.1>v.1","v.4>a.A","v.2>a.B","s.1>t.1","t.2>g.1"]),tasks:[["\uB808\uBC84\uB97C \uC6C0\uC9C1\uC5EC \uC2E4\uB9B0\uB354\uAC00 \uB864\uB7EC\uB97C \uB204\uB974\uAC8C \uD558\uAE30",n=>ie(n)>5],["\uD6C4\uC9C4\uC2DC\uCF1C \uC2E0\uD638\uAC00 \uC0AC\uB77C\uC9C0\uB294 \uAC83 \uBCF4\uAE30",n=>ie(n)<.2&&$t(n)<90]]},v32sol:{rig:()=>qt([["e","power24",-20,0],["b","btnno",100,10],["s","airsrc",190,340,{p:6}],["t","v32sol",120,180],["g","gaugeair",330,60]],["e.+>b.3","b.4>t.a+","t.a->e.-","s.1>t.1","t.2>g.1"]),tasks:[["\uC804\uAE30 \uBC84\uD2BC\uC744 \uB20C\uB7EC \uBC38\uBE0C \uC5F4\uAE30",n=>ie(n)>5],["\uB193\uC544\uC11C \uB2EB\uAE30",n=>ie(n)<.2]]},v52lever:{rig:N_("v52lever"),tasks:[["\uB808\uBC84\uB97C \uC6C0\uC9C1\uC5EC \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>98],["\uB808\uBC84\uB97C \uB418\uB3CC\uB824 \uD6C4\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)<2]]},v52pilot:{rig:()=>qt([["s","airsrc",60,380,{p:6}],["b","v32push",-100,220],["t","v52pilot",160,180],["a","cyldair",230,0,{load:0}]],["s.1>b.1","s.1>t.1","b.2>t.14","t.4>a.A","t.2>a.B"]),tasks:[["\uBC84\uD2BC\uC744 \uB204\uB974\uACE0 \uC788\uC5B4 \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>98],["\uBC84\uD2BC\uC744 \uB193\uC73C\uBA74 \uC2A4\uC2A4\uB85C \uB3CC\uC544\uC624\uB294\uC9C0 \uBCF4\uAE30",n=>$t(n)<2]]},v52pilot2:{rig:()=>qt([["s","airsrc",60,400,{p:6}],["b","v32push",-120,220],["t","v52pilot2",150,180],["b2","v32push",500,220],["a","cyldair",220,0,{load:0}]],["s.1>b.1","s.1>t.1","s.1>b2.1","b.2>t.14","b2.2>t.12","t.4>a.A","t.2>a.B"]),tasks:[["\uC67C\uCABD \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB20C\uB800\uB2E4 \uB193\uACE0, \uB193\uC544\uB3C4 \uB05D\uAE4C\uC9C0 \uAC00\uB294\uC9C0 \uBCF4\uAE30",n=>$t(n)>98&&!n.st.b.man],["\uC624\uB978\uCABD \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB20C\uB7EC \uB3CC\uC544\uC624\uAC8C \uD558\uAE30",n=>$t(n)<2&&!n.st.b2.man]]},v52sol:{rig:()=>qt([["e","power24",-60,0],["b","btnno",60,10],["s","airsrc",130,360,{p:6}],["t","v52sol",150,190],["a","cyldair",220,0,{load:0}]],["e.+>b.3","b.4>t.a+","t.a->e.-","s.1>t.1","t.4>a.A","t.2>a.B"]),tasks:[["\uBC84\uD2BC\uC744 \uB204\uB974\uACE0 \uC788\uC5B4 \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>98],["\uB193\uC73C\uBA74 \uB3CC\uC544\uC624\uB294\uC9C0 \uBCF4\uAE30",n=>$t(n)<2]]},v52sol2:{rig:()=>qt([["e","power24",-80,0],["b","btnno",40,10],["b2","btnno",520,10],["s","airsrc",130,360,{p:6}],["t","v52sol2",150,190],["a","cyldair",220,0,{load:0}]],["e.+>b.3","e.+>b2.3","b.4>t.a+","b2.4>t.b+","t.a->e.-","t.b->e.-","s.1>t.1","t.4>a.A","t.2>a.B"]),tasks:[["\uC67C\uCABD \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB20C\uB7EC \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>98&&!n.st.b.man],["\uC624\uB978\uCABD \uBC84\uD2BC\uC744 \uC9E7\uAC8C \uB20C\uB7EC \uD6C4\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)<2&&!n.st.b2.man]]},thrair:{rig:()=>qt([["s","airsrc",0,460,{p:6}],["v","v52lever",40,310],["t","thrair",230,160,{open:30}],["a","cyldair",130,0,{load:0}]],["s.1>v.1","v.4>a.A","v.2>t.1","t.2>a.B"]),tasks:[["\uB808\uBC84\uB85C \uC804\uC9C4\uC2DC\uCF1C \uC18D\uB3C4 \uBCF4\uAE30",n=>$t(n)>98],["\uD6C4\uC9C4\uC740 \uC870\uC808\uB418\uC9C0 \uC54A\uACE0 \uBE60\uB978\uC9C0 \uBCF4\uAE30",n=>$t(n)<2],["\uC5F4\uB9BC\uC744 15% \uC544\uB798\uB85C \uC904\uC774\uACE0 \uB2E4\uC2DC \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>n.byId.get("t").params.open<=15&&$t(n)>98]],curve:{x:["t","open"],xs:[10,15,20,25,30,40,50,70,100],xl:"\uC870\uB9AC\uAC1C \uC5F4\uB9BC (%)",yl:"\uC804\uC9C4 \uC2DC\uAC04 (\uCD08)",run:n=>(n.run(1),n.st.v.man=1,D_(n,()=>$t(n)>98,30))}},or:{rig:vu("or"),tasks:[["\uC67C\uCABD \uBC84\uD2BC\uB9CC \uB20C\uB7EC \uBCF4\uAE30",n=>n.st.x.man&&!n.st.y.man&&ie(n)>5],["\uC624\uB978\uCABD \uBC84\uD2BC\uB9CC \uB20C\uB7EC \uBCF4\uAE30",n=>n.st.y.man&&!n.st.x.man&&ie(n)>5]]},and:{rig:vu("and"),tasks:[["\uD558\uB098\uB9CC \uB204\uB974\uBA74 \uCD9C\uB825\uC774 \uC5C6\uB294\uC9C0 \uBCF4\uAE30",n=>!!n.st.x.man!=!!n.st.y.man&&ie(n)<.3],['"\uB204\uB978 \uCC44 \uACE0\uC815"\uC744 \uC368\uC11C \uB458 \uB2E4 \uB204\uB974\uAE30',n=>n.st.x.man&&n.st.y.man&&ie(n)>5]]},qexh:{rig:()=>qt([["s","airsrc",0,460,{p:6}],["v","v52lever",40,310],["t","qexh",200,160],["a","cyldair",130,0,{load:0}]],["s.1>v.1","v.4>a.A","v.2>t.P","t.A>a.B"]),tasks:[["\uC804\uC9C4\uC2DC\uD0AC \uB54C R\uB85C \uBC14\uB85C \uBC30\uAE30\uB418\uB294\uC9C0 \uBCF4\uAE30",n=>n.st.t.ex],["\uD6C4\uC9C4\uC2DC\uD0AC \uB54C\uB294 P\uC5D0\uC11C A\uB85C \uD750\uB974\uB294\uC9C0 \uBCF4\uAE30",n=>!n.st.t.ex&&$t(n)<2]]},gaugeair:{rig:()=>qt([["s","airsrc",0,220,{p:8}],["z","frl",100,160,{set:6}],["t","gaugeair",250,60]],["s.1>z.in","z.out>t.1"]),knobs:[["z","set"]],tasks:[["\uC11C\uBE44\uC2A4 \uC720\uB2DB\uC73C\uB85C 3 bar \uB9DE\uCD94\uAE30",n=>tn(ie(n,"t"),3,.1)],["5 bar \uB9DE\uCD94\uAE30",n=>tn(ie(n,"t"),5,.1)]]},cylsair:{rig:()=>qt([["s","airsrc",0,320,{p:6}],["v","v32push",40,170],["t","cylsair",130,0]],["s.1>v.1","v.2>t.A"]),knobs:[["s","p"]],tasks:[["\uBC84\uD2BC\uC744 \uB20C\uB7EC \uB05D\uAE4C\uC9C0 \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n,"t")>98],["\uB193\uC544\uC11C \uC2A4\uD504\uB9C1\uC73C\uB85C \uBCF5\uADC0\uC2DC\uD0A4\uAE30",n=>$t(n,"t")<2],["\uBD80\uD558\uB97C 400 N \uC774\uC0C1 \uAC78\uC5B4, \uB098\uC624\uC9C0 \uBABB\uD558\uB294 \uAC83 \uBCF4\uAE30",n=>n.byId.get("t").params.load>=400&&n.st.v.man&&n.p("t","A")>5&&$t(n,"t")<20]],curve:{x:["t","load"],xs:[0,50,100,150,200,250,300,350,400],xl:"\uBD80\uD558 (N)",yl:"\uB098\uC628 \uC704\uCE58 (%)",run:n=>(n.run(.5),n.st.v.man=1,n.run(4),$t(n,"t"))}},cyldair:{rig:()=>qt([["s","airsrc",0,320,{p:6}],["v","v52lever",40,170],["t","cyldair",130,0]],["s.1>v.1","v.4>t.A","v.2>t.B"]),knobs:[["s","p"]],tasks:[["\uB808\uBC84\uB85C \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n,"t")>98],["\uD6C4\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n,"t")<2],["\uC548\uC9C0\uB984\uC744 50 mm \uC774\uC0C1\uC73C\uB85C \uD0A4\uC6CC \uB2E4\uC2DC \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>n.byId.get("t").params.bore>=50&&$t(n,"t")>98]],curve:{x:["t","bore"],xs:[20,25,32,40,50,63,80],xl:"\uC548\uC9C0\uB984 (mm)",yl:"6 bar\uC5D0\uC11C \uBBF8\uB294 \uD798 (N)",run:n=>(n.run(.5),n.st.v.man=1,n.run(6),10*n.p("t","A")*n.st.t.A1)}},pump:{rig:()=>qt([["t","pump",0,280],["f","flowoil",10,120],["r","relief",90,60,{set:30}],["g","gaugeoil",-100,20]],["t.P>f.1","f.2>r.P","r.T>t.T","g.1>f.2"]),knobs:[["r","set"]],tasks:[["\uD1A0\uCD9C \uC720\uB7C9\uC744 15 L/min\uC73C\uB85C \uC62C\uB9AC\uAE30",n=>tn(n.st.f.q,15,.5)],["\uB9B4\uB9AC\uD504 \uC124\uC815\uC744 60 bar\uB85C \uC62C\uB824\uB3C4 \uC720\uB7C9\uC774 \uAC70\uC758 \uAC19\uC740\uC9C0 \uBCF4\uAE30",n=>ie(n)>58&&n.st.f.q>13]],curve:{x:["r","set"],xs:[10,20,30,40,50,60,70,80,90],xl:"\uC555\uB825 (bar)",yl:"\uD1A0\uCD9C \uC720\uB7C9 (L/min)",y0:0,run:n=>(n.run(1),n.st.f.q)}},relief:{rig:()=>qt([["u","pump",0,220],["t","relief",40,60],["g","gaugeoil",-90,-40]],["t.P>u.P","t.T>u.T","g.1>u.P"]),knobs:[["u","q"]],tasks:[["\uC124\uC815\uC744 30 bar\uB85C \uB0AE\uCD94\uAE30",n=>tn(ie(n),31,3)],["70 bar\uB85C \uC62C\uB9AC\uAE30",n=>tn(ie(n),71,4)],["\uD38C\uD504 \uC720\uB7C9\uC744 16 L/min \uC774\uC0C1\uC73C\uB85C \uC62C\uB824 \uC555\uB825\uC774 \uC870\uAE08 \uB354 \uC624\uB974\uB294\uC9C0 \uBCF4\uAE30",n=>n.byId.get("u").params.q>=16&&ie(n)>72]],curve:{x:["t","set"],xs:[10,20,30,40,50,60,70,80,90],xl:"\uC124\uC815 \uC555\uB825 (bar)",yl:"\uC2E4\uC81C \uC555\uB825 (bar)",run:n=>(n.run(1),ie(n))}},v43lever:{rig:()=>qt([["u","pump",30,420],["r","relief",70,300,{set:50}],["t","v43lever",0,170],["a","cyldoil",100,0]],["u.P>t.P","t.T>u.T","r.P>u.P","r.T>u.T","t.A>a.A","t.B>a.B"]),tasks:[["\uC67C\uCABD\uC73C\uB85C \uBC00\uC5B4 \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>60],["\uC911\uB9BD\uC5D0 \uB450\uC5B4 \uC911\uAC04\uC5D0\uC11C \uBA48\uCD94\uAE30",n=>n.st.t.pos===1&&$t(n)>20&&$t(n)<95&&Math.abs(n.st.a.v)<.002],["\uC624\uB978\uCABD\uC73C\uB85C \uBC00\uC5B4 \uD6C4\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)<2],['\uC911\uB9BD \uC704\uCE58\uB97C "P\u2013T \uC5F0\uACB0(\uD0E0\uB364)"\uB85C \uBC14\uAFD4 \uD38C\uD504 \uC555\uB825\uC774 \uB5A8\uC5B4\uC9C0\uB294\uC9C0 \uBCF4\uAE30',n=>n.byId.get("t").params.center==="tandem"&&n.st.t.pos===1&&n.p("u","P")<12]]},v43sol:{rig:()=>qt([["e","power24",-180,0],["b","btnno",-60,10],["b2","btnno",420,10],["u","pump",30,450],["r","relief",70,320,{set:50}],["t","v43sol",0,180],["a","cyldoil",100,0]],["e.+>b.3","e.+>b2.3","b.4>t.a+","b2.4>t.b+","t.a->e.-","t.b->e.-","u.P>t.P","t.T>u.T","r.P>u.P","r.T>u.T","t.A>a.A","t.B>a.B"]),tasks:[["\uC67C\uCABD \uBC84\uD2BC\uC744 \uB204\uB974\uB294 \uB3D9\uC548 \uC804\uC9C4\uD558\uB294\uC9C0 \uBCF4\uAE30",n=>$t(n)>40],["\uBC84\uD2BC\uC744 \uB193\uC544 \uBA48\uCD94\uAE30",n=>n.st.t.pos===1&&$t(n)>5&&Math.abs(n.st.a.v)<.002],["\uC624\uB978\uCABD \uBC84\uD2BC\uC73C\uB85C \uD6C4\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)<2]]},throil:{rig:()=>ir([["t","throil",40,-30,{open:40}],["a","cyldoil",30,-200,{load:500}]],["v.A>t.2","t.1>a.A","v.B>a.B"]),tasks:[["\uC804\uC9C4\uC2DC\uCF1C \uC18D\uB3C4 \uBCF4\uAE30",n=>$t(n)>98],["\uD6C4\uC9C4\uC740 \uBE60\uB978\uC9C0 \uBCF4\uAE30",n=>$t(n)<2],["\uC5F4\uB9BC\uC744 25% \uC544\uB798\uB85C \uC904\uC774\uACE0 \uB2E4\uC2DC \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>n.byId.get("t").params.open<=25&&$t(n)>60&&n.st.v.man<0]],curve:{x:["t","open"],xs:[10,20,30,40,50,60,80,100],xl:"\uC870\uB9AC\uAC1C \uC5F4\uB9BC (%)",yl:"\uC804\uC9C4 \uC18D\uB3C4 (mm/s)",run:n=>(n.run(.3),n.st.v.man=-1,n.run(.9),n.st.a.v*1e3)}},check:{rig:()=>ir([["t","check",40,-20],["a","cyldoil",30,-190,{load:1e3}]],["v.A>t.1","t.2>a.A","v.B>a.B"]),tasks:[["\uB808\uBC84\uB85C \uC804\uC9C4\uC2DC\uD0A4\uAE30(1\uC5D0\uC11C 2\uB85C \uD750\uB984)",n=>$t(n)>60],["\uD6C4\uC9C4\uC2DC\uD0A4\uB824 \uD574\uB3C4 \uCCB4\uD06C \uBC38\uBE0C\uAC00 \uB9C9\uB294\uC9C0 \uBCF4\uAE30",n=>n.st.v.man>0&&$t(n)>50&&n.p("a","A")>5]]},pocheck:{rig:()=>ir([["t","pocheck",40,-60],["a","cyldoil",30,-240,{load:4e3}]],["v.A>t.A","t.B>a.A","v.B>a.B","t.X>v.B"],{center:"float"}),tasks:[["\uC9D0\uC744 \uB4E4\uACE0 \uC804\uC9C4\uC2DC\uD0A4\uAE30",n=>$t(n)>50],["\uC911\uB9BD\uC5D0 \uB450\uACE0 \uCC98\uC9C0\uC9C0 \uC54A\uB294\uC9C0 \uBCF4\uAE30",n=>n.st.v.pos===1&&$t(n)>40&&Math.abs(n.st.a.v)<.001&&n.p("a","A")>25],["\uD6C4\uC9C4\uC2DC\uCF1C \uD30C\uC77C\uB7FF \uC2E0\uD638\uB85C \uC5F4\uB9AC\uB294\uC9C0 \uBCF4\uAE30",n=>n.st.t.open&&n.st.v.man>0]]},cyldoil:{rig:()=>ir([["t","cyldoil",30,-60],["g","gaugeoil",-120,-20]],["v.A>t.A","v.B>t.B","g.1>t.A"]),tasks:[["\uC804\uC9C4\uC2DC\uD0A4\uBA70 \uC555\uB825\uACC4 \uBCF4\uAE30",n=>$t(n,"t")>50&&ie(n)>5],["\uD589\uC815 \uB05D\uC5D0\uC11C \uC555\uB825\uC774 \uB9B4\uB9AC\uD504 \uC124\uC815\uAE4C\uC9C0 \uC624\uB974\uB294\uC9C0 \uBCF4\uAE30",n=>$t(n,"t")>99&&ie(n)>48],["\uD6C4\uC9C4\uC2DC\uD0A4\uAE30(\uC804\uC9C4\uBCF4\uB2E4 \uBE60\uB984)",n=>$t(n,"t")<2]],curve:{x:["t","load"],xs:[0,1e3,2e3,3e3,4e3,5e3],xl:"\uBD80\uD558 (N)",yl:"\uC6C0\uC9C1\uC77C \uB54C A \uC555\uB825 (bar)",run:n=>(n.run(.3),n.st.v.man=-1,n.run(.8),n.p("t","A"))}},motoroil:{rig:()=>ir([["t","motoroil",20,-30]],["v.A>t.A","v.B>t.B"]),knobs:[["u","q"]],tasks:[["\uB808\uBC84\uB97C \uBC00\uC5B4 \uD68C\uC804\uC2DC\uD0A4\uAE30",n=>n.st.t.v*60>300],["\uBC18\uB300\uB85C \uBC00\uC5B4 \uAC70\uAFB8\uB85C \uB3CC\uB9AC\uAE30",n=>n.st.t.v*60<-300],["\uBD80\uD558 \uD1A0\uD06C\uB97C 20 Nm \uC774\uC0C1\uC73C\uB85C \uC62C\uB824 \uBA48\uCD94\uB294 \uAC83 \uBCF4\uAE30",n=>n.byId.get("t").params.load>=14&&n.st.v.man&&Math.abs(n.st.t.v)<.05]],curve:{x:["u","q"],xs:[2,4,6,8,10,12,14,16],xl:"\uD38C\uD504 \uC720\uB7C9 (L/min)",yl:"\uD68C\uC804\uC218 (rpm)",run:n=>(n.run(.3),n.st.v.man=-1,n.run(2.5),n.st.t.v*60)}},gaugeoil:{rig:()=>qt([["u","pump",0,220],["r","relief",40,60,{set:50}],["t","gaugeoil",-90,-40]],["r.P>u.P","r.T>u.T","t.1>u.P"]),knobs:[["r","set"]],tasks:[["\uB9B4\uB9AC\uD504 \uBC38\uBE0C\uB85C 20 bar \uBD80\uADFC \uB9DE\uCD94\uAE30",n=>tn(ie(n,"t"),21,4)],["80 bar \uBD80\uADFC \uB9DE\uCD94\uAE30",n=>tn(ie(n,"t"),81,4)]]},flowoil:{rig:()=>qt([["u","pump",0,180],["t","flowoil",60,0]],["u.P>t.1","t.2>u.T"]),knobs:[["u","q"]],tasks:[["\uD38C\uD504 \uC720\uB7C9\uC744 5 L/min\uC73C\uB85C \uB9DE\uCD94\uAE30",n=>tn(n.st.t.q,5,.2)],["12 L/min\uC73C\uB85C \uB9DE\uCD94\uAE30",n=>tn(n.st.t.q,12,.3)]]},power24:{rig:()=>qt([["t","power24",0,60],["b","switch",130,30],["h","lamp",140,150]],["t.+>b.3","b.4>h.X1","h.X2>t.-"]),tasks:[["\uC2A4\uC704\uCE58\uB97C \uCF1C \uC804\uAE30\uAC00 \uD55C \uBC14\uD034 \uB3CC\uAC8C \uD558\uAE30",Fe],["\uC2A4\uC704\uCE58\uB97C \uB044\uAE30",n=>!Fe(n)]]},btnno:{rig:Po("btnno","3","4"),tasks:[["\uB20C\uB7EC\uC11C \uD45C\uC2DC\uB4F1 \uCF1C\uAE30",Fe],["\uB193\uC544\uC11C \uB044\uAE30",n=>!Fe(n)]]},btnnc:{rig:Po("btnnc","1","2"),tasks:[["\uB204\uB974\uC9C0 \uC54A\uC544\uB3C4 \uCF1C\uC838 \uC788\uB294\uC9C0 \uBCF4\uAE30",n=>Fe(n)&&n.t>.5],["\uB20C\uB7EC\uC11C \uB044\uAE30",n=>!Fe(n)]]},switch:{rig:Po("switch","3","4"),tasks:[["\uD55C \uBC88 \uB20C\uB7EC \uCF1C\uAE30",Fe],["\uB2E4\uC2DC \uB20C\uB7EC \uB044\uAE30",n=>!Fe(n)]]},estop:{rig:Po("estop","1","2"),tasks:[["\uBE44\uC0C1 \uC815\uC9C0\uB97C \uB20C\uB7EC \uC804\uAE30 \uB04A\uAE30",n=>!Fe(n)&&n.t>.2],["\uB2E4\uC2DC \uB20C\uB7EC \uC7A0\uAE08 \uD480\uAE30",Fe]]},limit:{rig:()=>qt([["e","power24",-140,60],["t","limit",0,40,{cyl:"A",at:"out"}],["h","lamp",-10,170],["s","airsrc",130,340,{p:6}],["v","v52lever",170,190],["a","cyldair",240,0,{load:0}]],["e.+>t.1","t.4>h.X1","h.X2>e.-","s.1>v.1","v.4>a.A","v.2>a.B"]),tasks:[["\uC2E4\uB9B0\uB354\uB97C \uC804\uC9C4\uC2DC\uCF1C \uD45C\uC2DC\uB4F1 \uCF1C\uAE30",Fe],["\uD6C4\uC9C4\uC2DC\uCF1C \uB044\uAE30",n=>!Fe(n)],['\uAC10\uC9C0 \uC704\uCE58\uB97C "\uD6C4\uC9C4 \uB05D"\uC73C\uB85C \uBC14\uAFD4 \uD6C4\uC9C4 \uC0C1\uD0DC\uC5D0\uC11C \uCF1C\uAE30',n=>n.byId.get("t").params.at==="in"&&Fe(n)]]},relay:{rig:()=>qt([["e","power24",-140,60],["b","btnno",-20,-40],["t","relay",100,60],["h","lamp",130,210],["h2","lamp",210,210]],["e.+>b.3","b.4>t.A1","t.A2>e.-","e.+>t.11","t.14>h.X1","t.12>h2.X1","h.X2>e.-","h2.X2>e.-"]),tasks:[["\uB204\uB974\uAE30 \uC804\uC5D0 12\uBC88 \uCABD \uD45C\uC2DC\uB4F1\uC774 \uCF1C\uC838 \uC788\uB294\uC9C0 \uBCF4\uAE30",n=>n.st.h2.lit&&!Fe(n)&&n.t>.5],["\uBC84\uD2BC\uC744 \uB20C\uB7EC 14\uBC88 \uCABD\uC73C\uB85C \uBC14\uAFB8\uAE30",n=>Fe(n)&&!n.st.h2.lit]]},timer:{rig:()=>qt([["e","power24",-140,60],["b","switch",-20,-40],["t","timer",100,60,{sec:2}],["h","lamp",130,210]],["e.+>b.3","b.4>t.A1","t.A2>e.-","e.+>t.15","t.18>h.X1","h.X2>e.-"]),tasks:[["\uC2A4\uC704\uCE58\uB97C \uCF1C\uACE0 2\uCD08 \uB4A4 \uCF1C\uC9C0\uB294\uC9C0 \uBCF4\uAE30",Fe],["\uC2A4\uC704\uCE58\uB97C \uB044\uBA74 \uBC14\uB85C \uAEBC\uC9C0\uB294\uC9C0 \uBCF4\uAE30",n=>!Fe(n)],["\uC9C0\uC5F0 \uC2DC\uAC04\uC744 4\uCD08 \uC774\uC0C1\uC73C\uB85C \uBC14\uAFD4 \uB2E4\uC2DC \uCF1C\uAE30",n=>n.byId.get("t").params.sec>=4&&Fe(n)]]},lamp:{rig:()=>qt([["e","power24",0,60],["b","switch",130,30],["t","lamp",140,150]],["e.+>b.3","b.4>t.X1","t.X2>e.-"]),tasks:[["\uC2A4\uC704\uCE58\uB85C \uD45C\uC2DC\uB4F1 \uCF1C\uAE30",n=>n.st.t.lit],["\uB044\uAE30",n=>!n.st.t.lit]]}};function Mu(n,t){let e=fi[n].curve;if(!e)return null;let i=[];for(let s of e.xs){let r=JSON.parse(JSON.stringify(t)),[o,a]=e.x;r.parts.find(c=>c.id===o).params[a]=s;let l=e.run(new nn(r));l!==null&&Number.isFinite(l)&&i.push([s,l])}return i}var bu=(n,t,e)=>`rgb(${n.map((i,s)=>Math.round(i+(t[s]-i)*e)).join(",")})`,An=(n,t)=>{let e=Math.sqrt(Math.min(1,Math.max(0,t/(n==="air"?6:50))));return n==="air"?bu([228,236,242],[70,160,235],e):bu([246,232,220],[235,110,50],e)},Vt=(n,t,e,i,s,r="")=>`<rect x="${n.toFixed(1)}" y="${t}" width="${Math.max(0,e).toFixed(1)}" height="${i}" style="fill:${s}" class="${r}"/>`,qe=(n,t,e,i="")=>`<text x="${n}" y="${t}" text-anchor="middle" class="${i}">${e}</text>`,ws=(n,t,e,i,s=8)=>{let r=`M${n.toFixed(1)} ${e}`;for(let o=1;o<=s;o++)r+=`L${(n+(t-n)*o/s).toFixed(1)} ${o===s?e:o%2?e-i:e+i}`;return`<path d="${r}" class="spring"/>`},O_=(n,t,e,i,s=7)=>{let r=`M${e} ${n.toFixed(1)}`;for(let o=1;o<=s;o++)r+=`L${o===s?e:o%2?e-i:e+i} ${(n+(t-n)*o/s).toFixed(1)}`;return`<path d="${r}" class="spring"/>`};function F_(n,t,e){let i=Et[n.type].valve,s=i.kind,r=i.top.length===1;if((n.params.center||"closed")!=="closed"&&i.pos.length===3)return null;let o=r?["1","2","3"]:i.kind==="air"?["5","4","1","2","3"]:["T","A","P","B","T"],a=o.length,l=r?70:48,c=180-(a-1)*l/2,h=T=>c+T*l,d=new Set(i.top.map(T=>T[0])),f=T=>An(s,e.p(n.id,o[T])),p=Vt(h(0)-44,62,(a-1)*l+88,76,"#c3ccd2","ln")+Vt(h(0)-34,82,(a-1)*l+68,36,"#fff","ln"),g=i.pos.length===3?t.vis-1:t.vis*2-1,_=r?[1-g*.5*1]:[1-g*-.5,3-g*-.5],m=r?.34:.36,u=[-.7,..._.flatMap(T=>[T-m,T+m]),a-1+.7];for(let T=0;T<u.length;T+=2){let A=u[T],C=u[T+1],x=o.map((R,F)=>F).filter(R=>R>A-.12&&R<C+.12).sort((R,F)=>e.p(n.id,o[F])-e.p(n.id,o[R]))[0];C>A&&(p+=Vt(h(A),82,(C-A)*l,36,x===void 0?"#eef1f3":f(x)))}o.forEach((T,A)=>{let C=d.has(T);p+=Vt(h(A)-8,C?36:118,16,46,f(A),"ln")+qe(h(A),C?28:180,T,"b")}),p+=Vt(h(-.7)-26,95,(a-1+1.4)*l+52,10,"#7d8890","ln");for(let T of _)p+=Vt(h(T-m),83,2*m*l,34,"#56626b","ln");let w=h(-.7),b=h(a-.3);i.right==="spring"&&(p+=ws(b+2,350,100,11)),i.pos.length===3&&(p+=ws(10,w-2,100,11)+(i.right==="spring"?"":ws(b+2,350,100,11)));let y=(T,A,C)=>`<text x="${T}" y="148" text-anchor="${C}">${A}</text>`,I=(T,A,C)=>`<rect x="${A}" y="78" width="${C}" height="44" class="${T?"act":"cap"}"/>`;return i.pos.length===2&&(p+=I(t.La,6,w-34)+y(4,{push:"\uBC84\uD2BC",lever:"\uB808\uBC84",roller:"\uB864\uB7EC",pilot:"\uD30C\uC77C\uB7FF",sol:"\uCF54\uC77C"}[i.left],"start")),(i.right==="pilot"||i.right==="sol"&&i.pos.length===2)&&(p+=I(t.Ra,b+28,354-b-28)+y(356,i.right==="sol"?"\uCF54\uC77C":"\uD30C\uC77C\uB7FF","end")),{svg:p,note:r?"\uAD75\uC740 \uBD80\uBD84(\uB79C\uB4DC)\uC774 1\uBC88\uACFC 2\uBC88 \uC0AC\uC774\uB97C \uB9C9\uC73C\uBA74 \uB2EB\uD798, 2\uBC88\uACFC 3\uBC88 \uC0AC\uC774\uB97C \uB9C9\uC73C\uBA74 \uC5F4\uB9BC\uC785\uB2C8\uB2E4.":"\uAC00\uC6B4\uB370 \uB9C9\uB300(\uC2A4\uD480)\uAC00 \uC88C\uC6B0\uB85C \uC6C0\uC9C1\uC774\uBA70 \uC5B4\uB290 \uBC29\uB07C\uB9AC \uC774\uC5B4\uC9C8\uC9C0 \uBC14\uAFC9\uB2C8\uB2E4."}}var B_={valve:F_,cylinder(n,t,e){let i=Et[n.type],s=i.cat,r=t.x/(n.params.stroke/1e3),o=34+r*150,a=An(s,e.p(n.id,"A")),l=i.single?"#eef2f4":An(s,e.p(n.id,"B")),c=30+n.params.bore*.75,h=92-c/2,d=Math.max(5,n.params.rod*.75),f=Vt(20,h-8,200,c+16,"#c3ccd2","ln")+Vt(32,h,o-32,c,a)+Vt(o+14,h,208-o-14,c,l)+Vt(o+14,92-d/2,170,d,"#8d98a0","ln")+Vt(o,h,14,c,"#56626b","ln");i.single&&(f+=ws(o+14,208,92-c*.3,7,12)+ws(o+14,208,92+c*.3,7,12)),f+=Vt(36,h+c+8,14,22,a,"ln")+qe(43,h+c+46,"A","b"),i.single||(f+=Vt(190,h+c+8,14,22,l,"ln")+qe(197,h+c+46,"B","b"));let p=10*(e.p(n.id,"A")*(t.A1||0)-(i.single?0:e.p(n.id,"B")*(t.A2||0)));return{svg:f,note:`\uD53C\uC2A4\uD1A4 \uBA74\uC801 ${(t.A1||0).toFixed(1)} cm\xB2${i.single?"":`, \uB85C\uB4DC \uCABD ${(t.A2||0).toFixed(1)} cm\xB2`}. \uC9C0\uAE08 \uC720\uCCB4\uAC00 \uBBF8\uB294 \uD798\uC740 ${Math.round(p)} N\uC785\uB2C8\uB2E4.`}},throttle(n,t,e){let i=Et[n.type].cat,s=An(i,e.p(n.id,"2")),r=An(i,e.p(n.id,"1")),o=n.params.open/100*22,a=e.p(n.id,"1")>e.p(n.id,"2")+.06,l=92-o;return{svg:Vt(60,40,240,120,"#c3ccd2","ln")+Vt(20,92,160,20,s)+Vt(180,92,160,20,r)+Vt(100,112,24,34,s)+Vt(236,112,24,34,r)+Vt(100,132,80,20,s)+Vt(180,132,80,20,r)+`<path d="M168 ${l-46}H192V${l+2}L180 ${l+20}L168 ${l+2}Z" class="cap"/>`+Vt(174,12,12,Math.max(0,l-58),"#7d8890","ln")+Vt(158,8,44,12,"#f0b000","ln")+`<circle cx="${a?160:176}" cy="142" r="9" class="cap"/><path d="M190 132L182 138M190 152L182 146" class="spring"/>`+qe(34,86,"2","b")+qe(326,86,"1","b")+qe(180,176,a?"\uCCB4\uD06C \uC5F4\uB9BC: \uC790\uC720 \uD750\uB984":"\uCCB4\uD06C \uB2EB\uD798: \uC870\uB9AC\uAC1C\uB85C\uB9CC \uD750\uB984"),note:"\uB098\uC0AC\uB97C \uB3CC\uB9AC\uBA74 \uBC14\uB298\uC774 \uC624\uB974\uB0B4\uB9AC\uBA70 \uD2C8\uC774 \uB2EC\uB77C\uC9D1\uB2C8\uB2E4. \uC544\uB798\uCABD \uBCFC\uC740 1\uC5D0\uC11C 2\uB85C \uD750\uB97C \uB54C\uB9CC \uC5F4\uB9BD\uB2C8\uB2E4."}},block(n,t,e){let i=t.q||0,s=Math.min(16,i*1.6),r=An("oil",e.p(n.id,"P")),o=An("oil",e.p(n.id,"T"));return{svg:Vt(110,20,140,160,"#c3ccd2","ln")+Vt(160,30,40,92,o,"ln")+Vt(30,142,150,20,r)+Vt(166,118,28,44,r)+Vt(200,92,130,20,o)+`<path d="M162 ${104-s}H198V${112-s}L182 ${128-s}H178L162 ${112-s}Z" class="cap"/>`+O_(44+n.params.set/8,104-s,180,12)+Vt(162,36,36,8+n.params.set/8,"#f0b000","ln")+qe(40,136,"P","b")+qe(320,86,"T","b")+qe(180,196,i>.2?`\uC5F4\uB9BC: ${i.toFixed(1)} L/min\uC744 \uD0F1\uD06C\uB85C \uBCF4\uB0B4\uB294 \uC911`:"\uB2EB\uD798"),note:"\uAE30\uB984\uC774 \uBBF8\uB294 \uD798\uC774 \uC2A4\uD504\uB9C1\uBCF4\uB2E4 \uCEE4\uC9C0\uBA74 \uB9C8\uAC1C\uAC00 \uB4E4\uB824 \uD0F1\uD06C \uCABD\uC73C\uB85C \uBE60\uC9D1\uB2C8\uB2E4. \uB098\uC0AC\uB97C \uC870\uC774\uBA74 \uC2A4\uD504\uB9C1\uC774 \uB20C\uB824 \uC124\uC815 \uC555\uB825\uC774 \uC62C\uB77C\uAC11\uB2C8\uB2E4."}},check(n,t,e){let i=n.type==="pocheck",s=i?"A":"1",r=i?"B":"2",o=An("oil",e.p(n.id,s)),a=An("oil",e.p(n.id,r)),l=t.open||Math.abs(e.q(n.id,s))>.1,c=l?22:0,h=Vt(90,50,190,84,"#c3ccd2","ln")+Vt(20,82,130,20,o)+Vt(150,64,100,56,a,"ln")+Vt(250,82,90,20,a)+`<path d="M140 64L156 82V102L140 120" class="spring"/><circle cx="${168+c}" cy="92" r="17" class="cap"/>`+ws(185+c,250,92,8)+qe(32,76,s,"b")+qe(328,76,r,"b");if(i){let d=An("oil",e.p(n.id,"X"));h+=Vt(96,112,40,20,d,"ln")+Vt(106,132,14,34,d)+`<path d="M${t.open?124:104} 88H${t.open?172:140}V96H${t.open?124:104}Z" class="act"/>`+qe(113,182,"X","b")}return{svg:h+qe(220,160,l?"\uC5F4\uB9BC":"\uB2EB\uD798"),note:i?"X\uC5D0 \uC555\uB825\uC774 \uC624\uBA74 \uC791\uC740 \uD53C\uC2A4\uD1A4\uC774 \uBCFC\uC744 \uBC00\uC5B4 \uBC18\uB300 \uBC29\uD5A5\uB3C4 \uC5F4\uC5B4 \uC90D\uB2C8\uB2E4.":"\uC55E\uC5D0\uC11C \uBC00\uBA74 \uBCFC\uC774 \uBB3C\uB7EC\uB098 \uC5F4\uB9AC\uACE0, \uB4A4\uC5D0\uC11C \uBC00\uBA74 \uBCFC\uC774 \uC790\uB9AC\uC5D0 \uB20C\uB824 \uB354 \uB2E8\uB2E8\uD788 \uB9C9\uD799\uB2C8\uB2E4."}},logic(n,t,e){if(n.type==="qexh")return null;let i=a=>An("air",e.p(n.id,a)),s=n.type==="and",r=s?-t.vis*14:t.vis*46,o=Vt(90,60,180,70,"#c3ccd2","ln")+Vt(30,84,100,22,i("X"))+Vt(230,84,100,22,i("Y"))+Vt(120,76,120,38,i("A"),"ln")+Vt(170,30,20,46,i("A"));return o+=s?Vt(148+r,92,64,6,"#7d8890","ln")+Vt(140+r,78,12,34,"#56626b","ln")+Vt(208+r,78,12,34,"#56626b","ln"):`<circle cx="${180+r}" cy="95" r="16" class="cap"/>`,{svg:o+qe(40,76,"X","b")+qe(320,76,"Y","b")+qe(204,44,"A","b"),note:s?"\uC555\uB825\uC774 \uC13C \uCABD\uC774 \uC790\uAE30 \uAE38\uC744 \uB9C9\uACE0 \uC57D\uD55C \uCABD \uAE38\uC744 \uC5FD\uB2C8\uB2E4. \uADF8\uB798\uC11C \uB458 \uB2E4 \uC788\uC5B4\uC57C A\uB85C \uB098\uAC11\uB2C8\uB2E4.":"\uB4E4\uC5B4\uC628 \uACF5\uAE30\uAC00 \uBCFC\uC744 \uBC18\uB300\uCABD\uC73C\uB85C \uBC00\uC5B4 \uB9C9\uACE0 A\uB85C \uB098\uAC11\uB2C8\uB2E4."}}};function Su(n,t,e){let i=B_[Et[n.type].shape];return i?i(n,t,e):null}var yt=n=>document.getElementById(n),Q=(n,t={},...e)=>{let i=document.createElement(n);for(let[s,r]of Object.entries(t))s==="class"?i.className=r:s.startsWith("on")?i.addEventListener(s.slice(2),r):s.includes("-")||s==="for"?i.setAttribute(s,r):i[s]=r;return i.append(...e.filter(s=>s!=null&&s!==!1)),i},oc=(n,...t)=>n.replaceChildren(...t.filter(e=>e!=null&&e!==!1)),wu,Bi=n=>{yt("toast").textContent=n,yt("toast").classList.add("show"),clearTimeout(wu),wu=setTimeout(()=>yt("toast").classList.remove("show"),2600)},pi={get(n,t){try{return JSON.parse(localStorage.getItem("hydlab."+n))??t}catch{return t}},set(n,t){try{localStorage.setItem("hydlab."+n,JSON.stringify(t))}catch{}}};function rr(n,t=6){let e=Et[n],i=Hi(n,0,0),s=new nn({parts:[i],wires:[]}),r=document.createElementNS("http://www.w3.org/2000/svg","svg");return r.setAttribute("viewBox",`${-t} ${-t} ${e.w+2*t} ${e.h+2*t}`),r.setAttribute("aria-hidden","true"),r.innerHTML=`<g class="sym">${e.sym(i,s.st[i.id])}</g>`,r}function ac(n,t){t.replaceChildren();let e=0;for(let i of n.c.parts)for(let s of Et[i.type].ops){e++;let r=Q("div",{class:"op"},Q("span",{},i.label)),o=()=>n.sim.st[i.id]||{},a=(l,c,h)=>{let d=Q("button",{disabled:!n.running,...h},l);return d.sync=()=>d.setAttribute("aria-pressed",!!c()),d.sync(),r.append(d),d};if(s.type==="hold"){let l=()=>n.op(i.id,s.key,1),c=()=>{o().lock||n.op(i.id,s.key,0)};a("\uB204\uB974\uAE30",()=>o().man,{title:Et[i.type].name,onpointerdown:d=>{d.preventDefault(),d.target.focus(),l(),Bn(null,c)},onkeydown:d=>{(d.key===" "||d.key==="Enter")&&!d.repeat&&(d.preventDefault(),l())},onkeyup:d=>{(d.key===" "||d.key==="Enter")&&c()},onblur:c});let h=Q("input",{type:"checkbox",disabled:!n.running,onchange:()=>{o().lock=h.checked,n.op(i.id,s.key,h.checked?1:0)}});h.sync=()=>{h.checked=!!o().lock},h.sync(),r.append(Q("label",{},h,"\uB204\uB978 \uCC44 \uACE0\uC815"))}else if(s.type==="toggle")a(s.label.includes("\uB808\uBC84")?"\uB808\uBC84 \uC804\uD658":"\uC804\uD658",()=>o().man,{title:Et[i.type].name,onclick:()=>n.press(i.id,s.key)});else for(let[l,c]of s.values)a(c,()=>(o().man||0)===l,{onclick:()=>n.op(i.id,s.key,l)});t.append(r)}e?n.running||t.prepend(Q("p",{class:"muted"},"\uC6B4\uC804\uC744 \uC2DC\uC791\uD558\uBA74 \uC870\uC791\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")):t.append(Q("p",{class:"muted"},n.locked?"\uC774 \uC2DC\uD5D8 \uD68C\uB85C\uC5D0\uB294 \uBC84\uD2BC\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uC624\uB978\uCABD \uC124\uC815\uC744 \uC6C0\uC9C1\uC5EC \uBCF4\uC138\uC694.":"\uBC84\uD2BC\uC774\uB098 \uB808\uBC84\uAC00 \uC788\uB294 \uBD80\uD488\uC744 \uB193\uC73C\uBA74 \uC5EC\uAE30\uC11C \uC870\uC791\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4."))}var Cu=n=>n.querySelectorAll("button, input").forEach(t=>t.sync&&t.sync());function Pu(n){let t=Math.min(2,devicePixelRatio||1),e=n.clientWidth,i=n.clientHeight;(n.width!==Math.round(e*t)||n.height!==Math.round(i*t))&&(n.width=Math.round(e*t),n.height=Math.round(i*t));let s=n.getContext("2d");return s.setTransform(t,0,0,t,0,0),s.clearRect(0,0,e,i),s.font='12px "Malgun Gothic", sans-serif',[s,e,i]}var sr=10;function Eu(n,t,e){let i=n.signals();e.hidden=i.length>0;let[s,r,o]=Pu(t);if(!i.length||!r)return;let a=158,l=r-12,c=(o-18)/i.length,h=Math.max(sr,n.sim.t),d=f=>a+(f-h+sr)/sr*(l-a);s.strokeStyle="#dde4e8",s.fillStyle="#566772",s.lineWidth=1,s.textAlign="center";for(let f=Math.ceil((h-sr)/2)*2;f<=h;f+=2){let p=Math.round(d(f))+.5;s.beginPath(),s.moveTo(p,4),s.lineTo(p,o-16),s.stroke(),s.fillText(f+"\uCD08",Math.min(p,r-14),o-4)}i.forEach((f,p)=>{let g=p*c+6,_=(p+1)*c-3,m=f.min,u=f.max;for(let C of n.history){let M=C.v[f.id];M>u&&(u=M),M<m&&(m=M)}let w=C=>_-(C-m)/(u-m)*(_-g),b=f.get();s.strokeStyle="#c9d2d8",s.beginPath(),s.moveTo(a,Math.round(_)+.5),s.lineTo(l,Math.round(_)+.5),s.stroke(),s.textAlign="left",s.fillStyle="#566772";let y=(g+_)/2,I=c>32;s.fillText(f.name,10,I?y-5:y+4),s.fillStyle="#16242e",s.font='700 13px "Malgun Gothic", sans-serif';let T=`${(Math.abs(b)<.05?0:b).toFixed(f.unit==="%"||f.unit==="rpm"?0:1)} ${f.unit}`;I?s.fillText(T,10,y+12):(s.textAlign="right",s.fillText(T,a-6,y+4)),s.font='12px "Malgun Gothic", sans-serif',s.strokeStyle=f.unit==="bar"?"#c8370c":f.unit==="%"?"#16242e":"#0070d6",s.lineWidth=1.8,s.beginPath();let A=!1;for(let C of n.history){if(C.t<h-sr||C.v[f.id]===void 0)continue;let M=d(C.t),x=w(C.v[f.id]);A?s.lineTo(M,x):s.moveTo(M,x),A=!0}s.stroke(),s.lineWidth=1})}function lc(n,t,e,i){let s=[],r=!1;for(let[o,a]of Object.entries(Et[t.type].params)){if(e&&!e.includes(o))continue;let l=c=>{r||(n.snap(),r=!0),n.setParam(t,o,c),i&&i()};if(a.options||a.type==="cyl"){let c=a.options||(()=>{let d=n.c.parts.filter(f=>Et[f.type].isCyl).map(f=>f.label);return d.includes(t.params[o])||d.push(t.params[o]),d.map(f=>[f,"\uC2E4\uB9B0\uB354 "+f])})(),h=Q("select",{"aria-label":a.label,onchange:()=>{l(h.value),r=!1}},...c.map(([d,f])=>Q("option",{value:d},f)));h.value=t.params[o],s.push(Q("div",{class:"prow"},Q("span",{},a.label),h))}else{let c=Q("output",{},`${t.params[o]} ${a.unit}`),h=Q("input",{type:"range",min:a.min,max:a.max,step:a.step,"aria-label":`${a.label} (${a.unit})`,oninput:()=>{l(+h.value),c.textContent=`${t.params[o]} ${a.unit}`},onchange:()=>{r=!1}});h.value=t.params[o],s.push(Q("div",{class:"prow"},Q("span",{},a.label),c,h))}}return s}var Iu=n=>Q("table",{},Q("tbody",{},...Object.entries(n.ports).map(([t,e])=>Q("tr",{},Q("td",{},t),Q("td",{},e.desc))))),Rt=new Ds({toast:Bi,onChange:Lu}),Nt={mode:null,cat:"air",ex:pi.get("ex","free"),done:pi.get("done",{}),result:null,v2:null,v3:null};function Lu(n){if(n==="op"){Cu(yt("ops"));return}n==="run"&&(yt("run").textContent=Rt.running?"\u25A0 \uC6B4\uC804 \uC815\uC9C0":"\u25B6 \uC6B4\uC804 \uC2DC\uC791",yt("run").classList.toggle("on",Rt.running),ac(Rt,yt("ops"))),n==="circuit"&&(ac(Rt,yt("ops")),Nt.result=null,Io()),n==="param"?Nt.result&&(Nt.result=null,Io()):k_(),n!=="sel"&&n!=="run"&&(yt("undo").disabled=!Rt.undoStack.length,yt("redo").disabled=!Rt.redoStack.length,clearTimeout(Nt.st),Nt.st=setTimeout(()=>pi.set("circuit",Rt.c),300)),Du()}function Du(){let n=Rt;yt("hint").textContent=n.pending?"\uC774\uC744 \uD3EC\uD2B8\uB97C \uB204\uB974\uC138\uC694. \uAC19\uC740 \uC885\uB958\uC758 \uD3EC\uD2B8\uAC00 \uB178\uB797\uAC8C \uD45C\uC2DC\uB429\uB2C8\uB2E4. Esc\uB97C \uB204\uB974\uBA74 \uCDE8\uC18C\uD569\uB2C8\uB2E4.":n.c.parts.length?n.running?"\uBC84\uD2BC\uACFC \uB808\uBC84\uB294 \uADF8\uB9BC\uC5D0\uC11C \uBC14\uB85C \uB204\uB97C \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC120\uC774 \uC9C4\uD560\uC218\uB85D \uC555\uB825\uC774 \uB192\uC2B5\uB2C8\uB2E4.":"\uD3EC\uD2B8 \uB450 \uACF3\uC744 \uCC28\uB840\uB85C \uB204\uB974\uBA74 \uC5F0\uACB0\uB429\uB2C8\uB2E4. Delete \uD0A4\uB85C \uC9C0\uC6C1\uB2C8\uB2E4."+(Nt.mode==="3d"?" \uBE48 \uACF3\uC744 \uB04C\uBA74 \uB3CC\uC544\uAC00\uACE0, \uD720\uB85C \uD655\uB300\uD569\uB2C8\uB2E4.":" \uBE48 \uACF3\uC744 \uB04C\uBA74 \uC6C0\uC9C1\uC774\uACE0, \uD720\uB85C \uD655\uB300\uD569\uB2C8\uB2E4."):"\uC67C\uCABD \uBD80\uD488\uC744 \uB04C\uC5B4\uB2E4 \uB193\uAC70\uB098 \uB20C\uB7EC\uC11C \uC2DC\uC791\uD558\uC138\uC694."}function Uu(){yt("cats").replaceChildren(...Object.entries(Oo).map(([n,t])=>Q("button",{"aria-pressed":Nt.cat===n,onclick:()=>{Nt.cat=n,Uu()}},n==="elec"?"\uC804\uAE30":t))),yt("palette").replaceChildren(...Object.values(Et).filter(n=>n.cat===Nt.cat).map(n=>Q("button",{class:"item",title:n.desc,onclick:t=>{t.detail===0&&Rt.addPart(n.type)},onpointerdown:t=>{if(t.button)return;let e=Q("div",{class:"ghost"},rr(n.type)),i=!1;Bn(s=>{!i&&Math.hypot(s.clientX-t.clientX,s.clientY-t.clientY)<6||(i||(document.body.append(e),i=!0),e.style.left=s.clientX+"px",e.style.top=s.clientY+"px")},s=>{if(e.remove(),s.type==="pointercancel")return;if(!i){Rt.addPart(n.type);return}let r=yt("stage").getBoundingClientRect();if(s.clientX<r.left||s.clientX>r.right||s.clientY<r.top||s.clientY>r.bottom)return;let o=ki().toBoard(s.clientX,s.clientY);o&&Rt.addPart(n.type,o[0]-n.w/2,o[1]-n.h/2)})}},rr(n.type),n.name)))}function Io(){let n=yt("task"),t=sc.find(r=>r.id===Nt.ex),e=Q("select",{"aria-label":"\uACFC\uC81C \uC120\uD0DD",onchange:()=>{Nt.ex=e.value,Nt.result=null,pi.set("ex",Nt.ex),Io()}},Q("option",{value:"free"},"\uC790\uC720 \uC2E4\uC2B5"),...sc.map((r,o)=>Q("option",{value:r.id},`\uACFC\uC81C ${o+1}. ${r.title}${Nt.done[r.id]?" \u2713":""}`)));if(e.value=Nt.ex,!t){let r=Do(Rt.c);oc(n,e,Q("h2",{},"\uC790\uC720 \uC2E4\uC2B5"),Q("p",{class:"goal"},"\uC6D0\uD558\uB294 \uD68C\uB85C\uB97C \uB9C8\uC74C\uB300\uB85C \uAFB8\uBA70 \uBCF4\uC138\uC694. \uCC98\uC74C\uC774\uB77C\uBA74 \uC704\uC5D0\uC11C \uACFC\uC81C 1\uC744 \uACE0\uB974\uB294 \uAC83\uC774 \uC88B\uC2B5\uB2C8\uB2E4."),Q("h3",{},"\uBC30\uC120 \uC810\uAC80"),Rt.c.parts.length?r.length?Q("ul",{},...r.map(o=>Q("li",{},o.text))):Q("p",{},"\uBE44\uC5B4 \uC788\uB294 \uD3EC\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4."):Q("p",{class:"muted"},"\uC544\uC9C1 \uBD80\uD488\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."));return}let i=Nt.result,s=i?null:Do(Rt.c);oc(n,e,Q("h2",{},t.title),Q("p",{class:"goal"},t.goal),Q("div",{class:"acts"},Q("button",{class:"primary",onclick:()=>{Nt.result=yu(t,Rt.c),Nt.result.pass&&(Nt.done[t.id]=1,pi.set("done",Nt.done)),Io(),yt("task").querySelector(".result")?.scrollIntoView({block:"nearest"})}},"\uC644\uC131 \uD655\uC778"),Q("button",{onclick:()=>{Rt.snap(),Rt.load(t.solution(),!0),ki()?.fit(),Bi("\uC815\uB2F5 \uD68C\uB85C\uB97C \uBD88\uB7EC\uC654\uC2B5\uB2C8\uB2E4. \uB418\uB3CC\uB9AC\uAE30\uB85C \uB0B4 \uD68C\uB85C\uB97C \uB418\uC0B4\uB9B4 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}},"\uC815\uB2F5 \uD68C\uB85C \uBCF4\uAE30")),i&&Q("div",{},i.pass&&Q("p",{class:"pass"},"\uC644\uC131\uD588\uC2B5\uB2C8\uB2E4!"),Q("ul",{class:"result"},...i.items.map(r=>Q("li",{class:r.ok?"ok":"no"},r.text)))),Q("h3",{},"\uD544\uC694\uD55C \uBD80\uD488"),Q("p",{},t.parts.join(", ")),Q("h3",{},"\uC21C\uC11C"),Q("ol",{},...t.steps.map(r=>Q("li",{},r))),s&&s.length>0&&Rt.c.parts.length>0&&Q("div",{},Q("h3",{},"\uBC30\uC120 \uC810\uAC80"),Q("ul",{},...s.map(r=>Q("li",{},r.text)))),Q("div",{class:"learn"},Q("h3",{},"\uC54C\uC544 \uB450\uAE30"),Q("p",{},t.learn)))}function k_(){let n=yt("props"),t=Rt.sel;if(!t){n.replaceChildren(Q("h2",{},"\uC120\uD0DD\uD55C \uBD80\uD488"),Q("p",{class:"muted"},"\uBD80\uD488\uC774\uB098 \uD638\uC2A4\uB97C \uB204\uB974\uBA74 \uC124\uC815\uC774 \uB098\uC635\uB2C8\uB2E4."));return}let e=Q("button",{onclick:()=>Rt.remove()},"\uC9C0\uC6B0\uAE30");if(t.wire){let r=Rt.c.wires.find(a=>a.id===t.wire),o=a=>{let l=a.indexOf(".");return Rt.part(a.slice(0,l)).label+"\uC758 "+a.slice(l+1)};n.replaceChildren(Q("h2",{},"\uC5F0\uACB0"),Q("p",{},`${o(r.a)} \u2194 ${o(r.b)}`),Q("div",{class:"acts"},e));return}let i=Rt.part(t.part),s=Et[i.type];n.replaceChildren(Q("h2",{},`${i.label} ${s.name}`),Q("p",{},s.desc),...lc(Rt,i),Q("details",{},Q("summary",{},"\uD3EC\uD2B8 \uC124\uBA85"),Iu(s)),Q("div",{class:"acts"},e,Q("button",{onclick:()=>{location.hash="lab/"+i.type}},"\uC774 \uBD80\uD488 \uC2E4\uC2B5\uD558\uAE30")))}var ki=()=>Nt.mode==="3d"?Nt.v3:Nt.v2,Ce=new Ds({locked:!0,toast:Bi,onChange:z_}),Lt={type:null,step:0,done:pi.get("lab",{}),v2:null,v3:null,curve:null};function z_(n){n==="op"&&Cu(yt("labOps")),(n==="circuit"||n==="run")&&ac(Ce,yt("labOps"))}function Nu(n){if(fi[n]||(n=Lt.type||"v32push"),Lt.v2||(Lt.v2=new Us(yt("labRig"),Ce,{fixed:!0})),!Lt.v3)try{Lt.v3=new Co(yt("part3d"))}catch{yt("part3d").textContent="\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 3D\uB97C \uBCFC \uC218 \uC5C6\uC2B5\uB2C8\uB2E4."}Lt.type!==n&&(Lt.type=n,Lt.step=0,Lt.curve=null,Ce.load(fi[n].rig()),Ce.start(),Lt.v2.rebuild(),Lt.v2.fit(),Lt.v3?.show(Ce.part("t")),Ou(),V_())}function Ou(){let n=[];for(let[e,i]of Object.entries(Oo)){n.push(Q("h3",{},i));for(let s of Object.values(Et).filter(r=>r.cat===e))n.push(Q("button",{class:"item",...s.type===Lt.type?{"aria-current":"true"}:{},onclick:()=>{location.hash="lab/"+s.type}},rr(s.type),s.name,Lt.done[s.type]?Q("span",{class:"done"},"\uC644\uB8CC"):null))}let t=yt("labList").scrollTop;yt("labList").replaceChildren(...n),yt("labList").scrollTop=t}function Fu(){let n=fi[Lt.type].tasks;return Q("ul",{class:"result",id:"labTasks"},...n.map(([t],e)=>Q("li",{class:e<Lt.step?"ok":e===Lt.step?"next":""},t)))}function V_(){let n=Et[Lt.type],t=fi[Lt.type],e=Ce.part("t"),i=lc(Ce,e,null,Tu),s=(t.knobs||[]).flatMap(([r,o])=>{let a=Ce.part(r);return[Q("p",{class:"muted"},`${a.label} ${Et[a.type].name}`),...lc(Ce,a,[o],Tu)]});oc(yt("labSide"),Q("h2",{},n.name),Q("p",{class:"goal"},n.desc),Q("h3",{},"\uD574 \uBCF4\uAE30"),Fu(),Q("div",{class:"acts"},Q("button",{onclick:()=>{let r=Lt.type;Lt.type=null,Nu(r)}},"\uCC98\uC74C\uBD80\uD130 \uB2E4\uC2DC")),i.length>0&&Q("h3",{},"\uC774 \uBD80\uD488 \uC124\uC815"),...i,s.length>0&&Q("h3",{},"\uC2DC\uD5D8 \uD68C\uB85C \uC124\uC815"),...s,t.curve&&Q("div",{id:"curveBox"},Q("h3",{},"\uD2B9\uC131 \uACE1\uC120"),Q("button",{onclick:()=>{Lt.curve=Mu(Lt.type,Ce.c),Au()}},"\uCE21\uC815\uD558\uAE30"),Q("p",{class:"muted",id:"curveNote"},`${t.curve.xl}\uC744 \uBC14\uAFD4 \uAC00\uBA70 ${t.curve.yl}\uC744 \uC7BD\uB2C8\uB2E4.`),Q("canvas",{class:"curve",hidden:!0,"aria-label":`${t.curve.yl} \uACE1\uC120`})),Q("h3",{},"\uD3EC\uD2B8"),Iu(n)),Lt.curve&&Au()}function Tu(){Lt.curve&&yt("curveNote")&&(yt("curveNote").textContent="\uC124\uC815\uC774 \uBC14\uB00C\uC5C8\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uCE21\uC815\uD558\uBA74 \uACE1\uC120\uC774 \uAC31\uC2E0\uB429\uB2C8\uB2E4.")}function Au(){let n=document.querySelector("#curveBox canvas"),t=fi[Lt.type].curve,e=Lt.curve;if(!n)return;n.hidden=!1;let[i,s,r]=Pu(n),o=e.map(u=>u[1]),a=t.xs,l=u=>{let w=10**Math.floor(Math.log10(u||1));return[1,2,2.5,4,5,10].map(b=>b*w).find(b=>b>=u)},c=l(Math.max(...o)*1.02),h=46,d=s-10,f=r-36,p=22,g=u=>h+(u-a[0])/(a[a.length-1]-a[0])*(d-h),_=u=>f-u/c*(f-p);i.fillStyle="#566772",i.strokeStyle="#dde4e8";for(let u=0;u<=4;u++){let w=c*u/4;i.beginPath(),i.moveTo(h,_(w)),i.lineTo(d,_(w)),i.stroke(),i.textAlign="right",i.fillText(+w.toFixed(c<4?2:c<40?1:0),h-6,_(w)+4)}i.textAlign="center";let m=-99;for(let u of a)g(u)-m>30&&(m=g(u),i.fillText(u,m,f+15));i.fillText(t.xl,(h+d)/2,r-4),i.textAlign="left",i.fillText(t.yl,4,12),i.strokeStyle=i.fillStyle="#c8370c",i.lineWidth=2,i.beginPath(),e.forEach(([u,w],b)=>b?i.lineTo(g(u),_(w)):i.moveTo(g(u),_(w))),i.stroke();for(let[u,w]of e)i.beginPath(),i.arc(g(u),_(w),3,0,7),i.fill();yt("curveNote").textContent="\uC810 \uD558\uB098\uD558\uB098\uAC00 \uC2DC\uD5D8 \uD68C\uB85C\uB97C \uC2E4\uC81C\uB85C \uB3CC\uB824 \uC5BB\uC740 \uAC12\uC785\uB2C8\uB2E4."}function H_(){let n=fi[Lt.type].tasks;Lt.step<n.length&&Ce.sim.t>.3&&n[Lt.step][1](Ce.sim)?(Lt.hold||(Lt.hold=Ce.sim.t),Ce.sim.t-Lt.hold>.25&&(Lt.hold=0,Lt.step++,yt("labTasks").replaceWith(Fu()),Lt.step===n.length&&(Lt.done[Lt.type]=1,pi.set("lab",Lt.done),Ou(),Bi("\uC774 \uBD80\uD488\uC758 \uD574 \uBCF4\uAE30\uB97C \uBAA8\uB450 \uB9C8\uCCE4\uC2B5\uB2C8\uB2E4.")))):Lt.hold=0;let t=Su(Ce.part("t"),Ce.sim.st.t,Ce.sim),e=yt("cut");if(e.hidden=!t,t){if(Lt.cut!==t.svg){Lt.cut=t.svg;let s=e.querySelector("svg");s||(s=document.createElementNS("http://www.w3.org/2000/svg","svg"),s.setAttribute("viewBox","0 0 360 200"),s.setAttribute("role","img"),s.setAttribute("aria-label","\uBD80\uD488 \uB2E8\uBA74"),e.prepend(s)),s.innerHTML=t.svg}let i=e.querySelector("figcaption");i.textContent!==t.note&&(i.textContent=t.note)}}function Bu(){let[n,t]=(location.hash.slice(1)||"home").split("/");Nt.mode=["lab","2d","3d"].includes(n)?n:"home";let e=Nt.mode==="2d"||Nt.mode==="3d";if(yt("home").hidden=Nt.mode!=="home",yt("bench").hidden=!e,yt("lab").hidden=Nt.mode!=="lab",yt("benchBar").hidden=!e,document.querySelectorAll("nav a").forEach(i=>i.getAttribute("href")==="#"+Nt.mode?i.setAttribute("aria-current","page"):i.removeAttribute("aria-current")),Nt.mode==="lab"&&Nu(t||Lt.type),e){if(yt("host2d").hidden=Nt.mode!=="2d",yt("host3d").hidden=Nt.mode!=="3d",Nt.mode==="2d"&&!Nt.v2&&(Nt.v2=new Us(yt("host2d"),Rt),Nt.v2.fit()),Nt.mode==="3d"&&!Nt.v3)try{Nt.v3=new Ro(yt("host3d"),Rt),requestAnimationFrame(()=>Nt.v3.fit())}catch(i){console.error(i),yt("host3d").textContent="\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 3D\uB97C \uBCFC \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. 2D \uD68C\uB85C\uB3C4\uB97C \uC774\uC6A9\uD574 \uC8FC\uC138\uC694."}Rt.pending=null,Du()}}addEventListener("hashchange",Bu);yt("run").onclick=()=>Rt.running?Rt.stop():Rt.start();yt("speed").onchange=n=>{Rt.speed=+n.target.value};yt("zin").onclick=()=>ki()?.zoom(1/1.25);yt("zout").onclick=()=>ki()?.zoom(1.25);yt("fit").onclick=()=>ki()?.fit();yt("undo").onclick=()=>Rt.undo();yt("redo").onclick=()=>Rt.redo();yt("clear").onclick=()=>{Rt.c.parts.length&&(Rt.snap(),Rt.load({parts:[],wires:[]},!0),Bi("\uBE44\uC6E0\uC2B5\uB2C8\uB2E4. \uB418\uB3CC\uB9AC\uAE30\uB85C \uB418\uC0B4\uB9B4 \uC218 \uC788\uC2B5\uB2C8\uB2E4."))};yt("save").onclick=()=>{let n=Q("a",{href:URL.createObjectURL(new Blob([JSON.stringify({app:"hydraulics-lab",version:1,exercise:Nt.ex,...Rt.c},null,1)],{type:"application/json"})),download:"\uC720\uACF5\uC555\uD68C\uB85C.json"});n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e3)};yt("open").onclick=()=>yt("file").click();yt("file").onchange=async n=>{let t=n.target.files[0];if(n.target.value="",!!t)try{let e=_i(JSON.parse(await t.text()));Rt.snap(),Rt.load(e,!0),ki()?.fit(),Bi("\uD68C\uB85C\uB97C \uBD88\uB7EC\uC654\uC2B5\uB2C8\uB2E4.")}catch{Bi("\uC774 \uD30C\uC77C\uC740 \uD68C\uB85C \uD30C\uC77C\uC774 \uC544\uB2C8\uC5B4\uC11C \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.")}};addEventListener("keydown",n=>{if(Nt.mode!=="2d"&&Nt.mode!=="3d"||/^(INPUT|SELECT|TEXTAREA)$/.test(n.target.tagName))return;let t=n.key.toLowerCase();t==="delete"||t==="backspace"?(n.preventDefault(),Rt.remove()):t==="escape"?(Rt.pending=null,Rt.select(null)):(n.ctrlKey||n.metaKey)&&t==="z"?(n.preventDefault(),n.shiftKey?Rt.redo():Rt.undo()):(n.ctrlKey||n.metaKey)&&t==="y"&&(n.preventDefault(),Rt.redo())});var Ru=performance.now(),rc=0;function ku(n){requestAnimationFrame(ku);let t=Math.min(.1,(n-Ru)/1e3);if(Ru=n,rc++,Nt.mode==="lab"&&Lt.type&&(Ce.tick(t),Lt.v2.frame(t),Lt.v3?.frame(Ce,t),H_(),rc%3===0&&Eu(Ce,yt("labChart"),yt("labNo"))),(Nt.mode==="2d"||Nt.mode==="3d")&&(Rt.tick(t),ki()?.frame(t),rc%3===0)){Eu(Rt,yt("chart"),yt("nochart"));let e=Rt.running?Rt.sim.warnings().map(i=>i.text).join(" "):"";yt("warn").textContent!==e&&(yt("warn").textContent=e)}}yt("pic1").append(rr("cyldair"));yt("pic2").append(rr("v43lever"));yt("pic3").innerHTML='<svg viewBox="0 0 220 130" aria-hidden="true"><path d="M30 12H190L210 112H10Z" fill="#b9c1c6" stroke="#16242e" stroke-width="2"/><path d="M27 32H193M23 52H197M19 72H201M15 92H205" stroke="#7c868c" stroke-width="3"/><path d="M62 78C60 40 100 110 112 50" fill="none" stroke="#0070d6" stroke-width="5"/><path d="M82 80C90 120 160 100 150 50" fill="none" stroke="#96a2aa" stroke-width="5"/><rect x="48" y="66" width="48" height="20" rx="3" fill="#2b3238"/><circle cx="56" cy="76" r="7" fill="#1f9d55"/><rect x="98" y="32" width="58" height="20" rx="3" fill="#e3e7ea" stroke="#16242e" stroke-width="2"/><path d="M156 42H188" stroke="#16242e" stroke-width="5"/></svg>';Uu();try{Rt.load(_i(pi.get("circuit",{parts:[],wires:[]})))}catch{Rt.load({parts:[],wires:[]})}Lu("run");window.__lab={bench:Rt,lab:Ce,ui:Nt,L:Lt};Bu();requestAnimationFrame(ku);})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
