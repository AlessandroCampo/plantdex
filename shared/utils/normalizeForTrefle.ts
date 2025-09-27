export default function (name: string) {
    return name
        .replace(/\s+\(.+?\)/g, '')           // remove parentheticals
        .replace(/\s+[A-Z][a-z]*\.$/, '')     // remove trailing author like "L."
        .replace(/[^A-Za-zÀ-ÿ\s-]/g, '')      // remove punctuation
        .trim()
        .split(/\s+/)
        .slice(0, 2)                           // keep "Genus species"
        .join(' ')
}
