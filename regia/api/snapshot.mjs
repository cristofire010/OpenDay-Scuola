import { handler } from './lib.mjs'

export const config = { runtime: 'edge' }

export default async function GET(request) {
  return handler.fetch(request, process.env)
}
