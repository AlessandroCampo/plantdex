<template>
    <div class="mx-auto max-w-xl px-4 pt-10 pb-24">
        <!-- Header -->
        <div class="text-center mb-6">
            <h1 class="text-3xl font-semibold tracking-tight">Identify a Plant</h1>
            <p class="mt-2 text-sm text-gray-500">
                Snap a photo or choose one from your library. We’ll match it and show key details.
            </p>
        </div>

        <!-- Card -->
        <UCard class="shadow-lg rounded-2xl border border-green-100">
            <div class="flex flex-col gap-4">
                <!-- Actions -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <UButton icon="i-heroicons-camera" :loading="loading && source === 'camera'" block color="primary"
                        class="h-11" @click="triggerCamera">
                        Take Photo
                    </UButton>

                    <UButton icon="i-heroicons-photo" variant="soft" :loading="loading && source === 'gallery'" block
                        color="primary" class="h-11" @click="triggerGallery">
                        Upload from Gallery
                    </UButton>
                </div>

                <!-- Hidden inputs (camera / gallery) -->
                <input ref="cameraInput" type="file" accept="image/*" capture="environment" class="hidden"
                    @change="onFileChange($event, 'camera')" />
                <input ref="galleryInput" type="file" accept="image/*" class="hidden"
                    @change="onFileChange($event, 'gallery')" />

                <!-- Or drop area (optional) -->
                <div class="relative">
                    <UFileUpload v-model="fileModel" label="Or drop your image here" accept="image/*"
                        class="w-full min-h-40" />

                </div>

                <!-- Preview -->
                <transition name="fade" v-if="previewUrl">
                    <div class="mt-6">
                        <div class="flex items-center gap-4">
                            <img :src="previewUrl" alt="Selected image preview"
                                class="size-20 rounded-xl object-cover ring-1 ring-gray-200" />
                            <div class="min-w-0">
                                <p class="truncate font-medium">{{ fileName }}</p>
                                <p class="text-xs text-gray-500">{{ prettySize }}</p>
                            </div>
                            <div class="ml-auto flex items-center gap-2">
                                <UButton icon="i-heroicons-x-mark" size="sm" variant="ghost" @click="clearFile"
                                    aria-label="Clear file" />
                                <UButton icon="i-heroicons-sparkles" :loading="loading && source === 'identify'"
                                    size="sm" color="primary" @click="onIdentify">
                                    Identify
                                </UButton>
                            </div>
                        </div>
                    </div>
                </transition>

                <!-- Identify button (if no preview yet) -->
                <div v-else class="mt-2">
                    <UButton icon="i-heroicons-sparkles" :disabled="!currentFile"
                        :loading="loading && source === 'identify'" block color="primary" class="h-11"
                        @click="onIdentify">
                        Identify
                    </UButton>
                </div>

                <!-- Helper text -->
                <p class="text-xs text-gray-500 mt-2">
                    Best results: center the leaf/flower, good lighting, neutral background.
                </p>
            </div>
        </UCard>

        <!-- Success Modal -->
        <UModal v-model:open="showModal" :ui="{ width: 'sm:max-w-md' }">
            <template #content>
                <UCard>
                    <template #header>
                        <div class="flex items-center gap-3">
                            <div class="size-8 rounded-lg bg-green-100 flex items-center justify-center">
                                <UIcon name="i-heroicons-leaf" class="w-5 h-5 text-green-600" />
                            </div>
                            <div class="min-w-0">
                                <p class="text-sm text-gray-500">Plant identified</p>
                                <h3 class="font-semibold truncate">{{ modalTitle }}</h3>
                            </div>
                        </div>
                    </template>

                    <div class="flex flex-col gap-4">
                        <img v-if="result?.imageUrl" :src="result.imageUrl" alt="Plant image"
                            class="w-full aspect-[4/3] object-cover rounded-xl ring-1 ring-gray-200" />
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <p class="text-xs text-gray-500">Common name</p>
                                <p class="font-medium">{{ result?.commonName || '—' }}</p>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">Scientific name</p>
                                <p class="italic font-medium">{{ result?.scientificName || '—' }}</p>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">Family</p>
                                <UBadge color="green" variant="soft">{{ result?.family || '—' }}</UBadge>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">Genus</p>
                                <UBadge color="green" variant="soft">{{ result?.genus || '—' }}</UBadge>
                            </div>
                        </div>
                    </div>

                    <template #footer>
                        <div class="flex justify-end gap-2">
                            <UButton variant="ghost" @click="showModal = false">Close</UButton>
                            <UButton color="primary" icon="i-heroicons-arrow-path" @click="resetAll">Identify another
                            </UButton>
                        </div>
                    </template>
                </UCard>
            </template>

        </UModal>
    </div>
