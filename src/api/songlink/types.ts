export interface SongLinkData {
  provider?: SongLinkProvider;
  type?: "song" | "album" | string;
  id?: string;

  title?: string;
  artistName?: string;
  artistIds?: string[];

  albumId?: string;

  thumbnail: {
    url?: string;
    width?: number;
    height?: number;
  };

  links?: SongLinkDataLink[];

  duration?: number;
  explicitness?: "not_explicit" | string;
  releaseDate?: SongLinkReleaseDate;

  isrc?: string;
  songLinkUrl?: string;
}

export interface SongLinkDataLink {
  displayName?: string;
  platform: SongLinkPlatform;
  uniqueId?: string;
  country?: string;
  url?: string;
  nativeAppUriDesktop?: string;
}

export interface SongLinkResponse {
  props?: {
    pageProps?: {
      pageData?: SongLinkPageData;
      cookies?: Record<string, string>;
    };
    __N_SSP?: boolean;
  };
  page?: string;
  query?: {
    pages?: string[];
  };
  buildId?: string;
  isFallback?: boolean;
  dynamicIds?: number[];
  gssp?: boolean;
  scriptLoader?: unknown[];
}

export interface SongLinkPageData {
  pageId?: string;
  entityUniqueId?: string;
  sections?: SongLinkSection[];
  entityData?: SongLinkEntity;
  pageUrl?: string;
  facebookPixelId?: string | null;
}

export interface SongLinkSection {
  title?: string;
  artistName?: string;
  thumbnailUrl?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  description?: string;
  sectionId?: string;
  show?: boolean;

  displayName?: string;
  links?: SongLinkLink[];

  url?: string;
  uniqueId?: string;
}

export interface SongLinkLink {
  displayName?: string;
  linkId?: string;
  platform?: SongLinkPlatform;
  show?: boolean;
  uniqueId?: string;
  country?: string;
  url?: string;
  nativeAppUriDesktop?: string;
}

export interface SongLinkEntity {
  provider?: SongLinkProvider;
  type?: SongLinkEntityType;
  id?: string;
  title?: string;
  artistName?: string;
  thumbnailUrl?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  duration?: number;

  trackNumber?: number;
  discNumber?: number;
  albumId?: string;

  artistIds?: string[];
  description?: string;
  explicitness?: "not_explicit" | string;
  isrc?: string;

  releaseDate?: SongLinkReleaseDate;
}

export interface SongLinkReleaseDate {
  year?: number;
  month?: number;
  day?: number;
  hour?: number;
  minute?: number;
}

export type SongLinkEntityType =
  "song" | "album" | "artist" | "podcast" | string;

export type SongLinkProvider =
  | "amazon"
  | "audius"
  | "boomplay"
  | "pandora"
  | "soundcloud"
  | "spotify"
  | "yandex"
  | "youtube"
  | string;

export type SongLinkPlatform =
  | "amazonMusic"
  | "amazonStore"
  | "anghami"
  | "audiomack"
  | "audius"
  | "boomplay"
  | "itunes"
  | "napster"
  | "pandora"
  | "soundcloud"
  | "spinrilla"
  | "spotify"
  | "yandex"
  | "youtube"
  | "youtubeMusic"
  | string;
