const template = document.createElement("template");
const stylesheet = new URL("../styles/components/navbar.css", import.meta.url);

template.innerHTML = /*html*/ `
  <link rel="stylesheet" href="${stylesheet.href}">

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
