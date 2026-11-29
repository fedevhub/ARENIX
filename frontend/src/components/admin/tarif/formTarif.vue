<script setup>
import { ref, computed, watch } from 'vue'
import { Save, ArrowLeft, Image as ImageIcon } from 'lucide-vue-next'

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog'

import { Input } from '@/components/ui/input'

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

import Button from '@/components/ui/button/Button.vue'

const props = defineProps({
    open: Boolean,

    tarif: {
        type: Object,
        default: null,
    },

    lapanganList: {
        type: Array,
        default: () => [],
    },

    loading: Boolean,
})

const BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '')

function getUrlGambar(gambar) {
    if (!gambar) return ''

    if (/^https?:\/\//i.test(gambar)) {
        return gambar
    }

    return `${BASE_URL}/uploads/lapangan/${gambar}`
}

const emit = defineEmits(['update:open', 'save'])

const TAMBAHAN_WEEKEND = 20000

const form = ref({
    lapangan_id: '',
    tipe_hari: '',
    harga_dasar: '',
})

const errorForm = ref('')

const isEditMode = computed(() => !!props.tarif)

const daftarLapangan = computed(() => {
    return props.lapanganList
        .map((item) => ({
            id: String(item._id ?? item.id ?? ''),
            nama: item.nama ?? '',
            status: item.status,
            gambar:
                item.gambar ??
                item.foto ??
                item.image ??
                item.url_gambar ??
                item.foto_url ??
                '',
        }))
        .filter((item) => item.id && item.nama)
})

const lapanganTerpilih = computed(() => {
    return daftarLapangan.value.find(
        (item) => item.id === form.value.lapangan_id
    ) ?? null
})

const totalHargaPerJam = computed(() => {
    const base = Number(form.value.harga_dasar) || 0

    if (base <= 0) return 0

    let total = base

    if (form.value.tipe_hari === 'weekend') {
        total += TAMBAHAN_WEEKEND
    }

    return total
})

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(angka)
}

watch(
    () => [props.open, props.tarif],
    () => {
        if (!props.open) return

        errorForm.value = ''

        const tarif = props.tarif

        const lapanganId =
            tarif?.lapangan_id?._id ??
            tarif?.lapangan_id?.id ??
            tarif?.lapangan_id ??
            ''

        let hargaDasarAwal =
            tarif?.harga_dasar ?? tarif?.harga_per_jam ?? ''

        if (
            tarif &&
            tarif.harga_dasar == null &&
            tarif.harga_per_jam != null
        ) {
            let dasar = Number(tarif.harga_per_jam)

            if (tarif.tipe_hari?.toLowerCase() === 'weekend') {
                dasar -= TAMBAHAN_WEEKEND
            }

            hargaDasarAwal = Math.max(0, dasar)
        }

        form.value = {
            lapangan_id: lapanganId ? String(lapanganId) : '',
            tipe_hari: tarif?.tipe_hari?.toLowerCase() ?? '',
            harga_dasar: hargaDasarAwal,
        }
    },
    { immediate: true }
)

function tutupModal() {
    if (props.loading) return

    emit('update:open', false)
}

function simpanTarif() {
    errorForm.value = ''

    if (!form.value.lapangan_id) {
        errorForm.value = 'Silakan pilih lapangan.'
        return
    }

    if (!form.value.tipe_hari) {
        errorForm.value = 'Silakan pilih tipe hari.'
        return
    }

    if (
        form.value.harga_dasar === '' ||
        Number(form.value.harga_dasar) <= 0
    ) {
        errorForm.value = 'Tarif dasar harus lebih dari 0.'
        return
    }

    emit('save', {
        lapangan_id: form.value.lapangan_id,

        tipe_hari:
            form.value.tipe_hari === 'weekday'
                ? 'Weekday'
                : 'Weekend',

        harga_per_jam: totalHargaPerJam.value,
    })
}
</script>

