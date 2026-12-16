const panel = document.querySelector("dialog");
const works = document.querySelectorAll("article");
const next = document.querySelector("#next");
const title = document.querySelector("#window-title");
let current = 0;

function openProject(name) {
  const showAll = name === "all";
  for (let i = 0; i < works.length; i++) {
    works[i].hidden = !showAll && works[i].id !== name;
    if (works[i].id === name) current = i;
  }

  title.textContent = showAll ? "All projects" : "Joshua Alvarez";
  document.querySelector(".controls").hidden = showAll;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  document.querySelector("#close").focus();
}

for (const button of document.querySelectorAll("[data-project]")) {
  button.onclick = function () {
    openProject(button.dataset.project);
  };
}

next.onclick = function () {
  current++;
  if (current === works.length) current = 0;
  openProject(works[current].id);
};

document.querySelector("#close").onclick = function () {
  panel.close();
};

panel.onclick = function (event) {
  if (event.target === panel) panel.close();
};
