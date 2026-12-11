// Import child component
import "./app-recipe-card.js";
import { debug } from "../utils/debug.js";

const template = document.createElement("template");
const stylesheet = new URL("../styles/components/recipes.css", import.meta.url);

template.innerHTML = /*html*/ `
  <link rel="stylesheet" href="${stylesheet.href}">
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
    debug("connectedCallback");
  }

  set recipes(recipes) {
    this.#recipes = recipes;

    this.render();
  }

  get recipes() {
    return this.#recipes;
  }

  render() {
    const container = this.shadowRoot.querySelector(".recipes");

    container.replaceChildren();

    for (const recipe of this.#recipes) {
      const card = document.createElement("app-recipe-card");
      card.recipe = recipe;
      container.appendChild(card);
    }
  }
}

customElements.define("app-recipes", AppRecipes);
