const trazos = {
  flecha: 'M4 12h15m-6-6 6 6-6 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  cerrar: 'm6 6 12 12M18 6 6 18',
  fuerza: 'm5 8-2 2v4l2 2m14-8 2 2v4l-2 2M7 6h2v12H7zm8 0h2v12h-2zM9 12h6',
  cardio: 'M2 12h5l3-7 4 14 3-7h5',
  movilidad: 'M10 4h4m-2 0v16m-5-5-5-3 5-3m10 0 5 3-5 3M2 12h20',
  resistencia: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  reloj: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  buscar: 'm16 16 4 4m-3-9a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  calorias:
    'M12 3c1 4 6 6 6 12a6 6 0 1 1-12 0c0-3 2-5 4-7 0 3 1 4 2 4 2-2 2-5 0-9Z',
  ejercicios: 'M9 6h11M9 12h11M9 18h11M4 6h1m-1 6h1m-1 6h1',
}

export default function Icono({ nombre }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={trazos[nombre]} />
    </svg>
  )
}
