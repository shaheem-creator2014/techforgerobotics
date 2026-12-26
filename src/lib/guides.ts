import { projects } from "@/config/site";
export const index = (title: string) => projects.findIndex((p) => p.title === title);
export const level = (title: string) =>
  ["Advanced", "Beginner", "Beginner", "Intermediate", "Intermediate"][index(title)];
export const blink = `int pins[]={25,26,27};
void setup(){
 for(int p:pins) pinMode(p,OUTPUT);
}
void loop(){
 int sequence[]={0,2,1};
 for(int i:sequence){
 digitalWrite(pins[i],HIGH);
 delay(i==1?1000:3000);
 digitalWrite(pins[i],LOW);
 }
}`;
