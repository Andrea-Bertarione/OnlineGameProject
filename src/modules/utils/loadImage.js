export default async (url) => {
  return new Promise(r => { let i = new Image(); i.onload = (() => r(i)); i.src = url; });
}