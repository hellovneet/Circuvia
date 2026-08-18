let placed=[], wires=[], selected=null, nextId=1, dragState=null, wireState=null, running=false;
const library=document.getElementById("library"), canvas=document.getElementById("canvas"), svg=document.getElementById("wires");
const inspector=document.getElementById("inspectorBody"), statusEl=document.getElementById("status"), consoleEl=document.getElementById("console");

function log(t,cls=""){const d=document.createElement("div");d.className=cls;d.textContent="> "+t;consoleEl.appendChild(d);consoleEl.scrollTop=consoleEl.scrollHeight}

function renderLibrary(filter=""){
  library.innerHTML="";
  const groups={};
  COMPONENTS.filter(c=>(c.name+" "+c.cat).toLowerCase().includes(filter.toLowerCase())).forEach(c=>(groups[c.cat]??=[]).push(c));
  for(const [cat,items] of Object.entries(groups)){
    const h=document.createElement("div");h.className="group";h.textContent=cat;library.appendChild(h);
    items.forEach(c=>{
      const e=document.createElement("div");e.className="libItem";e.draggable=true;
      e.innerHTML=`<span class="miniIcon ${c.kind}">${symbol(c.id)}</span><span class="libText"><b>${c.name}</b><small>${c.pins.length} pins</small></span>`;
      e.addEventListener("dragstart",ev=>ev.dataTransfer.setData("circuvia",c.id));
      library.appendChild(e);
    });
  }
}
function symbol(id){
  const map={"arduino-uno":"▣","esp32-devkit":"▣","led":"●","resistor":"▱","capacitor":"║","diode":"▷","dc-motor":"⚙","servo":"⚙","stepper":"⚙","bc547":"◁","nmosfet":"◁","hcsr04":"◉","dht11":"◌","dht22":"◌","pir":"◉","ldr":"☼","battery":"▥","l298n":"▦","lcd16":"▤","oled":"▤","i2clcd":"▤","mpu6050":"⌁"};
  return map[id]||"◈";
}
renderLibrary();
document.getElementById("search").oninput=e=>renderLibrary(e.target.value);

canvas.addEventListener("dragover",e=>e.preventDefault());
canvas.addEventListener("drop",e=>{e.preventDefault();const id=e.dataTransfer.getData("circuvia");if(id)addComponent(id,e.offsetX,e.offsetY)});
canvas.addEventListener("mousedown",e=>{if(e.target===canvas)select(null)});

function addComponent(defId,x,y){
  const def=componentById[defId];if(!def)return;
  const o={uid:nextId++,defId,x:Math.max(10,x-70),y:Math.max(10,y-35),props:{...def.props}};
  placed.push(o);draw(o);select(o.uid);log(`${def.name} added.`,"ok");
}
function draw(o){
  const def=componentById[o.defId];
  const el=document.createElement("div");el.className=`component ${def.kind}`;el.dataset.uid=o.uid;
  el.style.left=o.x+"px";el.style.top=o.y+"px";
  const pins=def.pins.map((p,i)=>`<div class="pin p${i}" title="${p}"><span>${p}</span><i></i></div>`).join("");
  el.innerHTML=`<div class="compHeader"><span class="visual">${symbol(def.id)}</span><div><b>${def.name}</b><small>${def.kind}</small></div></div><div class="svgHolder">${svgSymbol(def)}</div><div class="pinArea">${pins}</div>`;
  el.onmousedown=e=>{if(e.target.closest(".pin"))return;select(o.uid);startDrag(e,o.uid)};
  el.querySelectorAll(".pin").forEach((p,i)=>p.onmousedown=e=>startWire(e,o.uid,i));
  canvas.appendChild(el);
  layoutPins(el,def.pins.length);
}
function layoutPins(el,n){
  const all=el.querySelectorAll(".pin");
  all.forEach((p,i)=>{
    const left=i%2===0; const row=Math.floor(i/2); const rows=Math.ceil(n/2);
    p.style.top=(20+(row/(Math.max(1,rows-1)))*60)+"%";
    p.style[left?"left":"right"]="-7px"; p.style[left?"right":"left"]="auto";
    p.querySelector("span").style[left?"left":"right"]="12px";
    p.querySelector("span").style[left?"right":"left"]="auto";
  });
}
function startDrag(e,uid){dragState={uid,x:e.clientX,y:e.clientY};document.onmousemove=moveDrag;document.onmouseup=stopDrag}
function moveDrag(e){if(!dragState)return;const o=placed.find(x=>x.uid===dragState.uid);o.x+=e.clientX-dragState.x;o.y+=e.clientY-dragState.y;dragState.x=e.clientX;dragState.y=e.clientY;const el=document.querySelector(`[data-uid="${o.uid}"]`);el.style.left=o.x+"px";el.style.top=o.y+"px";redraw()}
function stopDrag(){dragState=null;document.onmousemove=null;document.onmouseup=null}

