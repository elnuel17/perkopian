<?php

namespace Database\Seeders;

use App\Models\Spot;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@perkopian.id'],
            [
                'name' => 'Admin Perkopian',
                'password' => Hash::make('password123'),
            ]
        );

        Spot::firstOrCreate(
            ['name' => 'Perkopian Main Spot'],
            [
                'address' => 'Jl. Perintis Kemerdekaan, Kota Makassar',
                'latitude' => -5.1342962,
                'longitude' => 119.4867304,
                'maps_url' => 'https://maps.google.com/?q=-5.1342962,119.4867304',
                'open_hours' => '08:00 - 23:00 WITA',
                'notes' => 'Tersedia area indoor ber-AC dan outdoor.',
                'is_open' => true,
            ]
        );
    }
}
