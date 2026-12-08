// Import child component
import "./app-recipe-card.js";

const template = document.createElement("template");

template.innerHTML = /*html*/ `
  <style>
    :host {
      display: flex;
    }
    .recipes {
      justify-content: center;
      align-content: center;
    }
  </style>

  <section class="recipes"></section>
`;

class AppRecipes extends HTMLElement {
  #recipes = [];

  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this.render();
    console.log("connectedCallback");
  }

  set recipes(recipes) {
    this.#recipes = recipes;

    this.render();
  }

  get recipes() {
    return this.#recipes;
  }

  // TODO: Safely render external API data to prevent XSS.

  render() {
    const container = this.shadowRoot.querySelector(".recipes");

    container.replaceChildren();
    console.log("hello", this.#recipes);

    for (const recipe of this.#recipes) {
      const card = document.createElement("app-recipe");
      card.recipe = recipe;
      container.appendChild(card);
    }
  }
}

customElements.define("app-recipes", AppRecipes);
