const search = document.querySelector("#project-search");
const clearSearch = document.querySelector("#clear-search");
const filters = document.querySelector("#category-filters");
const resultCount = document.querySelector("#result-count");
const grid = document.querySelector("#project-grid");
const template = document.querySelector("#project-template");
const emptyState = document.querySelector("#empty-state");
const resetFilters = document.querySelector("#reset-filters");
const loadError = document.querySelector("#load-error");

let categories = new Map();
let projects = [];
let selectedCategory = "";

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

function setImage(card, picture) {
  if (!picture?.src) return;
  const media = card.querySelector(".card-art");
  const image = media.querySelector("img");
  const credit = card.querySelector(".image-credit");
  media.hidden = false;
  image.alt = picture.alt || "";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => {
    media.hidden = true;
    credit.hidden = true;
  }, { once: true });
  image.src = picture.src;
  if (!picture.credit) return;
  credit.append("图源 · ", createExternalLink(picture.creditUrl, picture.credit));
  if (picture.license) {
    credit.append(" · ", createExternalLink(picture.license.url, picture.license.label));
  }
  credit.hidden = false;
}

function createProjectCard(project) {
  const card = template.content.cloneNode(true);
  const category = categories.get(project.category);
  card.querySelector("article").id = `project-${project.id}`;
  card.querySelector(".category-label").textContent = category.label;
  card.querySelector(".app-label").hidden = !project.inApp;
  card.querySelector(".card-title").textContent = project.title;
  card.querySelector(".card-author").textContent = project.author;
  card.querySelector(".card-description").textContent = project.description;
  setImage(card, project.image);

  const links = card.querySelector(".card-links");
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
  return card;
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
  grid.replaceChildren(...matches.map(createProjectCard));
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
  } catch (error) {
    console.error("Could not load the project directory", error);
    resultCount.hidden = true;
    loadError.hidden = false;
  }
}

loadDirectory();
