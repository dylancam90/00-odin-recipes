const template = document.createElement("template");

const stylesheet = new URL("../styles/components/recipe.css", import.meta.url);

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

  // TODO: Safely render external API data to prevent XSS.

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
      </div>
    `;

    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ["article", "img", "h2", "p"],
      ALLOWED_ATTR: ["class", "src", "alt"],
    });
  }

  render() {
    if (!this.recipe) return;

    const container = this.shadowRoot.querySelector(".recipe");

    container.innerHTML = this.#getTemplate();
  }
}

customElements.define("app-recipe", AppRecipeCard);
