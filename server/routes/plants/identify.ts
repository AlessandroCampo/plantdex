// server/api/plants/identify.post.ts
import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { usePlantnet } from './plantnetClient'
import { useTrefle } from './trefleClient'

export default defineEventHandler(async (event) => {
    const plantNetClient = usePlantnet(event)
    const trefleClient = useTrefle(event);
    const parts = await readMultipartFormData(event)

    if (!parts?.length) {
        throw createError({ statusCode: 400, statusMessage: 'No files received' })
    }

    const fd = new FormData()
    for (const part of parts) {
        if (part.filename) {
            const blob = new Blob([part.data], { type: part.type || 'application/octet-stream' })
            fd.append('images', blob, part.filename)
        } else if (part.name) {
            fd.append(part.name, part.data.toString())
        }
    }

    const { bestMatch } = await plantNetClient('/identify/all', { method: 'POST', body: fd });

    if (!bestMatch) throw createError({ statusCode: 400, statusMessage: "No result" });

    const normalized = bestMatch.replace(/\s+\(.+?\)/g, '')           // remove parentheticals
        .replace(/\s+[A-Z][a-z]*\.$/, '')     // remove trailing author like "L."
        .replace(/[^A-Za-zÀ-ÿ\s-]/g, '')      // remove punctuation
        .trim()
        .split(/\s+/)
        .slice(0, 2)                           // keep "Genus species"
        .join(' ')

    const { data } = await trefleClient('plants', { query: { 'filter[scientific_name]': normalized } })
    if (!data || !data.length) return null;

    const first = data[0];

    const {
        id,
        common_name,
        scientific_name,
        slug,
        image_url,
        family,
        genus,
    } = first

    return { id, common_name, scientific_name, slug, image_url, family, genus }


})