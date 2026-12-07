const template = document.createElement("template");

template.innerHTML = /*html*/ `
  <style>
    :host {
      display: block;
    }

    .nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: grey;
      color: white;
      padding: 1rem;
    }

    ul {
      display: flex;
      gap: 1rem;
      list-style: none;
    }
  </style>

  <nav class="nav">
    <h1>Odin Recipes</h1>

    <ul>
      <li>Link 1</li>
      <li>Link 2</li>
      <li>Link 3</li>
    </ul>
  </nav>
`;

class AppNavbar extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }
}

customElements.define("app-navbar", AppNavbar);
