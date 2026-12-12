const search = document.querySelector("#project-search");
const clearSearch = document.querySelector("#clear-search");
const filters = document.querySelector("#category-filters");
const resultCount = document.querySelector("#result-count");
const track = document.querySelector("#scroll-track");
const ribbon = document.querySelector("#project-grid");
const template = document.querySelector("#project-template");
const emptyState = document.querySelector("#empty-state");
const resetFilters = document.querySelector("#reset-filters");
const loadError = document.querySelector("#load-error");

let categories = new Map();
let projects = [];
let selectedCategory = "";
let dragStart = null;

function normalize(text) {
  return text.normalize("NFKC").toLocaleLowerCase("zh-CN").trim();
}

function createExternalLink(url, label) {
  if (!/^https?:\/\//i.test(url)) return document.createTextNode(label);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.textContent = label;
  return anchor;
}

function setImage(entry, picture) {
  if (!picture?.src) return;
  const media = entry.querySelector(".scroll-art");
  const image = media.querySelector("img");
  const credit = entry.querySelector(".scroll-image-credit");
  media.hidden = false;
  image.alt = picture.alt || "";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => {
    media.hidden = true;
    credit.hidden = true;
  }, { once: true });
  image.src = picture.src;
  if (!picture.credit) return;
  const source = createExternalLink(picture.creditUrl, picture.credit);
  if (!picture.license && source.nodeName === "A") {
    source.textContent = "图源";
    source.title = picture.credit;
    source.setAttribute("aria-label", "图源 · " + picture.credit);
  } else {
    credit.append("图源 · ");
  }
  credit.append(source);
  if (picture.license) {
    credit.append(" · ", createExternalLink(picture.license.url, picture.license.label));
  }
  credit.hidden = false;
}

function createProjectEntry(project) {
  const entry = template.content.firstElementChild.cloneNode(true);
  const category = categories.get(project.category);
  entry.id = `project-${project.id}`;
  entry.querySelector(".scroll-category").textContent = category.label;
  entry.querySelector(".scroll-app-label").hidden = !project.inApp;
  entry.querySelector(".scroll-entry-title").textContent = project.title;
  entry.querySelector(".scroll-author").textContent = project.author;
  entry.querySelector(".scroll-description").textContent = project.description;
  setImage(entry, project.image);

  const links = entry.querySelector(".scroll-links");
  for (const link of project.links) {
    if (!/^https?:\/\//i.test(link.url)) continue;
    const anchor = createExternalLink(link.url, link.label);
    const arrow = document.createElement("span");
    anchor.setAttribute("aria-label", `${project.title} · ${link.label}（新标签页）`);
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    anchor.append(arrow);
    links.append(anchor);
  }
  return entry;
}

function renderDirectory() {
  const query = normalize(search.value);
  const terms = query ? query.split(/\s+/) : [];
  const matches = projects.filter((project) => {
    const searchableText = normalize(`${project.title} ${project.author}`);
    return (!selectedCategory || project.category === selectedCategory)
      && terms.every((term) => searchableText.includes(term));
  });

  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.category === selectedCategory));
  }

  resultCount.textContent = `${matches.length} 件作品`;
  clearSearch.hidden = !search.value;
  emptyState.hidden = matches.length > 0;
  ribbon.replaceChildren(...matches.map(createProjectEntry));
  track.scrollLeft = 0;
  updateDragAvailability();
}

function updateDragAvailability() {
  track.toggleAttribute("data-can-drag", track.scrollWidth > track.clientWidth + 1);
}

function startDrag(event) {
  if (event.pointerType !== "mouse" || event.button !== 0 || !track.hasAttribute("data-can-drag")) return;
  if (event.target.closest(".scroll-entry-note, a, button")) return;
  const trackBottom = track.getBoundingClientRect().top + track.clientTop + track.clientHeight;
  if (event.clientY >= trackBottom) return;

  dragStart = { pointerId: event.pointerId, x: event.clientX, offset: track.scrollLeft };
}

function dragTrack(event) {
  if (dragStart?.pointerId !== event.pointerId || !(event.buttons & 1)) return;

  const movement = event.clientX - dragStart.x;
  if (!track.hasPointerCapture(event.pointerId)) {
    if (Math.abs(movement) < 5) return;
    track.setPointerCapture(event.pointerId);
    track.classList.add("is-dragging");
  }

  event.preventDefault();
  track.scrollLeft = dragStart.offset - movement;
}

function endDrag(event) {
  if (dragStart?.pointerId !== event.pointerId) return;
  dragStart = null;
  track.classList.remove("is-dragging");
}

function revealLinkedProject() {
  const projectId = window.location.hash.slice(1);
  if (!projectId.startsWith("project-")) return;
  document.getElementById(projectId)?.scrollIntoView({ block: "nearest", inline: "center" });
}

function addCategoryFilter(id, label) {
  const button = document.createElement("button");
  button.className = "filter-button";
  button.type = "button";
  button.dataset.category = id;
  button.textContent = label;
  button.setAttribute("aria-controls", "project-grid");
  button.addEventListener("click", () => {
    selectedCategory = id;
    renderDirectory();
  });
  filters.append(button);
}

function clearQuery() {
  search.value = "";
  renderDirectory();
  search.focus();
}

search.addEventListener("input", (event) => {
  if (!event.isComposing) renderDirectory();
});
search.addEventListener("compositionend", renderDirectory);
clearSearch.addEventListener("click", clearQuery);
resetFilters.addEventListener("click", () => {
  selectedCategory = "";
  clearQuery();
});

track.addEventListener("pointerdown", startDrag);
track.addEventListener("pointermove", dragTrack);
track.addEventListener("pointerup", endDrag);
track.addEventListener("pointercancel", endDrag);
track.addEventListener("lostpointercapture", endDrag);
track.addEventListener("pointerleave", (event) => {
  if (!track.hasPointerCapture(event.pointerId)) endDrag(event);
});
window.addEventListener("resize", updateDragAvailability);
window.addEventListener("hashchange", revealLinkedProject);

async function loadDirectory() {
  try {
    const response = await fetch("./projects.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const catalog = await response.json();
    categories = new Map(catalog.categories.map((category) => [category.id, category]));
    projects = catalog.projects;
    addCategoryFilter("", "全部");
    for (const [id, category] of categories) addCategoryFilter(id, category.label);
    renderDirectory();
    search.disabled = false;
    revealLinkedProject();
  } catch (error) {
    console.error("Could not load the project directory", error);
    resultCount.hidden = true;
    loadError.hidden = false;
  }
}

loadDirectory();
