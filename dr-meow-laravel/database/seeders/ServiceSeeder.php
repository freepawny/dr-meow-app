<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'id' => 'hair-skin',
                'name' => 'Hair & Skin',
                'badge_label' => 'Perawatan Rutin & Bulu',
                'category' => 'grooming',
                'is_popular' => false,
                'base_price' => 55000,
                'tier_prices' => [
                    '<2' => 55000,
                    '>2' => 60000,
                    '>5' => 65000,
                ],
                'duration_minutes' => 60,
                'is_active' => true,
                'description' => 'Direkomendasikan untuk kulit kering, bulu rusak, rapuh, rontok, dan kasar. Menutrisi serta melembabkan secara optimal.',
                'features' => [
                    'Bebas pilih 4 varian sampo (Botanical, Shinny Black, Whitening, Sensitive Skin)',
                    'Bebas pilih 3 kategori aroma parfum (Segar, Manis, Powdery)',
                    'Termasuk potong kuku, bersihkan telinga, urai gimbal & trimming paw',
                ],
            ],
            [
                'id' => 'complete',
                'name' => 'Komplit',
                'badge_label' => 'Fokus Terapi Medis',
                'category' => 'grooming',
                'is_popular' => true,
                'base_price' => 55000,
                'tier_prices' => [
                    '<2' => 55000,
                    '>2' => 60000,
                    '>5' => 65000,
                ],
                'duration_minutes' => 75,
                'is_active' => true,
                'description' => 'Penanganan tuntas masalah medis kulit: membantu mengurangi kutu, serta menyembuhkan scabies dan jamur dengan bahan aktif terukur.',
                'features' => [
                    'Sampo medis aktif Fipronil (kutu) / Mikonazol & Klorheksidin (jamur)',
                    'Terapi bilas Lime Sulfur untuk kasus jamur & scabies berat',
                    'Pemeriksaan fisik menyeluruh (suhu & BB) + Digital Health Report',
                ],
            ],
            [
                'id' => 'sensitive',
                'name' => 'Sensitive Skin',
                'badge_label' => 'Kulit Rentan/Alergi',
                'category' => 'grooming',
                'is_popular' => false,
                'base_price' => 60000,
                'tier_prices' => [
                    '<2' => 60000,
                    '>2' => 65000,
                    '>5' => 70000,
                ],
                'duration_minutes' => 60,
                'is_active' => true,
                'description' => 'Aman untuk kulit alergi atau dermatitis. 0% Paraben & SLS/SLES, formula ringan non-iritatif dengan pH seimbang.',
                'features' => [
                    'Sampo Hypoallergenic diperkaya ekstrak Oatmeal, Susu, & Vit E',
                    'Menggunakan degreaser natural (mild) & minim pewangi buatan',
                    'Pengeringan low-stress dengan suhu hangat terkontrol',
                ],
            ],
        ];

        foreach ($services as $service) {
            Service::updateOrCreate(
                ['id' => $service['id']],
                $service
            );
        }
    }
}
