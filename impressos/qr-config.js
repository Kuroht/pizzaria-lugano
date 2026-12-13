// Where the QR codes on the printed menu and cards lead to.
// TODO: once the site is online, change this to the menu page, e.g.
//   const QR_LINK = "https://pizzarialugano.pt/menu.html";
// then print again. For now it opens the Lugano Facebook page, which already works.
const QR_LINK = "https://www.facebook.com/pizzarialugano08";

// Draws a QR code for QR_LINK inside every element with the class "qr".
// Uses the "qrcode-generator" library (loaded from cdnjs in the HTML).
function drawQrCodes() {
  document.querySelectorAll(".qr").forEach((element) => {
    if (typeof qrcode === "undefined") {
      element.textContent = "QR indisponível (sem internet)";
      return;
    }
    const code = qrcode(0, "M"); // 0 = choose the size automatically, "M" = medium error correction
    code.addData(QR_LINK);
    code.make();
    element.innerHTML = code.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  });

  // Also show the address as text under the codes, for people without a camera app.
  document.querySelectorAll(".qr-link").forEach((element) => {
    element.textContent = QR_LINK.replace("https://", "").replace("www.", "");
  });
}
