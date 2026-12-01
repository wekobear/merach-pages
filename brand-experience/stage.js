import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, CylinderGeometry,
  DirectionalLight, Group, HemisphereLight, LatheGeometry, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PlaneGeometry,
  Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
  WebGLRenderer,
} from "three";

const V = (x, y, z) => new Vector3(x, y, z);
const Y = V(0, 1, 0);
const X = V(1, 0, 0);
const ORIGIN = V(0, 0, 0);
const ball = new SphereGeometry(1, 24, 16);
const box = new BoxGeometry(1, 1, 1);
const rod = new CylinderGeometry(1, 1, 1, 20);
const ring = new TorusGeometry(1, 0.025, 10, 68);
const shell = new LatheGeometry([
  [0, -.52], [.1, -.52], [.27, -.47], [.32, -.31], [.30, -.10],
  [.36, .18], [.40, .34], [.35, .43], [.20, .49], [.09, .50], [0, .50],
].map(([x, y]) => new Vector2(x, y)), 32);

const wardrobe = {
  Maya: { skin: 0x9c624a, hair: 0x281f22, shirt: 0x0c9bca, shorts: 0x172837, height: 1 },
  Jules: { skin: 0xdc9d7e, hair: 0x211d23, shirt: 0x1e3855, shorts: 0x486e80, height: 1.06 },
  Iris: { skin: 0xf0b090, hair: 0x613b29, shirt: 0x077778, shorts: 0x316473, height: .95 },
};

const sets = {
  home:  { athlete:"Maya", yaw:-.08, pace:1.65 },
  walk:  { athlete:"Maya", yaw:-.42, pace:5.2 },
  run:   { athlete:"Jules", yaw:-.54, pace:9.6 },
  row:   { athlete:"Maya", yaw:-.62, pace:2.50 },
  ride:  { athlete:"Iris", yaw:-.53, pace:5.9 },
  lift:  { athlete:"Jules", yaw:.02, pace:2.55 },
  reset: { athlete:"Iris", yaw:-.04, pace:1.65 },
};

