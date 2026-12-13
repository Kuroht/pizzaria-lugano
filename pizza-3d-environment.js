// A painted "room" the pizza reflects, so cheese and sauce get believable shiny highlights.
// Full tier only. Painted on a canvas (no image files: WebGL refuses file:// images).

// The room as a flat panorama (width = all the way round, height = floor to ceiling).
function paintRoomPanorama() {
  const { canvas, context } = createCanvas(512, 256);
  const wall = context.createLinearGradient(0, 0, 0, 256);
  [[0, "#f3e6cf"], [0.3, "#d9bf98"], [0.5, "#8a5a38"], [0.7, "#5a3822"], [1, "#1c120c"]] // ceiling, walls, floor
    .forEach(([position, color]) => wall.addColorStop(position, color));
  context.fillStyle = wall;
  context.fillRect(0, 0, 512, 256);
  // One bright, soft lamp or window, and one orange patch for the oven.
  paintSpot(context, 140, 62, 46, [255, 250, 236], 1);
  paintSpot(context, 140, 62, 90, [255, 240, 210], 0.5); // a soft glow round the bright core
  paintSpot(context, 380, 120, 55, [255, 130, 50], 0.9);
  return canvas;
}

// Lets the scene's shiny materials reflect the room. Not scene.background: the canvas stays transparent.
function addRoomReflections(renderer, scene) {
  const panorama = canvasToTexture(paintRoomPanorama()); // sRGB is right for a colour image
  panorama.mapping = THREE.EquirectangularReflectionMapping;
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromEquirectangular(panorama);
  scene.environment = environment.texture;
  // The blurred copy is all we need now, so free the painted panorama and the generator.
  panorama.dispose();
  generator.dispose();
}
