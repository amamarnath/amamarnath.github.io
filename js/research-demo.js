
export function initResearchDemo() {
  const root = document.getElementById("research-demo");
  if (!root) return;
  const play = root.querySelector("#demo-play");
  const steps = [...root.querySelectorAll("[data-demo-step]")];
  const frames = [...root.querySelectorAll("[data-demo-frame]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, timer = null;
  function show(i) {
    current = i;
    frames.forEach((frame, n) => { frame.hidden = n !== i; });
    steps.forEach((step, n) => {
      if (n === i) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  }
  function stop(label = "Play walkthrough") {
    if (timer !== null) clearInterval(timer);
    timer = null;
    play.textContent = label;
  }
  function setMode() {
    stop(reduced.matches ? "Next step" : "Play walkthrough");
  }
  steps.forEach((step, i) => step.addEventListener("click", () => {
    stop(reduced.matches ? "Next step" : "Play walkthrough");
    show(i);
  }));
  play.addEventListener("click", () => {
    if (reduced.matches) return show((current + 1) % frames.length);
    if (timer !== null) return stop("Replay walkthrough");
    show(0);
    play.textContent = "Pause walkthrough";
    timer = setInterval(() => {
      if (current === frames.length - 1) return stop("Replay walkthrough");
      show(current + 1);
    }, 5000);
  });
  reduced.addEventListener("change", setMode);
  setMode();
}
