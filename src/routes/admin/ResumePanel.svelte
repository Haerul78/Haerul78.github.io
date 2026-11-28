<script lang="ts">
	import { CERTIFICATION_KINDS, EXPERIENCE_TYPES } from '#lib/data/labels.ts';
	import type { Certification, Education, Experience, JourneyStep } from '#lib/types.ts';
	import type { Content, Field } from './api.ts';
	import ListEditor from './ListEditor.svelte';

	interface Props {
		content: Content;
		section: 'experience' | 'education' | 'journey';
	}
	let { content = $bindable(), section }: Props = $props();

	const experienceFields: Field[] = [
		{
			key: 'role',
			label: 'Posisi / peran',
			type: 'text',
			placeholder: 'Frontend Developer Intern'
		},
		{ key: 'organization', label: 'Perusahaan / organisasi', type: 'text' },
		{ key: 'type', label: 'Jenis', type: 'select', options: EXPERIENCE_TYPES },
		{ key: 'period', label: 'Periode', type: 'text', placeholder: 'Jul 2025 – Sep 2025' },
		{ key: 'location', label: 'Lokasi', type: 'text', placeholder: 'Bandung / Remote' },
		{ key: 'url', label: 'Website (opsional)', type: 'url' },
		{
			key: 'responsibilities',
			label: 'Tanggung jawab',
			type: 'lines',
			hint: 'Satu baris = satu poin.'
		},
		{
			key: 'achievements',
			label: 'Kontribusi & hasil',
			type: 'lines',
			hint: 'Satu baris = satu poin. Tulis yang benar-benar terjadi.'
		}
	];
	const educationFields: Field[] = [
		{
			key: 'program',
			label: 'Program studi / jurusan',
			type: 'text',
			placeholder: 'S1 Teknik Informatika'
		},
		{ key: 'institution', label: 'Kampus / sekolah', type: 'text' },
		{ key: 'period', label: 'Periode', type: 'text', placeholder: '2023 – sekarang' },
		{ key: 'achievements', label: 'Prestasi akademik (opsional)', type: 'lines' },
		{
			key: 'activities',
			label: 'Kegiatan relevan (opsional)',
			type: 'lines',
			hint: 'Mis. asisten lab, UKM, kepanitiaan.'
		}
	];
	const certificationFields: Field[] = [
		{ key: 'title', label: 'Nama', type: 'text', wide: true },
		{ key: 'issuer', label: 'Penerbit / penyelenggara', type: 'text' },
		{ key: 'kind', label: 'Jenis', type: 'select', options: CERTIFICATION_KINDS },
		{ key: 'date', label: 'Tanggal', type: 'text', placeholder: 'Mar 2026' },
		{ key: 'url', label: 'Link kredensial (opsional)', type: 'url' },
		{ key: 'description', label: 'Keterangan singkat (opsional)', type: 'textarea' }
	];
	const journeyFields: Field[] = [
		{ key: 'period', label: 'Periode', type: 'text', placeholder: '2026' },
		{ key: 'title', label: 'Judul', type: 'text' },
		{
			key: 'place',
			label: 'Keterangan singkat',
			type: 'text',
			wide: true,
			placeholder: 'Project / teknologi utama'
		},
		{ key: 'text', label: 'Cerita singkat', type: 'textarea' }
	];
</script>

{#if section === 'experience'}
	<section class="max-w-4xl space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Pengalaman</h2>
		<p class="text-sm text-smoke">
			Kerja, magang, freelance, organisasi, atau project tim/klien. Project pribadi cukup di tab
			Project. Kosong = bagian ini disembunyikan di website online.
		</p>
		<ListEditor
			bind:items={content.experience.items}
			fields={experienceFields}
			title={(e: Experience) => [e.role, e.organization].filter(Boolean).join(' di ')}
			blank={(): Experience => ({
				organization: '',
				role: '',
				type: 'internship',
				period: '',
				location: '',
				url: '',
				responsibilities: [],
				achievements: []
			})}
			addLabel="Tambah pengalaman"
			emptyText="Belum ada pengalaman."
		/>
	</section>
{:else if section === 'education'}
	<div class="grid gap-14 xl:grid-cols-2">
		<section class="min-w-0 space-y-4">
			<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Pendidikan</h2>
			<p class="text-sm text-smoke">Yang paling atas juga tampil di bagian "Tentang".</p>
			<ListEditor
				bind:items={content.education.items}
				fields={educationFields}
				title={(e: Education) => [e.program, e.institution].filter(Boolean).join(', ')}
				blank={(): Education => ({
					institution: '',
					program: '',
					period: '',
					achievements: [],
					activities: []
				})}
				addLabel="Tambah pendidikan"
				emptyText="Belum ada data pendidikan."
			/>
		</section>
		<section class="min-w-0 space-y-4">
			<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Sertifikat & prestasi</h2>
			<p class="text-sm text-smoke">
				Hanya yang terverifikasi. Kosong = bagian ini disembunyikan di website online.
			</p>
			<ListEditor
				bind:items={content.certifications.items}
				fields={certificationFields}
				title={(c: Certification) => c.title}
				blank={(): Certification => ({
					title: '',
					issuer: '',
					kind: 'certification',
					date: '',
					url: '',
					description: ''
				})}
				addLabel="Tambah sertifikat / prestasi"
				emptyText="Belum ada sertifikat atau prestasi."
			/>
		</section>
	</div>
{:else}
	<section class="max-w-4xl space-y-4">
		<h2 class="text-2xl font-black uppercase [font-stretch:75%]">Perjalanan belajar</h2>
		<p class="text-sm text-smoke">
			Urut dari yang terbaru. Di website ditampilkan dari yang terlama supaya pertumbuhannya
			terbaca.
		</p>
		<ListEditor
			bind:items={content.journey.items}
			fields={journeyFields}
			title={(j: JourneyStep) => [j.period, j.title].filter(Boolean).join(': ')}
			blank={(): JourneyStep => ({ period: '', title: '', place: '', text: '' })}
			addLabel="Tambah tahap"
			emptyText="Belum ada perjalanan."
		/>
	</section>
{/if}
