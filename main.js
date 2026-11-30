import RecipeService from "./modules/RecipeService.js";

// Import components
import "./components/app-navbar.js";

/* 
  TODO, find the best way to store these recipes locally while avoiding the pitfalls of the previous attempt,
  start making components and putting them in the html
*/

async function main() {
  const service = new RecipeService();

  try {
    // const recipes = await service.fetchRandomRecipes();
    const recipe = await service.fetchRandomRecipe();
    console.log(recipe);
  } catch (error) {
    console.error(`Failed to fetch recipes: ${error.message}`);
  }
}

main();
