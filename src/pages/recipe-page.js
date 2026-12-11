import RecipeCache from "../services/RecipeCache.js";
import { debug } from "../utils/debug.js";

import "../components/app-navbar.js";
import "../components/app-footer.js";
import "../components/app-recipe-page.js";

async function main() {
  const url = new URL(window.location.href);
  const id = url.searchParams.get("id");

  const cache = new RecipeCache();

  try {
    if (!id) {
      throw new Error("No recipe ID provided");
    }

    debug("[RecipePage] Recipe ID:", id);

    await cache.open();

    const recipe = await cache.getRecipe(id);

    if (!recipe) {
      throw new Error(`Recipe ${id} not found in cache`);
    }

    debug("[RecipePage] Retrieved recipe:", recipe);

    const component = document.querySelector("app-recipe-page");

    component.recipe = recipe;

    document.title = `${recipe.name} | Odin Recipes`;
  } catch (error) {
    console.error("[RecipePage]", error);
  } finally {
    cache.close();
  }
}

main();
