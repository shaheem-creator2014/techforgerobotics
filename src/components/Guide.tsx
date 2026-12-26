import { index, blink } from "@/lib/guides";
const examples: [string, string, string][] = [
  [
    "Browser + microphone (optional)",
    "Microphone → browser → command handler",
    `const commands = {projects: '#projects', services: '#services'};
function navigate(command) {
 if (Object.hasOwn(commands,command)) location.hash=commands[command];
}
navigate('projects');`,
  ],
  [
    "ESP32, breadboard, red, amber and green LEDs, three 330 Ω resistors",
    "GPIO25 → 330Ω → Red → GND\nGPIO26 → 330Ω → Amber → GND\nGPIO27 → 330Ω → Green → GND",
    blink,
  ],
  [
    "Uno, four LEDs and four 330 Ω resistors",
    "D2…5 → 330Ω each → LED → GND",
    `void setup(){for(int i=2;i<=5;i++)pinMode(i,OUTPUT);}
void loop(){
 int pins[]={2,3,4,5,4,3};
 for(int p:pins){
 digitalWrite(p,HIGH); delay(120);
 digitalWrite(p,LOW);
 }
}`,
  ],
  [
    "Uno, common cathode RGB LED, three 330 Ω resistors",
    "D9/10/11 → 330Ω each → R/G/B\nCommon cathode → GND",
    `void setup(){
 analogWrite(9,30);analogWrite(10,170);analogWrite(11,230);
}
void loop(){}`,
  ],
  [
    "ESP32, 3.3 V SSD1306 I²C OLED, Adafruit SSD1306 and GFX libraries",
    "3V3 → VCC   GND → GND\n21 → SDA    22 → SCL",
    `#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 screen(128,64,&Wire,-1);
void setup(){
 Wire.begin(21,22);
 if(!screen.begin(SSD1306_SWITCHCAPVCC,0x3C))return;
 screen.clearDisplay();
 screen.setTextColor(SSD1306_WHITE);
 screen.print("Tech Forge");
 screen.display();
}
void loop(){}`,
  ],
];
export function Guide({ title }: { title: string }) {
  const i = index(title);
  if (!examples[i]) return null;
  const [parts, map, code] = examples[i];
  return (
    <details>
      <summary>Learning example · wiring and source</summary>
      <p>{parts}</p>
      <pre className="screen">{map}</pre>
      {i ? (
        <ol>
          <li>1. Disconnect power and wire as shown.</li>
          <li>2. Install listed libraries and select the matching board in Arduino IDE.</li>
          <li>
            3. Connect USB, choose the port and upload. Check{" "}
            {
              [
                "",
                "the red → green → amber cycle",
                "the scanning pattern",
                "the cyan blend",
                "the greeting",
              ][i]
            }
            .
          </li>
        </ol>
      ) : (
        <p>
          1. Create a page with projects and services section IDs. 2. Load this script after those
          sections. 3. Change the command to services and reload.
        </p>
      )}
      <pre className="my-3 overflow-auto">{code}</pre>
      <a
        className="btn btn-primary"
        download={"example." + (i ? "ino" : "js")}
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}
      >
        Download example
      </a>
    </details>
  );
}
