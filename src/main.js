import { settings } from "./config/settings.js";
import { debug } from "./utils/debug.js";

import RecipeService from "./services/RecipeService.js";
import RecipeCache from "./services/RecipeCache.js";

// Import components
import "./components/app-navbar.js";
import "./components/app-recipes.js";
import "./components/app-footer.js";

// Use this to access and change settings within devtools: odin.settings
globalThis.odin = {
  settings,
};

async function main() {
  debug("[main] Started");

  const service = new RecipeService();
  const cache = new RecipeCache();

  try {
    debug("[main] Opening database");

    await cache.open();

    const needsRefresh =
      settings.cache.forceRefresh ||
      !settings.cache.enabled ||
      (await cache.checkForRefresh());

    debug("[main] Needs refresh:", needsRefresh);

    let recipes;

    if (needsRefresh) {
      debug("[main] Fetching recipes");

      recipes = await service.fetchRandomRecipes();

      debug("[main] Fetched recipes:", recipes);

      await cache.replaceRecipes(recipes);

      debug("[main] Cache replaced");
    } else {
      debug("[main] Retrieving cached recipes");

      recipes = await cache.getCachedRecipes();
    }

    debug("[main] Recipes ready:", recipes);

    const appRecipes = document.querySelector("app-recipes");

    appRecipes.recipes = recipes;

    debug("[main] Recipes assigned");
  } catch (error) {
    console.error("Application error:", error);
  } finally {
    cache.close();
    debug("[main] Database closed");
  }
}

main();
