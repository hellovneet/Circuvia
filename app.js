const components = [
  ["Boards","Arduino UNO","Microcontroller"],["Boards","Arduino Nano","Microcontroller"],["Boards","Arduino Mega","Microcontroller"],["Boards","ESP32","Wi-Fi MCU"],["Boards","ESP8266","Wi-Fi MCU"],["Boards","Raspberry Pi Pico","MCU"],
  ["Basic","Resistor","Passive"],["Basic","Potentiometer","Passive"],["Basic","Capacitor","Passive"],["Basic","Diode","Protection"],["Basic","LED","Output"],["Basic","RGB LED","Output"],["Basic","Push Button","Input"],["Basic","Switch","Input"],["Basic","Buzzer","Output"],
  ["Transistors","BC547 NPN","Transistor"],["Transistors","BC557 PNP","Transistor"],["Transistors","2N2222 NPN","Transistor"],["Transistors","N-MOSFET","MOSFET"],["Transistors","IRFZ44N","Power MOSFET"],
  ["Motors","DC Motor","Actuator"],["Motors","Servo","Actuator"],["Motors","Stepper Motor","Actuator"],["Motors","L298N","Motor Driver"],["Motors","L293D","Motor Driver"],["Motors","TB6612FNG","Motor Driver"],["Motors","ULN2003","Driver"],["Motors","Flyback Diode","Protection"],
  ["Sensors","DHT11","Temperature/Humidity"],["Sensors","DHT22","Temperature/Humidity"],["Sensors","HC-SR04","Ultrasonic"],["Sensors","PIR","Motion"],["Sensors","LDR","Light"],["Sensors","IR Obstacle","IR"],["Sensors","Flame Sensor","Safety"],["Sensors","MQ-2 Gas","Gas"],["Sensors","MQ-135","Air Quality"],["Sensors","Soil Moisture","Environment"],["Sensors","Rain Sensor","Environment"],["Sensors","MPU6050","IMU"],["Sensors","BMP280","Pressure"],["Sensors","DS18B20","Temperature"],["Sensors","RFID RC522","RFID"],["Sensors","Joystick","Input"],["Sensors","Keypad 4x4","Input"],
  ["Displays","16x2 LCD","Display"],["Displays","I2C LCD","Display"],["Displays","OLED 0.96","Display"],["Displays","7 Segment","Display"],["Displays","MAX7219","Display"],
  ["Communication","Bluetooth HC-05","Wireless"],["Communication","GSM SIM800L","Cellular"],["Communication","GPS NEO-6M","GPS"],["Communication","UART","Bus"],["Communication","I2C","Bus"],["Communication","SPI","Bus"],
  ["Power","Battery","Power"],["Power","5V Supply","Power"],["Power","9V Supply","Power"],["Power","12V Supply","Power"],["Power","Buck Converter","Power"],["Power","Boost Converter","Power"],["Power","7805 Regulator","Regulator"],["Power","GND Rail","Rail"],["Power","VCC Rail","Rail"]
];

const library=document.getElementById("library"), canvas=document.getElementById("canvas"), svg=document.getElementById("wires");
const inspector=document.getElementById("inspector"), consoleEl=document.getElementById("console"), hint=document.getElementById("hint"), statusEl=document.getElementById("simStatus");
let placed=[], wires=[], selected=null, dragging=null, drawing=null, id=0, running=false;

function renderLibrary(filter=""){
  library.innerHTML="";
  let last="";
  components.filter(c=>c[1].toLowerCase().includes(filter.toLowerCase())||c[0].toLowerCase().includes(filter.toLowerCase())).forEach(c=>{
    if(c[0]!==last){let h=document.createElement("div");h.className="group-title";h.textContent=c[0];library.appendChild(h);last=c[0]}
    let el=document.createElement("div");el.className="item";el.innerHTML=`<span>${c[1]}</span><span class="badge">${c[2]}</span>`;
    el.draggable=true; el.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",c[1])); library.appendChild(el);
  });
}
renderLibrary();
document.getElementById("search").oninput=e=>renderLibrary(e.target.value);

canvas.addEventListener("dragover",e=>e.preventDefault());
canvas.addEventListener("drop",e=>{e.preventDefault();let name=e.dataTransfer.getData("text/plain");if(name)addComponent(name,e.offsetX,e.offsetY)});
canvas.addEventListener("mousedown",e=>{if(e.target===canvas){select(null)}});

