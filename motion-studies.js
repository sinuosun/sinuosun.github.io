// Illustrative geometry only. No measured data or lab drawings.
(() => {
  const atlas = document.querySelector('#atlas');
  const path = document.querySelector('#lateral');
  const tau = 2 * Math.PI;
  const { sin, cos, exp } = Math;
  const sensors = [];
  let phase = 0, frame = 0, last = 0;
  const paused = () => document.documentElement.classList.contains('paused');

  function sensor(group, x, y) {
    const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    dot.setAttribute('r', 5);
    dot.setAttribute('fill', '#ff5823');
    dot.setAttribute('stroke', '#fff7db');
    dot.setAttribute('stroke-width', 2.2);
    document.getElementById(group).append(dot);
    sensors.push(dot);
  }
  for (let i = 0; i <= 15; i++) {
    const p = path.getPointAtLength(path.getTotalLength() * i / 15);
    sensor('tuna-line', p.x, p.y);
  }
  [[25,184],[41,175],[58,168],[36,194],[51,185],[68,179],[54,202],[72,195],[82,211]].forEach(p => sensor('shark-line', ...p));

  function spot(ctx,x,y,r,color) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // The paths use the same horizontal coordinates as the annotation SVG.
  function current(ctx) {
    const fish = atlas.querySelector('.specimen');
    const scale = fish.offsetWidth / 1000;
    const shark = atlas.classList.contains('shark');
    ctx.translate(fish.offsetLeft - flow.offsetLeft, fish.offsetTop - flow.offsetTop);
    ctx.scale(scale, scale);
    const ink = ctx.createLinearGradient(-152,0,1320,0);
    ink.addColorStop(0,'#42799c00');
    ink.addColorStop(.18,'#42799c70');
    ink.addColorStop(.55,'#42799c8c');
    ink.addColorStop(.91,'#42799c00');
    ctx.lineWidth = 1;
    for (const sign of [-1,1]) {
      for (let j=0; j<15; j++) {
        const spread = 22 + j * 18;
        const reach = (sign < 0 ? 243 : 226) - 11 * j;
        const y = x => {
          const center = 402 + 21 * sin(phase * .48 + j / 6);
          const bow = exp(-(((x-center) / (374 + j*4)) ** 2));
          const tail = exp(-(((x-981) / 158) ** 2));
          return 200 + sign * (spread + reach * bow + (.78*reach - 17) * tail)
            + (12 + 7 * j/15) * sin(x / 134 - phase * .63 + j * .13)
            + 14 * sin(x/221 + j*.09 + phase*.2);
        };
        ctx.beginPath();
        for (let x=-180; x<=1400; x+=9) ctx.lineTo(x,y(x));
        ctx.globalAlpha = .78 - j*.047;
        ctx.strokeStyle = ink;
        ctx.stroke();
        const x = ((phase * (54 + j*1.3) + j*387 + sign*57 + 1420)%1420)-150;
        ctx.globalAlpha *= Math.min(1,(x+150)/160);
        spot(ctx,x,y(x),j%3===0?3.5:2.6,'#326885');
      }
    }
    ctx.globalAlpha = 1;
    sensors.forEach((dot,i) => {
      if ((i >= 16) !== shark) return;
      const wave = shark ? sin(phase * 2 - i*.4) : cos(phase*1.8 - i*.36);
      dot.setAttribute('r', (5.3 + 3.3*Math.max(0,wave)**5).toFixed(1));
    });
  }

  // Project a travelling wave onto a wire mesh, back to front.
  function pressure(ctx) {
    const project = (x,z) => {
      const d = Math.hypot(x*.74,z);
      const wave = 62*cos(.056*d-phase*1.35)*exp(-d*d/14200);
      return [300+x+z*.64, 107+z*.42-x*.049-wave];
    };
    ctx.lineWidth=.95;
    for (let z=-116; z<=116; z+=6) {
      ctx.beginPath();
      for (let x=-202;x<=202;x+=4) ctx.lineTo(...project(x,z));
      ctx.strokeStyle = z === -2 ? '#ca4825' : 'rgba(28,77,111,'+(.46 + (z+116)/850)+')';
      ctx.stroke();
    }
    ctx.strokeStyle='rgba(35,86,124,.29)';
    for (let x=-202;x<=202;x+=9) {
      ctx.beginPath();
      for (let z=-116;z<=116;z+=3) ctx.lineTo(...project(x,z));
      ctx.stroke();
    }
    for (let x=-168; x<=168; x+=56) {
      spot(ctx,...project(x,-2),5.5,'#f7faf9');
      spot(ctx,...project(x,-2),3.7,'#c84724');
    }
  }

  function electric(ctx) {
    ctx.translate(300,105);
    ctx.lineWidth=1;
    for(let i=0;i<32;i++) {
      const angle = (i+.5)*tau/32;
      // Bipolar coordinates, with the two foci at (+/-89, 0).
      const curve = t => {
        const den = Math.cosh(t)-cos(angle);
        return [89*Math.sinh(t)/den,89*sin(angle)/den];
      };
      ctx.beginPath();
      for(let j=-5; j<=5; j+=.05) ctx.lineTo(...curve(j));
      ctx.strokeStyle='rgba(28,77,111,.5)';
      ctx.stroke();
      spot(ctx,...curve((phase*.9+i*1.7)%6-3),2.5,'#205276');
    }
    for (const x of [-89,89]) {
      const color = x<0?'#c84724':'#143b5d';
      spot(ctx,x,0,15,'#e7eef0');
      spot(ctx,x,0,11,color);
      ctx.fillStyle='#fff';
      ctx.fillRect(x-5,-1,10,2);
      if(x<0) ctx.fillRect(x-1,-5,2,10);
    }
  }

  function sunset(ctx,w,h) {
    const sx = Math.min(w / 600, h / 260);
    ctx.scale(sx, sx);
    const xSun = w / sx * .61;
    const ySun = h / sx * .32;
    const water = (x,layer) => ySun + 16 + 5 * layer
      + 11 * sin(x/55 + layer*.13 + phase*.48)
      + 5 * sin(x/30 - layer*.09 - phase*.32);
    // Clip the lower edge of the sun to the crest of the first wave.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0,0);
    for (let x=0;x<=w/sx+3;x+=3) ctx.lineTo(x,water(x,0));
    ctx.lineTo(w/sx,0);
    ctx.clip();
    spot(ctx,xSun,ySun,40,'#de6946');
    ctx.restore();
    ctx.lineWidth=.9;
    for (let layer=0;layer<20;layer++) {
      ctx.strokeStyle='rgba(183,216,228,'+(.59-layer*.029)+')';
      ctx.beginPath();
      for (let x=0;x<=w/sx+3;x+=3) ctx.lineTo(x,water(x,layer));
      ctx.stroke();
    }
  }

  const flow = document.querySelector('#current');
  const paint = {pressure,electric,sunset};
  const canvases = [...document.querySelectorAll('canvas')].map(el => ({
    el, ctx:el.getContext('2d'), draw:paint[el.dataset.study] || current, visible:true
  })).filter(item => item.ctx);
  function draw({el,ctx,draw}) {
    const w=el.clientWidth, h=el.clientHeight;
    if (!w || !h) return;
    const ratio=Math.min(devicePixelRatio,2);
    if(el.width!==Math.round(w*ratio) || el.height!==Math.round(h*ratio)) {
      el.width=Math.round(w*ratio);
      el.height=Math.round(h*ratio);
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,el.width,el.height);
    if(el===flow || draw===sunset) ctx.scale(el.width/w,el.height/h);
    else ctx.scale(el.width/600,el.height/210);
    draw(ctx,w,h);
  }
  function tick(now) {
    frame=0;
    if (document.hidden || paused()) return;
    if(now-last>=1000/30-1) {
      phase+=Math.min((now-last)/1000,.05);
      last=now;
      canvases.filter(item => item.visible).forEach(draw);
    }
    schedule();
  }
  function schedule() {
    if (!frame && !document.hidden && !paused() && canvases.some(item => item.visible))
      frame=requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item=canvases.find(c => c.el===entry.target);
        item.visible=entry.isIntersecting;
        if(item.visible) draw(item);
      }
      schedule();
    });
    canvases.forEach(({el})=> observer.observe(el));
  }
  new MutationObserver(schedule).observe(document.documentElement,{attributeFilter:['class']});
  document.addEventListener('visibilitychange',schedule);
  atlas.addEventListener('platechange',()=>canvases.forEach(draw));
  window.addEventListener('resize',()=>canvases.forEach(draw));
  canvases.forEach(draw);
  schedule();
})();
