// The cheese strings that stretch between the lifted slice and the rest of the pizza
// (used by pizza-3d-slice.js).

// Where the cheese strings start: points along both cut edges, on top of the cheese.
function createStringAnchors() {
  const anchorList = [];
  [0, -SLICE_ANGLE].forEach((angle) => {
    [0.7, 1.2, 1.65].forEach((distance) => {
      anchorList.push(new THREE.Vector3(Math.cos(angle) * distance, 0.1, Math.sin(angle) * distance));
    });
  });
  return anchorList;
}

// pizzaGroup: the whole pizza (strings go in here). pose: { offset, tilt, stretch } = how the slice is
// lifted, turned and made taller right now. isThick: thicker strings (builder), which read better at a small size.
// Returns { update }: call it every frame to stretch the strings.
function createCheeseStrings(pizzaGroup, pose, isThick) {
  const baseThickness = isThick ? 0.06 : 0.035;
  // One thin cylinder per cheese string. Its shape is 1 unit tall, then stretched every frame.
  const stringGeometry = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const stringMaterial = getMaterial("#f2c260", { roughness: 0.4 });
  const anchorList = createStringAnchors();
  const stringList = anchorList.map(() => {
    const string = makeMesh(stringGeometry, stringMaterial, false);
    pizzaGroup.add(string);
    return string;
  });

  const UP = new THREE.Vector3(0, 1, 0);
  const end = new THREE.Vector3();
  const direction = new THREE.Vector3();

  // Stretches each string from its point on the pizza to the same point on the lifted slice.
  function updateStrings() {
    stringList.forEach((string, index) => {
      const start = anchorList[index];
      end.copy(start);
      end.y *= pose.stretch.y;
      end.applyQuaternion(pose.tilt).add(pose.offset); // the same point, on the lifted slice
      const length = start.distanceTo(end);
      string.visible = length > 0.05;
      if (!string.visible) return;

      string.position.copy(start).add(end).multiplyScalar(0.5); // halfway between
      direction.copy(end).sub(start).normalize();
      string.quaternion.setFromUnitVectors(UP, direction); // point it from start to end
      const thickness = baseThickness / (1 + length * 1.5); // thinner as it stretches
      string.scale.set(thickness, length, thickness);
    });
  }

  return { update: updateStrings };
}
