
const video = document.querySelector(".overview-film");
const button = document.getElementById("overview-play");
const status = document.getElementById("overview-status");
function refresh() { button.textContent = video.paused || video.ended ? "Play with sound" : "Pause video"; }
async function play() {
  video.muted = false;
  try { await video.play(); status.textContent = ""; }
  catch (error) { status.textContent = error.name === "NotAllowedError" ? "Tap Play with sound to hear Byte." : "This video could not start. Try the video controls or open the transcript below."; }
  refresh();
}
button.addEventListener("click", () => video.paused || video.ended ? play() : video.pause());
video.addEventListener("play", refresh);
video.addEventListener("pause", refresh);
video.addEventListener("ended", refresh);
addEventListener("pagehide", () => video.pause());
play();