function material(color, roughness = .60, metalness = 0) {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

function piece(group, geometry, surface, x, y, z, sx, sy, sz) {
  const object = new Mesh(geometry, surface);
  object.position.set(x, y, z);
  object.scale.set(sx, sy, sz);
  group.add(object);
  return object;
}

function align(object, from, to, radius, zScale = radius) {
  const direction = to.clone().sub(from);
  object.position.copy(from).lerp(to, .5);
  object.scale.set(radius, Math.max(.001, direction.length()), zScale);
  object.quaternion.setFromUnitVectors(Y, direction.normalize());
}

function makeSurfaceSet() {
  return {
    skin: material(wardrobe.Maya.skin), hair: material(wardrobe.Maya.hair),
    shirt: material(wardrobe.Maya.shirt, .82), shorts: material(wardrobe.Maya.shorts, .82),
    ink: material(0x142533, .40, .20), shoe: material(0xfafafa, .57),
    seam: material(0xb8e7ef, .72), rubber: material(0x31434c, .96),
    cyan: material(0x14c3ff, .30, .15), steel: material(0x8a9ba6, .34, .52),
    window: material(0x43728a, .28, .32), metal: material(0xabb8bc, .50, .35),
    white: material(0xfff8ee), smile: material(0x603b34, .83),
  };
}

function athlete(parent, m) {
  const model = new Group();
  parent.add(model);
  const torso = new Group();
  model.add(torso);
  piece(torso, shell, m.shirt, 0, 0, 0, 1, 1, .66);
  const neck = piece(model, rod, m.skin, 0, 0, 0, .11, .25, .11);
  const pelvis = piece(model, ball, m.shorts, 0, 0, 0, .28, .19, .18);

  const head = new Group();
  model.add(head);
  piece(head, ball, m.skin, 0, .016, 0, .216, .278, .204);
  piece(head, ball, m.skin, 0, -.078, .028, .174, .181, .181);
  piece(head, ball, m.hair, 0, .135, -.052, .226, .183, .204);
  for (const side of [-1,1]) {
    piece(head, ball, m.skin, side*.214, -.022, -.018, .046, .073, .037);
    piece(head, ball, m.ink, side*.076, .022, .181, .029, .013, .010);
    const brow = piece(head, ball, m.hair, side*.075, .062, .176, .041, .009, .008);
    brow.rotation.z = side*-.10;
  }
  piece(head, ball, m.skin, 0, -.026, .192, .042, .048, .050);
  piece(head, ball, m.smile, 0, -.104, .174, .059, .009, .013);

  const styles = Object.fromEntries(Object.keys(wardrobe).map(name => [name, new Group()]));
  Object.values(styles).forEach(style => head.add(style));
  for (let i = 0; i < 11; i += 1) {
    const angle = i / 11 * Math.PI * 2;
    const radius = .075 + .010 * Math.cos(i * 3);
    piece(styles.Maya, ball, m.hair, .172 * Math.cos(angle), .216 + .044 * Math.sin(angle * 2), -.042 + .143 * Math.sin(angle), radius, radius * 1.08, radius);
  }
  piece(styles.Maya, ball, m.hair, .028, .31, -.155, .132, .123, .123);
  const crop = piece(styles.Jules, ball, m.hair, -.04, .192, .031, .188, .110, .172);
  crop.rotation.z = -.32;
  piece(styles.Iris, ball, m.hair, -.044, .166, .039, .192, .125, .145).rotation.z = -.36;
  piece(styles.Iris, ball, m.hair, .081, .028, -.231, .096, .227, .094).rotation.x = -.36;
  piece(styles.Iris, ball, m.cyan, .078, .164, -.232, .065, .036, .067);

  const arms = [-1,1].map(() => ({
    shoulder: piece(model, ball, m.shirt, 0,0,0,.132,.132,.129),
    sleeve: piece(model, rod, m.shirt, 0,0,0,1,1,1),
    upper: piece(model, rod, m.skin, 0,0,0,1,1,1),
    elbow: piece(model, ball, m.skin, 0,0,0,.071,.073,.071),
    wrist: piece(model, rod, m.skin, 0,0,0,1,1,1),
    hand: piece(model, ball, m.skin, 0,0,0,.066,.092,.054),
  }));
  const legs = [-1,1].map(() => {
    const shoe = new Group();
    model.add(shoe);
    piece(shoe, ball, m.shoe, 0, .013, 0, .112, .091, .190);
    piece(shoe, ball, m.rubber, 0, -.039, .003, .116, .040, .196);
    piece(shoe, ball, m.cyan, .098, .014, .063, .015, .025, .070);
    return {
      shorts: piece(model, rod, m.shorts, 0,0,0,1,1,1),
      thigh: piece(model, rod, m.skin, 0,0,0,1,1,1),
      knee: piece(model, ball, m.skin, 0,0,0,.101,.114,.101),
      calf: piece(model, rod, m.skin, 0,0,0,1,1,1),
      cuff: piece(model, rod, m.shoe, 0,0,0,1,1,1),
      shoe,
    };
  });

  function dress(name) {
    Object.entries(styles).forEach(([id, group]) => { group.visible = id === name; });
    return wardrobe[name];
  }

  function draw(points, name, dt) {
    const colors = dress(name);
    for (const key of ["skin","hair","shirt","shorts"]) {
      m[key].color.lerp(new Color(colors[key]), dt);
    }
    model.scale.setScalar(MathUtils.lerp(model.scale.x, colors.height, dt));

    const chest = points.shoulders[0].clone().lerp(points.shoulders[1], .5);
    const center = points.hips[0].clone().lerp(points.hips[1], .5);
    align(torso, center, chest, 1, 1);
    torso.scale.y *= 1.24;
    pelvis.position.copy(center);
    const chin = points.head.clone().add(V(0,-.23,-.023));
    align(neck, chest, chin, .096);
    head.position.copy(points.head);
    head.rotation.x = (chest.z - center.z) * .27;
    head.rotation.y = points.gaze;

    arms.forEach((arm, i) => {
      const a = points.shoulders[i], e = points.elbows[i], h = points.hands[i];
      const hem = a.clone().lerp(e,.54);
      arm.shoulder.position.copy(a);
      align(arm.sleeve,a,hem,.103,.102);
      align(arm.upper,hem,e,.080);
      arm.elbow.position.copy(e);
      align(arm.wrist,e,h,.064,.061);
      arm.hand.position.copy(h);
      arm.hand.quaternion.copy(arm.wrist.quaternion);
    });
    legs.forEach((leg, i) => {
      const h = points.hips[i], k = points.knees[i], a = points.feet[i];
      const hem = h.clone().lerp(k,.51);
      const cuff = a.clone().lerp(k,.20);
      align(leg.shorts,h,hem,.150,.132);
      align(leg.thigh,hem,k,.105,.102);
      leg.knee.position.copy(k);
      align(leg.calf,k,cuff,.090,.082);
      align(leg.cuff,cuff,a,.075,.073);
      leg.shoe.position.copy(a).add(V(0,-.034,.079));
      leg.shoe.rotation.x = MathUtils.clamp((k.z - a.z)*.22,-.23,.23);
    });
  }
  return { draw };
}

function equipment(parent, m) {
  const kits = {};
  const shape = (g, x,y,z, sx,sy,sz,s=m.ink) => piece(g,box,s,x,y,z,sx,sy,sz);
  const bar = (g,a,b,r,s=m.steel) => {
    const bMesh=piece(g,rod,s,0,0,0,1,1,1);
    align(bMesh,a,b,r);
    return bMesh;
  };
  const wheel = (g,x,y,z,r,thickness) => {
    const rotor = piece(g,rod,m.ink,x,y,z,r,thickness,r);
    rotor.rotation.z=Math.PI/2;
    const rim = piece(g,ring,m.cyan,x+thickness/2+.006,y,z,r,r,r);
    rim.rotation.y=Math.PI/2;
  };
  function kit(name, build) {
    const group = new Group();
    parent.add(group);
    const updates = build(group);
    kits[name] = { group, updates, opacity: name==="home" ? 1 : 0 };
    return group;
  }

  kit("home", g => {
    piece(g,rod,m.white,0,.045,0,.94,.09,.94).scale.z = .78;
    const halo = piece(g,ring,m.cyan,0,.096,0,.88,.73,.65);
    halo.rotation.x = -Math.PI / 2;
    for (let i=0;i<3;i++) shape(g,-.34+i*.095,.095,.49,.032,.010,.06,m.cyan);
  });

  for (const name of ["walk","run"]) {
    kit(name,g=>{
      const running=name==="run";
      shape(g,0,.115,0,running?1.17:.92,.20,2.14);
      shape(g,0,.223,-.015,running?.88:.72,.020,1.82,m.rubber);
      for (const side of [-1,1]) {
        shape(g,side*(running?.529:.417),.232,0,.024,.018,1.91,m.cyan);
        wheel(g, side*.43,.11,-.89,.115,.09);
        if (running) {
          bar(g,V(side*.48,.20,.72),V(side*.46,1.32,.94),.038);
          bar(g,V(side*.46,1.32,.94),V(side*.42,1.26,.40),.035);
        }
      }
      const visor = shape(g,0,running?1.40:.235,running?.98:.88,running?.72:.39,.065,.21,m.window);
      if (running) visor.rotation.x=-.40;
      const belt = Array.from({length:9},(_,i)=>shape(g,0,.236,-.86+i*.19,running?.78:.62,.003,.012,m.steel));
      return t => belt.forEach((item,i)=> { item.position.z= -.86+((i*.19 + 12 - t*.12) % 1.71 + 1.71)%1.71; });
    });
  }

  kit("row",g=>{
    for(const side of [-1,1]) {
      shape(g,side*.15,.16,-.21,.074,.070,1.92,m.steel);
      shape(g,side*.32,.072,-.97,.27,.123,.16,m.ink);
      const pedal = shape(g,side*.19,.295,.54,.20,.045,.32,m.rubber);
      pedal.rotation.x=.38;
    }
    wheel(g,0,.39,.92,.33,.37);
    bar(g,V(0,.37,.93),V(0,.91,.68),.035);
    shape(g,0,.94,.66,.29,.15,.048,m.window).rotation.x=-.25;
    const seat=shape(g,0,.26,0,.52,.11,.33,m.ink);
    const grip=piece(g,rod,m.ink,0,0,0,1,1,1);
    const cable=piece(g,rod,m.steel,0,0,0,1,1,1);
    return (_,p) => {
      seat.position.z = p.hips[0].z;
      align(grip,p.hands[0],p.hands[1],.034);
      align(cable,V(0,.48,.91),p.hands[0].clone().lerp(p.hands[1],.5),.010);
    };
  });

  kit("ride",g=>{
    for(const z of [-.73,.74]) bar(g,V(-.45,.09,z),V(.45,.09,z),.047,m.ink);
    wheel(g,0,.45,.40,.365,.22);
    bar(g,V(0,.28,-.46),V(0,.72,.37),.067,m.ink);
    bar(g,V(0,.27,.20),V(0,1.12,-.35),.048);
    bar(g,V(0,.53,.45),V(0,1.53,.68),.051);
    bar(g,V(-.31,1.49,.69),V(.31,1.49,.69),.036,m.ink);
    const display=shape(g,0,1.68,.76,.48,.28,.042,m.window);
    display.rotation.x=.18;
    piece(g,ball,m.ink,0,1.10,-.29,.20,.038,.24);
    const pedals=[-1,1].map(side=>shape(g,side*.19,.45,.05,.22,.04,.24,m.rubber));
    const cranks=pedals.map(()=>piece(g,rod,m.steel,0,0,0,1,1,1));
    return (_,p)=>pedals.forEach((pedal,i)=>{
      pedal.position.copy(p.feet[i]).add(V(0,-.078,.045));
      align(cranks[i],V(p.feet[i].x,.46,.13),pedal.position,.021);
    });
  });

  kit("lift",g=>{
    for(const side of [-1,1]) {
      shape(g,side*.30,.073,-.71,.15,.13,.94,m.ink);
      bar(g,V(side*.23,.12,-.69),V(side*.23,.52,-.69),.046);
    }
    shape(g,0,.54,-.79,.52,.126,.96,m.rubber);
    const dumbbells=[-1,1].map(()=>{
      const grip=new Group();
      g.add(grip);
      bar(grip,V(-.18,0,0),V(.18,0,0),.043);
      for(const side of [-1,1]){
        const disc=piece(grip,rod,m.ink,side*.134,0,0,.115,.081,.115);
        disc.rotation.z=Math.PI/2;
        piece(grip,ring,m.cyan,side*.180,0,0,.085,.085,.085).rotation.y=Math.PI/2;
      }
      return grip;
    });
    return (_,p)=>dumbbells.forEach((item,i)=>item.position.copy(p.hands[i]));
  });

  kit("reset",g=>{
    piece(g,rod,m.ink,0,.061,0,.56,.122,.42);
    piece(g,rod,m.rubber,0,.132,0,.53,.028,.39);
    piece(g,rod,m.cyan,0,.085,0,.563,.021,.423);
    for(let i=0;i<7;i++)shape(g,-.26+i*.085,.148,.05,.009,.004,.44,m.steel);
  });
  return kits;
}

function choreography(id, phase) {
  const wave = Math.sin(phase);
  const isTread = id==="walk" || id==="run";
  const fast = id==="run";
  const rowing = id==="row";
  const cycling = id==="ride";
  const lift = id==="lift";
  const reset = id==="reset";
  const load = (1 + Math.cos(phase)) / 2;
  let level = 1.44, hipZ = 0, chestZ = .02, ground = .115;
  let chestGap=.72;
  if (isTread) { ground=.33; level+=.21+Math.abs(wave)*(fast?.095:.032); hipZ=-.15; chestZ=fast?.04:-.10; }
  if (rowing) { level=.46; hipZ=-.28-load*.60; chestZ=hipZ+.43-load*.52; chestGap=.69; }
  if (cycling) { level=1.19; hipZ=-.31; chestZ=.16; chestGap=.60; }
  if (lift) { level-=load*.33; hipZ=-.18*load; chestZ=.14*load; }
  if (reset) { level+=.11-load*.20; hipZ=-.08*load; chestZ=.05*load; ground=.25; }

  const p = {
    head: V(0,level+chestGap+.39,chestZ+.018),
    gaze: id==="home" ? .14+wave*.14 : .025,
    hips: [], shoulders: [], elbows: [], hands: [], knees: [], feet: [],
  };
  for (const side of [-1,1]) {
    const stride = Math.sin(phase+(side===1?Math.PI:0));
    const footX = side*(lift?.31:.17);
    let heel = ground, footZ = .08, kneeY = (ground+level)*.50, kneeZ = .14;
    let handY = level-.01, handZ = chestZ+.06, handX = side*.43;
    let elbowY = level+.29, elbowZ = chestZ-.025;
    if (id==="home" && side===1) {
      handY=1.83+wave*.085; handZ=.22; elbowY=1.74; handX=.61;
    }
    if(isTread) {
      heel+=Math.max(0,-stride)*(fast?.29:.12);
      footZ=hipZ+stride*(fast?.59:.40);
      kneeY+=.13*Math.max(0,stride); kneeZ=(footZ+hipZ)/2+(fast?.20:.13);
      handY=level+(fast?.37:.13);
      handZ=chestZ-stride*(fast?.35:.26)+.12;
      elbowZ=chestZ-stride*.15-.15;
    }
    if(rowing) {
      heel=.365; footZ=.64; kneeY=.58+(.46*(1-load));
      kneeZ=.25-load*.39; handY=.84+load*.10; handX=side*.22;
      handZ=hipZ+.99-load*.28; elbowY=.93; elbowZ=chestZ+(.35-load*.44);
    }
    if(cycling) {
      heel=.55+stride*.21; footZ=.13+Math.cos(phase+(side===1?Math.PI:0))*.20;
      kneeY=.92+stride*.15; kneeZ=.41; handY=1.54; handZ=.68;
      handX=side*.30; elbowY=1.56; elbowZ=.43;
    }
    if(lift) {
      kneeY=.69-load*.10; kneeZ=.11+load*.18;
      handY=level-.03; handZ=.12+load*.36; handX=side*.44; elbowZ=.15*load;
    }
    if(reset) {
      kneeY=.84-load*.1; kneeZ=.14+load*.10;
      handY=level+.15; handZ=.23+load*.11; handX=side*.45; elbowZ=.11;
    }
    p.hips.push(V(side*.167,level,hipZ));
    p.shoulders.push(V(side*.338,level+chestGap,chestZ));
    p.elbows.push(V(side*.43,elbowY,elbowZ));
    p.hands.push(V(handX,handY,handZ));
    p.knees.push(V(footX,kneeY,kneeZ));
    p.feet.push(V(footX,heel,footZ));
  }
  return p;
}

function mixPose(current, target, alpha) {
  current.head.lerp(target.head,alpha);
  current.gaze=MathUtils.lerp(current.gaze,target.gaze,alpha);
  for(const key of ["hips","shoulders","elbows","hands","knees","feet"]) {
    current[key].forEach((point,i)=>point.lerp(target[key][i],alpha));
  }
}

function makeShadow(scene) {
  const bitmap=document.createElement("canvas");
  bitmap.width=bitmap.height=128;
  const context=bitmap.getContext("2d");
  const glow=context.createRadialGradient(64,64,8,64,64,58);
  glow.addColorStop(0,"rgba(10,28,39,.35)");
  glow.addColorStop(.55,"rgba(10,28,39,.17)");
  glow.addColorStop(1,"rgba(10,28,39,0)");
  context.fillStyle=glow;
  context.fillRect(0,0,128,128);
  const shape=new Mesh(new PlaneGeometry(3.20,3.55),new MeshBasicMaterial({
    map:new CanvasTexture(bitmap),transparent:true,depthWrite:false,
  }));
  shape.rotation.x=-Math.PI/2;
  shape.position.y=.002;
  scene.add(shape);
}

window.createMerachStage = function createMerachStage(canvas, surface) {
  const renderer = new WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:"low-power" });
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.toneMapping=ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.24;
  renderer.outputColorSpace=SRGBColorSpace;

  const scene=new Scene();
  const camera=new OrthographicCamera(-2,2,2,-2,.1,40);
  const root=new Group();
  scene.add(root);
  scene.add(new HemisphereLight(0xeafaff,0x9e8981,2.00));
  const key=new DirectionalLight(0xfff4da,3.0);
  key.position.set(4,7,6);
  scene.add(key);
  const edge=new DirectionalLight(0x92d7ff,1.6);
  edge.position.set(-4,2,-6);
  scene.add(edge);
  makeShadow(scene);

  const surfaces=makeSurfaceSet();
  const person=athlete(root,surfaces);
  const kits=equipment(root,surfaces);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let current="home", progress=0, phase=0, running=true, visible=true, needsFrame=true;
  let last=0, yaw=0, pointer=0, viewportWidth=0;
  const pose=choreography(current,0);

  function resize() {
    const { clientWidth:width, clientHeight:height } = canvas;
    if(!width || !height) return;
    viewportWidth=width;
    const small=width<650;
    const zoom=small ? 2.61 : 2.23;
    const aspect=width/height;
    camera.left=-zoom*aspect;
    camera.right=zoom*aspect;
    camera.top=zoom;
    camera.bottom=-zoom;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    needsFrame=true;
  }

  function frame(now) {
    if(!running) return;
    requestAnimationFrame(frame);
    if(!visible || !viewportWidth || (reduced.matches&&!needsFrame) || document.hidden) {
      last=now;
      return;
    }
    const dt=Math.min(.045,(now-(last||now))/1000);
    last=now;
    const mode=sets[current];
    const still=reduced.matches;
    phase=still ? 1.1 : (phase+dt*mode.pace) % (Math.PI*2);
    yaw=MathUtils.lerp(yaw,mode.yaw+(still?0:pointer*.14),still?1:MathUtils.damp(0,1,5,dt));
    root.rotation.y=yaw;
    const small=viewportWidth<650;
    const x=2.64+(current==="home" ? 0 : .12*Math.sin(progress*1.65));
    const cameraLift=small ? .49 : .25;
    const lens=current==="run" ? .85 : current==="walk" ? .92 : 1;
    const crop=current==="run" ? .17 : current==="walk" ? .10 : 0;
    camera.zoom=MathUtils.lerp(camera.zoom,lens,still?1:MathUtils.damp(0,1,9,dt));
    camera.updateProjectionMatrix();
    camera.position.set(x,2.28+cameraLift,6.75);
    camera.lookAt(0,1.40-cameraLift+crop,0);

    mixPose(pose,choreography(current,phase),still?1:MathUtils.damp(0,1,10,dt));
    person.draw(pose,mode.athlete,still?1:MathUtils.damp(0,1,11,dt));
    for(const [id,kit] of Object.entries(kits)) {
      const active=id===current;
      kit.opacity=MathUtils.lerp(kit.opacity,active?1:0,still?1:MathUtils.damp(0,1,14,dt));
      kit.group.visible=kit.opacity>.025;
      kit.group.scale.setScalar(Math.max(.005,kit.opacity));
      kit.group.position.y=(1-kit.opacity)*-.23;
      if(active) kit.updates?.(phase,pose);
    }

    renderer.render(scene,camera);
    if(surface.dataset.engine!=="webgl") surface.dataset.engine="webgl";
    surface.dataset.pose=current;
    needsFrame=false;
  }

  new ResizeObserver(resize).observe(canvas);
  window.addEventListener("pointermove",event=>{
    if(event.pointerType==="mouse") pointer=(event.clientX/innerWidth-.5)*2;
  },{passive:true});
  reduced.addEventListener("change",()=>{ needsFrame=true; });
  canvas.addEventListener("webglcontextlost",event=>{
    event.preventDefault();
    running=false;
    surface.dataset.engine="fallback";
    surface.dispatchEvent(new Event("stage-fallback"));
  });
  canvas.addEventListener("webglcontextrestored",()=>{
    if(running)return;
    running=true;
    needsFrame=true;
    requestAnimationFrame(frame);
  });
  resize();
  requestAnimationFrame(frame);
  return {
    setScene(id) { current=id; needsFrame=true; },
    setScrollProgress(value) { progress=value; if(!reduced.matches) needsFrame=true; },
    setVisible(value) { visible=value; if(value) resize(); },
  };
};