function startWire(e,uid,pinIndex){
  e.stopPropagation();wireState={uid,pinIndex};document.onmousemove=previewWire;document.onmouseup=endWire;
}
function pinCenter(uid,index){
  const o=placed.find(x=>x.uid===uid), el=document.querySelector(`[data-uid="${uid}"] .p${index}`);
  if(!o||!el)return null;const r=canvas.getBoundingClientRect(),q=el.getBoundingClientRect();
  return {x:q.left-r.left+q.width/2,y:q.top-r.top+q.height/2};
}
function previewWire(e){redraw({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top})}
function endWire(e){
  const target=e.target.closest(".pin");
  if(target){
    const parent=target.closest(".component"), uid=+parent.dataset.uid, idx=[...parent.querySelectorAll(".pin")].indexOf(target);
    if(uid!==wireState.uid)wires.push({a:wireState.uid,ap:wireState.pinIndex,b:uid,bp:idx}),log("Wire connected.","ok");
  }
  wireState=null;document.onmousemove=null;document.onmouseup=null;redraw();
}
function redraw(preview=null){
  svg.innerHTML="";
  for(const w of wires)drawLine(pinCenter(w.a,w.ap),pinCenter(w.b,w.bp));
  if(preview&&wireState)drawLine(pinCenter(wireState.uid,wireState.pinIndex),preview,true);
}
function drawLine(a,b,temp=false){
  if(!a||!b)return;const p=document.createElementNS("http://www.w3.org/2000/svg","path"),m=(a.x+b.x)/2;
  p.setAttribute("d",`M${a.x} ${a.y} C${m} ${a.y},${m} ${b.y},${b.x} ${b.y}`);p.classList.add(temp?"tempWire":"wire");svg.appendChild(p);
}
function select(uid){
  selected=uid;document.querySelectorAll(".component").forEach(e=>e.classList.toggle("selected",+e.dataset.uid===uid));
  renderInspector();
}
function renderInspector(){
  if(!selected){inspector.innerHTML="Select a component to see its pins and properties.";return}
  const o=placed.find(x=>x.uid===selected),d=componentById[o.defId];
  inspector.innerHTML=`<div class="selectedName"><span class="visual big ${d.kind}">${symbol(d.id)}</span><div><b>${d.name}</b><small>${d.cat}</small></div></div>
  <div class="section"><b>PINS (${d.pins.length})</b><div class="pinList">${d.pins.map((p,i)=>`<div><span class="dot"></span><b>${p}</b><small>${pinInfo(d,p)}</small></div>`).join("")}</div></div>
  <div class="section"><b>PROPERTIES</b>${Object.entries(o.props).map(([k,v])=>`<label>${k}<input data-prop="${k}" value="${v}"></label>`).join("")}</div>
  <button id="delete" class="delete">Delete Component</button>`;
  inspector.querySelectorAll("[data-prop]").forEach(inp=>inp.oninput=()=>o.props[inp.dataset.prop]=inp.value);
  inspector.querySelector("#delete").onclick=deleteSelected;
}
function pinInfo(d,p){
  if(/GND|K|-/.test(p))return"Ground / negative";
  if(/VCC|VIN|3V3|5V|VBAT|VS|IN\+/.test(p))return"Power";
  if(/PWM|~/.test(p))return"Digital / PWM";
  if(/A[O0]|VRX|VRY/.test(p))return"Analog";
  if(/SDA/.test(p))return"I²C SDA";
  if(/SCL/.test(p))return"I²C SCL";
  if(/TX|RX/.test(p))return"UART";
  return d.kind==="sensor"?"Sensor signal":"Digital I/O";
}
function deleteSelected(){
  if(!selected)return;placed=placed.filter(o=>o.uid!==selected);wires=wires.filter(w=>w.a!==selected&&w.b!==selected);
  document.querySelector(`[data-uid="${selected}"]`)?.remove();selected=null;renderInspector();redraw();log("Component deleted.","warn");
}
document.addEventListener("keydown",e=>{if((e.key==="Delete"||e.key==="Backspace")&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)&&selected)deleteSelected()});

document.getElementById("runBtn").onclick=()=>{
  running=!running;statusEl.textContent=running?"● RUNNING":"● STOPPED";statusEl.className=running?"running":"stopped";
  document.getElementById("runBtn").textContent=running?"■ Stop":"▶ Run";log(running?"Simulation started.":"Simulation stopped.",running?"ok":"warn");
};
document.getElementById("compile").onclick=()=>{log("Circuit definitions loaded.","ok");log(`${placed.length} components, ${wires.length} wires.`);log("Electrical simulation engine is the next phase.");};
document.getElementById("newBtn").onclick=()=>{if(confirm("Clear circuit?")){placed=[];wires=[];selected=null;document.querySelectorAll(".component").forEach(e=>e.remove());renderInspector();redraw();log("New circuit.");}};
document.getElementById("saveBtn").onclick=()=>{localStorage.setItem("circuvia-v2",JSON.stringify({placed,wires,nextId}));log("Project saved locally.","ok")};
document.getElementById("loadBtn").onclick=()=>{const s=localStorage.getItem("circuvia-v2");if(!s)return log("No saved project.","warn");const d=JSON.parse(s);placed=d.placed||[];wires=d.wires||[];nextId=d.nextId||1;document.querySelectorAll(".component").forEach(e=>e.remove());placed.forEach(draw);redraw();log("Project loaded.","ok")};
window.onresize=redraw;

// Starter demo
addComponent("arduino-uno",130,150);
addComponent("resistor",400,150);
addComponent("led",400,270);
select(null);