<template>
    <Dialog :open="open" @update:open="emit('update:open', $event)">
        <DialogContent
            class="w-[85vw] sm:max-w-[550px] gap-0 overflow-hidden rounded-[24px] border border-gray-300 bg-white p-0"
            :show-close-button="false" @open-auto-focus="(event) => event.preventDefault()">
            <DialogHeader class="flex flex-row items-center justify-between border-b border-gray-300 px-8 py-4">
                <DialogTitle class="text-2xl font-black text-black">
                    {{ isEditMode ? 'Edit Tarif Lapangan' : 'Tambah Tarif Lapangan' }}
                </DialogTitle>
            </DialogHeader>

            <form @submit.prevent="simpanTarif">
                <div class="grid grid-cols-1 gap-3 p-8">
                    <div>
                        <label for="lapangan_id" class="mb-2 block text-sm font-medium text-gray-800">
                            Pilih Lapangan
                            <span class="text-red-600">*</span>
                        </label>

                        <Select v-model="form.lapangan_id" :disabled="loading">
                            <SelectTrigger id="lapangan_id" class="h-10 w-full">
                                <SelectValue placeholder="Pilih lapangan" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem v-for="item in daftarLapangan" :key="item.id" :value="item.id">
                                    {{ item.nama }}
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <p v-if="daftarLapangan.length === 0" class="mt-1 text-xs text-red-500">
                            Belum ada data lapangan.
                        </p>
                    </div>

                    <div v-if="lapanganTerpilih"
                        class="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                        <div
                            class="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                            <img v-if="lapanganTerpilih.gambar" :src="getUrlGambar(lapanganTerpilih.gambar)"
                                :alt="lapanganTerpilih.nama" class="h-full w-full object-cover" />

                            <ImageIcon v-else :size="24" class="text-gray-400" />
                        </div>

                        <div class="min-w-0">
                            <p class="truncate text-sm font-bold text-gray-800">
                                {{ lapanganTerpilih.nama }}
                            </p>
                            <p class="mt-1 text-xs text-gray-500">
                                Lapangan yang dipilih
                            </p>
                        </div>
                    </div>

                    <div>
                        <label for="tipe_hari" class="mb-2 block text-sm font-medium text-gray-800">
                            Tipe Hari
                            <span class="text-red-600">*</span>
                        </label>

                        <Select v-model="form.tipe_hari" :disabled="loading">
                            <SelectTrigger id="tipe_hari" class="h-10 w-full">
                                <SelectValue placeholder="Pilih tipe hari" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="weekday">
                                    Weekday (Harga Tetap)
                                </SelectItem>

                                <SelectItem value="weekend">
                                    Weekend (+ Rp 20.000)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <label for="harga_dasar" class="mb-2 block text-sm font-medium text-gray-800">
                            Tarif Dasar Per Jam
                            <span class="text-red-600">*</span>
                        </label>

                        <Input id="harga_dasar" v-model="form.harga_dasar" type="number" min="0" step="1000"
                            placeholder="Contoh: 20000" class="h-10" :disabled="loading" />
                    </div>

                    <div class="rounded-xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-xs text-gray-700">
                        <div class="flex items-center justify-between">
                            <span>Harga Dasar:</span>

                            <span class="font-medium">
                                {{ formatRupiah(Number(form.harga_dasar) || 0) }}
                            </span>
                        </div>

                        <div v-if="form.tipe_hari === 'weekend'"
                            class="mt-1 flex items-center justify-between text-orange-700">
                            <span>Tambahan Weekend:</span>
                            <span>+ {{ formatRupiah(TAMBAHAN_WEEKEND) }}</span>
                        </div>

                        <div
                            class="mt-2 flex items-center justify-between border-t border-orange-200/80 pt-2 text-sm font-bold text-gray-900">
                            <span>Total Tarif Per Jam:</span>

                            <span class="text-[#F79338]">
                                {{ formatRupiah(totalHargaPerJam) }}
                            </span>
                        </div>
                    </div>

                    <p v-if="errorForm" class="text-xs font-medium text-red-600">
                        {{ errorForm }}
                    </p>
                </div>

                <DialogFooter class="flex flex-row justify-end gap-3 border-t border-gray-200 px-8 py-4">
                    <Button type="button" variant="outline" class="gap-2" :disabled="loading" @click="tutupModal">
                        <ArrowLeft :size="18" />
                        Kembali
                    </Button>

                    <Button type="submit" class="gap-2 bg-[#F79338] text-white hover:bg-[#E98228]"
                        :disabled="loading || daftarLapangan.length === 0">
                        <Save :size="18" />

                        {{
                            loading
                                ? 'Menyimpan...'
                                : isEditMode
                                    ? 'Simpan Perubahan'
                                    : 'Simpan'
                        }}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
</template>
