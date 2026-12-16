// Time is measured in seconds so the countdown can tick every second.
const shiftStart = 9 * 3600;
const shiftEnd = 17 * 3600;
const payPerHour = 15;

const timeInput = document.getElementById("customTime");
const timeWindow = document.getElementById("show");
const clockButton = document.getElementById("clockButton");
const presets = document.querySelectorAll("#times button");

let manualTime = null;
let replayStart = null;
let minute = 0;
let phase = "";
let slideshow = null;

function twoDigits(number) {
  return String(number).padStart(2, "0");
}

// Each part of the day gets a different message, color and set of pop-ups.
function getScene(hour, minutes) {
  if (hour < 9) return "early";
  if (hour < 11) return "morning";
  if (hour < 12) return "busy";
  if (hour < 13) return "lunch";
  if (hour < 15) return "afternoon";
  if (hour < 16) return "overload";
  if (hour === 16 && minutes === 59) return "meltdown";
  if (hour < 17) return "final";
  if (hour === 17 && minutes < 5) return "party";
  return "off";
}

function updateClock() {
  const now = new Date();
  let hour = now.getHours();
  let minutes = now.getMinutes();
  let seconds = now.getSeconds();

  // A time input always gives us a value like "14:35".
  if (manualTime !== null) {
    const parts = manualTime.split(":");
    hour = Number(parts[0]);
    minutes = Number(parts[1]);
    seconds = 0;

    // Replay only the last ten seconds. Ordinary test links stay still.
    if (replayStart !== null) {
      const elapsed = Math.floor((Date.now() - replayStart) / 1000);
      seconds = 50 + elapsed;
      if (seconds >= 60) {
        manualTime = "17:00";
        hour = 17;
        minutes = 0;
        seconds = 0;
        replayStart = null;
      }
    }
  }

  minute = hour * 60 + minutes;
  const ampm = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 || 12;
  document.getElementById("time").textContent =
    displayHour + ":" + twoDigits(minutes) + " " + ampm;

  // Don't count any time before 9 or after 5.
  let current = minute * 60 + seconds;
  if (current < shiftStart) current = shiftStart;
  if (current > shiftEnd) current = shiftEnd;

  const left = shiftEnd - current;
  const hoursLeft = Math.floor(left / 3600);
  const minutesLeft = Math.floor(left / 60) % 60;
  const secondsLeft = left % 60;
  const countdown =
    twoDigits(hoursLeft) + ":" + twoDigits(minutesLeft) + ":" + twoDigits(secondsLeft);
  document.getElementById("digits").textContent = countdown;

  const percent = Math.round((100 * left) / (shiftEnd - shiftStart));
  const pay = ((current - shiftStart) / 3600) * payPerHour;
  document.getElementById("will").textContent = percent + "%";
  document.getElementById("charge").style.width = percent + "%";
  document.getElementById("money").textContent = "$" + pay.toFixed(2);

  document.getElementById("shiftSlider").value = Math.floor(current / 60);
  document.getElementById("shiftLabel").textContent = document.getElementById("time").textContent;
  document.getElementById("gossipTime").textContent = document.getElementById("time").textContent;
  const lastClock = document.getElementById("lastClock");
  if (lastClock) lastClock.textContent = countdown;

  // Only open the pop-ups once when the scene changes.
  const scene = getScene(hour, minutes);
  if (scene !== phase) {
    phase = scene;
    showScene(scene);
  }
}

function closeClock() {
  timeWindow.hidden = true;
  clockButton.setAttribute("aria-expanded", "false");
}

function openClock(presenting) {
  menu(false);
  timeWindow.hidden = false;
  clockButton.setAttribute("aria-expanded", "true");
  timeInput.value = twoDigits(Math.floor(minute / 60)) + ":" + twoDigits(minute % 60);
  document.getElementById("presentation").open = presenting || slideshow !== null;
}

function togglePresentation() {
  if (timeWindow.hidden) openClock(true);
  else closeClock();
}

function changeTime(value) {
  replayStart = null;
  manualTime = value;
  phase = "";
  if (document.getElementById("fansite").hidden)
    document.getElementById("fansite").hidden = false;
  const mode = document.getElementById("mode");
  if (slideshow !== null) mode.textContent = "Playing";
  else if (manualTime === null) mode.textContent = "Set time";
  else mode.textContent = "Manual";
  updateClock();
}

function stopDemo() {
  clearInterval(slideshow);
  slideshow = null;
  document.getElementById("demo").textContent = "Play full shift";
}

function setTime(value) {
  stopDemo();
  closeClock();
  changeTime(value);
}

clockButton.addEventListener("click", function () {
  if (timeWindow.hidden) openClock(false);
  else closeClock();
});
clockButton.addEventListener("dblclick", function () {
  openClock(true);
});

document.getElementById("timeForm").addEventListener("submit", function (event) {
  event.preventDefault();
  setTime(timeInput.value);
});
document.getElementById("live").addEventListener("click", function () {
  setTime(null);
});

for (const button of presets) {
  button.addEventListener("click", function () {
    setTime(button.value);
  });
}

// Show each preset for five seconds for class.
document.getElementById("demo").addEventListener("click", function () {
  if (slideshow !== null) {
    setTime(manualTime);
    return;
  }
  closeClock();
  reset();
  visit("home");
  let slide = 0;
  this.textContent = "Pause shift";
  slideshow = setInterval(function () {
    slide++;
    if (slide === presets.length - 1) stopDemo();
    changeTime(presets[slide].value);
  }, 5000);
  changeTime(presets[0].value);
});

document.addEventListener("keydown", function (event) {
  if (event.shiftKey && event.key.toLowerCase() === "p") togglePresentation();
  if (event.key === "Escape") {
    if (!timeWindow.hidden) closeClock();
    else if (!document.getElementById("menu").hidden) menu(false);
    else closeTopWindow();
  }
});

// A link can also start at a time, for example ?time=9:30.
const startAt = new URLSearchParams(location.search).get("time");
if (startAt) {
  const parts = startAt.split(":");
  timeInput.value = twoDigits(Number(parts[0])) + ":" + (parts[1] || "00");
  if (timeInput.value) manualTime = timeInput.value;
}
// Drag the player's Workday slider to jump to a minute of the shift.
const slider = document.getElementById("shiftSlider");
slider.addEventListener("input", function () {
  const total = Number(slider.value);
  setTime(twoDigits(Math.floor(total / 60)) + ":" + twoDigits(total % 60));
});
changeTime(manualTime);
if (location.search === "?replay=1") {
  changeTime("16:59");
  replayStart = Date.now();
  updateClock();
}
setInterval(updateClock, 1000);
