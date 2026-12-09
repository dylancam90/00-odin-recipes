export const settings = {
  app: {
    name: "Odin Recipes",
    debug: true,
  },

  cache: {
    enabled: true,
    ttl: "1 day",
    forceRefresh: false,
    recipeCount: 10,
  },

  api: {
    url: "https://www.themealdb.com/api/json/v1/1/random.php",
    maxAttemptMultiplier: 3,
  },
};
