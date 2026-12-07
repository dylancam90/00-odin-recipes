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

  <section class="recipes">
    <p>hello</p>
  </section>
`;

class AppRecipes extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    console.log("Rendered");
  }
}

customElements.define("app-recipes", AppRecipes);
