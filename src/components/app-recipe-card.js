const template = document.createElement("template");

const stylesheet = new URL(
  "../styles/components/recipe-card.css",
  import.meta.url,
);

const recipePage = new URL("../../recipe/", import.meta.url);

template.innerHTML = /*html*/ `
  <link rel="stylesheet" href="${stylesheet.href}">
  <article class="recipe"></article>
`;

class AppRecipeCard extends HTMLElement {
  #recipe = null;

  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  set recipe(recipe) {
    this.#recipe = recipe;
    this.render();
  }

  get recipe() {
    return this.#recipe;
  }

  #getTemplate() {
    const {
      id,
      name = "Unnamed",
      category = "Uncategorized",
      area = "Unknown",
      country,
      ingredients = [],
      instructions,
      source,
      thumbnail,
      youtube,
    } = this.recipe;

    const recipeUrl = new URL(recipePage);
    recipeUrl.searchParams.set("id", id);

    const html = /*html*/ `
      <img
        class="recipe-image"
        src="${thumbnail}"
        alt="${name}"
      >

      <div class="recipe-content">
        <h2 class="recipe-title">${name}</h2>

        <p class="recipe-meta">Category: ${category}</p>
        <p class="recipe-meta">Area: ${area}</p>
        <p class="recipe-meta">Ingredients: ${ingredients.length}</p>
        <a href="${recipeUrl.href}">View Recipe</a>
      </div>
    `;

    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ["div", "img", "h2", "p", "a"],
      ALLOWED_ATTR: ["class", "src", "alt", "href"],
    });
  }

  render() {
    if (!this.recipe) return;

    const container = this.shadowRoot.querySelector(".recipe");

    container.innerHTML = this.#getTemplate();
  }
}

customElements.define("app-recipe-card", AppRecipeCard);
