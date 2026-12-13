// Turning the 3D pizza (used by pizza-3d.js): it spins slowly by itself. With allowDrag,
// mouse or finger can spin it too, and it keeps some speed after letting go
// (like a real spinning plate).
function setupSpin(canvas, allowDrag, reduceMotion) {
  const autoSpeed = reduceMotion ? 0 : 0.25; // radians per second
  let dragStep = 0;
  let momentum = 0;
  let isAutoSpinning = true; // turned off while the slice is lifted
  let isDragging = false;
  let lastPointerX = 0;

  if (allowDrag) {
    canvas.addEventListener("pointerdown", (event) => {
      isDragging = true;
      lastPointerX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      const step = (event.clientX - lastPointerX) * 0.012;
      lastPointerX = event.clientX;
      dragStep += step;
      momentum = step;
    });
    const stopDragging = () => { isDragging = false; };
    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
  }

  // How much to turn this frame.
  function getRotationStep(deltaSeconds) {
    if (isDragging) {
      const step = dragStep;
      dragStep = 0;
      return step;
    }
    momentum *= 0.94; // slowly lose the speed from the last drag
    return (isAutoSpinning ? autoSpeed * deltaSeconds : 0) + momentum;
  }

  function setAutoSpin(isOn) {
    isAutoSpinning = isOn;
  }

  return { getRotationStep, setAutoSpin };
}
