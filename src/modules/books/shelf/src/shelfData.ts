// The room passes its records and local cover URLs directly to the shelf.
export const SHELF_CONTENT = { books: [], shelf: 'athenaeum', colorMode: 'light', useVitsoeShelf: true }
export const coverInfo = (_book: {id:string}): {path:string, aspectRatio:number} | undefined => undefined
