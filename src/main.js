import RecipeService from "./services/RecipeService.js";
import RecipeCache from "./services/RecipeCache.js";

// Import components
import "./components/app-navbar.js";
import "./components/app-recipes.js";

/*            
  hours | minutes | seconds | milli
  const CACHE_TTL = 24 * 60 * 60 * 1000; 

  if you wanted it to expire in 5 hours: 
  const CACHE_TTL = 5 * 60 * 60 * 1000; 

  or 60 minutes 
  const CACHE_TTL = 60 * 60 * 1000; 

  60 seconds 
  const CACHE_TTL = 60 * 1000; 

  const elapsed = Date.now() - lastFetched;
*/

async function main() {
  console.log("[main] Started");

  const service = new RecipeService();
  const cache = new RecipeCache();

  try {
    console.log("[main] Opening database");
    await cache.open();

    const needsRefresh = await cache.checkForRefresh();
    console.log("[main] Needs refresh:", needsRefresh);

    let recipes;

    if (needsRefresh) {
      console.log("[main] Fetching recipes");

      recipes = await service.fetchRandomRecipes();

      console.log("[main] Fetched recipes:", recipes);

      await cache.replaceRecipes(recipes);

      console.log("[main] Cache replaced");
    } else {
      console.log("[main] Retrieving cached recipes");

      recipes = await cache.getCachedRecipes();
    }

    console.log("[main] Recipes ready:", recipes);

    const appRecipes = document.querySelector("app-recipes");

    appRecipes.recipes = recipes;

    console.log("[main] Recipes assigned");
  } catch (error) {
    console.error("Application error:", error);
  } finally {
    cache.close();
    console.log("[main] Database closed");
  }
}

main();
