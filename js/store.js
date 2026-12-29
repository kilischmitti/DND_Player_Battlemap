/* Kriegsrat: lokale Speicherung in IndexedDB (Karten) mit JSON-Export/-Import als Sicherung. */
(function (root) {
  'use strict';
  var DB = 'kriegsrat', VER = 2, dbp = null, mem = { scenes: {}, meta: {}, images: {} }, memOnly = false;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve) {
      if (!root.indexedDB) { memOnly = true; return resolve(null); }
      var req;
      try { req = root.indexedDB.open(DB, VER); } catch (e) { memOnly = true; return resolve(null); }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('scenes')) db.createObjectStore('scenes', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
        if (!db.objectStoreNames.contains('images')) db.createObjectStore('images');
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { memOnly = true; resolve(null); };
    });
    return dbp;
  }

  function run(store, mode, fn) {
    return open().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, mode), st = tx.objectStore(store), req = fn(st);
        tx.oncomplete = function () { resolve(req ? req.result : undefined); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  }

  var api = {
    isMemoryOnly: function () { return open().then(function () { return memOnly; }); },
    putScene: function (data) {
      mem.scenes[data.id] = data;
      return run('scenes', 'readwrite', function (st) { return st.put(data); });
    },
    getScene: function (id) {
      return run('scenes', 'readonly', function (st) { return st.get(id); }).then(function (r) { return memOnly ? mem.scenes[id] || null : r || null; });
    },
    allScenes: function () {
      return run('scenes', 'readonly', function (st) { return st.getAll(); }).then(function (r) {
        return memOnly ? Object.keys(mem.scenes).map(function (k) { return mem.scenes[k]; }) : (r || []);
      });
    },
    deleteScene: function (id) {
      delete mem.scenes[id];
      return run('scenes', 'readwrite', function (st) { return st.delete(id); });
    },
    putImage: function (id, dataUrl) {
      mem.images[id] = dataUrl;
      return run('images', 'readwrite', function (st) { return st.put(dataUrl, id); });
    },
    getImage: function (id) {
      return run('images', 'readonly', function (st) { return st.get(id); }).then(function (r) { return memOnly ? mem.images[id] || null : r || null; });
    },
    deleteImage: function (id) {
      delete mem.images[id];
      return run('images', 'readwrite', function (st) { return st.delete(id); });
    },
    pruneImages: function (used) {
      return open().then(function () {
        if (memOnly) { Object.keys(mem.images).forEach(function (k) { if (!used[k]) delete mem.images[k]; }); return; }
        return run('images', 'readonly', function (st) { return st.getAllKeys(); }).then(function (keys) {
          return Promise.all((keys || []).filter(function (k) { return !used[k]; }).map(function (k) { return api.deleteImage(k); }));
        });
      });
    },
    setMeta: function (k, v) {
      mem.meta[k] = v;
      return run('meta', 'readwrite', function (st) { return st.put(v, k); });
    },
    delMeta: function (k) {
      delete mem.meta[k];
      return run('meta', 'readwrite', function (st) { return st.delete(k); });
    },
    getMeta: function (k) {
      return run('meta', 'readonly', function (st) { return st.get(k); }).then(function (r) { return memOnly ? mem.meta[k] : r; });
    }
  };
  root.RFStore = api;
})(window);