</template>

<script setup lang="ts">
/**
 * UI goals:
 * - One-tap camera (mobile) or gallery picker
 * - Drag & drop area (desktop)
 * - Preview + clear + identify
 * - Toasts for errors / no matches
 * - Modal for success (clean presentation)
 * - Nuxt UI + Tailwind everywhere
 */
const IDENTIFY_URL = '/plants/identify' // keep your working route

const toast = useToast()

// Model from UFileUpload (may be File or { file: File, ... } depending on lib)
const fileModel = ref<any | null>(null)
const cameraInput = ref<HTMLInputElement | null>(null)
const galleryInput = ref<HTMLInputElement | null>(null)

const loading = ref(false)
const source = ref<'camera' | 'gallery' | 'identify' | null>(null)

type PlantResult = {
    id: number
    commonName: string | null
    scientificName: string
    slug: string
    imageUrl: string | null
    family: string | null
    genus: string | null
} | null

const result = ref<PlantResult>(null)
const showModal = ref(true)

const currentFile = computed<File | null>(() => {
    const f = fileModel.value
    if (!f) return null
    if (f instanceof File) return f
    if (f?.file instanceof File) return f.file
    return null
})

const fileName = computed(() => currentFile.value?.name || 'Selected image')
const prettySize = computed(() => {
    const size = currentFile.value?.size ?? 0
    if (!size) return ''
    const units = ['B', 'KB', 'MB', 'GB']
    let n = size, i = 0
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++ }
    return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
})

const previewUrl = ref<string | null>(null)
watch(currentFile, (f) => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = f ? URL.createObjectURL(f) : null
})

onBeforeUnmount(() => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})

function triggerCamera() {
    source.value = 'camera'
    cameraInput.value?.click()
}
function triggerGallery() {
    source.value = 'gallery'
    galleryInput.value?.click()
}
function onFileChange(e: Event, from: 'camera' | 'gallery') {
    const input = e.target as HTMLInputElement
    const file = input.files && input.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
        toast.add({ title: 'Unsupported file', description: 'Please choose an image.', color: 'red' })
        return
    }
    // lightweight size guard (20MB)
    if (file.size > 20 * 1024 * 1024) {
        toast.add({ title: 'Image too large', description: 'Max size is 20 MB.', color: 'orange' })
        return
    }
    fileModel.value = file
    source.value = from
}

function clearFile() {
    fileModel.value = null
    // also clear native inputs so the same file can be re-picked
    if (cameraInput.value) cameraInput.value.value = ''
    if (galleryInput.value) galleryInput.value.value = ''
}

const modalTitle = computed(() => {
    if (!result.value) return ''
    const sci = result.value.scientificName || 'Unknown'
    const com = result.value.commonName
    return com ? `${com} • ${sci}` : sci
})

async function onIdentify() {
    if (!currentFile.value) {
        toast.add({ title: 'No image selected', description: 'Pick or take a photo first.', color: 'orange' })
        return
    }
    loading.value = true
    source.value = 'identify'

    try {
        const fd = new FormData()
        fd.append('images', currentFile.value, currentFile.value.name)

        const res = await $fetch<{
            id: number
            common_name: string | null
            scientific_name: string
            slug: string
            image_url: string | null
            family: string | null
            genus: string | null
        } | null>(IDENTIFY_URL, { method: 'POST', body: fd })

        if (!res) {
            toast.add({ title: 'No plant found', description: 'Try a clearer photo or another angle.', color: 'orange' })
            return
        }

        result.value = {
            id: res.id,
            commonName: res.common_name,
            scientificName: res.scientific_name,
            slug: res.slug,
            imageUrl: res.image_url,
            family: res.family,
            genus: res.genus
        }
        showModal.value = true
        toast.add({ title: 'Success', description: 'We found a match!', color: 'green', icon: 'i-heroicons-check-circle' })
    } catch (e: any) {
        const msg = e?.data?.message || e?.message || 'Identification failed'
        toast.add({ title: 'Error', description: msg, color: 'red' })
    } finally {
        loading.value = false
        source.value = null
    }
}

function resetAll() {
    showModal.value = false
    result.value = null
    clearFile()
}
</script>

<style scoped>
/* subtle entrance for preview */
.fade-enter-active,
.fade-leave-active {
    transition: opacity .15s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
