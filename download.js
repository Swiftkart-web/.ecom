
document.addEventListener("DOMContentLoaded", () => {
  // Automatically display the current year
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // GitHub ZIP download button
  const downloadButton = document.getElementById("downloadZip");

  if (downloadButton) {
    downloadButton.addEventListener("click", () => {
      // GitHub automatically starts the ZIP download.
      // The download URL is configured in downloads.html.
    });
  }
});
