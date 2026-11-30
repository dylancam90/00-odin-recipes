import RecipeService from "./modules/RecipeService.js";
import RecipeCache from "./modules/RecipeCache.js";

// Import components
import "./components/app-navbar.js";
import "./components/app-recipe.js";

/* 
  TODO, find the best way to store these recipes locally while avoiding the pitfalls of the previous attempt,
  start making components and putting them in the html
*/

async function main() {
  const service = new RecipeService();
  const cache = new RecipeCache();

  try {
    await cache.open();
    // const recipes = await service.fetchRandomRecipes();
    const recipe = await service.fetchRandomRecipe();
    console.log("Fetched recipe", recipe.id);

    await cache.saveRecipe(recipe);

    const stored = await cache.getRecipe(recipe.id);
    console.log("Cached recipe:", stored);
  } catch (error) {
    console.error("Application error:", error);
  }
}

main();
