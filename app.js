let placed=[],wires=[],selected=null,nextId=1,dragState=null,wireState=null,running=false,zoomLevel=1;
const library=document.getElementById("library"),canvas=document.getElementById("canvas"),svg=document.getElementById("wires");
const inspector=document.getElementById("inspectorBody"),consoleEl=document.getElementById("console");

function log(t,cls=""){const d=document.createElement("div");d.className=cls;d.textContent="› "+t;consoleEl.appendChild(d);consoleEl.scrollTop=consoleEl.scrollHeight}
function updateCount(){document.getElementById("count").textContent=`${placed.length} components · ${wires.length} connections`}

const ASSET_MAP={"arduino-uno":"assets/components/arduino-uno.png","esp32-devkit":"assets/components/esp32-devkit.png","arduino-nano":"assets/components/arduino-nano.png","arduino-mega":"assets/components/arduino-mega.png","hcsr04":"assets/components/hcsr04.png","dht11":"assets/components/dht11.png","dht22":"assets/components/dht22.png","pir":"assets/components/pir.png","ldr":"assets/components/ldr.png","soil":"assets/components/soil.png","flame":"assets/components/flame.png","mq2":"assets/components/mq2.png","led":"assets/components/led.png","led-green":"assets/components/led-green.png","led-blue":"assets/components/led-blue.png","buzzer":"assets/components/buzzer.png","servo":"assets/components/servo.png","dc-motor":"assets/components/dc-motor.png","relay-module":"assets/components/relay-module.png","neopixel":"assets/components/neopixel.png","button":"assets/components/button.png","keypad":"assets/components/keypad.png","potentiometer":"assets/components/potentiometer.png","joystick":"assets/components/joystick.png","lcd16":"assets/components/lcd16.png","oled":"assets/components/oled.png","sevenseg":"assets/components/sevenseg.png","i2clcd":"assets/components/i2clcd.png"};
function symbol(id){
  if(ASSET_MAP[id]) return `<img class="assetThumb" src="${ASSET_MAP[id]}" alt="">`;
  const icons={"arduino-uno":"▣","arduino-nano":"▥","arduino-mega":"▤","esp32-devkit":"◈","esp8266":"◈","breadboard":"▤","led":"●","resistor":"▰","capacitor":"▯","button":"●","buzzer":"◉","dc-motor":"M","servo":"S","hcsr04":"◉","dht11":"D","dht22":"D","pir":"◉","ldr":"☼","relay-module":"▣","l298n":"▦","mpu6050":"◆","oled":"▤","lcd16":"▤","neopixel":"●","battery":"▰"};
  return `<span class="libGlyph">${icons[id]||"◆"}</span>`;
}

