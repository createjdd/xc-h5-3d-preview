import { deleteBlob, getAll, put, putBlob, putMany, remove } from '@/db/localDb'
import { isPanorama, makeArtwork } from '@/utils/image'

const albums = [
  {
    title: '海岸晨光',
    description: '退潮之后留下的颜色。',
    category: '风景',
    visibility: 'public',
    kind: 'sea',
    colors: ['#16324f', '#c46b4a', '#f0d7b4'],
  },
  {
    title: '城市夜色',
    description: '雨停以后的路口、高架和还亮着的窗户。',
    category: '城市',
    visibility: 'public',
    kind: 'city',
    colors: ['#121826', '#24324a', '#e7c27a'],
  },
  {
    title: '静物研究',
    description: '桌面、器皿和一块被折过的布。',
    category: '静物',
    visibility: 'public',
    kind: 'still',
    colors: ['#6e4b3a', '#d7c3a4', '#f6f1e7'],
  },
  {
    title: '私人旅记',
    description: '还没整理完的旅途，只在自己的相册里可见。',
    category: '人像',
    visibility: 'private',
    kind: 'portrait',
    colors: ['#3d342c', '#a78462', '#f3e6d4'],
  },
]

const titles = {
  海岸晨光: [
    ['退潮后的礁石', '石头还是湿的，天色刚从灰蓝里透出来。', 0.72],
    ['雾里的灯塔', '轮廓比灯光先消失。', 1.35],
    ['午后浅滩', '水很浅，能看见沙子的纹路。', 0.8],
    ['深色海平线', '海和天几乎连在一起。', 1.6],
    ['岸边的白房子', '窗是关着的，墙被晒得很亮。', 0.78],
    ['最后一道暖光', '太阳落到墙的后面之前。', 1],
  ],
  城市夜色: [
    ['雨后路口', '地面比天空更亮。', 0.75],
    ['高架之下', '车灯拉成很短的线。', 1.45],
    ['酒店窗景', '对面楼只亮了三层。', 0.7],
    ['空无一人的月台', '广播已经停了。', 1.2],
    ['霓虹倒影', '字是反的，颜色是对的。', 1],
  ],
  静物研究: [
    ['陶罐与影子', '影子比罐子本身更完整。', 0.82],
    ['一只青瓷杯', '杯口有一圈很浅的光。', 1],
    ['折叠的亚麻布', '折痕刚好把画面分成两半。', 1.25],
    ['窗台柑橘', '下午的光只照到这一只。', 0.76],
  ],
  私人旅记: [
    ['车站的早晨', '人还很少，椅子是凉的。', 0.74],
    ['未寄出的明信片', '地址写了一半。', 1.15],
    ['房间里的椅子', '行李还没打开。', 0.86],
  ],
}

export async function seedIfEmpty() {
  const existing = await getAll('albums')
  if (existing.length) return

  const now = Date.now()
  const albumRecords = []
  const photoRecords = []

  for (let albumIndex = 0; albumIndex < albums.length; albumIndex += 1) {
    const source = albums[albumIndex]
    const albumId = crypto.randomUUID()
    const shots = titles[source.title]
    let coverPhotoId = ''
    for (let index = 0; index < shots.length; index += 1) {
      const [title, description, aspect] = shots[index]
      const photoId = crypto.randomUUID()
      const artwork = await makeArtwork({
        seed: albumIndex * 100 + index * 17 + 3,
        kind: source.kind,
        colors: source.colors,
        aspect,
      })
      await putBlob(`${photoId}:thumb`, artwork.thumb)
      await putBlob(`${photoId}:full`, artwork.full)
      if (!coverPhotoId) coverPhotoId = photoId
      photoRecords.push({
        id: photoId,
        albumId,
        title,
        description,
        width: artwork.width,
        height: artwork.height,
        view: 'flat',
        span: 0,
        order: index,
        favorite: index === 0 && source.visibility === 'public',
        status: 'ready',
        progress: 100,
        errorMessage: '',
        createdAt: now - (albumIndex * 20 + shots.length - index) * 3600_000,
        updatedAt: now,
      })
    }
    albumRecords.push({
      id: albumId,
      title: source.title,
      description: source.description,
      category: source.category,
      visibility: source.visibility,
      coverPhotoId,
      createdAt: now - albumIndex * 86_400_000,
      updatedAt: now - albumIndex * 86_400_000,
    })
  }

  await putMany('photos', photoRecords)
  await putMany('albums', albumRecords)
  const coast = albumRecords.find((album) => album.title === '海岸晨光')
  if (coast) await insertSamplePanorama(coast.id, photoRecords.filter((photo) => photo.albumId === coast.id).length)
  localStorage.setItem('lumen-pano-sample', '2')
}

