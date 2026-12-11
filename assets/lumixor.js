const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],motionPreference=matchMedia('(prefers-reduced-motion:reduce)');let RM=motionPreference.matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ramp=(p,a,b)=>cl((p-a)/(b-a)),sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,win=(p,a,b,c,d)=>ramp(p,a,b)*(1-ramp(p,c,d));
let ok=typeof THREE!=='undefined',ren,scene,cam,root,led,focusSleeve=null,irisPack=null,lensGroup=null,lensElementGlassMat=null,lensElementCoatMat=null,parts=[],irisBlades=[],opticRays=[],opticalAnchorRefs=[],systemAnchorRefs=[],gripAnchors=[],dragOffset={x:0,y:0},dragReturning=false,featureOrbit=null,featureOrbitCards=[],featureOrbitRing=null,W=innerWidth,H=innerHeight;
const cursorRing=$('#cursor-ring'),cursorDot=$('#cursor-dot');
let pointerX=innerWidth/2,pointerY=innerHeight/2,cursorX=pointerX,cursorY=pointerY;let pointerNX=0,pointerNY=0,pointerTX=0,pointerTY=0;
if(matchMedia('(hover:hover) and (pointer:fine)').matches){document.body.classList.add('has-custom-cursor');}
addEventListener('pointermove',event=>{
 pointerX=event.clientX;pointerY=event.clientY;
 pointerTX=cl((event.clientX/Math.max(1,innerWidth)-.5)*2,-1,1);
 pointerTY=cl((event.clientY/Math.max(1,innerHeight)-.5)*2,-1,1);
},{passive:true});
// Recentre the scene when the pointer leaves the browser, avoiding a permanently tilted product.
addEventListener('blur',()=>{pointerTX=0;pointerTY=0;});
document.addEventListener('mouseleave',()=>{pointerTX=0;pointerTY=0;});
function buildFeatureOrbit(){
 featureOrbit=new THREE.Group();scene.add(featureOrbit);featureOrbitCards=[];
 const cards=[['01','SENSOR','INDEPENDENT'],['02','OPTICS','INTEGRATED'],['03','GLASS','ALIGNED'],['04','FOCUS','MECHANICAL'],['05','MOUNT','THREE POINT'],['06','GRIP','SPRING LOADED'],['07','USB-C','DATA LINK'],['08','PHONE','VIEWFINDER'],['09','APP','CONTROL'],['10','FORM','PORTABLE'],['11','IMAGE','A NEW VIEW']];
 cards.forEach(([number,title,sub],index)=>{
  const canvas=document.createElement('canvas');canvas.width=420;canvas.height=520;const g=canvas.getContext('2d');
  const gradient=g.createLinearGradient(0,0,420,520);gradient.addColorStop(0,'rgba(37,47,67,.96)');gradient.addColorStop(.55,'rgba(13,20,33,.94)');gradient.addColorStop(1,'rgba(7,10,20,.98)');g.fillStyle=gradient;g.fillRect(0,0,420,520);
  g.strokeStyle='rgba(225,233,238,.28)';g.lineWidth=2;g.strokeRect(18,18,384,484);
  g.fillStyle='rgba(244,241,234,.5)';g.font='500 16px Inter,Arial,sans-serif';g.letterSpacing='4px';g.fillText('LUMIXOR / FIELD NOTE',34,52);
  g.fillStyle='#FF6A1A';g.font='400 34px \"Bebas Neue\",sans-serif';g.fillText(number,34,110);
  const cx=210,cy=270;
  g.strokeStyle='rgba(185,165,255,.44)';g.lineWidth=2;
  for(let r=32;r<126;r+=23){g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.stroke()}
  g.strokeStyle='rgba(244,241,234,.34)';g.beginPath();g.moveTo(210,126);g.lineTo(210,414);g.moveTo(72,270);g.lineTo(348,270);g.stroke();
  g.fillStyle='rgba(185,165,255,.18)';g.beginPath();g.arc(cx,cy,23+(index%3)*8,0,Math.PI*2);g.fill();
  g.fillStyle='#F4F1EA';g.font='400 36px \"Viaoda Libre\",serif';g.fillText(title,34,442);
  g.fillStyle='rgba(244,241,234,.55)';g.font='500 13px Inter,Arial,sans-serif';g.letterSpacing='3px';g.fillText(sub,34,476);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy());
  const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false,toneMapped:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.78,2.2),material);const angle=index/cards.length*Math.PI*2;const radius=8.95;
  mesh.position.set(Math.cos(angle)*radius,-1.35+Math.sin(angle)*radius*.72,-3.55+Math.cos(angle*2)*.32);mesh.lookAt(mesh.position.x,mesh.position.y,mesh.position.z+1);mesh.rotation.z=angle*.055;featureOrbit.add(mesh);featureOrbitCards.push(mesh);
 });
 const ring=new THREE.Mesh(new THREE.TorusGeometry(8.25,.012,5,160),new THREE.MeshBasicMaterial({color:0xb9a5ff,transparent:true,opacity:.17,depthWrite:false,toneMapped:false}));ring.position.set(0,-1.35,-3.8);featureOrbit.add(ring);featureOrbitRing=ring;
}
/* ===== procedural 3D model ===== */
function rr(w,h,r,d,b){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:14});g.translate(0,0,-d/2);return g}
function build(){
 ren=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false});
 ren.outputColorSpace=THREE.SRGBColorSpace;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;
 ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(30,1,.1,100);parts=[];
 /* A controlled studio environment: large softboxes create broad, plausible reflections on glass and anodised metal. */
 const es=new THREE.Scene(),pm=new THREE.PMREMGenerator(ren);
 const pn=(w,h,x,y,z,v,c=0xffffff)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(v),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 es.add(new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({color:0x090b0f,side:THREE.BackSide})));
 pn(16,5,0,11,5,5.5,0xf2f0eb);pn(3,16,-11,2,6,4.4,0xdeddd8);pn(2.5,13,12,0,4,3.8,0xe9e2d8);pn(14,2.5,0,-8,9,1.3,0xe8e5df);pn(8,8,0,3,15,2.1,0xffffff);pn(4,10,6,-2,-12,1.35,0xd8d7d2);
 scene.environment=pm.fromScene(es,.02).texture;pm.dispose();
 const cv=(n,f,h=n)=>{const c=document.createElement('canvas');c.width=n;c.height=h;f(c.getContext('2d'),n,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
 /* Deterministic micro-textures keep the finish consistent between visits. */
 let textureSeed=20261121;const textureRandom=()=>{textureSeed=(textureSeed*1664525+1013904223)>>>0;return textureSeed/4294967296};
 const brushed=cv(256,(g,n)=>{g.fillStyle='#808080';g.fillRect(0,0,n,n);for(let i=0;i<1700;i++){const v=105+textureRandom()*90|0;g.fillStyle=`rgba(${v},${v},${v},${.12+textureRandom()*.18})`;g.fillRect(0,textureRandom()*n,n,1)}});
 const grain=cv(128,(g,n)=>{g.fillStyle='#858585';g.fillRect(0,0,n,n);for(let i=0;i<1700;i++){const v=70+textureRandom()*110|0;g.fillStyle=`rgba(${v},${v},${v},.12)`;g.fillRect(textureRandom()*n,textureRandom()*n,1,1)}});grain.repeat.set(2.5,3.5);
 const knurl=cv(256,(g,n,h)=>{g.fillStyle='#777';g.fillRect(0,0,n,h);for(let x=0;x<n;x+=4){g.fillStyle='#b5b5b5';g.fillRect(x,0,1.1,h);g.fillStyle='#252525';g.fillRect(x+2,0,1.1,h)}},16);knurl.repeat.set(4,1);
 const dimple=cv(128,(g,n)=>{g.fillStyle='#777';g.fillRect(0,0,n,n);for(let x=4;x<n;x+=8)for(let y=4;y<n;y+=8){g.fillStyle='#252525';g.beginPath();g.arc(x,y,1.6,0,Math.PI*2);g.fill();g.fillStyle='#aaa';g.beginPath();g.arc(x-1,y-1,1,0,Math.PI*2);g.fill()}});dimple.repeat.set(2,5);
 const alphaLogo=cv(512,(g,n,h)=>{g.fillStyle='#000';g.fillRect(0,0,n,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='600 65px Arial,sans-serif';g.letterSpacing='9px';g.fillText('LUMIXOR',n/2,h/2+1)},112);
 const screenTex=cv(512,(g,n,h)=>{
   g.fillStyle='#05070a';g.fillRect(0,0,n,h);
   g.fillStyle='#0d1117';g.fillRect(0,0,n,58);g.fillStyle='#f5f6f7';g.font='500 17px Arial';g.fillText('9:41',22,35);
   g.strokeStyle='#e8edf2';g.lineWidth=2;g.beginPath();g.moveTo(420,26);g.lineTo(438,26);g.lineTo(438,38);g.lineTo(420,38);g.closePath();g.stroke();g.fillRect(448,26,25,12);g.fillRect(475,29,4,6);
   const top=62,ph=625;const sky=g.createLinearGradient(0,top,0,top+ph);sky.addColorStop(0,'#397eaf');sky.addColorStop(.42,'#f3a765');sky.addColorStop(1,'#123b58');g.fillStyle=sky;g.fillRect(0,top,n,ph);
   g.fillStyle='#2e6688';g.beginPath();g.moveTo(0,420);g.lineTo(92,250);g.lineTo(172,358);g.lineTo(270,190);g.lineTo(400,365);g.lineTo(512,260);g.lineTo(512,690);g.lineTo(0,690);g.closePath();g.fill();
   g.fillStyle='#123a4b';g.beginPath();g.moveTo(0,490);g.lineTo(140,370);g.lineTo(245,465);g.lineTo(360,340);g.lineTo(512,475);g.lineTo(512,690);g.lineTo(0,690);g.closePath();g.fill();
   g.fillStyle='#172128';g.fillRect(0,690,n,214);g.fillStyle='#11171d';g.fillRect(0,690,n,45);
   g.strokeStyle='#c7cbd0';g.lineWidth=2;g.beginPath();g.moveTo(30,717);g.lineTo(48,717);g.moveTo(30,717);g.lineTo(30,735);g.moveTo(482,717);g.lineTo(464,717);g.lineTo(464,735);g.stroke();
   g.fillStyle='#d17c40';g.font='600 16px Arial';g.fillText('PHOTO',42,727);g.fillStyle='#8c949b';g.fillText('VIDEO',120,727);g.fillText('PRO',205,727);g.fillText('MORE',270,727);
   g.fillStyle='#080a0d';g.fillRect(0,904,n,h-904);g.strokeStyle='#d9dce0';g.lineWidth=4;g.beginPath();g.arc(n/2,966,31,0,Math.PI*2);g.stroke();g.fillStyle='#f8f8f8';g.beginPath();g.arc(n/2,966,24,0,Math.PI*2);g.fill();
   g.strokeStyle='#d3d8dd';g.lineWidth=2;g.beginPath();g.arc(60,966,17,0,Math.PI*2);g.stroke();g.beginPath();g.arc(452,966,17,0,Math.PI*2);g.stroke();g.fillStyle='#d5d9de';g.fillRect(54,960,12,12);g.fillRect(446,960,12,12);
 },1024);
 const M=o=>new THREE.MeshPhysicalMaterial(o);
 /* V6 refinement: premium restrained two-tone materials, uninterrupted faceplate, softened hardware and a calmer optical hierarchy. Product silhouette, camera path and scroll choreography remain unchanged. */
 const frameMetal=M({color:0xb7b8b6,metalness:.84,roughness:.27,roughnessMap:brushed,bumpMap:brushed,bumpScale:.004,clearcoat:.48,clearcoatRoughness:.16});
 const backGlass=M({color:0x858584,metalness:.07,roughness:.255,roughnessMap:grain,bumpMap:grain,bumpScale:.003,clearcoat:.84,clearcoatRoughness:.105,envMapIntensity:1.05});
 const phoneInset=M({color:0x777979,metalness:.18,roughness:.245,roughnessMap:grain,clearcoat:.72,clearcoatRoughness:.12,envMapIntensity:1.0});
 const cameraIsland=M({color:0x202224,metalness:.46,roughness:.25,roughnessMap:grain,bumpMap:grain,bumpScale:.008,clearcoat:.82,clearcoatRoughness:.09});
 /* Optical reference palette: black-anodised housing, dark graphite face, gunmetal rings and cool neutral glass. */
 const graphite=M({color:0x202428,metalness:.74,roughness:.32,roughnessMap:grain,bumpMap:grain,bumpScale:.009,clearcoat:.5,clearcoatRoughness:.18});
 const face=M({color:0x24292d,metalness:.78,roughness:.34,roughnessMap:brushed,bumpMap:brushed,bumpScale:.004,clearcoat:.48,clearcoatRoughness:.17});
 const cameraOuterMetal=M({color:0x15191c,metalness:.86,roughness:.31,roughnessMap:brushed,bumpMap:brushed,bumpScale:.004,clearcoat:.52,clearcoatRoughness:.16});
 const sideMetal=M({color:0xaeb2b0,metalness:.9,roughness:.28,roughnessMap:brushed,bumpMap:brushed,bumpScale:.003,clearcoat:.5,clearcoatRoughness:.16});
 const lensBarrel=M({color:0x161a1d,metalness:.9,roughness:.22,bumpMap:knurl,bumpScale:.032,clearcoat:.72,clearcoatRoughness:.09});
 const blackMetal=M({color:0x080b0d,metalness:.82,roughness:.19,clearcoat:.94,clearcoatRoughness:.06});
 const ringSilver=M({color:0x626b6e,metalness:.9,roughness:.24,roughnessMap:brushed,clearcoat:.68,clearcoatRoughness:.12});
 const copperTrim=M({color:0x737d80,metalness:.86,roughness:.29,roughnessMap:brushed,clearcoat:.5,clearcoatRoughness:.17});
 const lensFront=M({color:0x929797,metalness:.025,roughness:.055,clearcoat:.92,clearcoatRoughness:.012,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false});
 const glass=M({color:0x191c1e,metalness:.07,roughness:.055,clearcoat:1,clearcoatRoughness:.012,envMapIntensity:1.45});
 const rubber=M({color:0x111213,metalness:.01,roughness:.92,bumpMap:dimple,bumpScale:.065});
 const rubberSoft=M({color:0x292a2a,metalness:0,roughness:.94,bumpMap:dimple,bumpScale:.085});
 const deepBlack=M({color:0x050606,metalness:.045,roughness:.9});
 const whiteDiff=M({color:0xe7e3dc,metalness:.035,roughness:.21,emissive:0x24221e,emissiveIntensity:.035});
 const lab=new THREE.MeshStandardMaterial({color:0xc4cbca,metalness:.24,roughness:.46,emissive:0x161a1b,emissiveIntensity:.025,transparent:true,alphaMap:alphaLogo,side:THREE.DoubleSide,depthWrite:false});
 const microEtch=cv(768,(g,n,h)=>{g.clearRect(0,0,n,h);g.textAlign='center';g.textBaseline='middle';g.font='600 19px Arial,sans-serif';g.fillStyle='rgba(194,202,202,.58)';g.letterSpacing='5px';g.fillText('EXTERNAL CAMERA  ·  MODULE 01',n/2,h/2)} ,72);
 const microEtchMat=new THREE.MeshBasicMaterial({map:microEtch,transparent:true,opacity:.72,side:THREE.DoubleSide,depthWrite:false,toneMapped:false});
 const screenMaterial=new THREE.MeshBasicMaterial({map:screenTex,side:THREE.DoubleSide,toneMapped:false});
 const lt=new THREE.TextureLoader().load('assets/lumixor-surface-texture.jpg');lt.colorSpace=THREE.SRGBColorSpace;
 const photo=M({color:0xffffff,map:lt,metalness:.08,roughness:.12,clearcoat:.92,clearcoatRoughness:.018,emissive:0x050606,emissiveMap:lt,emissiveIntensity:.025});
 /* Multi-coated optical glass: very restrained smoke, cool green and violet interference, not a bright coloured disc. */
 /* Multi-element optical glass: smoked neutral lenses with a faint cool-grey/cyan anti-reflective cast, like the supplied exploded-optics reference. The tint stays subtle when assembled and becomes legible as the elements separate during the existing scroll animation. */
 const opticTex=cv(512,(g,n)=>{
   g.fillStyle='#111619';g.fillRect(0,0,n,n);
   let q=g.createRadialGradient(n*.43,n*.37,8,n*.5,n*.5,n*.58);
   q.addColorStop(0,'#aebcba');q.addColorStop(.16,'#7f9292');q.addColorStop(.34,'#4d6061');q.addColorStop(.57,'#293538');q.addColorStop(.82,'#182124');q.addColorStop(1,'#080c0e');g.fillStyle=q;g.fillRect(0,0,n,n);
   const gl=g.createRadialGradient(n*.67,n*.24,2,n*.55,n*.43,n*.64);
   gl.addColorStop(0,'rgba(224,236,233,.40)');gl.addColorStop(.18,'rgba(175,198,197,.26)');gl.addColorStop(.42,'rgba(132,164,164,.14)');gl.addColorStop(.7,'rgba(162,177,174,.055)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,n,n);
   g.save();g.globalAlpha=.23;g.strokeStyle='rgba(210,223,221,.72)';g.lineWidth=1.1;
   for(let r=48;r<242;r+=29){g.beginPath();g.arc(n*.5,n*.5,r,0,Math.PI*2);g.stroke();}
   g.restore();
   const streak=g.createLinearGradient(n*.10,n*.82,n*.88,n*.08);streak.addColorStop(0,'rgba(255,255,255,0)');streak.addColorStop(.36,'rgba(225,237,235,.035)');streak.addColorStop(.50,'rgba(235,245,242,.20)');streak.addColorStop(.61,'rgba(172,203,202,.075)');streak.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=streak;g.fillRect(0,0,n,n);
 });
 const opticGlass=M({color:0xc6d2d0,map:opticTex,metalness:.035,roughness:.065,clearcoat:1,clearcoatRoughness:.012,envMapIntensity:1.22,transparent:true,opacity:.48,depthWrite:false});
 const opticInner=M({color:0xa2b1b0,map:opticTex,metalness:.025,roughness:.052,clearcoat:1,clearcoatRoughness:.01,envMapIntensity:1.25,transparent:true,opacity:.64,depthWrite:false});
 const frontGlass=new THREE.MeshPhysicalMaterial({color:0xc5d2d0,transparent:true,opacity:.18,metalness:.015,roughness:.04,clearcoat:.96,clearcoatRoughness:.01,side:THREE.DoubleSide,depthWrite:false});
 /* Separate curved optical elements: each is a real lathed glass surface, not a flat coloured disc. */
 lensElementGlassMat=M({color:0xaebfbd,transparent:true,opacity:.30,metalness:.018,roughness:.028,clearcoat:1,clearcoatRoughness:.008,envMapIntensity:1.35,side:THREE.DoubleSide,depthWrite:false});
 lensElementCoatMat=M({color:0xd0d9d6,transparent:true,opacity:.16,metalness:.012,roughness:.02,clearcoat:1,clearcoatRoughness:.006,envMapIntensity:1.45,side:THREE.DoubleSide,depthWrite:false});
 const lensElementGlass=lensElementGlassMat,lensElementCoat=lensElementCoatMat;
 const contactMetal=M({color:0x817969,metalness:.86,roughness:.28,clearcoat:.5,clearcoatRoughness:.12});
 const sensorGlass=M({color:0x273334,metalness:.12,roughness:.16,clearcoat:.95,clearcoatRoughness:.025,envMapIntensity:1.1});
 const sensorFrame=M({color:0x50585a,metalness:.82,roughness:.26,clearcoat:.55,clearcoatRoughness:.1});
 const ledMat=new THREE.MeshBasicMaterial({color:0xdce5e3,toneMapped:false});
 /* Fine laser-etched lens-barrel lettering: small and quiet, like finished optical hardware. */
 const lensMarkTex=cv(1024,(g,n)=>{
   g.clearRect(0,0,n,n);g.save();g.translate(n/2,n/2);g.textAlign='center';g.textBaseline='middle';
   const text='LUMIXOR  ·  OPTICAL MODULE  ·  ';
   g.font='600 17px Arial,sans-serif';g.fillStyle='rgba(203,211,210,.88)';
   for(let i=0;i<text.length;i++){const a=(i/text.length)*Math.PI*2-Math.PI/2;g.save();g.rotate(a);g.fillText(text[i],0,-478);g.restore()}
   g.restore();
 });
 const lensMarkMat=new THREE.MeshBasicMaterial({map:lensMarkTex,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false,toneMapped:false});
 const cy=(r1,r2,h,seg=80)=>new THREE.CylinderGeometry(r1,r2,h,seg).rotateX(Math.PI/2),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
 buildFeatureOrbit();root=new THREE.Group();scene.add(root);
 const trackPart=(o,dir,span=[0,1],motion={})=>{parts.push({o,b:o.position.clone(),d:new THREE.Vector3(...dir),a:span[0],z:span[1],rot:o.rotation.clone(),spin:motion.spin||0,tilt:motion.tilt||0,pulse:motion.pulse||0});return o};
 const add=(g,m,x,y,z,dir,par,span)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(par||root).add(o);if(dir)trackPart(o,dir,span||[.42,.84]);return o};
 const tor=(r,t,seg=72)=>new THREE.TorusGeometry(r,t,14,seg);
 const curvedLens=(r,t)=>{const q=[[0,-t/2],[r*.34,-t*.43],[r*.72,-t*.23],[r,-t*.055],[r,t*.055],[r*.72,t*.23],[r*.34,t*.43],[0,t/2]].map(([x,y])=>new THREE.Vector2(x,y));return new THREE.LatheGeometry(q,96).rotateX(Math.PI/2)};
 /* Machined rounded-rectangle perimeter inlay. It stays attached to the housing and does not affect the scroll path. */
 const rrTube=(w,h,r,z,t,mat,parent,cy0=0)=>{
   const pts=[],corners=[
     [w/2-r,cy0+h/2-r,0,Math.PI/2],[-w/2+r,cy0+h/2-r,Math.PI/2,Math.PI],
     [-w/2+r,cy0-h/2+r,Math.PI,Math.PI*1.5],[w/2-r,cy0-h/2+r,Math.PI*1.5,Math.PI*2]
   ];
   corners.forEach(([cx,yy,a0,a1])=>{for(let j=0;j<=12;j++){if(pts.length&&j===0)continue;const a=a0+(a1-a0)*j/12;pts.push(new THREE.Vector3(cx+r*Math.cos(a),yy+r*Math.sin(a),z))}});
   const curve=new THREE.CatmullRomCurve3(pts,true,'centripetal');
   const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,160,t,6,true),mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };
 const addScrew=(par,x,y,z,r=.052,mat=blackMetal)=>{
   /* Minimal flush fastener: a quiet circular cap with a small centre recess. */
   add(cy(r*1.05,r*1.05,.014,32),deepBlack,x,y,z-.004,null,par);
   add(cy(r*.72,r*.72,.012,32),mat,x,y,z+.006,null,par);
   add(cy(r*.12,r*.12,.006,20),deepBlack,x,y,z+.014,null,par);
 };
 /* ===== smartphone: rounded titanium rails, separate rear glass, camera island, front screen and real edge details ===== */
 const phone=new THREE.Group();root.add(phone);
 add(rr(7.2,15,1.07,.76,.15),frameMetal,0,0,0,null,phone);
 add(rr(7.035,14.835,.99,.075,.035),backGlass,0,0,.397,null,phone);
 add(rr(6.93,14.73,.94,.025,.012),phoneInset,0,0,.445,null,phone);
 /* Rear camera island: a raised, softly bevelled island, not three floating circles. */
 add(rr(3.28,3.32,.73,.18,.055),frameMetal,-1.52,5.28,.478,null,phone);
 add(rr(3.14,3.18,.68,.095,.035),cameraIsland,-1.52,5.28,.557,null,phone);
 const phoneLens=([[-2.23,5.96],[-.84,5.96],[-1.535,4.66]]);
 phoneLens.forEach(([x,y],i)=>{
   add(cy(.515,.515,.105,72),blackMetal,x,y,.632,null,phone);
   add(tor(.465,.038,72),sideMetal,x,y,.694,null,phone);
   add(cy(.414,.43,.105,72),lensBarrel,x,y,.713,null,phone);
   add(tor(.363,.022,72),ringSilver,x,y,.775,null,phone);
   add(new THREE.CircleGeometry(.344,72),opticGlass,x,y,.772,null,phone);
   add(new THREE.CircleGeometry(.326,72),frontGlass,x,y,.785,null,phone);
   add(tor(.30,.012,64),blackMetal,x,y,.795,null,phone);
 });
 /* LED flash, depth sensor and tiny microphone. */
 add(cy(.17,.17,.05,40),sideMetal,-.31,4.64,.66,null,phone);
 add(new THREE.CircleGeometry(.126,40),whiteDiff,-.31,4.64,.695,null,phone);
 add(cy(.083,.083,.04,32),deepBlack,-.31,4.64,.716,null,phone);
 add(cy(.07,.07,.035,32),blackMetal,-.58,4.66,.66,null,phone);
 [[-.35,4.97],[-.58,4.97],[-.81,4.97]].forEach(([x,y])=>add(cy(.025,.025,.02,12),deepBlack,x,y,.65,null,phone));
 /* Side controls and antenna breaks, restrained in scale. */
 add(rr(.15,.66,.065,.16,.035),sideMetal,-3.64,2.55,0,null,phone);
 add(rr(.15,.92,.065,.16,.035),sideMetal,-3.64,1.31,0,null,phone);
 add(rr(.15,.56,.06,.16,.035),sideMetal,-3.64,.42,0,null,phone);
 add(rr(.15,.86,.065,.16,.035),sideMetal,3.64,2.16,0,null,phone);
 add(rr(.08,.2,.03,.08,.02),phoneInset,-3.64,5.55,0,null,phone);add(rr(.08,.2,.03,.08,.02),phoneInset,3.64,5.55,0,null,phone);
 add(rr(.08,.2,.03,.08,.02),phoneInset,-3.64,-5.85,0,null,phone);add(rr(.08,.2,.03,.08,.02),phoneInset,3.64,-5.85,0,null,phone);
 /* Front: glass display with a plausible camera-app screen, visible during the reverse-angle portion of the same move. */
 add(rr(6.78,14.36,.9,.065,.03),frameMetal,0,0,-.382,null,phone);
 add(rr(6.63,14.2,.84,.04,.02),blackMetal,0,0,-.431,null,phone);
 const disp=add(new THREE.PlaneGeometry(6.32,13.72),screenMaterial,0,0,-.455,null,phone);disp.renderOrder=2;
 add(rr(1.18,.22,.1,.03,.012),deepBlack,0,6.62,-.46,null,phone);
 add(cy(.07,.07,.025,24),sideMetal,.52,6.62,-.46,null,phone);
 /* Bottom edge: speaker perforations, two microphones and a clearly recessed USB-C port. */
 add(rr(.86,.25,.08,.035,.012),sideMetal,0,-7.492,0,null,phone);
 add(B(.66,.035,.20),deepBlack,0,-7.49,0,null,phone);
 add(B(.48,.024,.12),blackMetal,0,-7.49,.012,null,phone);
 for(let i=0;i<6;i++)[-1,1].forEach(sign=>add(new THREE.CylinderGeometry(.045,.045,.04,16),deepBlack,sign*(1.1+i*.19),-7.49,0,null,phone));
 /* Fine antenna breaks and button machining carry the phone detail; no decorative rear screws. */
 /* ===== LUMIXOR camera body: independently housed optics with a compact lens barrel and visible assembly seams ===== */
 const mod=new THREE.Group();mod.position.set(0,-1.4,.96);root.add(mod); // The camera chassis stays attached; only the optical stack is exploded.
 add(rr(4.42,4.52,.73,.9,.14),cameraOuterMetal,0,0,0,null,mod);
 add(rr(4.31,4.41,.68,.12,.05),graphite,0,0,.425,null,mod);
 add(rr(4.17,4.27,.62,.035,.018),face,0,0,.505,null,mod);
 /* A fine satin-champagne perimeter bead separates the machined faceplate from the graphite chassis. */
 const edgeBead=M({color:0x727b7d,metalness:.88,roughness:.31,roughnessMap:brushed,clearcoat:.48,clearcoatRoughness:.16});
 const innerSeam=M({color:0x343638,metalness:.48,roughness:.48});
 rrTube(4.035,4.135,.57,.548,.012,edgeBead,mod);
 /* A single fine shadow seam defines the removable faceplate without decorative corner marks. */
 rrTube(3.965,4.065,.545,.549,.005,innerSeam,mod);
 /* Soft contact rails behind the module bear against glass; the connector is not used as a structural support. */
 [-1,1].forEach(sg=>[-1.64,1.64].forEach(x=>add(rr(.38,.8,.10,.12,.04),rubberSoft,x,sg*1.72,-.465,null,mod)));
 lensGroup=new THREE.Group();lensGroup.position.set(0,.38,0);mod.add(lensGroup);const lens=lensGroup;
 const L=(g,m,z,dz,a=.08,b=.72,spin=0,tilt=0)=>{const o=new THREE.Mesh(g,m);o.position.set(0,0,z);o.castShadow=true;o.receiveShadow=true;lens.add(o);trackPart(o,[0,0,dz],[a,b],{spin,tilt,pulse:.012});return o};
 const opticalAnchor=(x,y,z,dz,span=[.08,.72])=>{const o=new THREE.Object3D();o.position.set(x,y,z);lens.add(o);trackPart(o,[0,0,dz],span);return o};
 const anchorOn=(obj,x=0,y=0,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);obj.add(o);return o};
 /* EXPLODED OPTICAL TRAIN — parts travel on the lens axis in a deliberate front-to-rear sequence.
    The shell, phone, clamps and connector remain fixed to make this read as a real lens assembly. */
 const rearRetainer=L(cy(1.52,1.54,.19,96),blackMetal,.56,.38,.02,.34,.012,.004); // rear retaining lip
 focusSleeve=L(cy(1.445,1.49,.28,96),lensBarrel,.73,.86,.16,.55,.055,.012); // focus helicoid / sleeve
 /* Fine axial flutes and a true helical thread stay registered to the focus sleeve. */
 for(let i=0;i<32;i++){
   const a=i*Math.PI*2/32,r=1.466;
   const flute=add(B(.011,.014,.19),i%8===0?sideMetal:blackMetal,Math.cos(a)*r,Math.sin(a)*r,0,null,focusSleeve);
   flute.rotation.z=a;
 }
 const threadPts=[];for(let i=0;i<=96;i++){const t=i/96,a=t*Math.PI*6;threadPts.push(new THREE.Vector3(Math.cos(a)*1.493,Math.sin(a)*1.493,(t-.5)*.235))}
 const helicoidThread=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(threadPts),192,.012,6,false),sideMetal);focusSleeve.add(helicoidThread);
 const innerHelicoidBarrel=L(cy(1.365,1.41,.24,96),graphite,.94,.92,.20,.60); // inner helicoid barrel
 /* Fine shoulders and metal spacers become individual parts in the exploded view. */
 const helicoidShoulderRing=L(tor(1.425,.014,104),edgeBead,.895,.86,.22,.60);
 const helicoidBearingRing=L(tor(1.397,.009,104),blackMetal,.915,.98,.26,.63);
 const rearSpacerRing=L(cy(1.31,1.34,.12,96),ringSilver,1.09,1.12,.31,.68);
 const frontRetainer=L(tor(1.285,.055,96),blackMetal,1.16,1.38,.36,.72,.035,.006); // front retaining ring
 const frontBarrelSleeve=L(cy(1.235,1.24,.105,96),lensBarrel,1.17,1.58,.40,.77); // front barrel sleeve
 const opticalCellSpacer=L(tor(1.185,.026,96),ringSilver,1.23,1.74,.46,.82); // optical cell spacer
 /* Two genuinely curved glass elements, rather than flat discs: a rear group and a front element. */
 const frontGlassGroup=L(curvedLens(1.08,.22),lensElementGlass,1.215,2.08,.50,.87,.018,.018);
 const innerGlassGroup=L(curvedLens(1.025,.12),lensElementCoat,1.235,2.58,.62,.96,-.014,.014);
 /* Two smaller internal groups make the optical train read as a real multi-element lens. */
 const midGlassGroup=L(curvedLens(.86,.105),lensElementGlass,1.242,2.34,.59,.93,.012,.014);
 const rearGlassGroup=L(curvedLens(.54,.075),lensElementCoat,1.259,2.88,.67,.97,-.01,.012);
 const correctionRing=L(tor(.91,.018,80),blackMetal,1.249,2.48,.56,.92);
 const correctionInnerRing=L(tor(.66,.014,80),ringSilver,1.255,2.76,.64,.96);
 const correctionGlassA=L(curvedLens(.34,.105),lensElementGlass,1.258,2.92,.50,.90);
 const correctionGlassB=L(curvedLens(.16,.065),lensElementCoat,1.265,3.12,.58,.96);
 const innerCorrectionAnchor=opticalAnchor(0,0,3.02,3.02,[.50,.96]);
 /* Inner retaining collars hold the rear optical group and move as a visible, spaced subassembly. */
 L(tor(.78,.012,88),sideMetal,1.263,1.12,.35,.72);
 L(tor(.555,.011,88),blackMetal,1.266,1.42,.40,.78);
 L(tor(.315,.009,72),ringSilver,1.269,1.66,.45,.83);
 const innerRetainerAnchor=opticalAnchor(0,0,1.40,1.40,[.35,.83]);
 const irisMetal=M({color:0x34383a,metalness:.78,roughness:.29,clearcoat:.42,clearcoatRoughness:.16});
 /* A complete diaphragm cassette moves as one subassembly; its seven blades remain individually visible. */
 irisPack=new THREE.Group();irisPack.position.set(0,0,1.274);lens.add(irisPack);trackPart(irisPack,[0,0,1.52],[.36,.76]);
 add(tor(.73,.024,88),sideMetal,0,0,-.035,null,irisPack);
 add(tor(.43,.018,80),blackMetal,0,0,.015,null,irisPack);
 for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7;
   const p=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];
   const sI=new THREE.Shape();let q=p(.105,a+.04);sI.moveTo(q[0],q[1]);
   q=p(.25,a+.15);let r=p(.335,a+.40);sI.quadraticCurveTo(q[0],q[1],r[0],r[1]);
   q=p(.28,a+.70);r=p(.12,a+.87);sI.quadraticCurveTo(q[0],q[1],r[0],r[1]);
   q=p(.16,a+.44);sI.quadraticCurveTo(q[0],q[1],p(.105,a+.04)[0],p(.105,a+.04)[1]);sI.closePath();
   const blade=add(new THREE.ShapeGeometry(sI,10),irisMetal,0,0,.028+i*.001,null,irisPack);irisBlades.push({mesh:blade,base:blade.rotation.z,index:i});
 }
 add(tor(.105,.008,48),ringSilver,0,0,.036,null,irisPack);
 /* Rear contact / sensor-interface plate slides slightly backwards, like the electrical contact plate in the reference. */
 const contactPack=new THREE.Group();contactPack.position.set(0,0,.43);lens.add(contactPack);trackPart(contactPack,[0,0,.82],[.24,.68]);
 add(tor(.96,.018,88),ringSilver,0,0,0,null,contactPack);
 add(cy(.88,.88,.035,88),deepBlack,0,0,.012,null,contactPack);
 /* Rear sensor carrier: a separate dark ceramic seat, muted sensor glass and a precision perimeter. */
 const sensorCarrierPlate=add(rr(1.22,1.22,.14,.085,.02),cameraIsland,0,0,-.075,null,contactPack);
 add(rr(.76,.76,.07,.045,.012),sensorFrame,0,0,-.018,null,contactPack);
 add(rr(.60,.60,.045,.024,.007),deepBlack,0,0,.012,null,contactPack);
 add(rr(.48,.48,.035,.014,.004),sensorGlass,0,0,.029,null,contactPack);
 add(rr(.42,.42,.026,.009,.003),deepBlack,0,0,.04,null,contactPack);
 const contactPins=new THREE.Group();contactPack.add(contactPins);const contactPinsAnchor=new THREE.Object3D();contactPinsAnchor.position.set(0,-.72,.038);contactPack.add(contactPinsAnchor);
 [-1,1].forEach(s=>[-1,1].forEach(t=>add(rr(.075,.075,.018,.012,.003),contactMetal,s*.54,t*.54,.02,null,contactPins)));
 [-.48,-.16,.16,.48].forEach((x,i)=>{
   add(rr(.105,.16,.025,.028,.006),contactMetal,x,-.72,.038,null,contactPins);
   add(cy(.022,.022,.018,20),sideMetal,x,-.72,.058,null,contactPins);
 });
 opticRays=[];
 for(let ri=-1;ri<=1;ri++){
   const off=ri*.115;
   const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(off*1.8,off,2.95),new THREE.Vector3(off*1.2,off*.6,2.0),new THREE.Vector3(off*.35,off*.2,.92),new THREE.Vector3(-off*.65,-off*.2,-.18),new THREE.Vector3(-off,-off*.35,-.62)]);
   const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(56));
   const mat=new THREE.LineDashedMaterial({color:0x9aacab,transparent:true,opacity:0,dashSize:.085,gapSize:.08,depthWrite:false,depthTest:true});
   const ray=new THREE.Line(geo,mat);ray.computeLineDistances();ray.renderOrder=4;lens.add(ray);opticRays.push(ray);
 }
 /* Restrained optical nomenclature on the front retaining ring; no high-contrast decorative graphics. */
 L(tor(1.285,.012,96),copperTrim,1.27,2.28,.58,.95);
 const lensMark=L(new THREE.CircleGeometry(1.335,96),lensMarkMat,1.278,2.42,.60,.96);
 lensMark.renderOrder=3;
 const lensScaleAnchor=anchorOn(lensMark,0,0,0);
 /* Fine index marks detach with the front focus/retaining assembly, staying in register. */
 for(let i=0;i<16;i++){
   const a=i*Math.PI*2/16,major=i%4===0,r=major?1.205:1.216,len=major?.052:.024;
   const x=Math.cos(a)*r,y=.38+Math.sin(a)*r;
   const tick=add(B(major?.012:.008,len,.006),major?ringSilver:sideMetal,x,y,1.255,[0,0,2.48],lens,[.58,.96]);tick.rotation.z=a-Math.PI/2;
 }
 /* Etched brand, restrained status bar and top shutter button. */
 const lb=new THREE.Mesh(new THREE.PlaneGeometry(2.05,.45),lab);lb.position.set(0,-1.55,.544);mod.add(lb);
 const etch=new THREE.Mesh(new THREE.PlaneGeometry(1.56,.105),microEtchMat);etch.position.set(0,-1.815,.552);mod.add(etch);
 led=new THREE.Mesh(rr(.34,.055,.025,.035,.01),ledMat);led.position.set(0,-1.94,.55);mod.add(led);
 /* A very fine status-light bezel makes the indicator feel recessed into the faceplate. */
 const ledBezel=new THREE.Mesh(rr(.43,.12,.045,.022,.008),edgeBead);ledBezel.position.set(0,-1.94,.535);mod.add(ledBezel);
 /* Three flush microphone / thermal-relief apertures along the lower face, each with a fine metallic chamfer. */
 [-1.66,-1.46,-1.26].forEach(x=>{
   add(cy(.028,.028,.018,20),deepBlack,x,1.76,.556,null,mod);
   add(tor(.031,.005,24),sideMetal,x,1.76,.568,null,mod);
 });
 add(rr(.72,.28,.09,.18,.045),cameraIsland,.98,2.17,.14,null,mod);
 add(cy(.11,.11,.08,32),ringSilver,.98,2.17,.26,null,mod);
 add(cy(.072,.072,.035,24),blackMetal,.98,2.17,.31,null,mod);
 add(tor(.148,.013,48),edgeBead,.98,2.17,.305,null,mod);
 for(let i=0;i<8;i++){const a=i*Math.PI*2/8;const tick=add(B(.009,.026,.006),i%2===0?ringSilver:sideMetal,.98+Math.cos(a)*.139,2.17+Math.sin(a)*.139,.31,null,mod);tick.rotation.z=a-Math.PI/2;}
 /* Tiny recessed top control, with a guarded edge rather than another oversized button. */
 add(cy(.075,.075,.035,32),blackMetal,-1.60,2.15,.34,null,mod);
 add(tor(.093,.012,40),sideMetal,-1.60,2.15,.35,null,mod);
 add(B(.012,.055,.008),ringSilver,-1.60,2.15,.373,null,mod);
 /* Flush side reliefs and restrained control detailing. */
 /* Faceplate is retained from the hidden rear flange; keep its visible surface uninterrupted. */
 add(rr(.43,1.72,.13,.045,.018),cameraIsland,2.17,-.12,.025,null,mod);
 [-.58,0,.58].forEach(y=>add(rr(.038,.18,.018,.014,.005),deepBlack,2.205,y,.052,null,mod));
 /* Side service fasteners are hidden beneath the rail cover for a cleaner exterior. */
 /* ===== spring-loaded side claws: sliding metal rails, compression springs and silicone contact pads ===== */
 function makeSpring(parent,s,x0,x1,y,z,r=.052,turns=3){
   const pts=[],n=turns*16;
   for(let i=0;i<=n;i++){const t=i/n,a=t*turns*Math.PI*2;pts.push(new THREE.Vector3(lerp(x0,x1,t),y+Math.cos(a)*r,z+Math.sin(a)*r))}
   return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,.016,7,false),sideMetal,0,0,0,null,parent);
 }
 [-1,1].forEach(sg=>{
   const g=new THREE.Group();g.position.set(0,-1.4,0);root.add(g);const gripAnchor=new THREE.Object3D();gripAnchor.position.set(sg*3.57,0,.16);g.add(gripAnchor);gripAnchors.push(gripAnchor);
   add(rr(.62,1.52,.17,.52,.08),graphite,sg*2.48,0,.42,null,g);
   add(B(.94,.14,.15),sideMetal,sg*2.92,.02,.35,null,g);
   makeSpring(g,sg,sg*2.58,sg*3.15,.08,.38,.052,3);
   add(rr(.62,1.5,.17,.52,.08),graphite,sg*3.48,0,.12,null,g);
   /* Narrow satin-metal witness line; the jaw remains visually graphite-first. */
   add(rr(.045,.82,.021,.018,.008),sideMetal,sg*3.755,0,.405,null,g);
   add(rr(.19,1.18,.07,.13,.04),rubber,sg*3.57,0,.13,null,g);
   /* Micro-ribbed elastomer contact face: shallow tactile grooves, not decorative colour. */
   for(let j=-2;j<=2;j++)add(B(.10,.009,.006),deepBlack,sg*3.57,j*.145,.201,null,g);
   /* Spring end ferrules and guide-rail stops show how the jaws are retained. */
   const springRing=tor(.105,.014,32);springRing.rotateY(Math.PI/2);
   add(springRing,edgeBead,sg*2.58,.08,.38,null,g);
   const springRing2=tor(.105,.014,32);springRing2.rotateY(Math.PI/2);
   add(springRing2,edgeBead,sg*3.15,.08,.38,null,g);
   add(B(.40,.045,.055),sideMetal,sg*2.88,.62,.38,null,g);
   add(B(.40,.045,.055),sideMetal,sg*2.88,-.62,.38,null,g);
   /* Hook lips reach around the phone's thickness; padded rear and front faces prevent scratches. */
   add(rr(.54,.16,.06,.46,.025),rubberSoft,sg*3.27,.67,.39,null,g);
   add(rr(.54,.16,.06,.46,.025),rubberSoft,sg*3.27,-.67,.39,null,g);
   add(rr(.50,.14,.06,.22,.025),rubber,sg*3.27,.67,-.36,null,g);
   add(rr(.50,.14,.06,.22,.025),rubber,sg*3.27,-.67,-.36,null,g);
   /* Jaw service fasteners are concealed on the inward face. */
 });
 /* bottom support + compact right-angle USB-C connection */
 const bs=new THREE.Group();root.add(bs);
 add(B(1.4,3.0,.4),graphite,0,-4.9,.58,null,bs);[-1,1].forEach(s=>{add(rr(.5,.75,.12,.5,.04),rubberSoft,s*.6,-6.6,.5,null,bs);add(B(.2,.55,.3),graphite,s*.45,-6.1,.5,null,bs)});
 const cb=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-6.7,.55),new THREE.Vector3(0,-7.7,.64),new THREE.Vector3(0,-8.5,.55),new THREE.Vector3(0,-8.8,.4)]);
 add(new THREE.TubeGeometry(cb,28,.17,12),rubberSoft,0,0,0,null,bs);
 add(rr(.95,.34,.16,1.2,.02).rotateX(Math.PI/2),sideMetal,0,-8.0,0,null,bs);
 add(B(1.1,.55,.8),rubber,0,-8.85,.3,null,bs);
 /* Stepped connector shell, inner tongue and strain-relief ribs. The plug remains a data connection, not a support leg. */
 const bottomSupportAnchor=new THREE.Object3D();bottomSupportAnchor.position.set(0,-6.45,.58);bs.add(bottomSupportAnchor);
 const usbPlug=add(rr(.78,.28,.12,.34,.045),blackMetal,0,-8.52,.49,null,bs);
 add(rr(.62,.15,.065,.018,.006),sideMetal,0,-8.52,.67,null,bs);
 add(rr(.34,.055,.025,.016,.006),deepBlack,0,-8.52,.687,null,bs);
 for(let i=0;i<4;i++){
   const rib=tor(.172,.012,32);rib.rotateX(Math.PI/2);
   add(rib,rubber,0,-8.10-i*.11,.50,null,bs);
 }
 [-1,1].forEach(sg=>addScrew(bs,sg*.34,-8.32,.72,.024,sideMetal));
 /* Named component anchors drive the staged callouts. They are invisible Object3D references,
    attached to real product meshes so leaders remain registered to the moving assembly. */
 systemAnchorRefs=[
   {id:'tag-phone',line:'line-phone',obj:phone,side:-1,start:0,order:0,announce:'Smartphone chassis'},
   {id:'tag-camera-body',line:'line-camera-body',obj:mod,side:1,start:.08,order:1,announce:'LUMIXOR camera housing'},
   {id:'tag-grip-left',line:'line-grip-left',obj:gripAnchors[0],side:-1,start:.18,order:2,announce:'Left spring gripper'},
   {id:'tag-grip-right',line:'line-grip-right',obj:gripAnchors[1],side:1,start:.28,order:3,announce:'Right spring gripper'},
   {id:'tag-bottom-support',line:'line-bottom-support',obj:bottomSupportAnchor,side:-1,start:.38,order:4,announce:'Bottom stabiliser support'},
   {id:'tag-usb',line:'line-usb',obj:usbPlug,side:1,start:.48,order:5,announce:'USB-C data connector'}
 ];
 opticalAnchorRefs=[
   {id:'tag-front',line:'leader-front',obj:frontRetainer,side:-1,start:.36,order:0,announce:'Front retaining ring'},
   {id:'tag-front-barrel',line:'leader-front-barrel',obj:frontBarrelSleeve,side:1,start:.40,order:1,announce:'Front barrel sleeve'},
   {id:'tag-spacer',line:'leader-spacer',obj:opticalCellSpacer,side:-1,start:.46,order:2,announce:'Optical cell spacer'},
   {id:'tag-glass-a',line:'leader-glass-a',obj:frontGlassGroup,side:1,start:.50,order:3,announce:'Front glass element'},
   {id:'tag-inner-glass',line:'leader-inner-glass',obj:innerGlassGroup,side:-1,start:.62,order:4,announce:'Inner coated glass element'},
   {id:'tag-glass-mid',line:'leader-glass-mid',obj:midGlassGroup,side:1,start:.59,order:5,announce:'Intermediate glass group'},
   {id:'tag-glass-rear',line:'leader-glass-rear',obj:rearGlassGroup,side:-1,start:.67,order:6,announce:'Rear glass element'},
   {id:'tag-correction',line:'leader-correction',obj:innerCorrectionAnchor,side:1,start:.58,order:7,announce:'Inner correction elements'},
   {id:'tag-focus',line:'leader-focus',obj:focusSleeve,side:-1,start:.16,order:8,announce:'Focus helicoid sleeve'},
   {id:'tag-inner-barrel',line:'leader-inner-barrel',obj:innerHelicoidBarrel,side:1,start:.20,order:9,announce:'Inner helicoid barrel'},
   {id:'tag-helicoid-collar',line:'leader-helicoid-collar',obj:helicoidShoulderRing,side:-1,start:.22,order:10,announce:'Helicoid shoulder collar'},
   {id:'tag-bearing',line:'leader-bearing',obj:helicoidBearingRing,side:1,start:.26,order:11,announce:'Focus bearing ring'},
   {id:'tag-rear-spacer',line:'leader-rear-spacer',obj:rearSpacerRing,side:-1,start:.31,order:12,announce:'Rear spacer ring'},
   {id:'tag-inner-retainers',line:'leader-inner-retainers',obj:innerRetainerAnchor,side:1,start:.35,order:13,announce:'Internal retaining collars'},
   {id:'tag-iris',line:'leader-iris',obj:irisPack,side:-1,start:.36,order:14,announce:'Seven blade diaphragm cassette'},
   {id:'tag-rear-retainer',line:'leader-rear-retainer',obj:rearRetainer,side:1,start:.02,order:15,announce:'Rear retaining lip'},
   {id:'tag-contact-pack',line:'leader-contact-pack',obj:contactPack,side:-1,start:.24,order:16,announce:'Rear contact interface pack'},
   {id:'tag-sensor',line:'leader-sensor',obj:sensorCarrierPlate,side:1,start:.24,order:17,announce:'Sensor carrier plate'},
   {id:'tag-contacts',line:'leader-contacts',obj:contactPinsAnchor,side:-1,start:.24,order:18,announce:'Electronic contact pins'},
   {id:'tag-scale',line:'leader-scale',obj:lensScaleAnchor,side:1,start:.60,order:19,announce:'Lens scale and index markings'}
 ];
 /* Studio lighting and a restrained contact plane. */
 const hemi=new THREE.HemisphereLight(0xe4e6e4,0x17191b,.34);scene.add(hemi);
 const k=new THREE.DirectionalLight(0xf1f3f2,1.9);k.position.set(-7,13,11);k.castShadow=true;const shadowSize=innerWidth<700?1024:1536;k.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(k.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60});k.shadow.bias=-.0005;k.shadow.normalBias=.02;scene.add(k);
 const fill=new THREE.DirectionalLight(0xd9dddf,.68);fill.position.set(10,2,-6);scene.add(fill);
 const blueRim=new THREE.DirectionalLight(0xb7c7c8,.18);blueRim.position.set(-11,1,3);scene.add(blueRim);
 const rim=new THREE.DirectionalLight(0xe0e4e3,.38);rim.position.set(2,8,10);scene.add(rim);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.34}));fl.rotation.x=-Math.PI/2;fl.position.y=-10.5;fl.receiveShadow=true;scene.add(fl);
}
/* ===== camera path ===== */
const KP=[0,.2,.36,.52,.66,.78,.86],KS=[[[7,3.5,16],[0,-.8,.5]],[[1.6,-.6,9.5],[0,-1.4,1]],[[15,.5,4],[0,-1.4,.7]],[[9.6,2.1,9.4],[0,-1.05,1.45]],[[6.6,1.15,12.4],[0,-1.35,1.0]],[[2.6,-6,7],[0,-7,.4]],[[6,1.5,15],[0,-1,.6]]];
const V=a=>new THREE.Vector3(...a);let cp,ct;
const AP=[[[8,2.5,15],[0,-1,.5]],[[0,.5,14],[0,-1,.5]],[[-8,2,13],[0,-1,.5]],[[1.2,-1,6.5],[0,-1.4,1.2]],[[6,-5.5,11],[0,-1,.5]]];
let ai=0,ap=[],pe=0;
function pose(p){let i=0;while(i<KP.length-2&&p>KP[i+1])i++;const u=(i+ramp(p,KP[i],KP[i+1]))/(KP.length-1);cp.getPoint(u,tmpP);ct.getPoint(u,tmpT)}
const tmpP=ok?new THREE.Vector3():null,tmpT=ok?new THREE.Vector3():null,tmpAP=ok?new THREE.Vector3():null,tmpAT=ok?new THREE.Vector3():null,lookAtTarget=ok?new THREE.Vector3():null;let cur=0,tgt=0,prev=-1,last=performance.now(),tm=0;
const vis=(e,o)=>{if(!e)return;e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible';e.inert=o<.05};
const cpE=$('#cp'),apps=$('#applications'),bgs=$('#bgs');
function ui(p){const b=sm(ramp(p,.84,.94)),h=1-sm(ramp(p,.075,.16));vis(cpE,h*(1-b));if(cpE)cpE.style.transform=innerWidth<=900?'none':`translateY(calc(-50% - ${40*(1-h)}px))`;
 fr.classList.toggle('product-focus',p>.10&&p<.84);fr.classList.toggle('is-system-components',p>.115&&p<.385);fr.classList.toggle('is-optical-components',p>=.385&&p<.825);
 vis(apps,b);bgs.style.opacity=b;$('#bar').style.opacity=1-sm(ramp(p,.075,.15));$('#bar i').style.setProperty('--p',p)}
function render(dt){
 tm+=dt;const p=cur;
 // Cursor-driven parallax: the complete phone + independent camera responds to pointer X/Y.
 // A time-based spring keeps the movement smooth and consistent across refresh rates.
 const pointerEase=RM?1:1-Math.exp(-dt/82);
 pointerNX+=(pointerTX-pointerNX)*pointerEase;
 pointerNY+=(pointerTY-pointerNY)*pointerEase;
 pose(p);const b=sm(ramp(p,.84,.94)),k=RM?1:1-Math.pow(.001,dt/1000);
 tmpAP.fromArray(AP[ai][0]);tmpAT.fromArray(AP[ai][1]);ap[0].lerp(tmpAP,k*.35);ap[1].lerp(tmpAT,k*.35);
 cam.position.copy(tmpP).lerp(ap[0],b);
 // Noticeable camera parallax, strongest in the opening hero and gently reduced deeper in the story.
 cam.position.x+=pointerNX*.46*(1-b);cam.position.y-=pointerNY*.32*(1-b);
 lookAtTarget.copy(tmpT).lerp(ap[1],b);cam.lookAt(lookAtTarget);
 /* Lens assembly sequence: the front retaining group separates first, then glass, diaphragm,
    focus helicoid and rear contacts. A short full-exploded hold makes each optical layer readable;
    scrolling back runs the same choreography in reverse. The phone, camera shell, clamps and USB-C
    support remain fixed, as they would in a real teardown animation. */
 const e=sm(ramp(p,.39,.525))*(1-sm(ramp(p,.715,.82)));pe+=(e-pe)*(RM?1:1-Math.exp(-dt/78));
 /* Keep V9's approved scroll timing; individual optical pieces now have clearer glass response. */
 parts.forEach(q=>{const local=sm(ramp(pe,q.a??0,q.z??1));q.o.position.copy(q.b).addScaledVector(q.d,local*1.16);q.o.rotation.x=q.rot.x+Math.sin(local*Math.PI)*q.tilt;q.o.rotation.y=q.rot.y+Math.sin(local*Math.PI)*q.tilt*.55;q.o.rotation.z=q.rot.z+local*q.spin;const pulse=1+Math.sin(local*Math.PI)*q.pulse;q.o.scale.set(pulse,pulse,pulse)});
 const focusTravel=sm(ramp(pe,.12,.86));
 /* Subtle Anime.js-linked breathing sits on top of the approved V9 optical choreography. */
 const storyMotion=window.LUMIXOR_SCROLL_STATE?.progress??p;
 if(featureOrbit){
  const orbitFade=1-sm(ramp(storyMotion,.055,.205));
  featureOrbit.visible=orbitFade>.012;
  // Eleven technical field-note planes form a product orbit; the ring follows the cursor on both axes.
  featureOrbit.rotation.z=Math.sin(tm/5200)*.012+pointerNX*.052;
  featureOrbit.rotation.y=Math.sin(tm/7100)*.012+pointerNX*.29;
  featureOrbit.rotation.x=pointerNY*.21;
  featureOrbit.position.x=pointerNX*.14;
  featureOrbit.position.y=-pointerNY*.10;
  featureOrbitCards.forEach(card=>{card.material.opacity=.47*orbitFade});
  if(featureOrbitRing)featureOrbitRing.material.opacity=.22*orbitFade;
 }
 const opticalBreath=Math.sin(sm(ramp(storyMotion,.385,.79))*Math.PI);
 lensGroup.scale.setScalar(1+opticalBreath*.006);
 lensGroup.rotation.z=opticalBreath*.004;
 focusSleeve.rotation.z=focusTravel*.29;focusSleeve.rotation.x=Math.sin(focusTravel*Math.PI)*.016;
 irisPack.rotation.z=focusTravel*.072;
 irisBlades.forEach((blade,i)=>{blade.mesh.rotation.z=blade.base+Math.sin(focusTravel*Math.PI)*(.082+.016*Math.sin(i*Math.PI*2/7))});
 lensElementGlassMat.opacity=lerp(.34,.64,pe);lensElementCoatMat.opacity=lerp(.20,.42,pe);
 opticRays.forEach(ray=>{ray.material.opacity=.34*Math.sin(Math.PI*pe);ray.visible=pe>.025&&pe<.98});
 if(dragReturning&&!window.anime?.animate){dragOffset.x*=.88;dragOffset.y*=.88;if(Math.abs(dragOffset.x)+Math.abs(dragOffset.y)<.001){dragOffset.x=0;dragOffset.y=0;dragReturning=false;}}
 const idle=RM?0:Math.sin(tm/1600);
 // Stronger two-axis model response: pointer movement visibly turns and shifts the whole assembly.
 root.rotation.y=idle*.022+dragOffset.y+pointerNX*.24+Math.sin(storyMotion*Math.PI*2)*.006;
 root.rotation.x=dragOffset.x-pointerNY*.16;
 root.rotation.z=-pointerNX*.035;
 root.position.x=pointerNX*.24;
 root.position.y=idle*.045+dragOffset.x*.12-pointerNY*.18+Math.sin(storyMotion*Math.PI)*.018;
 led.material.color.setScalar(.88+.12*Math.sin(tm/900)).multiply(new THREE.Color(.92,.91,.88));
 const w=W,h=H,asp=w/h,mob=asp<1;cam.aspect=asp;cam.fov=mob?lerp(48,54,sm(ramp(p,.37,.54))*(1-sm(ramp(p,.72,.83)))):lerp(30,28.8,b*.7);const sx=mob?0:lerp(.17,0,b),sy=mob?lerp(.2,-.12,b):0;cam.setViewOffset(w,h,-sx*w,-sy*h,w,h);cam.updateProjectionMatrix();
 updateOpticalAnnotations(p,pe);ren.render(scene,cam)}
const annotationRoot=$('#optical-annotations'),systemAnnotationRoot=$('#system-annotations');
const spotlight=$('#component-spotlight'),spotlightLine=$('#component-spotlight-line'),spotlightDot=$('#component-spotlight-dot');
const indexDrawer=$('#component-index-drawer'),indexToggle=$('#component-index-toggle'),indexClose=$('#component-index-close');
let lastFocusPart='';
function setIndexDrawer(open){
 if(!indexDrawer||!indexToggle)return;
 indexDrawer.classList.toggle('is-open',open);
 indexDrawer.setAttribute('aria-hidden',String(!open));
 indexDrawer.inert=!open;
 indexToggle.setAttribute('aria-expanded',String(open));
 if(open){const close=$('#component-index-close');close?.focus({preventScroll:true});}
 else indexToggle.focus({preventScroll:true});
}
indexToggle?.addEventListener('click',()=>setIndexDrawer(!indexDrawer.classList.contains('is-open')));
indexClose?.addEventListener('click',()=>setIndexDrawer(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&indexDrawer?.classList.contains('is-open'))setIndexDrawer(false)});
function hideFocusCallout(){
 if(!lastFocusPart&&!spotlight?.classList.contains('is-active')&&!indexDrawer?.classList.contains('is-open')&&!indexToggle?.classList.contains('is-visible'))return;
 if(spotlight){spotlight.classList.remove('is-active');spotlight.setAttribute('aria-hidden','true');}
 if(spotlightLine){spotlightLine.style.opacity='0';spotlightLine.setAttribute('points','');}
 if(spotlightDot)spotlightDot.style.opacity='0';
 if(indexToggle){indexToggle.classList.remove('is-visible');}
 if(indexDrawer?.classList.contains('is-open')){indexDrawer.classList.remove('is-open');indexDrawer.setAttribute('aria-hidden','true');indexDrawer.inert=true;indexToggle?.setAttribute('aria-expanded','false');}
 lastFocusPart='';
 window.dispatchEvent(new Event('lumixor:focuspartreset'));
}
function updateSingleFocus(refs,active,exposure,kind){
 if(!spotlight||!refs?.length||!active){hideFocusCallout();return;}
 const total=refs.length;
 const index=Math.min(total-1,Math.max(0,Math.floor(cl(exposure,0,.999999)*total)));
 const ref=refs[index],source=$('#'+ref.id);
 if(!ref?.obj||!source){hideFocusCallout();return;}
 const kicker=kind==='optical'?'OPTICAL TRAIN':'CAMERA SYSTEM';
 const title=source.querySelector('b')?.textContent?.trim()||ref.announce||'Component';
 const detail=source.querySelector('em')?.textContent?.trim()||'';
 const key=kind+':'+index;
 if(key!==lastFocusPart){
  $('#component-spotlight-kicker').textContent=kind==='optical'?'OPTICAL TRAIN':'CAMERA SYSTEM';
  $('#component-spotlight-count').textContent=String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
  $('#component-spotlight-title').textContent=title;
  $('#component-spotlight-detail').textContent=detail;
  $('#component-spotlight-progress-fill').style.transform=`scaleX(${(index+1)/total})`;
  $('#component-index-title').textContent=kind==='optical'?'Optical assembly':'Camera system';
  $('#component-index-toggle-label').textContent=kind==='optical'?'VIEW OPTICAL PARTS':'VIEW CAMERA PARTS';
  $('#component-index-toggle-count').textContent=String(total).padStart(2,'0');
 }
 indexToggle?.classList.add('is-visible');
 spotlight.classList.add('is-active');spotlight.setAttribute('aria-hidden','false');
 root.updateMatrixWorld(true);cam.updateMatrixWorld(true);
 const world=ref.obj.getWorldPosition(new THREE.Vector3());
 const ndc=world.project(cam);
 const sx=cl((ndc.x*.5+.5)*W,8,W-8),sy=cl((-.5*ndc.y+.5)*H,8,H-8);
 const card=spotlight.getBoundingClientRect();
 const cardLeft=card.left,cardRight=card.right,cardTop=card.top,cardBottom=card.bottom;
 // Connect the active component to the nearest card edge with one quiet, two-bend leader.
 const candidates=[
  {x:cardLeft,y:(cardTop+cardBottom)/2,kind:'left'},
  {x:cardRight,y:(cardTop+cardBottom)/2,kind:'right'},
  {x:(cardLeft+cardRight)/2,y:cardTop,kind:'top'},
  {x:(cardLeft+cardRight)/2,y:cardBottom,kind:'bottom'}
 ];
 const edge=candidates.sort((a,b)=>Math.hypot(a.x-sx,a.y-sy)-Math.hypot(b.x-sx,b.y-sy))[0];
 let points;
 if(edge.kind==='left'||edge.kind==='right'){
  const elbowX=edge.kind==='left'?edge.x-18:edge.x+18;
  points=`${sx.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${edge.y.toFixed(1)} ${edge.x.toFixed(1)},${edge.y.toFixed(1)}`;
 }else{
  const elbowY=edge.kind==='top'?edge.y-18:edge.y+18;
  points=`${sx.toFixed(1)},${sy.toFixed(1)} ${sx.toFixed(1)},${elbowY.toFixed(1)} ${edge.x.toFixed(1)},${elbowY.toFixed(1)} ${edge.x.toFixed(1)},${edge.y.toFixed(1)}`;
 }
 spotlightLine?.setAttribute('points',points);
 if(spotlightLine)spotlightLine.style.opacity=ndc.z>-1&&ndc.z<1?'.72':'0';
 if(spotlightDot){spotlightDot.setAttribute('cx',sx.toFixed(1));spotlightDot.setAttribute('cy',sy.toFixed(1));spotlightDot.style.opacity=ndc.z>-1&&ndc.z<1?'.9':'0';}
 if(key!==lastFocusPart){
  lastFocusPart=key;
  const live=$('#component-announcement');if(live)live.textContent=title;
  window.dispatchEvent(new CustomEvent('lumixor:focuspart',{detail:{key,title,kicker,detail,index:index+1,total,kind}}));
 }
}
function updateComponentCatalog(selector,refs,exposure,active){
 const catalog=$(selector);if(!catalog)return;
 catalog.classList.toggle('is-active',active);
 const items=$$(selector+' li');
 const index=active?Math.min(refs.length-1,Math.max(0,Math.floor(cl(exposure,0,.999999)*refs.length))):-1;
 const state=String(index);
 if(catalog.dataset.activeIndex!==state){
  items.forEach((item,i)=>{item.classList.toggle('is-active',i===index);item.classList.toggle('is-past',i<index);item.setAttribute('aria-current',i===index?'step':'false')});
  catalog.dataset.activeIndex=state;
  const readout=$(selector==='#optical-catalog'?'#optical-stage-readout':'#system-stage-readout');
  if(readout){readout.textContent=active?String(index+1).padStart(2,'0')+' / '+String(refs.length).padStart(2,'0'):'00 / '+String(refs.length).padStart(2,'0');}
 }
}
function updateOpticalAnnotations(progress,exposure){
 const systemActive=progress>.115&&progress<.385,opticActive=progress>=.385&&progress<.825;
 const systemExposure=cl(ramp(progress,.115,.37));
 if(systemActive)updateSingleFocus(systemAnchorRefs,true,systemExposure,'system');
 else if(opticActive)updateSingleFocus(opticalAnchorRefs,true,exposure,'optical');
 else hideFocusCallout();
 updateComponentCatalog('#system-catalog',systemAnchorRefs,systemExposure,systemActive);
 updateComponentCatalog('#optical-catalog',opticalAnchorRefs,exposure,opticActive);
}
function showWebGLFallback(){if(!fr.classList.contains('nogl'))fr.classList.add('nogl');const image=$('.fb');if(image&&!image.getAttribute('src'))image.src=image.dataset.src;ok=false;if(ren){try{ren.dispose()}catch(_){}}}
function size(){W=innerWidth;H=innerHeight;if(ok&&ren){ren.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.5:2));ren.setSize(W,H,false)}}
const stageTrack=$('.track');const stageEnd=()=>stageTrack?stageTrack.offsetHeight:Math.round(innerHeight*7);const prog=()=>{const m=Math.max(1,stageEnd()-innerHeight);return cl((scrollY||0)/m)};
function frame(now){const driven=window.LUMIXOR_SCROLL_STATE?.progress;if(Number.isFinite(driven))tgt=cl(driven);const dt=Math.min(64,now-last);last=now;cur+=(tgt-cur)*(RM?1:1-Math.pow(.89,dt/16.667));if(Math.abs(tgt-cur)<2e-5)cur=tgt;if(cur!==prev){prev=cur;ui(cur);syncNav(cur)}if(cursorRing){cursorX+=(pointerX-cursorX)*(RM?1:.22);cursorY+=(pointerY-cursorY)*(RM?1:.22);cursorRing.style.transform=`translate3d(${cursorX}px,${cursorY}px,0) translate(-50%,-50%)`;if(cursorDot)cursorDot.style.transform=`translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;}if(ok&&(scrollY||0)<stageEnd()){try{render(dt)}catch(_){showWebGLFallback()}}raf=requestAnimationFrame(frame)}
let raf=0;function startFrameLoop(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}function stopFrameLoop(){if(raf){cancelAnimationFrame(raf);raf=0}}
function syncNav(p){const current=(scrollY||0)>=(stageEnd()-2)?2:(p>=.84?1:0);$$('[data-go]').forEach(el=>{if(el.tagName==='A'){if(Number(el.dataset.go)===current)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}});fr.classList.toggle('stage-hidden',current===2)}
addEventListener('scroll',()=>{tgt=prog();syncNav(tgt);startFrameLoop()},{passive:true});addEventListener('resize',()=>{size();tgt=prog();syncNav(tgt)});addEventListener('popstate',()=>go(location.hash==='#motion-lab'?2:location.hash==='#applications'?1:0,false));
function go(v,updateHistory=true){const route=v===2?'motion-lab':v===1?'applications':'product-story';const top=route==='motion-lab'?(document.querySelector('#motion-lab')?.offsetTop??stageEnd()):route==='applications'?Math.max(0,(stageEnd()-innerHeight)*.94):0;if(updateHistory&&location.hash!=='#'+route)history.pushState({lumixorRoute:route},'', '#'+route);setMenu(false);scrollTo({top,behavior:RM?'auto':'smooth'});syncNav(prog())}
let op;const ad=$('#ad'),bd=$('#bd');function openD(d,o,fx){if(!d||typeof d.showModal!=='function')return;op=o;document.body.classList.add('lock');d.showModal();const target=$(fx);if(target)target.focus({preventScroll:true})}
[ad,bd].forEach(d=>{d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{document.body.classList.remove('lock');if(op)op.focus({preventScroll:true})})});$('#ac').onclick=()=>ad.close();$('#bc').onclick=()=>bd.close();
const fr=$('#fr'),bg=$('#bg');function setMenu(o){fr.classList.toggle('mo',o);bg.setAttribute('aria-expanded',String(o));bg.setAttribute('aria-label',o?'Close menu':'Open menu');bg.textContent=o?'✕':'☰';if(o){const first=$('#mn a');if(first)first.focus()}}bg.onclick=()=>setMenu(!fr.classList.contains('mo'));
addEventListener('keydown',e=>{if(fr.classList.contains('mo')&&e.key==='Escape'){setMenu(false);bg.focus()}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(Number(g.dataset.go)===2?2:Number(g.dataset.go)===1?1:0,true);return}if(e.target.closest('[data-brief]')){setMenu(false);openD(bd,e.target.closest('[data-brief]'),'#bc')}else if(fr.classList.contains('mo')&&!e.target.closest('#mn,#bg'))setMenu(false)});
const A=[
{n:'Travel & Landscape',k:'01 · TRAVEL',t:'Capture the whole journey',d:'A pocketable camera body designed for scenery, trips and outdoor days, previewed live on your phone.',f:['Compact, creator-focused form factor','Single built-in lens for V1','Phone as viewfinder and controller'],sp:[['Intended use','Scenery, trips, outdoor adventures'],['Mounting','Three-point grip or magnetic option'],['Optics','One built-in lens (proposed)']]},
{n:'Content Creation',k:'02 · CREATORS',t:'Built for the creator workflow',d:'Dedicated optics with a companion app for preview and controls, designed for photo and video workflows.',f:['Companion app with live preview','Wired USB-C data path on supported devices','Capture, transfer, edit and share'],sp:[['Intended use','Photo and video for social creators'],['Connection','USB-C data link (planned)'],['App','Preview and supported controls']]},
{n:'Street Photography',k:'03 · STREET',t:'Everyday scenes, discreetly compact',d:'Small enough to carry everywhere, so unplanned city moments are ready to shoot.',f:['Low-profile matte graphite body','Quick spring-loaded attach and release','Keeps phone buttons clear'],sp:[['Intended use','Urban and candid photography'],['Attach','Quick-release spring grippers'],['Design goal','Portable, unobtrusive']]},
{n:'Macro & Detail',k:'04 · MACRO',t:'Closer to the fine details',d:'Close-up capability depends on the final optical system, so this is a goal, not a confirmed feature.',f:['Subject to chosen optical design','Stable mount to help reduce shake','Interchangeable lenses are a future idea'],sp:[['Intended use','Close-up subjects and texture'],['Status','Dependent on optical system'],['Future','Additional lens options explored']]},
{n:'Low Light',k:'05 · LOW LIGHT',t:'Explore challenging light',d:'A dedicated sensor and lens are designed to give more to work with after dark. Results are not yet validated.',f:['Independent sensor and optics','Companion-app controls (planned)','No image-quality claims yet'],sp:[['Intended use','Night and mixed lighting'],['Sensor','Independent; size not verified'],['Status','Performance to be tested']]}];
const sel=$('.sel'),pn=$('#pn'),bl=$$('.bgs .bg');
A.forEach((a,i)=>{const b=document.createElement('button');b.role='tab';b.id='t'+i;b.setAttribute('aria-controls','pn');b.textContent=a.n;b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(ai+d+5)%5;pick(n);$('#t'+n).focus()}else if(e.key==='Home'||e.key==='End'){e.preventDefault();const n=e.key==='Home'?0:4;pick(n);$('#t'+n).focus()}};sel.append(b)});
let panelTimer=0;function pick(i,first){ai=i;const a=A[i];[...sel.children].forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});bl.forEach((b,j)=>b.classList.toggle('on',j===i));pn.setAttribute('aria-labelledby','t'+i);
 const fl=()=>{const pk=$('#pk'),pt=$('#pt'),pd=$('#pd'),pf=$('#pf');pk.textContent=a.k;pt.textContent=a.t;pd.textContent=a.d;const frag=document.createDocumentFragment();a.f.forEach(copy=>{const li=document.createElement('li');li.textContent=copy;frag.append(li)});pf.replaceChildren(frag);$('#vd').setAttribute('aria-label','View details: '+a.n);$('#applicationAnnouncement').textContent='Application selected: '+a.n;pn.classList.remove('sw');window.dispatchEvent(new CustomEvent('lumixor:applicationchange',{detail:{index:i,name:a.n}}))};
 if(panelTimer)clearTimeout(panelTimer);if(first)fl();else{pn.classList.add('sw');panelTimer=setTimeout(fl,RM?0:300)}}
$('#vd').onclick=e=>{const a=A[ai];$('#at').textContent='LUMIXOR · '+a.n;const dl=$('#al'),frag=document.createDocumentFragment();a.sp.forEach(([key,value])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;frag.append(dt,dd)});dl.replaceChildren(frag);openD(ad,e.currentTarget,'#ac')};pick(0,true);
setTimeout(()=>{const t='MORE THAN A LENS. A NEW PERSPECTIVE.',e=$('#eb');if(RM){e.textContent=t;return}let n=0;const r=()=>String.fromCharCode(65+Math.random()*26|0),iv=setInterval(()=>{n++;e.textContent=[...t].map((c,i)=>c===' '||c==='.'||i<n?c:r()).join('');if(n>=t.length)clearInterval(iv)},40)},900);
if(ok){try{build();cp=new THREE.CatmullRomCurve3(KS.map(k=>V(k[0])),false,'centripetal');ct=new THREE.CatmullRomCurve3(KS.map(k=>V(k[1])),false,'centripetal');ap=[V(AP[0][0]),V(AP[0][1])]}catch(e){ok=false;if(ren){try{ren.dispose()}catch(_){}ren=null}}}
const glCanvas=$('#gl');
let dragStart=null;
function releaseDrag(){
 if(!dragStart)return;dragStart=null;glCanvas.classList.remove('is-dragging');
 const api=window.anime;
 if(api?.animate){try{dragReturning=false;api.animate(dragOffset,{x:0,y:0,duration:900,ease:api.spring?api.spring({stiffness:115,damping:16,mass:1}):'out(4)'});return;}catch(_){}}
 dragReturning=true;startFrameLoop();
}
glCanvas.addEventListener('pointerdown',event=>{
 if(event.pointerType==='touch'||event.pointerType==='pen'||event.button!==0||!ok)return;
 dragStart={x:event.clientX,y:event.clientY,rx:dragOffset.x,ry:dragOffset.y};glCanvas.classList.add('is-dragging');
 try{glCanvas.setPointerCapture(event.pointerId)}catch(_){}
 if(window.anime?.remove){try{window.anime.remove(dragOffset)}catch(_){}}
});
glCanvas.addEventListener('pointermove',event=>{
 if(!dragStart)return;
 dragOffset.y=cl(dragStart.ry+(event.clientX-dragStart.x)*.0042,-.20,.20);
 dragOffset.x=cl(dragStart.rx+(event.clientY-dragStart.y)*.0035,-.13,.13);
 startFrameLoop();
});
['pointerup','pointercancel','lostpointercapture'].forEach(name=>glCanvas.addEventListener(name,releaseDrag));
glCanvas.addEventListener('webglcontextlost',event=>{event.preventDefault();showWebGLFallback()},{passive:false});
if(!ok){fr.classList.add('nogl');const im=$('.fb');if(im&&!im.getAttribute('src'))im.src=im.dataset.src;}size();if(location.hash==='#motion-lab'){scrollTo({top:stageEnd(),behavior:'auto'})}else if(location.hash==='#applications'){scrollTo({top:Math.max(0,(stageEnd()-innerHeight)*.94),behavior:'auto'})}else if(location.hash==='#product-story'){scrollTo({top:0,behavior:'auto'})}tgt=cur=prog();ui(cur);syncNav(cur);startFrameLoop();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrameLoop();else{size();tgt=prog();startFrameLoop()}});addEventListener('pagehide',stopFrameLoop);addEventListener('pageshow',()=>{size();tgt=prog();startFrameLoop()});
if(motionPreference.addEventListener)motionPreference.addEventListener('change',e=>{RM=e.matches;if(RM){cur=tgt=prog();ui(cur)}});else if(motionPreference.addListener)motionPreference.addListener(e=>{RM=e.matches;if(RM){cur=tgt=prog();ui(cur)}});
