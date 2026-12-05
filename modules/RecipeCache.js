// TODO Implement saveRecipes, cache expiration, duplication, and other functions

export default class RecipeCache {
  #db = null;
  #dbName = "RecipesDB";
  #version = 1;
  #storeName = "recipes";
  #CACHE_TTL = 24 * 60 * 60 * 1000;

  open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.#dbName, this.#version);

      request.onerror = () => {
        reject(request.error);
      };

      request.onsuccess = () => {
        this.#db = request.result;
        console.log("Database opened successfully");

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

  // TODO
  saveRecipes(recipes) {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readwrite");

      const store = transaction.objectStore(this.#storeName);

      recipes.forEach((recipe) => store.put(recipe));

      transaction.oncomplete = () => {
        resolve(`Recipes added ${recipes.length}`);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(transaction.error);
      };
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

  checkForRecipes() {
    return new Promise((resolve, reject) => {
      const transaction = this.#db.transaction(this.#storeName, "readonly");

      const store = transaction.objectStore(this.#storeName);
      const allRecipes = store.getAllKeys();

      transaction.oncomplete = () => {
        resolve(allRecipes.result.length);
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
}
