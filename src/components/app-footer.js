const template = document.createElement("template");

template.innerHTML = /*html*/ `
  <footer>
    <p>
      Lorem ipsum dolor sit amet, consectetur adipisicing elit. Nisi aliquid
      aperiam sit nemo neque, fugiat facilis tenetur illum. Itaque nam culpa
      officiis fuga iusto assumenda labore distinctio? Harum, ullam deleniti.
    </p>
  </footer>
`;

class AppFooter extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }
}

customElements.define("app-footer", AppFooter);
