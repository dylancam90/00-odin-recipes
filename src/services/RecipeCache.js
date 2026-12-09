import { settings } from "../config/settings.js";
import { parseDuration } from "../config/parseDuration.js";
import { debug } from "../utils/debug.js";

export default class RecipeCache {
  #db = null;
  #dbName = "RecipesDB";
  #version = 1;
  #storeName = "recipes";
  #CACHE_TTL = parseDuration(settings.cache.ttl);

  open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.#dbName, this.#version);

      request.onerror = () => {
        reject(request.error);
      };

      request.onsuccess = () => {
        this.#db = request.result;
        debug("Database opened successfully");

        resolve(this.#db);
      };

      request.onupgradeneeded = (event) => {
        const database = request.result;
        let store;

        console.log("Upgrading database");
        console.log("Old version:", event.oldVersion);
        console.log("New version:", event.newVersion);

        if (!database.objectStoreNames.contains(this.#storeName)) {
          store = database.createObjectStore(this.#storeName, {
            keyPath: "id",
          });
        } else {
          store = request.transaction.objectStore(this.#storeName);
        }

        const indexes = ["area", "category", "country", "name"];

        for (const index of indexes) {
          if (!store.indexNames.contains(index)) {
            store.createIndex(index, index, { unique: false });
          }
        }
      };
    });
  }

  replaceRecipes(recipes) {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readwrite");

      const store = transaction.objectStore(this.#storeName);

      transaction.oncomplete = () => {
        resolve(recipes.length);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };

      try {
        store.clear();

        recipes.forEach((recipe) => store.put(recipe));
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    });
  }

  saveRecipe(recipe) {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readwrite");

      const store = transaction.objectStore(this.#storeName);

      store.put(recipe);

      transaction.oncomplete = () => {
        resolve(recipe.id);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
    });
  }

  getRecipe(id) {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readonly");

      const store = transaction.objectStore(this.#storeName);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  checkForRefresh() {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readonly");

      const store = transaction.objectStore(this.#storeName);
      const storedRecipes = store.getAllKeys();

      transaction.oncomplete = async () => {
        try {
          const total = storedRecipes.result.length;

          if (total !== settings.cache.recipeCount) {
            resolve(true);
            return;
          }

          const recipe = await this.getRecipe(storedRecipes.result[0]);
          const lastFetched = recipe?.lastFetched ?? null;

          const needsRefresh =
            !Number.isFinite(lastFetched) ||
            Date.now() - lastFetched >= this.#CACHE_TTL;

          resolve(needsRefresh);
        } catch (error) {
          reject(error);
        }
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
    });
  }

  getCachedRecipes() {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readonly");

      const store = transaction.objectStore(this.#storeName);

      const request = store.getAll();

      transaction.oncomplete = () => {
        resolve(request.result);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
    });
  }

  clearRecipes() {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readwrite");

      const store = transaction.objectStore(this.#storeName);

      store.clear();

      transaction.oncomplete = () => {
        resolve("Database cleared");
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
    });
  }

  close() {
    this.#db?.close();
    this.#db = null;
  }
}
