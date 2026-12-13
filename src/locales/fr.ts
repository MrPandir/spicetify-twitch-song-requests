import { User } from "@bot/types";
import { Track } from "@entities/track";
import { LocaleDefinition } from "@locales";
import { LimitInfo } from "@features/limits";
import { QueueRequester } from "@features/queue";

const locale: LocaleDefinition = {
  sr: {
    noArgs: "Veuillez fournir le nom d’un morceau ou une URL",
    trackNotFound: "Aucun morceau trouvé",
    tracksNotFound: "Impossible de trouver des morceaux",

    addedTrack: (track: Track) => `"${track.title}" ajouté à la file d’attente`,
    addedTracks: (count: number) => `${count} morceaux ajoutés à la file d’attente`,

    userAddedTrack: (user: User, track: Track) =>
      `${user.displayName} a ajouté "${track.title}" à la file d’attente`,
    userAddedTracks: (user: User, count: number) =>
      `${user.displayName} a ajouté ${count} morceaux à la file d’attente`,

    userLimit: (limit: LimitInfo) =>
      `Vous avez atteint la limite de ${limit.max} morceaux`,
    queueLimit: (limit: LimitInfo) =>
      `La file d’attente est pleine (${limit.max} morceaux maximum)`,
  },

  rr: {
    invalidSource:
      "Fournissez un lien Spotify vers un artiste, une playlist ou un album",
    playlistNotFound: "Playlist introuvable ou indisponible",
    albumNotFound: "Album introuvable ou indisponible",
    artistNotFound: "Artiste introuvable ou indisponible",
    noAvailableCandidates: "Aucun morceau disponible à ajouter",

    addedTrack: (track: Track) =>
      `"${track.title}" sélectionné aléatoirement et ajouté à la file d’attente`,
    userAddedTrack: (user: User, track: Track) =>
      `${user.displayName} a sélectionné "${track.title}" aléatoirement et l’a ajouté à la file d’attente`,
  },

  song: {
    noSongPlaying: "Aucun morceau n’est en cours de lecture",

    nowPlaying: (name: string, artists: string, requester?: QueueRequester | null) =>
      `"${name}"` +
      (!!artists ? ` par ${artists}` : "") +
      (requester?.userName ? ` | Demandé par @${requester.userName}` : ""),
  },

  rm: {
    emptyQueue: "Votre file d’attente est vide",
    trackNotFound: "Morceau introuvable",

    trackDeleted: (track: Track) => `Morceau "${track.title}" supprimé`,
  },

  clear: {
    cleared: "La file d’attente Spotify a été vidée",
  },

  prev: {
    success: "Passage au morceau précédent",
    notPlayingTrack: "Aucun morceau n’est en cours de lecture",
    noPrevTrack: "Il n’y a pas de morceau précédent",
  },

  next: {
    success: "Passage au morceau suivant",
    notPlayingTrack: "Aucun morceau n’est en cours de lecture",
    noNextTrack: "Il n’y a pas de morceau suivant",
  },

  volume: {
    current: (volume: number) => `Volume actuel : ${volume}%`,
    updated: (previousVolume: number, volume: number) =>
      `Volume : ${previousVolume}% -> ${volume}%`,
  },

  internal: {
    error: "Une erreur interne s’est produite",
    noArtist: "Erreur interne : aucun artiste trouvé",
    permissionDenied: "Vous n’êtes pas autorisé à utiliser cette commande",
  },
};

export default locale;
