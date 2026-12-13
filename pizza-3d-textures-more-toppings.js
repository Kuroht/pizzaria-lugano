// More painted topping textures: mushroom, pepper, chicken and ham (128 px, both tiers).
// Uses createCanvas, paintSpot, canvasToTexture and randomBetween from pizza-3d-textures.js.

// Mushroom slice (cut face): pale flesh, darker cap skin, gill lines fanning out under the cap.
// The extruded slice has UVs equal to its shape coordinates (-0.2 to 0.2), so repeat and offset
// squeeze that range into 0-1.
function createMushroomTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#e6d9bf";
  context.fillRect(0, 0, size, size);
  context.strokeStyle = "rgba(120, 85, 55, 0.45)"; // gills, from the stem up to the cap edge
  context.lineWidth = 1.2;
  for (let index = 0; index < 18; index++) {
    const angle = Math.PI * (index + 0.5) / 18;
    context.beginPath();
    context.moveTo(size / 2, size / 2);
    context.lineTo(size / 2 + Math.cos(angle) * size * 0.4, size / 2 - Math.sin(angle) * size * 0.4);
    context.stroke();
  }
  context.strokeStyle = "#9a7650"; // the cap's skin
  context.lineWidth = 5;
  context.beginPath();
  context.arc(size / 2, size / 2, size * 0.43, Math.PI, 0);
  context.stroke();
  const texture = canvasToTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 2.5);
  texture.offset.set(0.5, 0.5);
  return texture;
}

// Pepper: white base (the colour comes from the material), with lighter shiny patches and a few
// dark charred specks, like roasted peppers.
function createPepperTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 10; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(8, 18), [255, 255, 255], 0.6);
  }
  for (let index = 0; index < 18; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(2, 6), [70, 40, 30], 0.55);
  }
  return canvasToTexture(canvas);
}

// Chicken (top face): golden roasted colour with dark grill marks across it.
function createChickenTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#c78a3e";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 60; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(4, 12), [235, 190, 120], 0.35);
  }
  context.strokeStyle = "rgba(70, 38, 16, 0.75)";
  context.lineWidth = 7;
  context.lineCap = "round";
  [28, 64, 100].forEach((x) => {
    context.beginPath();
    context.moveTo(x, 10);
    context.lineTo(x + 24, size - 10); // slanted, like the bars of a grill
    context.stroke();
  });
  return canvasToTexture(canvas);
}

// Ham: pink with paler marbling streaks of fat.
function createHamTexture() {
  const size = 128;
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#e88f88";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 14; index++) {
    context.strokeStyle = `rgba(250, 215, 205, ${randomBetween(0.3, 0.6)})`;
    context.lineWidth = randomBetween(1, 3);
    const y = Math.random() * size;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(size * 0.3, y + randomBetween(-14, 14), size * 0.6, y + randomBetween(-14, 14), size, y + randomBetween(-10, 10));
    context.stroke();
  }
  for (let index = 0; index < 12; index++) {
    paintSpot(context, Math.random() * size, Math.random() * size, randomBetween(6, 14), [200, 110, 105], 0.3);
  }
  return canvasToTexture(canvas);
}

// Bread crumb for the cut face of the crust: warm cream with tiny air pockets and floury flecks.
// The face's UVs are its size in world units, so the texture repeats every 1/6 unit.
function createCrumbTexture() {
  const size = 128;
  const random = createRandom("crumb");
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = "#f0d5a0";
  context.fillRect(0, 0, size, size);
  for (let index = 0; index < 40; index++) {
    paintSpot(context, random() * size, random() * size, 2 + random() * 5, [196, 150, 92], 0.55); // air pockets
  }
  for (let index = 0; index < 40; index++) {
    paintSpot(context, random() * size, random() * size, 1 + random() * 3, [255, 245, 225], 0.6); // flecks
  }
  const texture = canvasToTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}
