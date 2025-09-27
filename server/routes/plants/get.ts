import { useTrefle } from "./trefleClient"

export default defineEventHandler(async (event) => {
    const client = useTrefle(event);
    const { data } = await client('/plants');
    return data;
})