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

  <section class="recipe">
    
  </section>
`;

class AppRecipeCard extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }
}

customElements.define("app-recipe", AppRecipeCard);
