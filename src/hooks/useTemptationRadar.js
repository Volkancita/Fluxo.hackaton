import { useState, useEffect, useRef, useCallback } from 'react';
import { formatARS } from '@/utils/fluxoUtils';

const STORAGE_KEY = 'fluxo_radar_enabled';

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

// Consulta shoppings, tiendas y locales gastronómicos reales alrededor del GPS
async function buscarComerciosRealesCercanos(lat, lng, radio = 200) {
  const query = `
    [out:json][timeout:6];
    (
      node(around:${radio},${lat},${lng})["shop"]["name"];
      way(around:${radio},${lat},${lng})["shop"]["name"];
      node(around:${radio},${lat},${lng})["amenity"~"cafe|restaurant|fast_food|bar|ice_cream"]["name"];
      way(around:${radio},${lat},${lng})["amenity"~"cafe|restaurant|fast_food|bar|ice_cream"]["name"];
    );
    out center 15;
  `;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
    });
    if (!res.ok) return [];
    const data = await res.json();

    return (data.elements || [])
      .map((el) => {
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!elLat || !elLng || !el.tags?.name) return null;

        const esShopping =
          el.tags.shop === 'mall' || el.tags.shop === 'department_store';

        return {
          id: `osm-${el.id}`,
          nombre: el.tags.name,
          rubro: el.tags.shop || el.tags.amenity || 'Comercio local',
          lat: elLat,
          lng: elLng,
          radioMetros: esShopping ? 220 : 100,
          gastoTipico: esShopping ? 42000 : 25000,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function evaluarEstadoFluxy(comercio, quedaHoy, margenDiario) {
  const margenAgotado = margenDiario > 0 && quedaHoy <= 0;
  const pctRestante =
    margenDiario > 0
      ? Math.max(0, Math.min(100, Math.round((quedaHoy / margenDiario) * 100)))
      : quedaHoy > 0
      ? 100
      : 0;

  if (margenAgotado || quedaHoy <= 0) {
    return {
      variant: 'shield',
      pctRestante: 0,
      titulo: `Modo escudo activo en ${comercio.nombre}`,
      mensaje: `Tu cupo diario seguro de hoy ya está completo. Si hacés una compra acá, Fluxo la va a absorber suavemente en los próximos días.`,
    };
  }

  if (pctRestante < 20 || quedaHoy < comercio.gastoTipico * 0.5) {
    return {
      variant: 'cautious',
      pctRestante,
      titulo: `Pausa consciente en ${comercio.nombre}`,
      mensaje: `Hoy te quedan ${formatARS(quedaHoy)} disponibles de tu margen seguro (${formatARS(
        margenDiario
      )}). Tomate un minuto para elegir lo que realmente suma.`,
    };
  }

  return {
    variant: 'happy',
    pctRestante,
    titulo: `Margen saludable en ${comercio.nombre}`,
    mensaje: `Contás con ${formatARS(quedaHoy)} disponibles hoy dentro de tu margen diario seguro. Disfrutá la visita con tranquilidad.`,
  };
}

export function useTemptationRadar({ quedaHoy = 0, margenDiario = 0, umbralSegundos = 8 }) {
  const [activo, setActivo] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [comerciosCercanos, setComerciosCercanos] = useState([]);
  const [coordsActuales, setCoordsActuales] = useState(null);
  const [comercioDetectado, setComercioDetectado] = useState(null);
  const [distanciaActual, setDistanciaActual] = useState(null);
  const [segundosPermanencia, setSegundosPermanencia] = useState(0);
  const [alertaDisparada, setAlertaDisparada] = useState(null);
  const [alertaDescartada, setAlertaDescartada] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [permisoNotif, setPermisoNotif] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const yaNotificoRef = useRef(false);
  const descartadoComercioIdRef = useRef(null);
  const ultimaConsultaOsmRef = useRef(null);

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
      descartadoComercioIdRef.current = null;
      setAlertaDescartada(false);
      setSegundosPermanencia(0);
      await solicitarPermisoNotificaciones();
    } else {
      setComercioDetectado(null);
      setSegundosPermanencia(0);
      setAlertaDisparada(null);
      setAlertaDescartada(false);
      descartadoComercioIdRef.current = null;
    }
  }, [activo, solicitarPermisoNotificaciones]);

  const dispararAlerta = useCallback(
    (comercio) => {
      if (yaNotificoRef.current || descartadoComercioIdRef.current === comercio.id) return;
      yaNotificoRef.current = true;

      const estadoFluxy = evaluarEstadoFluxy(comercio, quedaHoy, margenDiario);

      setAlertaDisparada({
        comercio,
        variant: estadoFluxy.variant,
        pctRestante: estadoFluxy.pctRestante,
        titulo: estadoFluxy.titulo,
        mensaje: estadoFluxy.mensaje,
        hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
      });

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(`Fluxy • ${estadoFluxy.titulo}`, {
            body: estadoFluxy.mensaje,
            tag: 'fluxo-radar-alert',
          });
        } catch {
          // Respaldo visual mediante RadarBanner
        }
      }
    },
    [quedaHoy, margenDiario]
  );

  const cerrarAlerta = useCallback(() => {
    if (comercioDetectado?.id) {
      descartadoComercioIdRef.current = comercioDetectado.id;
    }
    setAlertaDisparada(null);
    setAlertaDescartada(true);
    setComercioDetectado(null);
    setSegundosPermanencia(0);
  }, [comercioDetectado]);

  // 1. Consulta comercios y shoppings reales alrededor del GPS
  useEffect(() => {
    if (!activo || !coordsActuales) return;

    const prev = ultimaConsultaOsmRef.current;
    if (prev && distanciaMetros(prev.lat, prev.lng, coordsActuales.lat, coordsActuales.lng) < 120) {
      return;
    }

    ultimaConsultaOsmRef.current = coordsActuales;
    buscarComerciosRealesCercanos(coordsActuales.lat, coordsActuales.lng, 220).then((reales) => {
      setComerciosCercanos(reales);
    });
  }, [activo, coordsActuales]);

  // 2. Escucha continua del GPS real
  useEffect(() => {
    if (!activo) return;
    if (!('geolocation' in navigator)) {
      setGpsError('Tu navegador no soporta geolocalización.');
      return;
    }

    setGpsError(null);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoordsActuales({ lat: latitude, lng: longitude });
        setGpsError(null);

        let masCercano = null;
        let menorDist = Infinity;

        for (const c of comerciosCercanos) {
          const d = distanciaMetros(latitude, longitude, c.lat, c.lng);
          if (d < menorDist) {
            menorDist = d;
            masCercano = c;
          }
        }

        setDistanciaActual(menorDist < Infinity ? Math.round(menorDist) : null);

        if (masCercano && menorDist <= masCercano.radioMetros) {
          if (descartadoComercioIdRef.current === masCercano.id) {
            return;
          }

          setComercioDetectado((prev) => {
            if (prev?.id !== masCercano.id) {
              yaNotificoRef.current = false;
              setAlertaDescartada(false);
              setSegundosPermanencia(0);
            }
            return masCercano;
          });
        } else {
          descartadoComercioIdRef.current = null;
          setComercioDetectado(null);
          setSegundosPermanencia(0);
          setAlertaDisparada(null);
          setAlertaDescartada(false);
          yaNotificoRef.current = false;
        }
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? 'Permiso de ubicación denegado. Habilitalo en el navegador.'
            : 'Esperando señal GPS real...'
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [activo, comerciosCercanos]);

  // 3. Cronómetro de permanencia en el comercio real
  useEffect(() => {
    if (!activo || !comercioDetectado || alertaDescartada) return;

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
  }, [activo, comercioDetectado, alertaDescartada, umbralSegundos, dispararAlerta]);

  return {
    activo,
    toggleActivo,
    coordsActuales,
    comercioDetectado,
    distanciaActual,
    segundosPermanencia,
    umbralSegundos,
    alertaDisparada,
    alertaDescartada,
    gpsError,
    permisoNotif,
    solicitarPermisoNotificaciones,
    cerrarAlerta,
  };
}