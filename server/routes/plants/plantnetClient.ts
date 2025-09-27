
import { ofetch } from 'ofetch'
import type { H3Event } from 'h3'

export function usePlantnet(event: H3Event) {
    const { plantnet } = useRuntimeConfig(event)
    console.log(plantnet.apiKey);
    return ofetch.create({
        baseURL: plantnet.baseURL,
        query: { "api-key": plantnet.apiKey },

    })
}
