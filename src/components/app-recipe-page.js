const template = document.createElement("template");

const stylesheet = new URL(
  "../styles/components/recipe-page.css",
  import.meta.url,
);

template.innerHTML = /*html*/ `
  <link rel="stylesheet" href="${stylesheet.href}">
  <article class="recipe-page"></article>
`;

class AppRecipePage extends HTMLElement {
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

  #escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = String(value ?? "");

    return element.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  #getSafeUrl(value) {
    if (!value) return null;

    try {
      const url = new URL(value);

      if (!["https:", "http:"].includes(url.protocol)) {
        return null;
      }

      return url.href;
    } catch {
      return null;
    }
  }

  #getYoutubeEmbed(youtube) {
    if (!youtube) return null;

    try {
      const url = new URL(youtube);
      let id;

      if (
        url.hostname === "www.youtube.com" ||
        url.hostname === "youtube.com" ||
        url.hostname === "m.youtube.com"
      ) {
        id = url.searchParams.get("v");
      } else if (url.hostname === "youtu.be") {
        id = url.pathname.slice(1);
      }

      if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) {
        return null;
      }

      const iframe = document.createElement("iframe");

      iframe.src = `https://www.youtube-nocookie.com/embed/${id}`;
      iframe.title = "YouTube video tutorial";
      iframe.className = "recipe-video";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;

      return iframe;
    } catch {
      return null;
    }
  }

  #getIngredients(ingredients) {
    if (!ingredients.length) {
      return "<p>No ingredients available.</p>";
    }

    return /*html*/ `
      <ul class="ingredient-list">
        ${ingredients
          .map(
            ({ name, measure }) => /*html*/ `
              <li class="ingredient">
                <span class="ingredient-name">
                  ${this.#escapeHTML(name)}
                </span>

                <span class="ingredient-measure">
                  ${this.#escapeHTML(measure)}
                </span>
              </li>
            `,
          )
          .join("")}
      </ul>
    `;
  }

  #getSource(source) {
    const url = this.#getSafeUrl(source);

    if (!url) return "";

    return /*html*/ `
      <section class="recipe-source">
        <h2>Original Recipe</h2>

        <a
          href="${this.#escapeHTML(url)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit original recipe
        </a>
      </section>
    `;
  }

  #getTemplate() {
    const {
      name = "Unnamed",
      category = "Uncategorized",
      area = "Unknown",
      country,
      ingredients = [],
      instructions,
      source,
      thumbnail,
    } = this.recipe;

    const imageUrl = this.#getSafeUrl(thumbnail);

    const html = /*html*/ `
      <header class="recipe-header">
        <h1 class="recipe-title">
          ${this.#escapeHTML(name)}
        </h1>

        <div class="recipe-tags">
          <span class="recipe-tag">
            ${this.#escapeHTML(category)}
          </span>

          <span class="recipe-tag">
            ${this.#escapeHTML(area)}
          </span>

          ${
            country && country !== "Unknown" && country !== area
              ? /*html*/ `
                <span class="recipe-tag">
                  ${this.#escapeHTML(country)}
                </span>
              `
              : ""
          }

          <span class="recipe-tag">
            ${ingredients.length} Ingredients
          </span>
        </div>
      </header>

      <div class="recipe-overview">
        ${
          imageUrl
            ? /*html*/ `
              <img
                class="recipe-image"
                src="${this.#escapeHTML(imageUrl)}"
                alt="${this.#escapeHTML(name)}"
              >
            `
            : ""
        }

        <section class="recipe-ingredients">
          <h2>Ingredients</h2>

          ${this.#getIngredients(ingredients)}
        </section>
      </div>

      <section class="recipe-instructions">
        <h2>Instructions</h2>

        <p>${this.#escapeHTML(instructions ?? "No instructions available.")}</p>
      </section>

      <section class="recipe-video-section" hidden>
        <h2>Video Tutorial</h2>

        <div class="video-container"></div>
      </section>

      ${this.#getSource(source)}
    `;

    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: [
        "header",
        "section",
        "div",
        "span",
        "h1",
        "h2",
        "p",
        "img",
        "ul",
        "li",
        "a",
      ],
      ALLOWED_ATTR: ["class", "src", "alt", "href", "target", "rel", "hidden"],
    });
  }

  render() {
    if (!this.recipe) return;

    const container = this.shadowRoot.querySelector(".recipe-page");

    container.innerHTML = this.#getTemplate();

    const video = this.#getYoutubeEmbed(this.recipe.youtube);

    if (video) {
      const section = container.querySelector(".recipe-video-section");

      section.querySelector(".video-container").appendChild(video);
      section.hidden = false;
    }
  }
}

customElements.define("app-recipe-page", AppRecipePage);
