/*
 Circuvia Component Definition Engine
 Developer: Vineet Sharma
 Each component defines its visual type, pins, properties and simulation metadata.
*/
const COMPONENTS = [
  // BOARDS
  {id:"arduino-uno",name:"Arduino UNO",cat:"Boards",kind:"board",pins:["D0/RX","D1/TX","D2","D3~PWM","D4","D5~PWM","D6~PWM","D7","D8","D9~PWM","D10~PWM","D11~PWM","D12","D13/LED","A0","A1","A2","A3","A4/SDA","A5/SCL","5V","3V3","GND","VIN"],props:{logic:"5V",mcu:"ATmega328P"}},
  {id:"arduino-nano",name:"Arduino Nano",cat:"Boards",kind:"board",pins:["D0/RX","D1/TX","D2","D3~PWM","D4","D5~PWM","D6~PWM","D7","D8","D9~PWM","D10~PWM","D11~PWM","D12","D13","A0","A1","A2","A3","A4/SDA","A5/SCL","5V","VIN","GND"],props:{logic:"5V"}},
  {id:"arduino-mega",name:"Arduino Mega",cat:"Boards",kind:"board",pins:["D0/RX0","D1/TX0","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","D12","D13","D14/RX3","D15/TX3","D16/RX2","D17/TX2","D18/TX1","D19/RX1","D20/SDA","D21/SCL","A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","A12","A13","A14","A15","5V","VIN","GND"],props:{logic:"5V"}},
  {id:"esp32-devkit",name:"ESP32 DevKit",cat:"Boards",kind:"board",pins:["3V3","EN","GPIO36","GPIO39","GPIO34","GPIO35","GPIO32","GPIO33","GPIO25","GPIO26","GPIO27","GPIO14","GPIO12","GND","GPIO13","GPIO9","GPIO10","GPIO11","GPIO6","GPIO7","GPIO8","GPIO15","GPIO2","GPIO4","GPIO16","GPIO17","GPIO5","GPIO18","GPIO19","GPIO21","GPIO3/RX0","GPIO1/TX0","GPIO22","GPIO23","GND","VIN"],props:{logic:"3.3V",mcu:"ESP32"}},
  {id:"esp8266",name:"ESP8266 NodeMCU",cat:"Boards",kind:"board",pins:["A0","D0","D1","D2","D3","D4","D5","D6","D7","D8","3V3","GND","VIN"],props:{logic:"3.3V"}},

  // BASIC
  {id:"resistor",name:"Resistor",cat:"Basic",kind:"passive",pins:["A","B"],props:{value:"220Ω"}},
  {id:"potentiometer",name:"Potentiometer",cat:"Basic",kind:"passive",pins:["VCC","WIPER","GND"],props:{value:"10kΩ"}},
  {id:"capacitor",name:"Capacitor",cat:"Basic",kind:"passive",pins:["+","-"],props:{value:"100µF"}},
  {id:"diode",name:"Diode",cat:"Basic",kind:"passive",pins:["A","K"],props:{part:"1N4007"}},
  {id:"led",name:"LED",cat:"Basic",kind:"output",pins:["A","K"],props:{color:"Red"}},
  {id:"rgb-led",name:"RGB LED",cat:"Basic",kind:"output",pins:["R","G","B","COM"],props:{common:"Cathode"}},
  {id:"button",name:"Push Button",cat:"Basic",kind:"input",pins:["1","2"],props:{mode:"Momentary"}},
  {id:"switch",name:"Switch",cat:"Basic",kind:"input",pins:["COM","NO"],props:{state:"OFF"}},
  {id:"buzzer",name:"Buzzer",cat:"Basic",kind:"output",pins:["+","-"],props:{type:"Active"}},

  // TRANSISTORS
  {id:"bc547",name:"BC547 NPN",cat:"Transistors",kind:"transistor",pins:["B","C","E"],props:{package:"TO-92"}},
  {id:"bc557",name:"BC557 PNP",cat:"Transistors",kind:"transistor",pins:["B","C","E"],props:{package:"TO-92"}},
  {id:"2n2222",name:"2N2222 NPN",cat:"Transistors",kind:"transistor",pins:["B","C","E"],props:{package:"TO-92"}},
  {id:"nmosfet",name:"N-MOSFET",cat:"Transistors",kind:"transistor",pins:["G","D","S"],props:{logicLevel:"Yes"}},
  {id:"irfz44n",name:"IRFZ44N",cat:"Transistors",kind:"transistor",pins:["G","D","S"],props:{type:"Power MOSFET"}},

  // MOTORS / DRIVERS
  {id:"dc-motor",name:"DC Motor",cat:"Motors & Drivers",kind:"motor",pins:["+","-"],props:{voltage:"6V"}},
  {id:"servo",name:"Servo Motor",cat:"Motors & Drivers",kind:"motor",pins:["VCC","SIG","GND"],props:{angle:"0°"}},
  {id:"stepper",name:"Stepper Motor",cat:"Motors & Drivers",kind:"motor",pins:["A+","A-","B+","B-"],props:{type:"4-wire"}},
  {id:"l298n",name:"L298N",cat:"Motors & Drivers",kind:"driver",pins:["ENA","IN1","IN2","OUT1","OUT2","IN3","IN4","OUT3","OUT4","ENB","VS","GND","5V"],props:{channels:"2"}},
  {id:"l293d",name:"L293D",cat:"Motors & Drivers",kind:"driver",pins:["1EN","1A","1Y","2Y","2A","2EN","VCC2","GND","VCC1"],props:{channels:"2"}},
  {id:"tb6612",name:"TB6612FNG",cat:"Motors & Drivers",kind:"driver",pins:["VM","VCC","GND","AIN1","AIN2","PWMA","A01","A02","BIN1","BIN2","PWMB","B01","B02","STBY"],props:{channels:"2"}},
  {id:"uln2003",name:"ULN2003",cat:"Motors & Drivers",kind:"driver",pins:["IN1","IN2","IN3","IN4","IN5","IN6","IN7","OUT1","OUT2","OUT3","OUT4","OUT5","OUT6","OUT7","COM","GND"],props:{}},
  {id:"flyback",name:"Flyback Diode",cat:"Motors & Drivers",kind:"protection",pins:["A","K"],props:{part:"1N4007"}},

  // SENSORS
  {id:"dht11",name:"DHT11",cat:"Sensors",kind:"sensor",pins:["VCC","DATA","GND"],props:{temp:"25°C",humidity:"50%"}},
  {id:"dht22",name:"DHT22",cat:"Sensors",kind:"sensor",pins:["VCC","DATA","GND"],props:{temp:"25°C",humidity:"50%"}},
  {id:"hcsr04",name:"HC-SR04",cat:"Sensors",kind:"sensor",pins:["VCC","TRIG","ECHO","GND"],props:{distance:"100 cm"}},
  {id:"pir",name:"PIR Sensor",cat:"Sensors",kind:"sensor",pins:["VCC","OUT","GND"],props:{motion:"None"}},
  {id:"ldr",name:"LDR Module",cat:"Sensors",kind:"sensor",pins:["VCC","AO","DO","GND"],props:{light:"50%"}},
  {id:"ir",name:"IR Obstacle Sensor",cat:"Sensors",kind:"sensor",pins:["VCC","OUT","GND"],props:{detect:"No"}},
  {id:"flame",name:"Flame Sensor",cat:"Sensors",kind:"sensor",pins:["VCC","AO","DO","GND"],props:{level:"0%"}},
  {id:"mq2",name:"MQ-2 Gas Sensor",cat:"Sensors",kind:"sensor",pins:["VCC","GND","AO","DO"],props:{gas:"Normal"}},
  {id:"mq135",name:"MQ-135",cat:"Sensors",kind:"sensor",pins:["VCC","GND","AO","DO"],props:{air:"Good"}},
  {id:"soil",name:"Soil Moisture",cat:"Sensors",kind:"sensor",pins:["VCC","AO","DO","GND"],props:{moisture:"50%"}},
  {id:"rain",name:"Rain Sensor",cat:"Sensors",kind:"sensor",pins:["VCC","AO","DO","GND"],props:{rain:"0%"}},
  {id:"mpu6050",name:"MPU6050",cat:"Sensors",kind:"sensor",pins:["VCC","GND","SCL","SDA","INT"],props:{i2c:"0x68"}},
  {id:"bmp280",name:"BMP280",cat:"Sensors",kind:"sensor",pins:["VIN","GND","SCL","SDA"],props:{pressure:"1013 hPa"}},
  {id:"ds18b20",name:"DS18B20",cat:"Sensors",kind:"sensor",pins:["VCC","DATA","GND"],props:{temp:"25°C"}},
  {id:"rc522",name:"RFID RC522",cat:"Sensors",kind:"module",pins:["3.3V","RST","GND","MISO","MOSI","SCK","SS","IRQ"],props:{uid:"--"}},
  {id:"joystick",name:"Joystick",cat:"Sensors",kind:"input",pins:["VCC","GND","VRX","VRY","SW"],props:{x:"0",y:"0"}},
  {id:"keypad",name:"Keypad 4x4",cat:"Sensors",kind:"input",pins:["R1","R2","R3","R4","C1","C2","C3","C4"],props:{}},

  // DISPLAYS
  {id:"lcd16",name:"16x2 LCD",cat:"Displays",kind:"display",pins:["VSS","VDD","V0","RS","RW","E","D0","D1","D2","D3","D4","D5","D6","D7","A","K"],props:{text:"Hello"}},
  {id:"i2clcd",name:"I2C LCD",cat:"Displays",kind:"display",pins:["GND","VCC","SDA","SCL"],props:{address:"0x27",text:"Hello"}},
  {id:"oled",name:"OLED 0.96",cat:"Displays",kind:"display",pins:["GND","VCC","SCL","SDA"],props:{address:"0x3C"}},
  {id:"sevenseg",name:"7 Segment",cat:"Displays",kind:"display",pins:["A","B","C","D","E","F","G","DP","COM"],props:{common:"Cathode"}},
  {id:"max7219",name:"MAX7219",cat:"Displays",kind:"display",pins:["VCC","GND","DIN","CS","CLK","DOUT"],props:{}},

  // COMMUNICATION
  {id:"hc05",name:"Bluetooth HC-05",cat:"Communication",kind:"module",pins:["VCC","GND","TXD","RXD","STATE","EN"],props:{}},
  {id:"sim800l",name:"GSM SIM800L",cat:"Communication",kind:"module",pins:["VBAT","GND","TXD","RXD","RST","DTR"],props:{}},
  {id:"neo6m",name:"GPS NEO-6M",cat:"Communication",kind:"module",pins:["VCC","GND","TX","RX","PPS"],props:{}},

  // POWER
  {id:"battery",name:"Battery",cat:"Power",kind:"power",pins:["+","-"],props:{voltage:"9V"}},
  {id:"supply5",name:"5V Supply",cat:"Power",kind:"power",pins:["VCC","GND"],props:{voltage:"5V"}},
  {id:"supply9",name:"9V Supply",cat:"Power",kind:"power",pins:["VCC","GND"],props:{voltage:"9V"}},
  {id:"supply12",name:"12V Supply",cat:"Power",kind:"power",pins:["VCC","GND"],props:{voltage:"12V"}},
  {id:"buck",name:"Buck Converter",cat:"Power",kind:"power",pins:["VIN+","VIN-","VOUT+","VOUT-"],props:{output:"5V"}},
  {id:"boost",name:"Boost Converter",cat:"Power",kind:"power",pins:["VIN+","VIN-","VOUT+","VOUT-"],props:{output:"12V"}},
  {id:"reg7805",name:"7805 Regulator",cat:"Power",kind:"regulator",pins:["IN","GND","OUT"],props:{output:"5V"}}
];

const componentById = Object.fromEntries(COMPONENTS.map(c=>[c.id,c]));
