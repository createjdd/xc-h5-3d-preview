import { openDb } from '@/db/localDb'
import { ensurePanoramaSample, seedIfEmpty } from '@/mock/seed'
import { useAlbumsStore } from '@/stores/albums'
import { usePhotosStore } from '@/stores/photos'

export async function initLibrary() {
  await openDb()
  await seedIfEmpty()
  await ensurePanoramaSample()
  await useAlbumsStore().reload()
  await usePhotosStore().reload()
}