function renderLibrary(filter=""){
  library.innerHTML="";
  const groups={};
  COMPONENTS.filter(c=>(c.name+" "+c.cat).toLowerCase().includes(filter.toLowerCase())).forEach(c=>(groups[c.cat]??=[]).push(c));
  Object.entries(groups).forEach(([cat,items])=>{
    const h=document.createElement("div");h.className="groupTitle";h.innerHTML=`<span>${cat}</span><em>${items.length}</em>`;library.appendChild(h);
    items.forEach(c=>{
      const e=document.createElement("div");e.className="libCard";e.draggable=true;
      e.innerHTML=`<div class="libIcon ${c.kind}">${symbol(c.id)}</div><div class="libInfo"><b>${c.name}</b><small>${c.pins.length} pins</small></div><button class="addBtn" title="Add to canvas">＋</button><span class="dragDots">⋮⋮</span>`;
      e.addEventListener("dragstart",ev=>{ev.dataTransfer.effectAllowed="copy";ev.dataTransfer.setData("text/plain",c.id);ev.dataTransfer.setData("circuvia",c.id)});
      e.querySelector(".addBtn").addEventListener("click",ev=>{ev.stopPropagation();addFromLibrary(c.id)});
      library.appendChild(e);
    })
  })
}
renderLibrary();
document.getElementById("search").oninput=e=>renderLibrary(e.target.value);
document.querySelectorAll(".quickTabs button").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".quickTabs button").forEach(x=>x.classList.remove("active"));btn.classList.add("active");renderLibrary(btn.textContent==="All"?"":btn.textContent)});
const totalBadge=document.querySelector(".sideHead small"); if(totalBadge) totalBadge.textContent=`${COMPONENTS.length} components · Click + or drag`;
canvas.addEventListener("dragenter",e=>{e.preventDefault();canvas.classList.add("dropActive")});
canvas.addEventListener("dragover",e=>{e.preventDefault();e.dataTransfer.dropEffect="copy";canvas.classList.add("dropActive")});
canvas.addEventListener("dragleave",e=>canvas.classList.remove("dropActive"));
canvas.addEventListener("drop",e=>{
  e.preventDefault();
  canvas.classList.remove("dropActive");
  const id=e.dataTransfer.getData("circuvia")||e.dataTransfer.getData("text/plain");
  if(id){
    const r=canvas.getBoundingClientRect();
    addComponent(id,e.clientX-r.left+canvas.scrollLeft,e.clientY-r.top+canvas.scrollTop);
  }
});
function addFromLibrary(id){
  const r=canvas.getBoundingClientRect();
  const x=canvas.scrollLeft+r.width/2-80+(placed.length%4)*18;
  const y=canvas.scrollTop+r.height/2-50+(placed.length%3)*18;
  addComponent(id,x,y);
  log(`${componentById[id].name} placed on canvas`,"ok");
}
canvas.addEventListener("mousedown",e=>{if(e.target===canvas)select(null)});

function addComponent(defId,x,y){
  const def=componentById[defId];if(!def)return;
  const o={uid:nextId++,defId,x:Math.max(20,x-78),y:Math.max(20,y-50),props:{...def.props}};
  placed.push(o);draw(o);select(o.uid);document.querySelector(".dropHint").style.display="none";updateCount();log(`${def.name} added`,"ok")
}

