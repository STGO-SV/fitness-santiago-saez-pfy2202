export function rutasApi(base = import.meta.env.BASE_URL) {
  const raiz = new URL(base, globalThis.location.origin)
  return {
    catalogo: new URL('api/entrenamientos', raiz).href,
    detalle: new URL('graphql', raiz).href,
  }
}
