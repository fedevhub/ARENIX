<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { AlertCircle, Search, X } from 'lucide-vue-next'

import LogAktivitas from '@/components/admin/logAktivitas.vue'
import { getLogAktivitas } from '@/services/logAktivitasService'

const daftarAktivitas = ref([])
const loading = ref(false)
const errorMessage = ref('')
const pencarian = ref('')

const halamanSaatIni = ref(1)
const itemPerHalaman = ref(8)

const tanggal = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
}).format(new Date())

async function ambilLogAktivitas() {
    loading.value = true
    errorMessage.value = ''

    try {
        const response = await getLogAktivitas()
        const hasil = response.data.data ?? response.data

        if (!Array.isArray(hasil)) {
            throw new TypeError(
                'Respons API tidak berisi daftar aktivitas.'
            )
        }

        daftarAktivitas.value = hasil
    } catch (error) {
        console.error('Gagal mengambil log aktivitas:', error)

        errorMessage.value =
            error.response?.data?.message ??
            'Gagal mengambil data riwayat aktivitas.'
    } finally {
        loading.value = false
    }
}

function ubahKeTeks(value) {
    if (value === null || value === undefined) return ''

    if (Array.isArray(value)) {
        return value.map(ubahKeTeks).join(' ')
    }

    if (typeof value === 'object') {
        return Object.entries(value)
            .map(([key, val]) => `${key} ${ubahKeTeks(val)}`)
            .join(' ')
    }

    return String(value)
}

const aktivitasDitampilkan = computed(() => {
    const query = pencarian.value.trim().toLowerCase()

    if (!query) return daftarAktivitas.value

    return daftarAktivitas.value.filter((aktivitas) =>
        ubahKeTeks(aktivitas).toLowerCase().includes(query)
    )
})

const totalHalaman = computed(() =>
    Math.max(
        1,
        Math.ceil(
            aktivitasDitampilkan.value.length / itemPerHalaman.value
        )
    )
)

const aktivitasPaginasi = computed(() => {
    const mulai =
        (halamanSaatIni.value - 1) * itemPerHalaman.value

    return aktivitasDitampilkan.value.slice(
        mulai,
        mulai + itemPerHalaman.value
    )
})

const infoRentangData = computed(() => {
    const total = aktivitasDitampilkan.value.length

    if (total === 0) {
        return {
            mulai: 0,
            akhir: 0,
            total: 0,
        }
    }

    const mulai =
        (halamanSaatIni.value - 1) * itemPerHalaman.value + 1

    const akhir = Math.min(
        halamanSaatIni.value * itemPerHalaman.value,
        total
    )

    return {
        mulai,
        akhir,
        total,
    }
})

watch(pencarian, () => {
    halamanSaatIni.value = 1
})

watch(totalHalaman, (total) => {
    if (halamanSaatIni.value > total) {
        halamanSaatIni.value = total
    }
})

onMounted(ambilLogAktivitas)
</script>

<template>
    <main class="min-h-full bg-[#F4F6F8] p-4 sm:p-6 md:p-8" style="font-family: 'DM Sans', Arial, sans-serif">
        <div>
            <h1 class="font-display text-3xl font-extrabold tracking-tight text-[#142744] md:text-4xl">
                Riwayat Aktivitas
            </h1>

            <div class="mt-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p class="text-base font-medium text-slate-600">
                    Kelola dan pantau aktivitas Arenix
                </p>

                <p class="text-base font-medium text-slate-600">
                    {{ tanggal }}
                </p>
            </div>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div class="relative w-full max-w-[280px]">
                <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                <input v-model="pencarian" type="text" placeholder="Cari aktivitas..."
                    class="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-xs outline-none transition focus:border-[#FF9638]" />

                <button v-if="pencarian" type="button" @click="pencarian = ''"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                    title="Hapus pencarian">
                    <X :size="15" />
                </button>
            </div>
        </div>

        <div v-if="errorMessage" role="alert"
            class="mt-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle :size="20" class="shrink-0" />
            <span>{{ errorMessage }}</span>
        </div>

        <div class="mt-6">
            <LogAktivitas :aktivitas="aktivitasPaginasi" :loading="loading" :halaman-saat-ini="halamanSaatIni"
                :total-halaman="totalHalaman" :info-rentang="infoRentangData"
                @ganti-halaman="halamanSaatIni = $event" />
        </div>
    </main>
</template>
