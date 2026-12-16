// The play button starts an Apple Music preview. The Workday slider is in clock.js.
const song = $("track");
song.volume = 0.7;
function playMusic() {
  if (!song.paused) {
    song.pause();
    return;
  }
  $("playState").textContent = "LOADING…";
  song.play().catch((error) => {
    if (error.name === "AbortError") return;
    $("playState").textContent = "PREVIEW OFFLINE";
    pop(
      "musicError",
      "Media Player",
      "player",
      '<p>The song preview couldn’t load. Check your connection or listen on Apple Music.</p><a href="https://music.apple.com/us/album/9-to-5/273166232?i=273166378" target="_blank" rel="noopener">Open 9 to 5 on Apple Music</a>',
      [["OK"]],
    );
  });
}
function redrawPlayer() {
  const playing = !song.paused;
  $("play").textContent = playing ? "Ⅱ" : "▶";
  $("play").title = playing ? "Pause preview" : "Play preview";
  $("play").setAttribute("aria-label", $("play").title);
  $("heroPlay").innerHTML = playing ? "<span>Ⅱ</span> Pause" : "<span>▶</span> Listen in!";
  $("heroPlay").setAttribute("aria-label", playing ? "Pause 9 to 5" : "Play 9 to 5");
  $("playState").textContent = playing
    ? "NOW PLAYING"
    : song.currentTime > 0
      ? "PAUSED"
      : "READY TO PLAY";
  one(".visualizer").classList.toggle("playing", playing);
}
song.onplaying = redrawPlayer;
song.onpause = redrawPlayer;
song.onended = () => {
  song.currentTime = 0;
  redrawPlayer();
};
song.ontimeupdate = () => {
  $("elapsed").textContent =
    Math.floor(song.currentTime / 60) +
    ":" +
    String(Math.floor(song.currentTime % 60)).padStart(2, "0");
};
click("play", playMusic);
click("heroPlay", () => {
  if ($("player").hidden) restore($("player"));
  playMusic();
});
click("stop", () => {
  song.pause();
  song.currentTime = 0;
  redrawPlayer();
});
click("repeat", () => {
  song.loop = !song.loop;
  $("repeat").setAttribute("aria-pressed", song.loop);
});
click("mute", () => {
  song.muted = !song.muted;
  $("mute").classList.toggle("mute", song.muted);
  $("mute").setAttribute("aria-label", song.muted ? "Unmute music" : "Mute music");
});
$("volume").oninput = () => {
  song.volume = Number($("volume").value) / 100;
  if (song.muted) $("mute").click();
};
for (let i = 0; i < 32; i++) {
  const bar = document.createElement("i");
  bar.style.height = 18 + Math.random() * 78 + "%";
  bar.style.animationDelay = -Math.random() + "s";
  one(".visualizer").append(bar);
}
redrawPlayer();
