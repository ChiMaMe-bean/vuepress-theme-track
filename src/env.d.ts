declare module '@track-site' {
  const site: import('./types').TrackSite
  export = site
}
declare module '@temp/search.js' {
  const pages: import('./types').SearchEntry[]
  export default pages
}
