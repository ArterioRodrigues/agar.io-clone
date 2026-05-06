import {loadWindow} from "./window.ts";

const ctx = loadWindow();
ctx.fillStyle = 'blue';
    ctx.fillRect(10, 10, 150, 100);
const dt = 1000 / 60.0;
let currentTime = Date.now();

setInterval(() => {
  const newTime = Date.now();
  let frameTime = newTime - currentTime;
  currentTime = newTime;

  while (frameTime > 0.0) {
    const deltaTime = Math.min(frameTime, dt);
    frameTime -= deltaTime;

    //calculate events;
  }

  //render()
}, dt)
