// Telefonda çekilen fotoğrafı ~200 KB'a küçült; yeniden kodlama EXIF'teki konum bilgisini de siler.
export async function kucult(dosya, enFazla = 1280) {
  const resim = await createImageBitmap(dosya)
  const oran = Math.min(1, enFazla / Math.max(resim.width, resim.height))
  const tuval = document.createElement('canvas')
  tuval.width = Math.round(resim.width * oran)
  tuval.height = Math.round(resim.height * oran)
  tuval.getContext('2d').drawImage(resim, 0, 0, tuval.width, tuval.height)
  const blob = await new Promise((r) => tuval.toBlob(r, 'image/jpeg', 0.7))
  return new File([blob], 'foto.jpg', { type: 'image/jpeg' })
}
