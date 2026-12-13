// Photo gallery: a grid of photos (from site-data.js). Clicking one opens it big.

const galleryGrid = document.getElementById("gallery-grid");
const galleryDialog = document.getElementById("gallery-dialog");
const galleryImage = document.getElementById("gallery-dialog-image");
const galleryCaption = document.getElementById("gallery-dialog-caption");

// Shows one photo in the big view.
function openPhoto(photo) {
  galleryImage.src = photo.src;
  galleryImage.alt = photo.caption;
  galleryCaption.textContent = photo.caption;
  galleryDialog.showModal();
}

if (galleryPhotos.length === 0) {
  // No photos yet: hide the whole section instead of showing an empty grid.
  document.getElementById("galeria").hidden = true;
} else {
  galleryPhotos.forEach((photo) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-item";
    button.setAttribute("aria-label", "Ver maior: " + photo.caption);
    button.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy" class="photo-boost">`;
    button.addEventListener("click", () => openPhoto(photo));
    galleryGrid.appendChild(button);
  });
}

// Close with the × button, or by clicking outside the photo.
document.getElementById("gallery-dialog-close").addEventListener("click", () => galleryDialog.close());
galleryDialog.addEventListener("click", (event) => {
  if (event.target === galleryDialog) galleryDialog.close();
});
