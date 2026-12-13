import { User } from "@bot/types";
import { Track } from "@entities/track";
import { LocaleDefinition } from "@locales";
import { LimitInfo } from "@features/limits";
import { QueueRequester } from "@features/queue";

const locale: LocaleDefinition = {
  sr: {
    noArgs: "Proporciona el nombre de una canción o una URL",
    trackNotFound: "No se encontró ninguna canción",
    tracksNotFound: "No se pudieron encontrar canciones",

    addedTrack: (track: Track) => `Se añadió "${track.title}" a la cola`,
    addedTracks: (count: number) => `${count} canciones añadidas a la cola`,

    userAddedTrack: (user: User, track: Track) =>
      `${user.displayName} añadió "${track.title}" a la cola`,
    userAddedTracks: (user: User, count: number) =>
      `${user.displayName} añadió ${count} canciones a la cola`,

    userLimit: (limit: LimitInfo) =>
      `Has alcanzado el límite de ${limit.max} canciones`,
    queueLimit: (limit: LimitInfo) =>
      `La cola está llena (máximo ${limit.max} canciones)`,
  },

  rr: {
    invalidSource:
      "Proporciona un enlace de Spotify a un artista, una playlist o un álbum",
    playlistNotFound: "Playlist no encontrada o no disponible",
    albumNotFound: "Álbum no encontrado o no disponible",
    artistNotFound: "Artista no encontrado o no disponible",
    noAvailableCandidates: "No hay canciones disponibles para añadir",

    addedTrack: (track: Track) =>
      `Se seleccionó "${track.title}" al azar y se añadió a la cola`,
    userAddedTrack: (user: User, track: Track) =>
      `${user.displayName} seleccionó "${track.title}" al azar y lo añadió a la cola`,
  },

  song: {
    noSongPlaying: "No hay ninguna canción reproduciéndose",

    nowPlaying: (name: string, artists: string, requester?: QueueRequester | null) =>
      `"${name}"` +
      (!!artists ? ` de ${artists}` : "") +
      (requester?.userName ? ` | Solicitada por @${requester.userName}` : ""),
  },

  rm: {
    emptyQueue: "Tu cola está vacía",
    trackNotFound: "Canción no encontrada",

    trackDeleted: (track: Track) => `Se eliminó la canción "${track.title}"`,
  },

  clear: {
    cleared: "Se ha vaciado la cola de Spotify",
  },

  prev: {
    success: "Se cambió a la canción anterior",
    notPlayingTrack: "No hay ninguna canción reproduciéndose",
    noPrevTrack: "No hay ninguna canción anterior a la que cambiar",
  },

  next: {
    success: "Se cambió a la canción siguiente",
    notPlayingTrack: "No hay ninguna canción reproduciéndose",
    noNextTrack: "No hay ninguna canción siguiente a la que cambiar",
  },

  volume: {
    current: (volume: number) => `Volumen actual: ${volume}%`,
    updated: (previousVolume: number, volume: number) =>
      `Volumen: ${previousVolume}% -> ${volume}%`,
  },

  internal: {
    error: "Se ha producido un error interno",
    noArtist: "Error interno: no se encontró ningún artista",
    permissionDenied: "No tienes permiso para usar este comando",
  },
};

export default locale;