function realisticVisual(d){
  const id=d.id;
  if(ASSET_MAP[id]) return `<div class="assetCanvas"><img src="${ASSET_MAP[id]}" alt="${d.name}"></div>`;
  if(id==="arduino-uno"||id==="arduino-nano"||id==="arduino-mega"){
    return `<div class="realBoard arduino"><div class="usb"></div><div class="usbShield"></div><div class="chip">ATmega<br><small>MCU</small></div><div class="crystal"></div><div class="reset">RST</div><div class="boardText">ARDUINO <strong>${id==="arduino-uno"?"UNO":id==="arduino-nano"?"NANO":"MEGA"}</strong></div><div class="headers top">${[1,2,3,4,5,6,7,8,9,10].map((x)=>"<i></i>").join("")}</div><div class="headers bottom">${[1,2,3,4,5,6,7,8,9,10].map((x)=>"<i></i>").join("")}</div></div>`;
  }
  if(id==="esp32-devkit"||id==="esp8266") return `<div class="realBoard esp"><div class="shield">ESP<br><b>32</b></div><div class="usb usbEsp"></div><div class="antenna">▰▰▰</div><div class="espText">${id==="esp32-devkit"?"ESP32 DEVKIT":"ESP8266 NODEMCU"}</div><div class="headers top">${Array(9).fill("<i></i>").join("")}</div><div class="headers bottom">${Array(9).fill("<i></i>").join("")}</div></div>`;
  if(id==="breadboard") return `<div class="realBread"><div class="rail red"></div><div class="rail blue"></div><div class="holes">${Array(5).fill(0).map(()=>`<div>${Array(30).fill("<i></i>").join("")}</div>`).join("")}</div><b>830 TIE-POINTS</b></div>`;
  if(id==="hcsr04") return `<div class="realModule ultrasonic"><div class="eye"></div><div class="eye"></div><div class="moduleText">HC-SR04</div><div class="modulePins"><i></i><i></i><i></i><i></i></div></div>`;
  if(id==="dht11"||id==="dht22") return `<div class="realModule dht"><div class="grill">${Array(8).fill("<i></i>").join("")}</div><div class="moduleText">${id.toUpperCase()}</div><div class="modulePins"><i></i><i></i><i></i></div></div>`;
  if(id==="led") return `<div class="realBasic ledReal"><div class="ledCap"></div><div class="leg"></div><div class="leg short"></div></div>`;
  if(id==="resistor") return `<div class="realBasic resistorReal"><div class="wire"></div><div class="body"><i></i><i></i><i></i><i></i></div><div class="wire"></div></div>`;
  if(id==="button") return `<div class="realBasic buttonReal"><div class="buttonCap"></div><div class="buttonBase"></div><div class="legs"><i></i><i></i><i></i><i></i></div></div>`;
  if(id==="potentiometer") return `<div class="realBasic potReal"><div class="potKnob"></div><div class="potBody">10K</div><div class="potLegs"><i></i><i></i><i></i></div></div>`;
  if(id==="dc-motor") return `<div class="realBasic motorReal"><div class="motorBody"><b>M</b></div><div class="motorShaft"></div><div class="motorLegs"><i></i><i></i></div></div>`;
  if(id==="servo") return `<div class="realBasic servoReal"><div class="servoBody"><b>SERVO</b></div><div class="servoHorn">⌁</div><div class="servoWire">▂▂▂</div></div>`;
  if(id==="l298n"||id==="relay-module"||id==="mpu6050") return `<div class="realModule greenBoard"><div class="moduleChip">${id==="l298n"?"L298N":id==="relay-module"?"RELAY":"MPU6050"}</div><div class="terminalRow">${Array(8).fill("<i></i>").join("")}</div><div class="boardLabel">${d.name}</div></div>`;
  if(id==="oled"||id==="lcd16") return `<div class="realDisplay"><div class="displayGlass">${id==="oled"?"CIRCUVIA":"16×2 DISPLAY"}</div><div class="displayPins">${Array(id==="oled"?4:12).fill("<i></i>").join("")}</div></div>`;
  if(id==="buzzer") return `<div class="realBasic buzzerReal"><div class="buzzerTop"><span>+</span></div><div class="buzzerBase"></div><div class="buzzerLegs"><i></i><i></i></div></div>`;
  if(id==="nmosfet"||id==="irfz44n"||id==="bc547"||id==="bc557"||id==="2n2222") return `<div class="realBasic transistorReal"><div class="to92"><b>${id.toUpperCase()}</b></div><div class="tlegs"><i></i><i></i><i></i></div></div>`;
  return `<div class="realGeneric"><div class="genericChip">${d.name}</div><div class="genericPins">${Array(Math.min(d.pins.length,10)).fill("<i></i>").join("")}</div></div>`;
}

