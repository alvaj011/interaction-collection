// DollyHelp messages. Each row has a greeting, a joke and a button label.
let tip = 0;
const lines = {
  early: [
    "Honey, the sun’s not even up.",
    "Are we getting paid for this? Exactly. Get back in bed.",
    "Clock in at 9",
  ],
  morning: [
    "Mornin’, sugar!",
    "We’ve got eight hours to look busy. I brought three wigs.",
    "Let’s clock in, diva",
  ],
  busy: [
    "Quick question…",
    "If he’s got time to lean on my desk, who’s doing his job?",
    "Send him to HR",
  ],
  lunch: ["I’m at lunch.", "If anybody asks, this is a business margarita.", "Expense it"],
  afternoon: ["Well, hell.", "I said “per my last email” out loud. To his face.", "Walk it back"],
  overload: [
    "Girl.",
    "I let one man borrow my stapler and now I’m planning his retirement party.",
    "Unplug the phone",
  ],
  final: [
    "Don’t make eye contact.",
    "If he sees you putting your coat on, he’ll remember a little favor.",
    "Hide under desk",
  ],
  party: [
    "Clocked OUT!",
    "I’m leaving through the front door. I want him to see the outfit.",
    "Get my purse",
  ],
  off: [
    "Still here, sugar?",
    "I took my bra off at five. Whatever it is, it’s a tomorrow problem.",
    "Start a new shift",
  ],
};
const tips = [
  [
    "Between us girls…",
    "I put a folder called “Taxes” on my desktop. It’s 47 pictures of me in the same top.",
    "Open the folder",
    () => gallery(1),
  ],
  [
    "A little office etiquette",
    "Never hit Reply All in a wig you wouldn’t wear to court.",
    "Check my mail",
    () => mail(),
  ],
  [
    "That’s a nice desk.",
    "Be a shame if somebody cleared it out at five.",
    "I quit!",
    () => quit(),
  ],
  [
    "Work smarter, honey.",
    "I broke a nail typing “happy to help.” I’m billing them for the full set.",
    "Next tip",
  ],
];
function advice(values) {
  [$("salute").textContent, $("advice").textContent, $("reply").textContent] = values;
}
click("reply", () => {
  if (tip === 0 && ["off", "early"].includes(phase)) {
    setTime("09:00");
    visit("home");
    return;
  }
  if (tip > 0) tips[(tip - 1) % tips.length][3]?.();
  else if (phase === "party") celebrate();
  else if (phase === "lunch")
    pop(
      "receipt",
      "Expenses.xls",
      "folder",
      "<b>1 business margarita · $18.00</b><p>Rejected. Please attach a second receipt to prove this was a meeting.</p>",
      [["Fine, two it is."]],
    );
  else if (phase === "overload")
    document.querySelectorAll(".urgent").forEach((el) => el.remove());
  else if (phase === "final" || phase === "meltdown") {
    visit("home");
    return;
  }
  advice(tips[tip++ % tips.length]);
  chime();
});
const statuses = {
  early: "OFF THE CLOCK",
  morning: "CLOCKED IN",
  busy: "ON THE CLOCK",
  lunch: "LUNCH BREAK",
  afternoon: "STILL HERE",
  overload: "OVERLOADED",
  final: "ALMOST FREE",
  party: "CLOCKED OUT",
  off: "OFF THE CLOCK",
};

// These messages also appear in the scrolling banner.
const headlines = {
  early: "OFF DUTY! THE WIG IS STILL IN BED.",
  morning: "CLOCKED IN! BIG HAIR, SMALL PAYCHECK.",
  busy: "GARY IS TYPING... AGAIN.",
  lunch: "OUT TO LUNCH! BACK WHEN THE GIRLS GET BACK.",
  afternoon: "PER MY LAST E-MAIL, LEAVE ME ALONE.",
  overload: "URGENT! THE PRINTER ATE MY RESIGNATION.",
  final: "ALMOST FREE. WHERE IS MY PURSE?",
  party: "CLOCKED OUT!",
  off: "OFF THE CLOCK! SEE U AT 9.",
};

