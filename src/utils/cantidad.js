export function cantidad(valor, singular, plural) {
  return `${valor} ${valor === 1 ? singular : plural}`
}
