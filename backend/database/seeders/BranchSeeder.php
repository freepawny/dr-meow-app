<?php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    /**
     * Seed the official DR. MEOWW branches (Sukun & Pakis).
     */
    public function run(): void
    {
        Branch::updateOrCreate(
            ['branch_id' => 'sukun'],
            [
                'name' => 'Cabang Sukun',
                'code' => 'SKN',
                'address' => 'Perumahan La Vella Nomor 29, Bakalankrajan, Sukun, Kota Malang',
                'whatsapp_number' => '08787-7373-987',
                'open_time' => '08:00',
                'close_time' => '17:00',
                'weekday_quota' => 30,
                'weekend_quota' => 40,
                'closed_days_grooming' => ['Friday'],
                'is_active' => true,
            ]
        );

        Branch::updateOrCreate(
            ['branch_id' => 'pakis'],
            [
                'name' => 'Cabang Pakis',
                'code' => 'PKS',
                'address' => 'Perumahan Kota Mandala Nomor A10, Kedungrejo, Pakis, Kabupaten Malang',
                'whatsapp_number' => '0851-1755-1514',
                'open_time' => '08:00',
                'close_time' => '17:00',
                'weekday_quota' => 30,
                'weekend_quota' => 40,
                'closed_days_grooming' => ['Friday'],
                'is_active' => true,
            ]
        );
    }
}