function showScene(s) {
  tip = 0;
  advice(lines[s === "meltdown" ? "final" : s]);
  $("status").textContent = statuses[s === "meltdown" ? "final" : s] + " • SET TIME";
  $("news").textContent = s === "meltdown" ? "EVERYBODY STOP EMAILING ME!" : headlines[s];
  document.querySelectorAll(".urgent").forEach((win) => win.remove());
  $("receipt")?.remove();
  $("food")?.remove();
  $("raffle")?.remove();
  $("rain").replaceChildren();
  const leaving = s === "party";
  const justLeft = !$("freedom").hidden;
  document.body.classList.toggle("party", leaving);
  $("freedom").hidden = !leaving;
  if (leaving) {
    $("windows").replaceChildren();
    for (const program of programs) minimize(program);
    celebrate();
    return;
  }
  if (justLeft) {
    reset();
    visit("home");
  }
  const lunch = s === "lunch";
  $("offer").innerHTML = lunch ? "FREE<br>FRIES!" : "WIN A<br>WIG!";
  $("claim").textContent = lunch ? "ORDER NOW!" : "ENTER NOW!";
  $("ad").classList.toggle("lunch", lunch);
  // A small stack of e-mails turns into an actual mess at 4:59.
  const messages = [
    ["Gary in Sales", "Can you print this email and email me a picture of it?"],
    ["Office Admin", "Can you make a spreadsheet of our spreadsheets?"],
    ["Human Resources", "Your skirt is a little short. So is your paycheck."],
    ["Printer error", "Paper jam. You have 847 copies left."],
    ["Jolene", "Are you still mad at me?"],
    ["New voicemail", "Hey, quick question before you leave…"],
    ["Access denied", "You cannot quit while Work.exe is running."],
    ["Gary in Sales", "Do you have a minute?"],
    ["Overtime request", "How do you feel about staying until 7?"],
    ["System overload", "Dolly has stopped responding."],
  ];
  let amount = 0;
  if (s === "busy") amount = 1;
  if (s === "afternoon") amount = 2;
  if (s === "overload") amount = 4;
  if (s === "final" || s === "meltdown") amount = s === "meltdown" ? 10 : 3;
  for (let i = 0; i < amount; i++) {
    const [from, message] = messages[i];
    const box = pop("alert" + i, from, i < 3 ? "mail" : "clock", "<p>" + message + "</p>", [
      ["Absolutely not"],
    ]);
    box.classList.add("urgent");
    if (innerWidth > 800) {
      const x = [57, 54, 51, 48, 8, 15, 21, 27, 33, 39];
      const y = [65, 59, 53, 47, 7, 13, 19, 25, 31, 37];
      box.style.top =
        Math.min(innerHeight - box.offsetHeight - 56, (innerHeight * y[i]) / 100) + "px";
      box.style.left =
        Math.min(innerWidth - box.offsetWidth - 10, (innerWidth * x[i]) / 100) + "px";
    }
  }
  if (s === "final" || s === "meltdown") {
    pop(
      "lastMinute",
      "One last thing…",
      "clock",
      '<b>TIME UNTIL FREEDOM</b><h2 id="lastClock">' +
        $("digits").textContent +
        "</h2><p>Do not pick up that phone.</p>",
      [["Let it ring"]],
    ).classList.add("urgent");
  }
}
function celebrate() {
  $("rain").replaceChildren();
  chime(900);
  for (let i = 0; i < 32; i++) {
    let a = document.createElement("i");
    a.textContent = ["★", "♥", "✦"][i % 3];
    a.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;color:" +
      ["#fffab0", "white", "#d40068"][i % 3] +
      ";animation-delay:-" +
      Math.random() * 4 +
      "s;font-size:" +
      (14 + Math.random() * 25) +
      "px;animation-duration:" +
      (2 + Math.random() * 3) +
      "s";
    $("rain").append(a);
  }
}
// Inbox, assignments and the photo gallery.
const mailbag = [
  [
    "HR",
    "Re: Dress code",
    "Dolly, when we wrote “business casual,” we didn’t anticipate a tearaway skirt. Please advise.",
    "It’s a two-piece now.",
  ],
  [
    "Jolene",
    "Re: Your man",
    "You can have him back. He keeps trying to start a podcast.",
    "No returns.",
  ],
  [
    "Gary in Sales",
    "Quick favor",
    "Can you cover for me on Friday? I have a 2 PM tee time and the course is an hour away.",
    "Hope it rains.",
  ],
];
const sent = new Set();
function mail() {
  let w = pop(
    "inbox",
    "Inbox",
    "mail",
    '<div class="mailbox">' +
      mailbag
        .map(
          ([from, title], i) =>
            "<button><b>" +
            from +
            "</b>" +
            title +
            (sent.has(i) ? " · Replied" : "") +
            "</button>",
        )
        .join("") +
      "</div>",
    [],
    true,
  );
  w.querySelectorAll(".mailbox button").forEach(
    (el, i) =>
      (el.onclick = () => {
        let [from, title, body, label] = mailbag[i];
        pop(
          "message",
          title,
          "mail",
          "<b>From: " + from + "</b><p>" + body + "</p>",
          [
            [
              label,
              () => {
                sent.add(i);
                mail();
                pop(
                  "sent",
                  "Sent",
                  "mail",
                  "<p>Sent to " + from + ". And, accidentally, the entire company.</p>",
                  [["Oh, shit."]],
                  true,
                );
              },
            ],
          ],
          true,
        );
      }),
  );
}
let count = 0;
function work() {
  const jobs = [
    "Alphabetize the M&M’s in the conference room.",
    "Fax a copy of the fax machine warranty.",
    "Schedule a meeting to cancel the meeting.",
    "Get the glitter out of the copier. Again.",
  ];
  pop(
    "work",
    "Paperwork.exe",
    "folder",
    "<b>Assignment #" +
      (count + 1) +
      "</b><p>" +
      jobs[count % jobs.length] +
      "</p><small>" +
      count +
      " done · " +
      (count + 1) +
      " more waiting</small>",
    [
      [
        "Delegate",
        () => {
          pop(
            "delegate",
            "Forwarded",
            "mail",
            "<p>Gary’s out playing golf. It came back to you.</p>",
            [["Of course.", work]],
          );
        },
      ],
      [
        "Done",
        () => {
          count++;
          work();
        },
      ],
    ],
    true,
  );
}
function trash() {
  pop(
    "trash",
    "Recycle Bin",
    "trash",
    '<div class="mailbox" style="padding:1em">Patience.doc<br>My last nerve.wav<br>Gary’s podcast.mp3</div>',
    [
      [
        "Empty trash",
        () =>
          pop(
            "empty",
            "Access denied",
            "trash",
            "<p>Gary’s podcast is currently in use by Gary.</p>",
            [["Figures."]],
          ),
      ],
    ],
  );
}
function quit() {
  if (minute >= 1020 || minute < 540) {
    celebrate();
    pop(
      "resign",
      "Out of office",
      "boot",
      '<img src="pics/dolly.png" alt="Dolly in yellow" style="height:190px"><h2>Gone blondin’.</h2><p>Forward all further inquiries to somebody who gives a damn.</p>',
      [["Bye, y’all!"]],
    );
    return;
  }
  pop(
    "resign",
    "I Quit.exe",
    "boot",
    "<b>Reason for leaving?</b><p>They keep asking me to do the job I applied for.</p>",
    [
      ["Stay for the gossip"],
      [
        "Submit",
        () =>
          pop(
            "deny",
            "Request denied",
            "boot",
            "<p>You can quit at five. In the meantime, train your replacement.</p>",
            [["Meet her", () => gallery(0)]],
          ),
      ],
    ],
  );
}
const slides = [
  ["weekend.jpg", "Weekend • July 1978"],
  ["sequins.jpg", "Pink sequins"],
  ["people.jpg", "People • April 1977"],
  ["cowgirl.jpg", "Off the clock"],
  ["rollingstone.jpg", "Rolling Stone"],
  ["dolly.png", "Hello, sunshine!"],
];
function gallery(n = 0) {
  let i = (n + slides.length) % slides.length,
    [pic, label] = slides[i];
  let w = pop(
    "photos",
    "My Pictures",
    "camera",
    '<div class="photo"><img alt="Dolly Parton — ' +
      label +
      '" src="pics/' +
      pic +
      '"><p>' +
      label +
      "</p></div>",
    [
      ["Previous", () => gallery(i - 1)],
      ["Next", () => gallery(i + 1)],
    ],
    true,
  );
  w.style.top = "6vh";
}
function about() {
  pop(
    "about",
    "About Dolly OS",
    "hat",
    "<h2>Dolly Part-Time™</h2><p>A 9 to 5 desktop by Joshua Alvarez.</p><p>Drag windows by their blue bars. The Workday slider sets the time from 9 to 5. Paint lets you draw your own resignation letter.</p><p>Click the clock to type any time or return to live time. Shift + P plays a whole day in 35 seconds when you select Play full shift.</p>",
    [["Photo credits", credits], ["OK"]],
  );
}
function credits() {
  pop(
    "credit",
    "Clippings & credits",
    "camera",
    '<b>Photo archive</b><div id="creditlist"></div><p>Unofficial student project. Office dialogue is fictional.</p>',
    [["Done"]],
  );
  sources.forEach(([label, url]) => {
    let a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    $("creditlist").append(a);
  });
}

