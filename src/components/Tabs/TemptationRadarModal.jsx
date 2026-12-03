import { useState, useEffect, useRef, useCallback } from 'react';
import { formatARS } from '@/utils/fluxoUtils';

const STORAGE_KEY = 'fluxo_radar_enabled';
const CUSTOM_PLACE_KEY = 'fluxo_radar_custom_place';

const COMERCIOS_BASE = [
  {
    id: 'unicenter',
    nombre: 'Unicenter Shopping',
    rubro: 'Indumentaria y shopping',
    lat: -34.5086,
    lng: -58.5236,
    radioMetros: 220,
    gastoTipico: 45000,
  },
  {
    id: 'soleil',
    nombre: 'Soleil Premium Outlet',
    rubro: 'Outlets y calzado',
    lat: -34.4868,
    lng: -58.5872,
    radioMetros: 220,
    gastoTipico: 38000,
  },
  {
    id: 'dot',
    nombre: 'Dot Baires Shopping',
    rubro: 'Shopping y gastronomía',
    lat: -34.5461,
    lng: -58.4883,
    radioMetros: 220,
    gastoTipico: 42000,
  },
  {
    id: 'palermo',
    nombre: 'Alto Palermo / Zona Comercial',
    rubro: 'Indumentaria y café',
    lat: -34.5882,
    lng: -58.4106,
    radioMetros: 200,
    gastoTipico: 35000,
  },
];

function distanciaMetros(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useTemptationRadar({ quedaHoy = 0, umbralSegundos = 8 }) {
  // Activo por defecto para la demo
  const [activo, setActivo] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [comercioPersonalizado, setComercioPersonalizado] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PLACE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [coordsActuales, setCoordsActuales] = useState(null);
  const [comercioDetectado, setComercioDetectado] = useState(null);
  const [distanciaActual, setDistanciaActual] = useState(null);
  const [segundosPermanencia, setSegundosPermanencia] = useState(0);
  const [alertaDisparada, setAlertaDisparada] = useState(null);
  const [gpsError, setGpsError] = useState(null);
  const [permisoNotif, setPermisoNotif] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const yaNotificoRef = useRef(false);

  const solicitarPermisoNotificaciones = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission === 'granted') {
      setPermisoNotif('granted');
      return 'granted';
    }
    const res = await Notification.requestPermission();
    setPermisoNotif(res);
    return res;
  }, []);

  const toggleActivo = useCallback(async () => {
    const nuevoEstado = !activo;
    setActivo(nuevoEstado);
    localStorage.setItem(STORAGE_KEY, String(nuevoEstado));

    if (nuevoEstado) {
      yaNotificoRef.current = false;
      setSegundosPermanencia(0);
      await solicitarPermisoNotificaciones();
    } else {
      setComercioDetectado(null);
      setSegundosPermanencia(0);
      setAlertaDisparada(null);
    }
  }, [activo, solicitarPermisoNotificaciones]);

  // Guardar las coordenadas actuales (o del mock GPS) como un comercio de prueba
  const fijarUbicacionComoComercio = useCallback((nombre = 'Local Comercial (Demo)') => {
    if (!coordsActuales) return false;
    const nuevo = {
      id: 'custom-demo',
      nombre,
      rubro: 'Zona monitoreada en vivo',
      lat: coordsActuales.lat,
      lng: coordsActuales.lng,
      radioMetros: 180,
      gastoTipico: 30000,
    };
    setComercioPersonalizado(nuevo);
    localStorage.setItem(CUSTOM_PLACE_KEY, JSON.stringify(nuevo));
    yaNotificoRef.current = false;
    setSegundosPermanencia(0);
    return true;
  }, [coordsActuales]);

  const dispararAlerta = useCallback(
    (comercio) => {
      if (yaNotificoRef.current) return;
      yaNotificoRef.current = true;

      const mensaje = `Llevás 15 min en ${comercio.nombre}. Tu cupo disponible hoy es ${formatARS(
        quedaHoy
      )}. ¿Simulamos el impacto antes de comprar?`;

      setAlertaDisparada({
        comercio,
        mensaje,
        hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      });

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(`Fluxy • Radar en ${comercio.nombre}`, {
            body: mensaje,
            tag: 'fluxo-radar-alert',
          });
        } catch {
          // El banner in-app asegura visibilidad en cualquier dispositivo
        }
      }
    },
    [quedaHoy]
  );

  // Escucha continua de GPS (compatible con Mock Location / DevTools Sensors)
  useEffect(() => {
    if (!activo) return;
    if (!('geolocation' in navigator)) {
      setGpsError('Tu navegador no soporta geolocalización.');
      return;
    }

    setGpsError(null);
    const listaComercios = comercioPersonalizado
      ? [comercioPersonalizado, ...COMERCIOS_BASE]
      : COMERCIOS_BASE;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoordsActuales({ lat: latitude, lng: longitude });
        setGpsError(null);

        let masCercano = null;
        let menorDist = Infinity;

        for (const c of listaComercios) {
          const d = distanciaMetros(latitude, longitude, c.lat, c.lng);
          if (d < menorDist) {
            menorDist = d;
            masCercano = c;
          }
        }

        setDistanciaActual(Math.round(menorDist));

        if (masCercano && menorDist <= masCercano.radioMetros) {
          setComercioDetectado((prev) => {
            if (prev?.id !== masCercano.id) {
              yaNotificoRef.current = false;
              setSegundosPermanencia(0);
            }
            return masCercano;
          });
        } else {
          setComercioDetectado(null);
          setSegundosPermanencia(0);
          yaNotificoRef.current = false;
        }
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? 'Permiso de ubicación denegado. Habilitalo en el navegador.'
            : 'Esperando señal de ubicación...'
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0, // Sin caché: toma al instante el cambio de ubicación externa
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [activo, comercioPersonalizado]);

  // Cronómetro de permanencia dentro de la zona comercial
  useEffect(() => {
    if (!activo || !comercioDetectado) return;

    const timer = setInterval(() => {
      setSegundosPermanencia((prev) => {
        const next = prev + 1;
        if (next >= umbralSegundos) {
          dispararAlerta(comercioDetectado);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activo, comercioDetectado, umbralSegundos, dispararAlerta]);

  return {
    activo,
    toggleActivo,
    coordsActuales,
    comercioDetectado,
    distanciaActual,
    segundosPermanencia,
    umbralSegundos,
    alertaDisparada,
    gpsError,
    permisoNotif,
    solicitarPermisoNotificaciones,
    fijarUbicacionComoComercio,
    cerrarAlerta: () => setAlertaDisparada(null),
  };
}