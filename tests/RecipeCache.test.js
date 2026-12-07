import "fake-indexeddb/auto";
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

import RecipeCache from "../src/services/RecipeCache.js";

/* 
  To run this test in isolation:
    node --test tests/RecipeCache.test.js
*/

const CACHE_TTL = 24 * 60 * 60 * 1000;

let cache;
let db;

// ----------------------------------------
// Test setup and teardown
// ----------------------------------------

beforeEach(async () => {
  cache = new RecipeCache();

  db = await cache.open();
  await cache.clearRecipes();
});

afterEach(() => {
  cache.close();
});

// ----------------------------------------
// Test helpers
// ----------------------------------------

function createRecipes(count = 10, age = 0) {
  const lastFetched = Date.now() - age;

  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `Recipe ${index + 1}`,
    lastFetched,
  }));
}

// ----------------------------------------
// Cache validation tests
// ----------------------------------------

test("Empty cache needs refreshing", async () => {
  assert.equal(await cache.checkForRefresh(), true);
});

test("Cache with fewer than 10 recipes needs refreshing", async () => {
  await cache.replaceRecipes(createRecipes(5));

  assert.equal(await cache.checkForRefresh(), true);
});

test("Cache with more than 10 recipes needs refreshing", async () => {
  await cache.replaceRecipes(createRecipes(11));

  assert.equal(await cache.checkForRefresh(), true);
});

// ----------------------------------------
// Cache expiration tests
// ----------------------------------------

test("Fresh cache does not need refreshing", async () => {
  await cache.replaceRecipes(createRecipes());

  assert.equal(await cache.checkForRefresh(), false);
});

test("Expired cache needs refreshing", async () => {
  await cache.replaceRecipes(createRecipes(10, CACHE_TTL));

  assert.equal(await cache.checkForRefresh(), true);
});

test("Cache just under TTL does not need refreshing", async () => {
  await cache.replaceRecipes(createRecipes(10, CACHE_TTL - 60_000));

  assert.equal(await cache.checkForRefresh(), false);
});

test("Missing timestamps require a refresh", async () => {
  const recipes = createRecipes().map((recipe) => {
    delete recipe.lastFetched;
    return recipe;
  });

  await cache.replaceRecipes(recipes);

  assert.equal(await cache.checkForRefresh(), true);
});

// ----------------------------------------
// Atomic transaction tests
// ----------------------------------------

test("Replacing recipes removes old records", async () => {
  const originalRecipes = createRecipes();

  await cache.replaceRecipes(originalRecipes);

  const newRecipes = createRecipes().map((recipe) => ({
    ...recipe,
    id: `new-${recipe.id}`,
  }));

  await cache.replaceRecipes(newRecipes);

  // Verify all original recipes were removed.
  for (const recipe of originalRecipes) {
    assert.equal(await cache.getRecipe(recipe.id), undefined);
  }

  // Verify all new recipes were saved.
  for (const recipe of newRecipes) {
    assert.deepEqual(await cache.getRecipe(recipe.id), recipe);
  }

  assert.equal(await cache.checkForRefresh(), false);
});

test("Failed replacement preserves original recipes", async () => {
  const originalRecipes = createRecipes();

  await cache.replaceRecipes(originalRecipes);

  const invalidRecipes = createRecipes().map((recipe) => ({
    ...recipe,
    id: `new-${recipe.id}`,
  }));

  // Functions cannot be stored in IndexedDB.
  // Deliberately trigger a DataCloneError.
  invalidRecipes[5].invalidField = () => {};

  await assert.rejects(cache.replaceRecipes(invalidRecipes), {
    name: "DataCloneError",
  });

  // Verify all original recipes survived the rollback.
  for (const recipe of originalRecipes) {
    assert.deepEqual(await cache.getRecipe(recipe.id), recipe);
  }

  // Verify no new recipes were committed.
  for (const recipe of invalidRecipes) {
    assert.equal(await cache.getRecipe(recipe.id), undefined);
  }
});

// ----------------------------------------
// Individual recipe tests
// ----------------------------------------

test("Individual recipes can be saved and retrieved", async () => {
  const [recipe] = createRecipes(1);

  const id = await cache.saveRecipe(recipe);

  assert.equal(id, recipe.id);
  assert.deepEqual(await cache.getRecipe(id), recipe);
});

test("Individual recipes can be updated", async () => {
  const [recipe] = createRecipes(1);

  await cache.saveRecipe(recipe);

  const updatedRecipe = {
    ...recipe,
    name: "Updated recipe",
  };

  await cache.saveRecipe(updatedRecipe);

  assert.deepEqual(await cache.getRecipe(recipe.id), updatedRecipe);
});

// ----------------------------------------
// Cache deletion tests
// ----------------------------------------

test("Cache can be cleared", async () => {
  const recipes = createRecipes();

  await cache.replaceRecipes(recipes);
  await cache.clearRecipes();

  for (const recipe of recipes) {
    assert.equal(await cache.getRecipe(recipe.id), undefined);
  }

  assert.equal(await cache.checkForRefresh(), true);
});

// ----------------------------------------
// Database connection lifecycle tests
// ----------------------------------------

test("Closing the cache closes its database connection", () => {
  cache.close();

  assert.throws(() => db.transaction("recipes", "readonly"), {
    name: "InvalidStateError",
  });
});

test("Closed cache can be reopened", async () => {
  cache.close();

  await cache.open();

  assert.equal(await cache.checkForRefresh(), true);
});

test("Closing and reopening preserves cached recipes", async () => {
  const recipes = createRecipes();

  await cache.replaceRecipes(recipes);

  cache.close();

  await cache.open();

  for (const recipe of recipes) {
    assert.deepEqual(await cache.getRecipe(recipe.id), recipe);
  }

  assert.equal(await cache.checkForRefresh(), false);
});

test("Closing twice does not throw", () => {
  cache.close();

  assert.doesNotThrow(() => cache.close());
});