// Desktop shortcuts and Start menu
document.getElementById("mailIcon").addEventListener("click", mail);
click("computerIcon", () =>
  pop(
    "computer",
    "My Computer",
    "folder",
    "<b>Dolly’s PC</b><p>Local Disk (C:) • 2 MB free</p><p>98% of disk space is currently occupied by wigs.</p>",
    [
      ["Work.exe", work],
      ["My Pictures", () => gallery()],
    ],
  ),
);
click("siteIcon", () => restore($("fansite")));
click("musicIcon", () => restore($("player")));
click("paintIcon", () => restore($("paint")));
click("again", () => {
  setTime("09:00");
  visit("home");
});
document.getElementById("photoIcon").addEventListener("click", function () {
  gallery(0);
});
document.getElementById("trashIcon").addEventListener("click", trash);
document.getElementById("quitIcon").addEventListener("click", quit);

function addLink(icon, label, action) {
  let button = document.createElement("button");
  button.innerHTML = art(icon) + label;
  button.onclick = function () {
    menu(false);
    action();
  };
  document.getElementById("links").append(button);
}

addLink("mail", "Inbox", mail);
addLink("folder", "Work.exe", work);
addLink("camera", "My Pictures", function () {
  gallery(0);
});
addLink("clock", "Set time", function () {
  openClock(false);
});
addLink("ie", "Dolly Part-Time", () => restore($("fansite")));
addLink("paint", "Paint", () => restore($("paint")));
addLink("player", "Media Player", () => restore($("player")));
addLink("hat", "About Dolly OS", about);
addLink("folder", "Reset desktop", reset);
addLink("boot", "I Quit.exe", quit);
function menu(open) {
  $("menu").hidden = !open;
  $("start").setAttribute("aria-expanded", open);
}
click("start", () => menu($("menu").hidden));
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menu,#start")) menu(false);
});
