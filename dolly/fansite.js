// The pages inside Dolly's pretend browser.
const historyList = ["home"];
let pageNumber = 0;

function openPage(page) {
  document.querySelectorAll(".story").forEach((section) => {
    section.hidden = section.id !== page + "Page";
  });
  document.querySelectorAll(".links button").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  $("urlText").textContent =
    "http://www.dollyparttime.com/" + (page === "home" ? "" : page + ".htm");
  $("back").disabled = pageNumber === 0;
  $("forward").disabled = pageNumber === historyList.length - 1;
  $(page + "Page").scrollTop = 0;
}
function visit(page) {
  if (historyList[pageNumber] !== page) {
    historyList.splice(pageNumber + 1);
    historyList.push(page);
    pageNumber++;
  }
  openPage(page);
}
document.querySelectorAll("[data-page]").forEach((button) => {
  button.onclick = () => visit(button.dataset.page);
});
click("home", () => visit("home"));
click("back", () => openPage(historyList[--pageNumber]));
click("forward", () => openPage(historyList[++pageNumber]));
click("go", () => openPage(historyList[pageNumber]));
click("reload", () => {
  tip = 0;
  advice(lines[phase === "meltdown" ? "final" : phase]);
  openPage(historyList[pageNumber]);
  document.querySelector(".page").animate([{ opacity: 0.3 }, { opacity: 1 }], 300);
});
click("mailLink", mail);
click("readMail", () => {
  mail();
  document.querySelectorAll(".mailbox button")[1].click();
});
click("status", () => openClock(false));
click("about", about);
click("ad", () => {
  if (phase === "lunch") {
    pop(
      "food",
      "The lunch special",
      "heart",
      "<h2>Free fries!</h2><p>With the purchase of one $29.99 Diet Coke.</p>",
      [["Expense it", () => visit("gossip")], ["Never mind"]],
    );
  } else {
    pop(
      "raffle",
      "Dolly’s wig giveaway",
      "heart",
      "<b>One lucky fan wins a wig!</b><p>How high can you go?</p>",
      [
        ["Just a trim", () => gallery(3)],
        ["Touch the heavens", () => gallery(1)],
      ],
    );
  }
});
slides.forEach(([file, title], i) => {
  const button = document.createElement("button");
  button.innerHTML = '<img src="pics/' + file + '" alt="' + title + '">';
  button.onclick = () => gallery(i);
  $("scrapbook").append(button);
});
openPage("home");

// Keep the guestbook on this device. Use textContent for visitor entries.
let notes = [];
try {
  notes = JSON.parse(localStorage.getItem("dollyNotes") || "[]");
} catch {}
function displayNotes() {
  $("entries").replaceChildren();
  for (const [name, message] of notes) {
    const entry = document.createElement("p");
    const author = document.createElement("b");
    author.textContent = name + " • ";
    entry.append(author, message);
    $("entries").append(entry);
  }
}
$("sign").onsubmit = function (event) {
  event.preventDefault();
  const nickname = $("nickname").value.trim();
  const note = $("noteText").value.trim();
  if (!nickname || !note) return;
  notes.unshift([nickname, note]);
  try {
    localStorage.setItem("dollyNotes", JSON.stringify(notes));
  } catch {
    $("saved").textContent = "Saved for this visit only";
  }
  this.reset();
  displayNotes();
};
displayNotes();