function draw(o){
  const def=componentById[o.defId],el=document.createElement("div");
  el.className=`component ${def.kind}`;el.dataset.uid=o.uid;el.style.left=o.x+"px";el.style.top=o.y+"px";
  const pins=def.pins.map((p,i)=>`<div class="pin p${i}" title="${p}"><span>${p}</span></div>`).join("");
  el.innerHTML=`<div class="compTitle"><div class="typeIcon ${def.kind}">${symbol(def.id)}</div><div><b>${def.name}</b><small>${def.kind}</small></div></div><div class="symbolBox">${realisticVisual(def)}</div><div class="pinArea">${pins}</div>`;
  el.onmousedown=e=>{if(e.target.closest(".pin"))return;select(o.uid);startDrag(e,o.uid)};
  el.querySelectorAll(".pin").forEach((p,i)=>p.onmousedown=e=>startWire(e,o.uid,i));
  canvas.appendChild(el);layoutPins(el,def.pins.length)
}
function layoutPins(el,n){
  const all=el.querySelectorAll(".pin"),rows=Math.ceil(n/2);
  all.forEach((p,i)=>{const left=i%2===0,row=Math.floor(i/2);p.style.top=(18+(rows===1?50:(row/(rows-1))*64))+"%";p.style[left?"left":"right"]="-7px";p.style[left?"right":"left"]="auto";p.querySelector("span").style[left?"left":"right"]="15px";p.querySelector("span").style[left?"right":"left"]="auto"})
}
function startDrag(e,uid){dragState={uid,x:e.clientX,y:e.clientY};document.onmousemove=moveDrag;document.onmouseup=stopDrag}
function moveDrag(e){if(!dragState)return;const o=placed.find(x=>x.uid===dragState.uid);o.x+=e.clientX-dragState.x;o.y+=e.clientY-dragState.y;dragState.x=e.clientX;dragState.y=e.clientY;const el=document.querySelector(`[data-uid="${o.uid}"]`);el.style.left=o.x+"px";el.style.top=o.y+"px";redraw()}
function stopDrag(){dragState=null;document.onmousemove=null;document.onmouseup=null}
function startWire(e,uid,pinIndex){e.stopPropagation();wireState={uid,pinIndex};document.onmousemove=previewWire;document.onmouseup=endWire}
function pinCenter(uid,index){const el=document.querySelector(`[data-uid="${uid}"] .p${index}`);if(!el)return null;const r=canvas.getBoundingClientRect(),q=el.getBoundingClientRect();return{x:q.left-r.left+q.width/2,y:q.top-r.top+q.height/2}}
function previewWire(e){const r=canvas.getBoundingClientRect();redraw({x:e.clientX-r.left,y:e.clientY-r.top})}
function endWire(e){
  const target=e.target.closest(".pin");
  if(target){const parent=target.closest(".component"),uid=+parent.dataset.uid,idx=[...parent.querySelectorAll(".pin")].indexOf(target);if(uid!==wireState.uid){wires.push({a:wireState.uid,ap:wireState.pinIndex,b:uid,bp:idx});log("Connection created","ok")}}
  wireState=null;document.onmousemove=null;document.onmouseup=null;redraw();updateCount()
}
function redraw(preview=null){svg.innerHTML="";wires.forEach(w=>drawLine(pinCenter(w.a,w.ap),pinCenter(w.b,w.bp)));if(preview&&wireState)drawLine(pinCenter(wireState.uid,wireState.pinIndex),preview,true)}
function drawLine(a,b,temp=false){if(!a||!b)return;const p=document.createElementNS("http://www.w3.org/2000/svg","path"),m=(a.x+b.x)/2;p.setAttribute("d",`M${a.x} ${a.y} C${m} ${a.y},${m} ${b.y},${b.x} ${b.y}`);p.classList.add(temp?"tempWire":"wire");svg.appendChild(p)}
function select(uid){selected=uid;document.querySelectorAll(".component").forEach(e=>e.classList.toggle("selected",+e.dataset.uid===uid));renderInspector()}
function renderInspector(){
  if(!selected){inspector.innerHTML='<div class="emptyInspector"><div class="emptyIcon">⌁</div><b>Select a component</b><span>Its pins and properties will appear here.</span></div>';return}
  const o=placed.find(x=>x.uid===selected),d=componentById[o.defId];
  inspector.innerHTML=`<div class="selectedHeader"><div class="selectedIcon ${d.kind}">${symbol(d.id)}</div><div><b>${d.name}</b><small>${d.cat}</small></div></div>
  <div class="insSection"><div class="insTitle">PINS <span>${d.pins.length}</span></div><div class="pinList">${d.pins.map((p,i)=>`<div><i></i><b>${p}</b><small>${pinInfo(d,p)}</small></div>`).join("")}</div></div>
  <div class="insSection"><div class="insTitle">PROPERTIES</div>${Object.entries(o.props).map(([k,v])=>`<label>${k}<input data-prop="${k}" value="${v}"></label>`).join("")}</div>
  <button id="delete" class="delete">Delete component</button>`;
  inspector.querySelectorAll("[data-prop]").forEach(inp=>inp.oninput=()=>o.props[inp.dataset.prop]=inp.value);
  inspector.querySelector("#delete").onclick=deleteSelected
}
function pinInfo(d,p){if(/GND|K|-/.test(p))return"Ground";if(/VCC|VIN|3V3|5V|VBAT|VS/.test(p))return"Power";if(/PWM|~/.test(p))return"Digital / PWM";if(/AO|VRX|VRY/.test(p))return"Analog";if(/SDA/.test(p))return"I²C SDA";if(/SCL/.test(p))return"I²C SCL";if(/TX|RX/.test(p))return"UART";return d.kind==="sensor"?"Signal":"Digital I/O"}
function deleteSelected(){if(!selected)return;placed=placed.filter(o=>o.uid!==selected);wires=wires.filter(w=>w.a!==selected&&w.b!==selected);document.querySelector(`[data-uid="${selected}"]`)?.remove();selected=null;renderInspector();redraw();updateCount();log("Component deleted","warn")}
document.addEventListener("keydown",e=>{if((e.key==="Delete"||e.key==="Backspace")&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)&&selected)deleteSelected()});
document.getElementById("runBtn").onclick=()=>{running=!running;document.getElementById("status").textContent=running?"Running":"Ready";document.getElementById("status").className=running?"running":"ready";document.getElementById("runBtn").textContent=running?"■ Stop":"▶ Run";log(running?"Simulation started":"Simulation stopped",running?"ok":"warn")};
document.getElementById("compile").onclick=()=>{log("Code compiled for simulator preview","ok");log(`${placed.length} components · ${wires.length} connections`)};
document.getElementById("clearConsole").onclick=()=>consoleEl.innerHTML="<div>● Console cleared</div>";
document.getElementById("newBtn").onclick=()=>{if(confirm("Clear this circuit?")){placed=[];wires=[];selected=null;document.querySelectorAll(".component").forEach(e=>e.remove());document.querySelector(".dropHint").style.display="grid";renderInspector();redraw();updateCount();log("New circuit")}};
document.getElementById("saveBtn").onclick=()=>{localStorage.setItem("circuvia-v3",JSON.stringify({placed,wires,nextId}));log("Project saved locally","ok")};
document.getElementById("loadBtn").onclick=()=>{const s=localStorage.getItem("circuvia-v3");if(!s)return log("No saved project","warn");const d=JSON.parse(s);placed=d.placed||[];wires=d.wires||[];nextId=d.nextId||1;document.querySelectorAll(".component").forEach(e=>e.remove());placed.forEach(draw);document.querySelector(".dropHint").style.display=placed.length?"none":"grid";redraw();updateCount();log("Project loaded","ok")};
document.getElementById("zoomIn").onclick=()=>setZoom(Math.min(1.4,zoomLevel+.1));
document.getElementById("zoomOut").onclick=()=>setZoom(Math.max(.7,zoomLevel-.1));
document.getElementById("center").onclick=()=>{canvas.scrollLeft=0;canvas.scrollTop=0;setZoom(1)};
function setZoom(v){zoomLevel=v;document.getElementById("zoom").textContent=Math.round(v*100)+"%";canvas.style.setProperty("--zoom",v)}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter")document.getElementById("compile").click()});
window.onresize=redraw;

// Start with a compact, useful demo circuit.
addComponent("arduino-uno",150,170);
addComponent("resistor",400,180);
addComponent("led",620,180);
select(null);updateCount()
