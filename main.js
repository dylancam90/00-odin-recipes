import RecipeService from "./modules/RecipeService.js";
import RecipeCache from "./modules/RecipeCache.js";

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
*/
  // const elapsed = Date.now() - lastFetched;

  try {
    /* 
      Psuedocode---------------------------------------------

      Open database

      Retrieve cached recipes
      Retrieve last fetched timestamp

      If:
        recipe count does not equal 10
        OR timestamp does not exist
        OR elapsed time >= CACHE_TTL

        Fetch 10 unique recipes from API

        If fetch is successful:
          Begin transaction
            Clear existing recipes
            Save new recipes
            Update timestamp
          Commit transaction

        If fetch fails:
          Fall back to cached recipes if available

      Render recipes


      const needsRefresh =
        recipes.length !== 10 ||
        lastFetched === null ||
        Date.now() - lastFetched >= CACHE_TTL;

      if (needsRefresh) {
        // Fetch and replace recipes
      }
    */

    await cache.open();
    const total = await cache.checkForRecipes();
    if (total === 0) {
      console.log("No recipes, querying...");
      const recipes = await service.fetchRandomRecipes();
      console.log("Fetched recipe", recipes);
    }
    //// CLEAR RECIPES
    // await cache.open();
    // cache.clearRecipes();
    //// RECIPE ---------------------------------
    // await cache.open();
    // const recipe = await service.fetchRandomRecipe();
    // console.log("Fetched recipe", recipe.id);
    // await cache.saveRecipe(recipe);
    // const stored = await cache.getRecipe(recipe.id);
    // console.log("Cached recipe:", stored);
    //// RECIPES-----------------------------------------
    // await cache.open();
    // const recipes = await service.fetchRandomRecipes();
    // if (recipes.length == 10) {
    //   console.log("Fetched 10 recipes: ", recipes);
    // }
    // await cache.saveRecipes(recipes);
  } catch (error) {
    console.error("Application error:", error);
  }
}

main();
