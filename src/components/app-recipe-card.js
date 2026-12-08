const template = document.createElement("template");

template.innerHTML = /*html*/ `
  <style>
    :host {
      display: flex;
    }
    .recipe {
      justify-content: center;
      align-content: center;
    }
  </style>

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

    return /*html*/ `
    <article class="recipe-card">
      <img src="${thumbnail}" alt="${name}">
      <h2>${name}</h2>
      <p>Category: ${category}</p>
      <p>Area: ${area ?? "Unknown"}</p>
      <p>Ingredients: ${ingredients.length}</p>
    </article>
  `;
  }

  render() {
    if (!this.recipe) return;

    const container = this.shadowRoot.querySelector(".recipe");

    container.innerHTML = this.#getTemplate();
  }
}

customElements.define("app-recipe", AppRecipeCard);
