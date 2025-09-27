
import { ofetch } from 'ofetch'
import type { H3Event } from 'h3'

export function useTrefle(event: H3Event) {
    const { trefle } = useRuntimeConfig(event)
    return ofetch.create({
        baseURL: trefle.baseURL,
        query: { token: trefle.apiToken },
        onResponseError(ctx) {
            console.error('Trefle error', ctx.response?.status, ctx.response?._data)
        }
    })
}
