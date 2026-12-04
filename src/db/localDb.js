const DB_NAME = 'lumen-gallery'
const DB_VERSION = 1

let dbPromise

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error || new Error('transaction aborted'))
  })
}

export function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains('albums')) db.createObjectStore('albums', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' })
        if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs')
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  return dbPromise
}

export async function getAll(storeName) {
  const db = await openDb()
  return requestToPromise(db.transaction(storeName, 'readonly').objectStore(storeName).getAll())
}

export async function put(storeName, value) {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readwrite')
  tx.objectStore(storeName).put(value)
  return txDone(tx)
}

export async function putMany(storeName, values) {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readwrite')
  const store = tx.objectStore(storeName)
  values.forEach((value) => store.put(value))
  return txDone(tx)
}

export async function remove(storeName, id) {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readwrite')
  tx.objectStore(storeName).delete(id)
  return txDone(tx)
}

export async function putBlob(key, blob) {
  const db = await openDb()
  const tx = db.transaction('blobs', 'readwrite')
  tx.objectStore('blobs').put(blob, key)
  return txDone(tx)
}

export async function getBlob(key) {
  const db = await openDb()
  return requestToPromise(db.transaction('blobs', 'readonly').objectStore('blobs').get(key))
}

export async function deleteBlob(key) {
  const db = await openDb()
  const tx = db.transaction('blobs', 'readwrite')
  tx.objectStore('blobs').delete(key)
  return txDone(tx)
}
