export default class RecipeService {
  #uri = "https://www.themealdb.com/api/json/v1/1/random.php";

  // Fetch one recipe
  async fetchRandomRecipe() {
    const response = await fetch(this.#uri);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const meal = data.meals?.[0];

    if (!meal) {
      throw new Error("No recipe returned");
    }

    return this.#normalizeRecipe(meal);
  }

  // Fetch batch of recipes
  async fetchRandomRecipes(count = 10) {
    const recipes = new Map();

    const maxAttempts = count * 3;
    let attempts = 0;

    while (recipes.size < count && attempts < maxAttempts) {
      attempts++;

      const recipe = await this.fetchRandomRecipe();

      recipes.set(recipe.id, recipe);
    }

    if (recipes.size !== count) {
      throw new Error(
        `Unable to fetch ${count} unique recipes after ${attempts} attempts`,
      );
    }

    return Array.from(recipes.values());
  }

  // Clean the data and restructure data
  #normalizeRecipe(meal) {
    const ingredients = [];
    const pattern = /^strIngredient(\d+)$/;

    for (const [key, value] of Object.entries(meal)) {
      const match = key.match(pattern);

      if (!match || typeof value !== "string") {
        continue;
      }

      const ingredient = value.trim();

      if (!ingredient) {
        continue;
      }

      const index = match[1];
      const measure = meal[`strMeasure${index}`]?.trim();

      ingredients.push({
        name: ingredient,
        measure: measure || null,
      });
    }

    return {
      id: meal.idMeal,
      name: meal.strMeal,
      category: meal.strCategory,
      area: meal.strArea,
      country: meal.strCountry,
      instructions: meal.strInstructions,
      thumbnail: meal.strMealThumb,
      youtube: meal.strYoutube,
      ingredients,
      source: meal.strSource,
      lastFetched: Date.now(),
    };
  }
}
