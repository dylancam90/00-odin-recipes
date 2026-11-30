class Navbar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    console.log("Hello!");

    this.shadowRoot.innerHTML = /*html*/ `
      <style>
        .nav {
          background-color: grey;
          color: white;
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
  }
}

customElements.define("app-navbar", Navbar);
