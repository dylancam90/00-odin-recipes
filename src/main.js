import RecipeService from "./services/RecipeService.js";
import RecipeCache from "./services/RecipeCache.js";

// Import components
import "./components/app-navbar.js";
import "./components/app-recipes.js";
// import "./components/app-recipe-card.js";

/* 
  TODO, find the best way to store these recipes locally while avoiding the pitfalls of the previous attempt,
  start making components and putting them in the html
*/

async function main() {
  const service = new RecipeService();
  const cache = new RecipeCache();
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

  try {
    await cache.open();
    const needsRefresh = await cache.checkForRefresh();
    console.log("Refreshing?", needsRefresh);
    if (needsRefresh) {
      const recipes = await service.fetchRandomRecipes();
      await cache.replaceRecipes(recipes);
    }
  } catch (error) {
    console.error("Application error:", error);
  }
}

main();
