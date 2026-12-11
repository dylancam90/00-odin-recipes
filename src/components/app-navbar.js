const template = document.createElement("template");
const stylesheet = new URL("../styles/components/navbar.css", import.meta.url);

const home = new URL("../../", import.meta.url);
const about = new URL("../../about/", import.meta.url);

template.innerHTML = /*html*/ `
  <link rel="stylesheet" href="${stylesheet.href}">

  <nav class="nav">
    <h1>Odin Recipes</h1>

    <ul>
      <li><a href="${home.href}">Home</a></li>
      <li><a href="${about.href}">About</a></li>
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