function addComponent(name,x=120,y=100){
  const type=components.find(c=>c[1]===name)?.[2]||"Component";
  const obj={id:++id,name,type,x:x-55,y:y-25,value: defaultValue(name)};
  placed.push(obj); drawComponent(obj); select(obj.id); hint.style.display="none"; log(`Added ${name}`,"ok");
}
function defaultValue(n){if(n==="Resistor")return"220Ω";if(n.includes("Supply"))return n.split(" ")[0];if(n==="Battery")return"9V";return""}
function drawComponent(o){
  let el=document.createElement("div");el.className="component";el.dataset.id=o.id;el.style.left=o.x+"px";el.style.top=o.y+"px";
  el.innerHTML=`<div class="comp-name">${o.name}</div><div class="comp-type">${o.type}</div>`;
  el.innerHTML+=`<span class="pin left"></span><span class="pin right"></span>`;
  el.querySelector(".left").onmousedown=e=>startWire(e,o.id,"left");
  el.querySelector(".right").onmousedown=e=>startWire(e,o.id,"right");
  el.onmousedown=e=>{if(e.target.classList.contains("pin"))return;select(o.id);startDrag(e,o.id)};
  canvas.appendChild(el);
}
function startDrag(e,cid){
  dragging={cid,ox:e.clientX,oy:e.clientY}; document.onmousemove=moveDrag; document.onmouseup=stopDrag;
}
function moveDrag(e){
  if(!dragging)return;let o=placed.find(x=>x.id===dragging.cid);if(!o)return;
  o.x+=e.clientX-dragging.ox;o.y+=e.clientY-dragging.oy;dragging.ox=e.clientX;dragging.oy=e.clientY;
  let el=document.querySelector(`[data-id="${o.id}"]`);el.style.left=o.x+"px";el.style.top=o.y+"px";redrawWires();
}
function stopDrag(){dragging=null;document.onmousemove=null;document.onmouseup=null}
function startWire(e,cid,side){
  e.stopPropagation();drawing={cid,side};document.onmousemove=previewWire;document.onmouseup=endWire;
}
function previewWire(e){redrawWires(e)}
function endWire(e){
  if(!drawing)return;let target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".pin");
  if(target){let tcid=+target.parentElement.dataset.id;let side=target===target.parentElement.querySelector(".pin.left")?"left":"right";if(tcid!==drawing.cid)wires.push({a:drawing.cid,as:drawing.side,b:tcid,bs:side})}
  drawing=null;document.onmousemove=null;document.onmouseup=null;redrawWires();log("Wire created","ok");
}
function pinPoint(o,side){
  const el=document.querySelector(`[data-id="${o.id}"]`);if(!el)return{x:0,y:0};
  return {x:o.x+(side==="right"?el.offsetWidth:0),y:o.y+el.offsetHeight/2};
}
function redrawWires(preview=null){
  svg.innerHTML="";
  wires.forEach(w=>line(pinPoint(placed.find(o=>o.id===w.a),w.as),pinPoint(placed.find(o=>o.id===w.b),w.bs)));
  if(preview&&drawing){let o=placed.find(o=>o.id===drawing.cid);let p=pinPoint(o,drawing.side);let r=canvas.getBoundingClientRect();line(p,{x:preview.clientX-r.left,y:preview.clientY-r.top})}
}
function line(a,b){if(!a||!b)return;let p=document.createElementNS("http://www.w3.org/2000/svg","path");let mx=(a.x+b.x)/2;p.setAttribute("d",`M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`);p.classList.add("wire");svg.appendChild(p)}
function select(cid){
  selected=cid;document.querySelectorAll(".component").forEach(e=>e.classList.toggle("selected",+e.dataset.id===cid));renderInspector();
}
function renderInspector(){
  if(!selected){inspector.innerHTML='<div class="empty">Select a component to inspect it.</div>';return}
  let o=placed.find(x=>x.id===selected);if(!o)return;
  inspector.innerHTML=`<div class="prop"><label>NAME</label><input value="${o.name}" disabled></div><div class="prop"><label>TYPE</label><input value="${o.type}" disabled></div><div class="prop"><label>VALUE</label><input id="val" value="${o.value||""}" placeholder="Component value"></div><button class="top-actions button" id="delete" style="margin-top:8px;width:100%">Delete Component</button>`;
  document.getElementById("val").oninput=e=>o.value=e.target.value;
  document.getElementById("delete").onclick=()=>deleteSelected();
}
function deleteSelected(){
  if(!selected)return;placed=placed.filter(o=>o.id!==selected);wires=wires.filter(w=>w.a!==selected&&w.b!==selected);document.querySelector(`[data-id="${selected}"]`)?.remove();selected=null;renderInspector();redrawWires();log("Component deleted","warn")
}
document.addEventListener("keydown",e=>{if((e.key==="Delete"||e.key==="Backspace")&&selected&&document.activeElement.tagName!=="INPUT"&&document.activeElement.tagName!=="TEXTAREA")deleteSelected()});
function log(msg,cls=""){let t=document.createElement("div");t.className=cls;t.textContent="> "+msg;consoleEl.appendChild(t);consoleEl.scrollTop=consoleEl.scrollHeight}
document.getElementById("runBtn").onclick=()=>{
  running=!running;statusEl.className=running?"running":"stopped";statusEl.textContent=running?"● RUNNING":"● STOPPED";
  document.getElementById("runBtn").textContent=running?"■ Stop":"▶ Run";log(running?"Simulation started.":"Simulation stopped.",running?"ok":"warn")
}
document.getElementById("compileBtn").onclick=()=>{log("Code parsed for simulator preview.","ok");log("Next engine phase: GPIO + sensor behavior + PWM.");}
document.getElementById("newBtn").onclick=()=>{if(confirm("Clear this circuit?")){placed=[];wires=[];selected=null;document.querySelectorAll(".component").forEach(e=>e.remove());redrawWires();hint.style.display="block";renderInspector();log("New circuit created.")}}
document.getElementById("saveBtn").onclick=()=>{localStorage.setItem("circuviaProject",JSON.stringify({placed,wires}));log("Project saved locally.","ok")}
document.getElementById("loadBtn").onclick=()=>{let s=localStorage.getItem("circuviaProject");if(!s){log("No saved project found.","warn");return}let d=JSON.parse(s);placed=[];wires=d.wires||[];document.querySelectorAll(".component").forEach(e=>e.remove());d.placed.forEach(o=>{placed.push(o);drawComponent(o);id=Math.max(id,o.id)});hint.style.display=placed.length?"none":"block";redrawWires();log("Project loaded.","ok")}
window.addEventListener("resize",redrawWires);

// Starter circuit for immediate demo
addComponent("Arduino UNO",180,150);
addComponent("LED",420,120);
addComponent("Resistor",420,220);
select(null);
