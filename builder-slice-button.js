// The "see inside" button: lifts the slice so the layers of the cut face show (site D and E).
// It is only shown once the 3D pizza is working (the 2D drawing has no slice).

// Wires the button to the 3D pizza. Called by builder-3d.js when the upgrade is finished.
function setupSliceButton(pizza) {
  const button = document.getElementById("slice-toggle");
  if (!button) return; // the root page has no button
  button.hidden = false;
  button.addEventListener("click", () => {
    const isLifted = button.getAttribute("aria-pressed") !== "true";
    pizza.setSliceLifted(isLifted);
    button.setAttribute("aria-pressed", String(isLifted));
    // The text says what the next press will do.
    button.textContent = isLifted ? builderText("putSliceBack", "Fechar a fatia") : builderText("seeInside", "Ver por dentro");
  });
}