export async function ensurePanoramaSample() {
  await refreshStoredCopy()
  if (localStorage.getItem('lumen-pano-sample') === '2') {
    await dedupeSamplePanorama()
    return
  }
  if (localStorage.getItem('lumen-pano-sample') === 'pending') return
  localStorage.setItem('lumen-pano-sample', 'pending')
  const albums = await getAll('albums')
  const photos = await getAll('photos')
  if (photos.some((photo) => isPanorama(photo))) {
    await dedupeSamplePanorama()
    await refreshSamplePanorama()
    localStorage.setItem('lumen-pano-sample', '2')
    return
  }
  const album = albums.find((item) => item.title === '海岸晨光' && item.visibility === 'public')
    || albums.find((item) => item.visibility === 'public')
    || albums[0]
  if (!album) {
    localStorage.removeItem('lumen-pano-sample')
    return
  }
  const count = photos.filter((photo) => photo.albumId === album.id).length
  await insertSamplePanorama(album.id, count)
  localStorage.setItem('lumen-pano-sample', '2')
}

async function refreshStoredCopy() {
  const albums = await getAll('albums')
  for (const album of albums) {
    if (typeof album.description === 'string' && album.description.includes('展厅最里侧')) {
      album.description = '退潮之后留下的颜色。'
      await put('albums', album)
    }
  }
}

async function refreshSamplePanorama() {
  const photos = await getAll('photos')
  const sample = photos.find((photo) => photo.title === '环顾海岸' && photo.view === 'sphere')
  if (!sample) return
  const artwork = await makeArtwork({
    seed: 77,
    kind: 'sea',
    colors: ['#16324f', '#e7a07a', '#10141a'],
    aspect: 2,
    panorama: true,
  })
  await putBlob(`${sample.id}:thumb`, artwork.thumb)
  await putBlob(`${sample.id}:full`, artwork.full)
}

async function dedupeSamplePanorama() {
  const photos = await getAll('photos')
  const samples = photos.filter((photo) => photo.title === '环顾海岸' && photo.view === 'sphere')
  for (const extra of samples.slice(1)) {
    await deleteBlob(`${extra.id}:thumb`)
    await deleteBlob(`${extra.id}:full`)
    await remove('photos', extra.id)
  }
}

async function insertSamplePanorama(albumId, order) {
  const photoId = crypto.randomUUID()
  const artwork = await makeArtwork({
    seed: 77,
    kind: 'sea',
    colors: ['#16324f', '#e7a07a', '#10141a'],
    aspect: 2,
    panorama: true,
  })
  await putBlob(`${photoId}:thumb`, artwork.thumb)
  await putBlob(`${photoId}:full`, artwork.full)
  await put('photos', {
    id: photoId,
    albumId,
    title: '环顾海岸',
    description: '一张 2:1 的全景，可以拖动环视，滚轮放大。',
    width: artwork.width,
    height: artwork.height,
    view: 'sphere',
    span: Math.PI * 2,
    order,
    favorite: false,
    status: 'ready',
    progress: 100,
    errorMessage: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  })
}
