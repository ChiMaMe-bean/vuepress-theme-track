import type {Component} from 'vue'

export interface SearchEntry {
  title: string
  path: string
  text: string
}

export interface TrackSite {
  Home: Component
  Download: Component
  ChapterLinks: Component
  Footer: Component
  brand: string
  logo: string
  github: string
  downloadPath: string
  navigation: readonly (readonly [string, string])[]
  currentLink(path: string): string
  orderChapters(pages: SearchEntry[]): SearchEntry[]
}
