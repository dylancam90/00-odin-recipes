import { test } from "node:test";
import assert from "node:assert/strict";

import RecipeService from "../src/services/RecipeService.js";

/* 
  To run this test in isolation:
    node --test tests/RecipeService.test.js
*/

// ----------------------------------------
// Test helpers
// ----------------------------------------

function mockRecipes(t, service, ids) {
  let index = 0;

  return t.mock.method(service, "fetchRandomRecipe", async () => {
    assert.ok(index < ids.length, "Unexpected extra fetch");

    const id = ids[index++];

    return {
      id,
      name: `Recipe ${id}`,
    };
  });
}

// ----------------------------------------
// Batch fetching tests
// ----------------------------------------

test("Returns 10 unique recipes by default", async (t) => {
  const service = new RecipeService();

  const fetch = mockRecipes(
    t,
    service,
    Array.from({ length: 10 }, (_, i) => String(i)),
  );

  const recipes = await service.fetchRandomRecipes();

  assert.equal(recipes.length, 10);

  assert.equal(new Set(recipes.map((recipe) => recipe.id)).size, 10);

  assert.equal(fetch.mock.callCount(), 10);
});

test("Retries duplicate recipe IDs", async (t) => {
  const service = new RecipeService();

  const fetch = mockRecipes(t, service, ["1", "2", "1", "3"]);

  const recipes = await service.fetchRandomRecipes(3);

  assert.deepEqual(
    recipes.map((recipe) => recipe.id),
    ["1", "2", "3"],
  );

  assert.equal(fetch.mock.callCount(), 4);
});

test("Stops after maximum attempts", async (t) => {
  const service = new RecipeService();

  const fetch = mockRecipes(t, service, Array(6).fill("1"));

  await assert.rejects(
    service.fetchRandomRecipes(2),
    /Unable to fetch 2 unique recipes after 6 attempts/,
  );

  assert.equal(fetch.mock.callCount(), 6);
});

test("Propagates API failures", async (t) => {
  const service = new RecipeService();

  t.mock.method(service, "fetchRandomRecipe", async () => {
    throw new Error("Network failure");
  });

  await assert.rejects(service.fetchRandomRecipes(), /Network failure/);
});

// ----------------------------------------
// Recipe normalization tests
// ----------------------------------------

test("Normalizes a meal and removes empty ingredients", async (t) => {
  const service = new RecipeService();

  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,

    json: async () => ({
      meals: [
        {
          idMeal: "123",
          strMeal: "Soup",

          strIngredient1: " Carrot ",
          strMeasure1: " 2 ",

          strIngredient2: " ",
          strIngredient3: "Salt",
        },
      ],
    }),
  }));

  const before = Date.now();

  const recipe = await service.fetchRandomRecipe();

  assert.equal(recipe.id, "123");
  assert.equal(recipe.name, "Soup");

  assert.deepEqual(recipe.ingredients, [
    { name: "Carrot", measure: "2" },
    { name: "Salt", measure: null },
  ]);

  assert.ok(recipe.lastFetched >= before && recipe.lastFetched <= Date.now());
});

// ----------------------------------------
// HTTP and API error handling tests
// ----------------------------------------

test("Rejects unsuccessful HTTP responses", async (t) => {
  const service = new RecipeService();

  t.mock.method(globalThis, "fetch", async () => ({
    ok: false,
    status: 503,
  }));

  await assert.rejects(service.fetchRandomRecipe(), /HTTP error: 503/);
});

test("Rejects empty API responses", async (t) => {
  const service = new RecipeService();

  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,

    json: async () => ({
      meals: null,
    }),
  }));

  await assert.rejects(service.fetchRandomRecipe(), /No recipe returned/);
});
